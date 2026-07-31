import { PrismaClient } from '@prisma/client';
import logger from '@/utils/logger.js';

class DatabaseService {
  private static instance: PrismaClient;

  static getInstance(): PrismaClient {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new PrismaClient({
        log: [
          { level: 'error', emit: 'event' },
          { level: 'warn', emit: 'event' },
        ],
      });

      // Écouter les erreurs de la base de données
      DatabaseService.instance.$on('error', (e) => {
        logger.error('Erreur Prisma:', e);
      });

      DatabaseService.instance.$on('warn', (e) => {
        logger.warn('Avertissement Prisma:', e);
      });
    }

    return DatabaseService.instance;
  }

  static async connect(): Promise<void> {
    try {
      const prisma = DatabaseService.getInstance();
      await prisma.$connect();
      logger.info('✅ Base de données connectée avec succès');
    } catch (error) {
      logger.error('❌ Erreur de connexion à la base de données:', error);
      process.exit(1);
    }
  }

  static async disconnect(): Promise<void> {
    try {
      const prisma = DatabaseService.getInstance();
      await prisma.$disconnect();
      logger.info('✅ Base de données déconnectée');
    } catch (error) {
      logger.error('❌ Erreur lors de la déconnexion:', error);
    }
  }
}

export default DatabaseService;
