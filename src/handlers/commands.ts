import { promises as fs } from 'fs';
import path from 'path';
import { IBotClient, ICommand } from '@/types/index.js';
import logger from '@/utils/logger.js';
import CommandService from '@/services/command.js';

export async function loadCommands(client: IBotClient): Promise<void> {
  try {
    const commandsPath = path.join(process.cwd(), 'dist', 'commands');
    const commandFiles = await fs.readdir(commandsPath);

    const commands: ICommand[] = [];

    for (const file of commandFiles) {
      if (!file.endsWith('.js')) continue;

      const filePath = path.join(commandsPath, file);
      const { default: command } = await import(`file://${filePath}`);

      if (!command.data || !command.execute) {
        logger.warn(`La commande ${file} n'a pas une structure valide`);
        continue;
      }

      client.commands.set(command.data.name, command);
      commands.push(command);
      logger.info(`✅ Commande chargée: /${command.data.name}`);
    }

    // Enregistrer les commandes auprès de Discord
    if (commands.length > 0) {
      const commandData = commands.map((cmd) => cmd.data.toJSON());
      await CommandService.registerCommands(commandData);
    }
  } catch (error) {
    logger.error('Erreur lors du chargement des commandes:', error);
    throw error;
  }
}
