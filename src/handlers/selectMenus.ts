import { promises as fs } from 'fs';
import path from 'path';
import { IBotClient, ISelectMenu } from '@/types/index.js';
import logger from '@/utils/logger.js';

export async function loadSelectMenus(client: IBotClient): Promise<void> {
  try {
    const selectMenusPath = path.join(process.cwd(), 'dist', 'selectMenus');
    const selectMenuFiles = await fs.readdir(selectMenusPath);

    for (const file of selectMenuFiles) {
      if (!file.endsWith('.js')) continue;

      const filePath = path.join(selectMenusPath, file);
      const { default: selectMenu } = await import(`file://${filePath}`);

      if (!selectMenu.customId || !selectMenu.execute) {
        logger.warn(`Le menu ${file} n'a pas une structure valide`);
        continue;
      }

      client.selectMenus.set(selectMenu.customId, selectMenu);
      logger.info(`✅ Menu chargé: ${selectMenu.customId}`);
    }
  } catch (error) {
    logger.error('Erreur lors du chargement des menus:', error);
    throw error;
  }
}
