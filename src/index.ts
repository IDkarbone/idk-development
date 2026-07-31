import { Client, Collection, GatewayIntentBits, Partials } from 'discord.js';
import { IBotClient } from '@/types/index.js';
import logger from '@/utils/logger.js';
import config from '@/config/index.js';
import DatabaseService from '@/services/database.js';
import { loadEvents } from '@/handlers/events.js';
import { loadCommands } from '@/handlers/commands.js';
import { loadButtons } from '@/handlers/buttons.js';
import { loadSelectMenus } from '@/handlers/selectMenus.js';
import { loadModals } from '@/handlers/modals.js';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.GuildEmojisAndStickers,
    GatewayIntentBits.GuildIntegrations,
    GatewayIntentBits.GuildWebhooks,
    GatewayIntentBits.GuildInvites,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.DirectMessageReactions,
    GatewayIntentBits.MessageContent,
  ],
  partials: [
    Partials.Channel,
    Partials.Message,
    Partials.Reaction,
    Partials.User,
    Partials.GuildMember,
  ],
}) as IBotClient;

// Initialiser les collections
client.commands = new Collection();
client.buttons = new Collection();
client.selectMenus = new Collection();
client.modals = new Collection();
client.cooldowns = new Collection();

async function start() {
  try {
    logger.info('🚀 Démarrage du bot IDK Development...');

    // Connecter la base de données
    await DatabaseService.connect();

    // Charger les événements
    logger.info('📥 Chargement des événements...');
    await loadEvents(client);

    // Charger les commandes
    logger.info('📥 Chargement des commandes...');
    await loadCommands(client);

    // Charger les boutons
    logger.info('📥 Chargement des boutons...');
    await loadButtons(client);

    // Charger les menus déroulants
    logger.info('📥 Chargement des menus déroulants...');
    await loadSelectMenus(client);

    // Charger les modales
    logger.info('📥 Chargement des modales...');
    await loadModals(client);

    // Connecter le bot
    logger.info('🔗 Connexion à Discord...');
    await client.login(config.discord.token);

    // Gérer les arrêts gracieux
    process.on('SIGINT', async () => {
      logger.info('🛑 Arrêt du bot...');
      await DatabaseService.disconnect();
      await client.destroy();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      logger.info('🛑 Arrêt du bot...');
      await DatabaseService.disconnect();
      await client.destroy();
      process.exit(0);
    });
  } catch (error) {
    logger.error('Erreur critique lors du démarrage du bot:', error);
    process.exit(1);
  }
}

start();

export default client;
