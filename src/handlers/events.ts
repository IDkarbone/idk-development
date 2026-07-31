import { promises as fs } from 'fs';
import path from 'path';
import { IBotClient } from '@/types/index.js';
import logger from '@/utils/logger.js';

export async function loadEvents(client: IBotClient): Promise<void> {
  try {
    const eventsPath = path.join(process.cwd(), 'dist', 'events');
    const eventFiles = await fs.readdir(eventsPath);

    for (const file of eventFiles) {
      if (!file.endsWith('.js')) continue;

      const filePath = path.join(eventsPath, file);
      const { default: event } = await import(`file://${filePath}`);

      if (!event.name || !event.execute) {
        logger.warn(`L'événement ${file} n'a pas une structure valide`);
        continue;
      }

      if (event.once) {
        client.once(event.name, (...args) => event.execute(client, ...args));
      } else {
        client.on(event.name, (...args) => event.execute(client, ...args));
      }

      logger.info(`✅ Événement chargé: ${event.name}`);
    }
  } catch (error) {
    logger.error('Erreur lors du chargement des événements:', error);
    throw error;
  }
}
