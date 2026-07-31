import { PrismaClient } from '@prisma/client';
import { Guild, User, TextChannel, PermissionFlagsBits } from 'discord.js';
import logger from '@/utils/logger.js';
import DatabaseService from './database.js';
import { TicketCategory } from '@/types/index.js';

class TicketService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = DatabaseService.getInstance();
  }

  generateTicketId(): string {
    return `ticket_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  async createTicket(
    guild: Guild,
    user: User,
    category: TicketCategory,
    subject: string,
    description: string,
    priority: 'low' | 'normal' | 'high' | 'urgent' = 'normal'
  ) {
    try {
      const ticketId = this.generateTicketId();

      // Créer le ticket en base de données
      const ticket = await this.prisma.ticket.create({
        data: {
          ticketId,
          guildId: guild.id,
          userId: user.id,
          subject,
          category,
          description,
          priority,
          status: 'open',
        },
      });

      // Créer le salon Discord pour le ticket
      const guildConfig = await this.prisma.guildConfig.findUnique({
        where: { guildId: guild.id },
      });

      const categoryId = guildConfig?.ticketsCategoryId;

      const channel = await guild.channels.create({
        name: `ticket-${ticketId.substring(0, 8)}`,
        type: 13, // GUILD_TEXT
        parent: categoryId,
        permissionOverwrites: [
          {
            id: guild.id,
            deny: [PermissionFlagsBits.ViewChannel],
          },
          {
            id: user.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ReadMessageHistory,
            ],
          },
        ],
      });

      // Mettre à jour le ticket avec l'ID du salon
      await this.prisma.ticket.update({
        where: { id: ticket.id },
        data: { channelId: channel.id },
      });

      // Ajouter l'utilisateur comme membre du ticket
      await this.prisma.ticketMember.create({
        data: {
          ticketId: ticket.id,
          userId: user.id,
        },
      });

      // Créer un événement dans l'historique
      await this.prisma.ticketHistory.create({
        data: {
          ticketId: ticket.id,
          action: 'opened',
          performedBy: user.id,
          details: `Ticket créé avec le sujet: ${subject}`,
        },
      });

      logger.info(`Ticket créé: ${ticketId} par ${user.username}`);
      return { ticket, channel };
    } catch (error) {
      logger.error('Erreur lors de la création du ticket:', error);
      throw error;
    }
  }

  async getTicket(ticketId: string) {
    try {
      return await this.prisma.ticket.findUnique({
        where: { ticketId },
        include: {
          members: true,
          messages: true,
          history: true,
          transcript: true,
        },
      });
    } catch (error) {
      logger.error('Erreur lors de la récupération du ticket:', error);
      throw error;
    }
  }

  async closeTicket(ticketId: string, closedBy: string) {
    try {
      const ticket = await this.prisma.ticket.update({
        where: { ticketId },
        data: {
          status: 'closed',
          closedAt: new Date(),
        },
      });

      // Créer un événement dans l'historique
      await this.prisma.ticketHistory.create({
        data: {
          ticketId: ticket.id,
          action: 'closed',
          performedBy: closedBy,
          details: 'Ticket fermé',
        },
      });

      logger.info(`Ticket fermé: ${ticketId}`);
      return ticket;
    } catch (error) {
      logger.error('Erreur lors de la fermeture du ticket:', error);
      throw error;
    }
  }

  async lockTicket(ticketId: string, lockedBy: string) {
    try {
      const ticket = await this.prisma.ticket.update({
        where: { ticketId },
        data: { status: 'locked' },
      });

      await this.prisma.ticketHistory.create({
        data: {
          ticketId: ticket.id,
          action: 'locked',
          performedBy: lockedBy,
          details: 'Ticket verrouillé',
        },
      });

      logger.info(`Ticket verrouillé: ${ticketId}`);
      return ticket;
    } catch (error) {
      logger.error('Erreur lors du verrouillage du ticket:', error);
      throw error;
    }
  }

  async unlockTicket(ticketId: string, unlockedBy: string) {
    try {
      const ticket = await this.prisma.ticket.update({
        where: { ticketId },
        data: { status: 'open' },
      });

      await this.prisma.ticketHistory.create({
        data: {
          ticketId: ticket.id,
          action: 'unlocked',
          performedBy: unlockedBy,
          details: 'Ticket déverrouillé',
        },
      });

      logger.info(`Ticket déverrouillé: ${ticketId}`);
      return ticket;
    } catch (error) {
      logger.error('Erreur lors du déverrouillage du ticket:', error);
      throw error;
    }
  }

  async addMember(ticketId: string, userId: string) {
    try {
      const existing = await this.prisma.ticketMember.findUnique({
        where: {
          ticketId_userId: {
            ticketId,
            userId,
          },
        },
      });

      if (existing) {
        return existing;
      }

      const member = await this.prisma.ticketMember.create({
        data: { ticketId, userId },
      });

      const ticket = await this.getTicket((await this.prisma.ticket.findUnique({
        where: { id: ticketId },
      }))!.ticketId);

      logger.info(`Membre ajouté au ticket: ${ticket?.ticketId}`);
      return member;
    } catch (error) {
      logger.error('Erreur lors de l\'ajout du membre:', error);
      throw error;
    }
  }

  async removeMember(ticketId: string, userId: string) {
    try {
      await this.prisma.ticketMember.delete({
        where: {
          ticketId_userId: {
            ticketId,
            userId,
          },
        },
      });

      const ticket = await this.getTicket((await this.prisma.ticket.findUnique({
        where: { id: ticketId },
      }))!.ticketId);

      logger.info(`Membre retiré du ticket: ${ticket?.ticketId}`);
    } catch (error) {
      logger.error('Erreur lors du retrait du membre:', error);
      throw error;
    }
  }

  async assignTicket(ticketId: string, assignedTo: string, assignedBy: string) {
    try {
      const ticket = await this.prisma.ticket.update({
        where: { ticketId },
        data: { assignedTo },
      });

      await this.prisma.ticketHistory.create({
        data: {
          ticketId: ticket.id,
          action: 'assigned',
          performedBy: assignedBy,
          details: `Ticket assigné à <@${assignedTo}>`,
        },
      });

      logger.info(`Ticket assigné: ${ticketId} à ${assignedTo}`);
      return ticket;
    } catch (error) {
      logger.error('Erreur lors de l\'assignation du ticket:', error);
      throw error;
    }
  }

  async updatePriority(ticketId: string, priority: 'low' | 'normal' | 'high' | 'urgent', updatedBy: string) {
    try {
      const ticket = await this.prisma.ticket.update({
        where: { ticketId },
        data: { priority },
      });

      await this.prisma.ticketHistory.create({
        data: {
          ticketId: ticket.id,
          action: 'priority_changed',
          performedBy: updatedBy,
          details: `Priorité changée en: ${priority}`,
        },
      });

      logger.info(`Priorité du ticket changée: ${ticketId} en ${priority}`);
      return ticket;
    } catch (error) {
      logger.error('Erreur lors de la mise à jour de la priorité:', error);
      throw error;
    }
  }

  async getGuildTickets(guildId: string, status?: string) {
    try {
      return await this.prisma.ticket.findMany({
        where: {
          guildId,
          ...(status && { status }),
        },
        include: {
          members: true,
          history: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    } catch (error) {
      logger.error('Erreur lors de la récupération des tickets du serveur:', error);
      throw error;
    }
  }

  async getUserTickets(userId: string) {
    try {
      return await this.prisma.ticket.findMany({
        where: { userId },
        include: {
          members: true,
          history: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    } catch (error) {
      logger.error('Erreur lors de la récupération des tickets de l\'utilisateur:', error);
      throw error;
    }
  }

  async getTicketStats(guildId: string) {
    try {
      const total = await this.prisma.ticket.count({ where: { guildId } });
      const open = await this.prisma.ticket.count({
        where: { guildId, status: 'open' },
      });
      const closed = await this.prisma.ticket.count({
        where: { guildId, status: 'closed' },
      });
      const avgResponseTime = await this.getAverageResponseTime(guildId);

      return { total, open, closed, avgResponseTime };
    } catch (error) {
      logger.error('Erreur lors de la récupération des statistiques des tickets:', error);
      throw error;
    }
  }

  private async getAverageResponseTime(guildId: string): Promise<number> {
    try {
      const tickets = await this.prisma.ticket.findMany({
        where: { guildId, responseTime: { not: null } },
      });

      if (tickets.length === 0) return 0;

      const sum = tickets.reduce((acc, ticket) => acc + (ticket.responseTime || 0), 0);
      return Math.round(sum / tickets.length);
    } catch (error) {
      logger.error('Erreur lors du calcul du temps de réponse moyen:', error);
      return 0;
    }
  }
}

export default new TicketService();
