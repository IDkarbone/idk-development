import dotenv from 'dotenv';
import { IConfig } from '@/types/index.js';

dotenv.config();

const config: IConfig = {
  discord: {
    token: process.env.DISCORD_TOKEN || '',
    clientId: process.env.DISCORD_CLIENT_ID || '',
    clientSecret: process.env.DISCORD_CLIENT_SECRET || '',
    guildId: process.env.GUILD_ID || '',
  },
  database: {
    url: process.env.DATABASE_URL || '',
  },
  dashboard: {
    url: process.env.DASHBOARD_URL || 'http://localhost:3000',
    port: parseInt(process.env.DASHBOARD_PORT || '3000'),
    host: process.env.DASHBOARD_HOST || 'localhost',
  },
  oauth2: {
    redirectUri: process.env.OAUTH2_REDIRECT_URI || 'http://localhost:3000/auth/callback',
    sessionSecret: process.env.SESSION_SECRET || 'your-secret-key-change-this',
  },
  tebex: {
    apiKey: process.env.TEBEX_API_KEY || '',
    webhookSecret: process.env.TEBEX_WEBHOOK_SECRET || '',
  },
  api: {
    port: parseInt(process.env.API_PORT || '3001'),
    host: process.env.API_HOST || 'localhost',
  },
};

// Validation des variables d'environnement critiques
const validateConfig = (): void => {
  const requiredVars = [
    'DISCORD_TOKEN',
    'DISCORD_CLIENT_ID',
    'DISCORD_CLIENT_SECRET',
    'GUILD_ID',
    'DATABASE_URL',
  ];

  const missing = requiredVars.filter(v => !process.env[v]);
  if (missing.length > 0) {
    throw new Error(`Variables d'environnement manquantes: ${missing.join(', ')}`);
  }
};

validateConfig();

export default config;
