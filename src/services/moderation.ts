import { Guild, User, GuildMember } from 'discord.js';
import { PrismaClient } from '@prisma/client';
import logger from '@/utils/logger.js';
import DatabaseService from './database.js';
import LoggingService from './logging.js';

class ModerationService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = DatabaseService.getInstance();
  }

  async banUser(guild: Guild, user: User, reason?: string, moderator?: User): Promise<void> {
    try {
      await guild.members.ban(user.id, { reason });

      if (moderator) {
        await LoggingService.logModeration(guild, 'ban', user, moderator, reason);
      }

      // Ajouter à la base de données
      await this.prisma.warning.create({
        data: {
          userId: user.id,
          guildId: guild.id,
          reason: reason || 'Banni',
          moderator: moderator?.id || 'Système',
          warnCount: 0,
        },
      });

      logger.info(`${user.tag} a été banni du serveur ${guild.name}`);
    } catch (error) {
      logger.error('Erreur lors du ban:', error);
      throw error;
    }
  }

  async kickUser(guild: Guild, user: User, reason?: string, moderator?: User): Promise<void> {
    try {
      const member = await guild.members.fetch(user.id);
      await member.kick(reason);

      if (moderator) {
        await LoggingService.logModeration(guild, 'kick', user, moderator, reason);
      }

      logger.info(`${user.tag} a été expulsé du serveur ${guild.name}`);
    } catch (error) {
      logger.error('Erreur lors du kick:', error);
      throw error;
    }
  }

  async warnUser(guild: Guild, user: User, reason?: string, moderator?: User): Promise<number> {
    try {
      const existing = await this.prisma.warning.findFirst({
        where: {
          userId: user.id,
          guildId: guild.id,
        },
        orderBy: { createdAt: 'desc' },
      });

      const warnCount = (existing?.warnCount || 0) + 1;

      await this.prisma.warning.create({
        data: {
          userId: user.id,
          guildId: guild.id,
          reason: reason || 'Avertissement',
          moderator: moderator?.id || 'Système',
          warnCount,
        },
      });

      if (moderator) {
        await LoggingService.logModeration(guild, 'warn', user, moderator, reason);
      }

      logger.info(`${user.tag} a reçu un avertissement (${warnCount})`);

      // Auto-ban après 5 avertissements
      if (warnCount >= 5) {
        await this.banUser(guild, user, 'Trop d\'avertissements', moderator);
      }

      return warnCount;
    } catch (error) {
      logger.error('Erreur lors de l\'avertissement:', error);
      throw error;
    }
  }

  async timeoutUser(
    guild: Guild,
    member: GuildMember,
    duration: number,
    reason?: string,
    moderator?: User
  ): Promise<void> {
    try {
      await member.timeout(duration, reason);

      if (moderator) {
        await LoggingService.logModeration(guild, 'timeout', member.user, moderator, reason, duration / 1000);
      }

      logger.info(`${member.user.tag} a été mis en timeout pour ${duration}ms`);
    } catch (error) {
      logger.error('Erreur lors du timeout:', error);
      throw error;
    }
  }

  async muteUser(guild: Guild, member: GuildMember, reason?: string, moderator?: User): Promise<void> {
    try {
      const config = await this.prisma.guildConfig.findUnique({
        where: { guildId: guild.id },
      });

      if (!config?.muteRoleId) {
        throw new Error('Rôle mute non configuré');
      }

      await member.roles.add(config.muteRoleId, reason);

      if (moderator) {
        await LoggingService.logModeration(guild, 'mute', member.user, moderator, reason);
      }

      logger.info(`${member.user.tag} a été rendu muet`);
    } catch (error) {
      logger.error('Erreur lors du mute:', error);
      throw error;
    }
  }

  async unmuteUser(guild: Guild, member: GuildMember, reason?: string, moderator?: User): Promise<void> {
    try {
      const config = await this.prisma.guildConfig.findUnique({
        where: { guildId: guild.id },
      });

      if (!config?.muteRoleId) {
        throw new Error('Rôle mute non configuré');
      }

      await member.roles.remove(config.muteRoleId, reason);

      if (moderator) {
        await LoggingService.logModeration(guild, 'unmute', member.user, moderator, reason);
      }

      logger.info(`${member.user.tag} a été démuté`);
    } catch (error) {
      logger.error('Erreur lors du unmute:', error);
      throw error;
    }
  }

  async lockChannel(guild: Guild, channelId: string, reason?: string, moderator?: User): Promise<void> {
    try {
      const channel = await guild.channels.fetch(channelId);
      if (!channel) throw new Error('Salon non trouvé');

      await channel.permissionOverwrites.edit(guild.id, {
        SendMessages: false,
      });

      if (moderator) {
        const dummyUser = new User(guild.client, { id: guild.id, username: 'Guild' });
        await LoggingService.logModeration(guild, 'lock', dummyUser, moderator, reason);
      }

      logger.info(`Salon ${channelId} verrouillé`);
    } catch (error) {
      logger.error('Erreur lors du verrouillage:', error);
      throw error;
    }
  }

  async unlockChannel(guild: Guild, channelId: string, reason?: string, moderator?: User): Promise<void> {
    try {
      const channel = await guild.channels.fetch(channelId);
      if (!channel) throw new Error('Salon non trouvé');

      await channel.permissionOverwrites.edit(guild.id, {
        SendMessages: null,
      });

      if (moderator) {
        const dummyUser = new User(guild.client, { id: guild.id, username: 'Guild' });
        await LoggingService.logModeration(guild, 'unlock', dummyUser, moderator, reason);
      }

      logger.info(`Salon ${channelId} déverrouillé`);
    } catch (error) {
      logger.error('Erreur lors du déverrouillage:', error);
      throw error;
    }
  }

  async getUserWarnings(guildId: string, userId: string) {
    try {
      return await this.prisma.warning.findMany({
        where: { guildId, userId },
        orderBy: { createdAt: 'desc' },
      });
    } catch (error) {
      logger.error('Erreur lors de la récupération des avertissements:', error);
      throw error;
    }
  }

  async clearWarnings(guildId: string, userId: string): Promise<void> {
    try {
      await this.prisma.warning.deleteMany({
        where: { guildId, userId },
      });

      logger.info(`Avertissements de ${userId} supprimés`);
    } catch (error) {
      logger.error('Erreur lors de la suppression des avertissements:', error);
      throw error;
    }
  }
}

export default new ModerationService();
