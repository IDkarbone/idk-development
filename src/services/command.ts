import { REST, Routes } from '@discordjs/rest';
import { RESTPostAPIChatInputApplicationCommandsJSONBody } from 'discord-api-types/v10';
import logger from '@/utils/logger.js';
import config from '@/config/index.js';

class CommandService {
  private rest: REST;

  constructor() {
    this.rest = new REST({ version: '10' }).setToken(config.discord.token);
  }

  async registerCommands(commands: RESTPostAPIChatInputApplicationCommandsJSONBody[]): Promise<void> {
    try {
      logger.info(`Enregistrement de ${commands.length} commandes...`);

      await this.rest.put(
        Routes.applicationGuildCommands(config.discord.clientId, config.discord.guildId),
        { body: commands }
      );

      logger.info(`✅ ${commands.length} commandes enregistrées avec succès`);
    } catch (error) {
      logger.error('Erreur lors de l\'enregistrement des commandes:', error);
      throw error;
    }
  }

  async deleteCommand(commandId: string): Promise<void> {
    try {
      await this.rest.delete(
        Routes.applicationGuildCommand(config.discord.clientId, config.discord.guildId, commandId)
      );

      logger.info(`Commande supprimée: ${commandId}`);
    } catch (error) {
      logger.error('Erreur lors de la suppression de la commande:', error);
      throw error;
    }
  }

  async getGuildCommands() {
    try {
      return await this.rest.get(
        Routes.applicationGuildCommands(config.discord.clientId, config.discord.guildId)
      );
    } catch (error) {
      logger.error('Erreur lors de la récupération des commandes:', error);
      throw error;
    }
  }
}

export default new CommandService();
