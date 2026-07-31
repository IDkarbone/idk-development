import { promises as fs } from 'fs';
import path from 'path';
import { IBotClient, IButton } from '@/types/index.js';
import logger from '@/utils/logger.js';

export async function loadButtons(client: IBotClient): Promise<void> {
  try {
    const buttonsPath = path.join(process.cwd(), 'dist', 'buttons');
    const buttonFiles = await fs.readdir(buttonsPath);

    for (const file of buttonFiles) {
      if (!file.endsWith('.js')) continue;

      const filePath = path.join(buttonsPath, file);
      const { default: button } = await import(`file://${filePath}`);

      if (!button.customId || !button.execute) {
        logger.warn(`Le bouton ${file} n'a pas une structure valide`);
        continue;
      }

      client.buttons.set(button.customId, button);
      logger.info(`✅ Bouton chargé: ${button.customId}`);
    }
  } catch (error) {
    logger.error('Erreur lors du chargement des boutons:', error);
    throw error;
  }
}
