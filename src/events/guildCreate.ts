import { Guild, EmbedBuilder } from 'discord.js';
import { IBotClient } from '@/types/index.js';
import logger from '@/utils/logger.js';
import GuildService from '@/services/guild.js';

export default {
  name: 'guildCreate',
  async execute(client: IBotClient, guild: Guild) {
    try {
      logger.info(`Bot ajouté à la guilde: ${guild.name} (${guild.id})`);

      // Créer la guilde en base de données
      await GuildService.getOrCreateGuild(guild);

      // Envoyer un message de bienvenue au propriétaire
      const owner = await guild.fetchOwner();
      if (owner && owner.user.isDMable()) {
        const embed = new EmbedBuilder()
          .setColor('#5865F2')
          .setTitle('🎉 Merci d\'avoir ajouté IDK Development!')
          .setDescription('Le bot a été ajouté avec succès à votre serveur.')
          .addFields(
            { name: 'Commandes', value: 'Tapez `/help` pour voir la liste des commandes', inline: false },
            {
              name: 'Configuration',
              value: 'Accédez à votre dashboard pour configurer le bot',
              inline: false,
            },
            {
              name: 'Support',
              value: 'En cas de problème, créez un ticket avec `/ticket create`',
              inline: false,
            }
          )
          .setFooter({ text: 'IDK Development © 2024' })
          .setTimestamp();

        try {
          await owner.user.send({ embeds: [embed] });
        } catch (error) {
          logger.warn(`Impossible d'envoyer le message au propriétaire de ${guild.name}`);
        }
      }
    } catch (error) {
      logger.error('Erreur lors de la gestion de la création de guilde:', error);
    }
  },
};
