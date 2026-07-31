import { Guild } from 'discord.js';
import { PrismaClient } from '@prisma/client';
import logger from '@/utils/logger.js';
import DatabaseService from './database.js';

class GuildService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = DatabaseService.getInstance();
  }

  async getOrCreateGuild(guild: Guild) {
    try {
      let guildData = await this.prisma.guild.findUnique({
        where: { guildId: guild.id },
      });

      if (!guildData) {
        guildData = await this.prisma.guild.create({
          data: {
            id: `guild_${Date.now()}`,
            guildId: guild.id,
            name: guild.name,
            icon: guild.iconURL(),
            ownerId: guild.ownerId,
            memberCount: guild.memberCount,
            isVerified: false,
            isPremium: false,
          },
        });

        // Créer la configuration par défaut
        await this.prisma.guildConfig.create({
          data: {
            id: `config_${Date.now()}`,
            guildId: guild.id,
          },
        });

        logger.info(`Nouvelle guilde créée: ${guild.name}`);
      }

      return guildData;
    } catch (error) {
      logger.error('Erreur lors de la création/récupération de la guilde:', error);
      throw error;
    }
  }

  async updateGuild(guildId: string, data: any) {
    try {
      return await this.prisma.guild.update({
        where: { guildId },
        data,
      });
    } catch (error) {
      logger.error('Erreur lors de la mise à jour de la guilde:', error);
      throw error;
    }
  }

  async getGuildConfig(guildId: string) {
    try {
      return await this.prisma.guildConfig.findUnique({
        where: { guildId },
      });
    } catch (error) {
      logger.error('Erreur lors de la récupération de la configuration:', error);
      throw error;
    }
  }

  async updateGuildConfig(guildId: string, data: any) {
    try {
      return await this.prisma.guildConfig.update({
        where: { guildId },
        data,
      });
    } catch (error) {
      logger.error('Erreur lors de la mise à jour de la configuration:', error);
      throw error;
    }
  }

  async getAllGuilds() {
    try {
      return await this.prisma.guild.findMany({
        include: { config: true },
      });
    } catch (error) {
      logger.error('Erreur lors de la récupération de toutes les guildes:', error);
      throw error;
    }
  }

  async getGuildStats(guildId: string) {
    try {
      const tickets = await this.prisma.ticket.count({
        where: { guildId },
      });

      const openTickets = await this.prisma.ticket.count({
        where: { guildId, status: 'open' },
      });

      const users = await this.prisma.user.count();

      const orders = await this.prisma.order.count();

      const revenue = await this.prisma.order.aggregate({
        where: { status: 'completed' },
        _sum: { totalAmount: true },
      });

      return {
        tickets,
        openTickets,
        users,
        orders,
        revenue: revenue._sum.totalAmount || 0,
      };
    } catch (error) {
      logger.error('Erreur lors de la récupération des statistiques de la guilde:', error);
      throw error;
    }
  }

  async setTicketCategory(guildId: string, categoryId: string) {
    try {
      return await this.prisma.guildConfig.update({
        where: { guildId },
        data: { ticketsCategoryId: categoryId },
      });
    } catch (error) {
      logger.error('Erreur lors de la définition de la catégorie de tickets:', error);
      throw error;
    }
  }

  async setSupportRole(guildId: string, roleId: string) {
    try {
      return await this.prisma.guildConfig.update({
        where: { guildId },
        data: { supportRoleId: roleId },
      });
    } catch (error) {
      logger.error('Erreur lors de la définition du rôle support:', error);
      throw error;
    }
  }

  async setLogChannel(guildId: string, channelId: string) {
    try {
      return await this.prisma.guildConfig.update({
        where: { guildId },
        data: { logChannelId: channelId },
      });
    } catch (error) {
      logger.error('Erreur lors de la définition du salon de logs:', error);
      throw error;
    }
  }

  async setModerationLogChannel(guildId: string, channelId: string) {
    try {
      return await this.prisma.guildConfig.update({
        where: { guildId },
        data: { modLogChannelId: channelId },
      });
    } catch (error) {
      logger.error('Erreur lors de la définition du salon de logs de modération:', error);
      throw error;
    }
  }
}

export default new GuildService();
