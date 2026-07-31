import { ActivityType } from 'discord.js';
import { IBotClient } from '@/types/index.js';
import logger from '@/utils/logger.js';

export default {
  name: 'ready',
  once: true,
  async execute(client: IBotClient) {
    logger.info(`✅ Bot connecté en tant que ${client.user?.tag}`);

    // Définir l'activité du bot
    client.user?.setActivity({
      name: '/help | IDK Development',
      type: ActivityType.Watching,
    });

    logger.info(`✅ ${client.commands.size} commandes chargées`);
    logger.info(`✅ ${client.buttons.size} boutons chargés`);
    logger.info(`✅ ${client.selectMenus.size} menus chargés`);
    logger.info(`✅ ${client.modals.size} modales chargées`);
  },
};
