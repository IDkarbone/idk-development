import express, { Express, Request, Response, NextFunction } from 'express';
import session from 'express-session';
import axios from 'axios';
import { PrismaClient } from '@prisma/client';
import logger from '@/utils/logger.js';
import config from '@/config/index.js';
import DatabaseService from '@/services/database.js';

const app: Express = express();
const prisma = DatabaseService.getInstance();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

app.use(
  session({
    secret: config.oauth2.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: process.env.NODE_ENV === 'production', httpOnly: true },
  })
);

// Étendre l'interface Express Session
declare global {
  namespace Express {
    interface Request {
      user?: any;
      isAuthenticated?: () => boolean;
    }
  }
}

// Middleware d'authentification
const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  if (!req.session || !(req.session as any).user) {
    return res.redirect('/auth/login');
  }
  req.user = (req.session as any).user;
  next();
};

// Routes OAuth2
app.get('/auth/login', (_req: Request, res: Response) => {
  const discordAuthUrl = `https://discord.com/api/oauth2/authorize?client_id=${config.discord.clientId}&redirect_uri=${encodeURIComponent(config.oauth2.redirectUri)}&response_type=code&scope=identify%20email%20guilds`;
  res.redirect(discordAuthUrl);
});

app.get('/auth/callback', async (req: Request, res: Response) => {
  try {
    const code = req.query.code as string;
    if (!code) {
      return res.redirect('/');
    }

    // Récupérer le token
    const tokenResponse = await axios.post('https://discord.com/api/oauth2/token', {
      client_id: config.discord.clientId,
      client_secret: config.discord.clientSecret,
      grant_type: 'authorization_code',
      code,
      redirect_uri: config.oauth2.redirectUri,
    });

    const { access_token } = tokenResponse.data;

    // Récupérer les informations de l'utilisateur
    const userResponse = await axios.get('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const discordUser = userResponse.data;

    // Créer ou mettre à jour l'utilisateur en base de données
    let user = await prisma.user.findUnique({
      where: { discordId: discordUser.id },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          id: `user_${Date.now()}`,
          discordId: discordUser.id,
          username: discordUser.username,
          email: discordUser.email,
          avatar: `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}`,
          isPremium: false,
          role: 'user',
          language: 'fr',
          theme: 'dark',
        },
      });
    }

    // Créer une session
    (req.session as any).user = user;

    res.redirect('/dashboard');
  } catch (error) {
    logger.error('Erreur lors du callback OAuth2:', error);
    res.redirect('/');
  }
});

app.get('/auth/logout', (req: Request, res: Response) => {
  req.session?.destroy(() => {
    res.redirect('/');
  });
});

// Routes du dashboard
app.get('/dashboard', authenticateToken, async (req: Request, res: Response) => {
  try {
    const stats = {
      totalClients: await prisma.user.count(),
      totalTickets: await prisma.ticket.count(),
      totalOrders: await prisma.order.count(),
      totalRevenue: await prisma.order.aggregate({
        where: { status: 'completed' },
        _sum: { totalAmount: true },
      }),
    };

    res.json({
      message: 'Bienvenue sur le dashboard',
      user: req.user,
      stats,
    });
  } catch (error) {
    logger.error('Erreur lors de l\'accès au dashboard:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// Routes API
app.get('/api/user/profile', authenticateToken, async (_req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: _req.user.id },
      include: {
        tickets: true,
        orders: true,
        reviews: true,
      },
    });

    res.json(user);
  } catch (error) {
    logger.error('Erreur lors de la récupération du profil:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

app.get('/api/tickets', authenticateToken, async (_req: Request, res: Response) => {
  try {
    const tickets = await prisma.ticket.findMany({
      where: { userId: _req.user.id },
      include: { members: true, history: true },
      orderBy: { createdAt: 'desc' },
    });

    res.json(tickets);
  } catch (error) {
    logger.error('Erreur lors de la récupération des tickets:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

app.get('/api/orders', authenticateToken, async (_req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: _req.user.id },
      include: { invoice: true },
      orderBy: { createdAt: 'desc' },
    });

    res.json(orders);
  } catch (error) {
    logger.error('Erreur lors de la récupération des commandes:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// Route racine
app.get('/', (_req: Request, res: Response) => {
  res.json({ message: 'Bienvenue sur le bot IDK Development' });
});

// Gestion des erreurs 404
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Route non trouvée' });
});

export default app;
