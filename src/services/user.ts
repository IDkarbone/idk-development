import { PrismaClient } from '@prisma/client';
import { User } from 'discord.js';
import logger from '@/utils/logger.js';
import DatabaseService from './database.js';

class UserService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = DatabaseService.getInstance();
  }

  async getOrCreateUser(discordUser: User) {
    try {
      let user = await this.prisma.user.findUnique({
        where: { discordId: discordUser.id },
      });

      if (!user) {
        user = await this.prisma.user.create({
          data: {
            id: `user_${Date.now()}`,
            discordId: discordUser.id,
            username: discordUser.username,
            email: null,
            avatar: discordUser.displayAvatarURL(),
            isPremium: false,
            role: 'user',
            language: 'fr',
            theme: 'dark',
          },
        });

        logger.info(`Nouvel utilisateur créé: ${discordUser.username}`);
      }

      return user;
    } catch (error) {
      logger.error('Erreur lors de la récupération/création de l\'utilisateur:', error);
      throw error;
    }
  }

  async getUserById(discordId: string) {
    try {
      return await this.prisma.user.findUnique({
        where: { discordId },
      });
    } catch (error) {
      logger.error('Erreur lors de la récupération de l\'utilisateur:', error);
      throw error;
    }
  }

  async updateUser(discordId: string, data: any) {
    try {
      return await this.prisma.user.update({
        where: { discordId },
        data,
      });
    } catch (error) {
      logger.error('Erreur lors de la mise à jour de l\'utilisateur:', error);
      throw error;
    }
  }

  async getUserStats(discordId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { discordId },
        include: {
          tickets: true,
          orders: true,
          reviews: true,
          warnings: true,
        },
      });

      if (!user) return null;

      return {
        user,
        stats: {
          ticketCount: user.tickets.length,
          orderCount: user.orders.length,
          reviewCount: user.reviews.length,
          warningCount: user.warnings.length,
          isPremium: user.isPremium,
          premiumExpiresAt: user.premiumExpiresAt,
        },
      };
    } catch (error) {
      logger.error('Erreur lors de la récupération des statistiques utilisateur:', error);
      throw error;
    }
  }

  async addPremium(discordId: string, daysCount: number) {
    try {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + daysCount);

      return await this.prisma.user.update({
        where: { discordId },
        data: {
          isPremium: true,
          premiumExpiresAt: expiresAt,
        },
      });
    } catch (error) {
      logger.error('Erreur lors de l\'ajout du premium:', error);
      throw error;
    }
  }

  async removePremium(discordId: string) {
    try {
      return await this.prisma.user.update({
        where: { discordId },
        data: {
          isPremium: false,
          premiumExpiresAt: null,
        },
      });
    } catch (error) {
      logger.error('Erreur lors de la suppression du premium:', error);
      throw error;
    }
  }

  async getAllUsers() {
    try {
      return await this.prisma.user.findMany();
    } catch (error) {
      logger.error('Erreur lors de la récupération de tous les utilisateurs:', error);
      throw error;
    }
  }

  async getTotalStats() {
    try {
      const totalUsers = await this.prisma.user.count();
      const premiumUsers = await this.prisma.user.count({
        where: { isPremium: true },
      });

      return {
        totalUsers,
        premiumUsers,
        freeUsers: totalUsers - premiumUsers,
      };
    } catch (error) {
      logger.error('Erreur lors de la récupération des statistiques totales:', error);
      throw error;
    }
  }
}

export default new UserService();
