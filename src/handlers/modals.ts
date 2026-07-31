import { promises as fs } from 'fs';
import path from 'path';
import { IBotClient, IModal } from '@/types/index.js';
import logger from '@/utils/logger.js';

export async function loadModals(client: IBotClient): Promise<void> {
  try {
    const modalsPath = path.join(process.cwd(), 'dist', 'modals');
    const modalFiles = await fs.readdir(modalsPath);

    for (const file of modalFiles) {
      if (!file.endsWith('.js')) continue;

      const filePath = path.join(modalsPath, file);
      const { default: modal } = await import(`file://${filePath}`);

      if (!modal.customId || !modal.execute) {
        logger.warn(`La modale ${file} n'a pas une structure valide`);
        continue;
      }

      client.modals.set(modal.customId, modal);
      logger.info(`✅ Modale chargée: ${modal.customId}`);
    }
  } catch (error) {
    logger.error('Erreur lors du chargement des modales:', error);
    throw error;
  }
}
