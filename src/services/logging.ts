import { Guild, User, TextChannel, EmbedBuilder } from 'discord.js';
import { PrismaClient } from '@prisma/client';
import logger from '@/utils/logger.js';
import DatabaseService from './database.js';

class LoggingService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = DatabaseService.getInstance();
  }

  async logToDatabase(
    guildId: string,
    type: string,
    action: string,
    userId?: string,
    details?: string,
    severity: 'info' | 'warning' | 'error' = 'info'
  ) {
    try {
      await this.prisma.log.create({
        data: {
          guildId,
          userId: userId || null,
          type,
          action,
          details: details || null,
          severity,
        },
      });
    } catch (error) {
      logger.error('Erreur lors de l\'enregistrement du log:', error);
    }
  }

  async logToDiscord(guild: Guild, embed: EmbedBuilder, logChannelId?: string): Promise<void> {
    try {
      const config = await this.prisma.guildConfig.findUnique({
        where: { guildId: guild.id },
      });

      const channelId = logChannelId || config?.modLogChannelId;
      if (!channelId) return;

      const channel = await guild.channels.fetch(channelId);
      if (!channel || !channel.isTextBased()) return;

      const textChannel = channel as TextChannel;
      await textChannel.send({ embeds: [embed] });
    } catch (error) {
      logger.error('Erreur lors de l\'envoi du log Discord:', error);
    }
  }

  async logModeration(
    guild: Guild,
    action: 'ban' | 'kick' | 'warn' | 'timeout' | 'mute' | 'unmute' | 'lock' | 'unlock',
    target: User,
    moderator: User,
    reason?: string,
    duration?: number
  ): Promise<void> {
    try {
      const embed = new EmbedBuilder()
        .setColor(this.getActionColor(action))
        .setTitle(`⚖️ ${this.getActionTitle(action)}`)
        .setDescription(`Utilisateur: ${target.tag}\nModérateur: ${moderator.tag}`)
        .addFields(
          { name: 'ID Utilisateur', value: target.id, inline: true },
          { name: 'ID Modérateur', value: moderator.id, inline: true }
        );

      if (reason) {
        embed.addFields({ name: 'Raison', value: reason, inline: false });
      }

      if (duration) {
        embed.addFields({ name: 'Durée', value: this.formatDuration(duration), inline: true });
      }

      embed.setTimestamp();

      await this.logToDatabase(
        guild.id,
        'moderation',
        action,
        moderator.id,
        `${action} à ${target.tag}: ${reason || 'Aucune raison'}`,
        'info'
      );

      await this.logToDiscord(guild, embed);
    } catch (error) {
      logger.error('Erreur lors du logging de modération:', error);
    }
  }

  async logTicketAction(
    guild: Guild,
    ticketId: string,
    action: string,
    user: User,
    details?: string
  ): Promise<void> {
    try {
      const embed = new EmbedBuilder()
        .setColor('#5865F2')
        .setTitle(`🎫 Action Ticket: ${action}`)
        .addFields(
          { name: 'ID Ticket', value: ticketId, inline: true },
          { name: 'Utilisateur', value: user.tag, inline: true }
        );

      if (details) {
        embed.addFields({ name: 'Détails', value: details, inline: false });
      }

      embed.setTimestamp();

      await this.logToDatabase(guild.id, 'ticket', action, user.id, details);
      await this.logToDiscord(guild, embed);
    } catch (error) {
      logger.error('Erreur lors du logging de ticket:', error);
    }
  }

  async logMessageDelete(
    guild: Guild,
    author: User,
    content: string,
    channelName: string
  ): Promise<void> {
    try {
      const embed = new EmbedBuilder()
        .setColor('#F04747')
        .setTitle('🗑️ Message Supprimé')
        .addFields(
          { name: 'Auteur', value: author.tag, inline: true },
          { name: 'Salon', value: channelName, inline: true },
          { name: 'Contenu', value: content.substring(0, 1024), inline: false }
        )
        .setTimestamp();

      await this.logToDatabase(
        guild.id,
        'message',
        'delete',
        author.id,
        `Message supprimé: ${content.substring(0, 100)}`
      );

      await this.logToDiscord(guild, embed);
    } catch (error) {
      logger.error('Erreur lors du logging de suppression de message:', error);
    }
  }

  async logMessageEdit(
    guild: Guild,
    author: User,
    oldContent: string,
    newContent: string,
    channelName: string
  ): Promise<void> {
    try {
      const embed = new EmbedBuilder()
        .setColor('#FFA500')
        .setTitle('✏️ Message Édité')
        .addFields(
          { name: 'Auteur', value: author.tag, inline: true },
          { name: 'Salon', value: channelName, inline: true },
          { name: 'Ancien contenu', value: oldContent.substring(0, 512), inline: false },
          { name: 'Nouveau contenu', value: newContent.substring(0, 512), inline: false }
        )
        .setTimestamp();

      await this.logToDatabase(
        guild.id,
        'message',
        'edit',
        author.id,
        `Message édité dans #${channelName}`
      );

      await this.logToDiscord(guild, embed);
    } catch (error) {
      logger.error('Erreur lors du logging d\'édition de message:', error);
    }
  }

  async logCommandUsage(
    guild: Guild,
    user: User,
    commandName: string,
    args?: string
  ): Promise<void> {
    try {
      await this.logToDatabase(
        guild.id,
        'command',
        commandName,
        user.id,
        `Commande exécutée: /${commandName} ${args || ''}`,
        'info'
      );
    } catch (error) {
      logger.error('Erreur lors du logging de commande:', error);
    }
  }

  private getActionColor(action: string): number {
    const colors: Record<string, number> = {
      ban: 0xF04747,
      kick: 0xFFA500,
      warn: 0xFFD700,
      timeout: 0x5865F2,
      mute: 0x7289DA,
      unmute: 0x43B581,
      lock: 0xF04747,
      unlock: 0x43B581,
    };
    return colors[action] || 0x5865F2;
  }

  private getActionTitle(action: string): string {
    const titles: Record<string, string> = {
      ban: 'Utilisateur Banni',
      kick: 'Utilisateur Expulsé',
      warn: 'Avertissement',
      timeout: 'Timeout',
      mute: 'Muté',
      unmute: 'Démuté',
      lock: 'Salon Verrouillé',
      unlock: 'Salon Déverrouillé',
    };
    return titles[action] || action;
  }

  private formatDuration(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}j ${hours % 24}h`;
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m`;
    return `${seconds}s`;
  }

  async getLogs(guildId: string, type?: string, limit: number = 50) {
    try {
      return await this.prisma.log.findMany({
        where: {
          guildId,
          ...(type && { type }),
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
      });
    } catch (error) {
      logger.error('Erreur lors de la récupération des logs:', error);
      throw error;
    }
  }

  async getLogsStats(guildId: string) {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const totalLogs = await this.prisma.log.count({
        where: { guildId },
      });

      const logsToday = await this.prisma.log.count({
        where: {
          guildId,
          createdAt: { gte: today },
        },
      });

      const typeStats = await this.prisma.log.groupBy({
        by: ['type'],
        where: { guildId },
        _count: true,
      });

      return { totalLogs, logsToday, typeStats };
    } catch (error) {
      logger.error('Erreur lors de la récupération des statistiques des logs:', error);
      throw error;
    }
  }
}

export default new LoggingService();
