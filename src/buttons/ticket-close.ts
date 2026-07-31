import { ButtonInteraction, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { IButton } from '@/types/index.js';
import logger from '@/utils/logger.js';

const button: IButton = {
  customId: 'ticket_close',
  async execute(interaction: ButtonInteraction) {
    if (!interaction.guild || !interaction.channel) {
      await interaction.reply({ content: '❌ Cette action ne peut être effectuée que dans un serveur.', ephemeral: true });
      return;
    }

    // Vérifier les permissions
    if (!interaction.member?.permissions.has(PermissionFlagsBits.ManageChannels)) {
      await interaction.reply({
        content: '❌ Vous n\'avez pas les permissions nécessaires.',
        ephemeral: true,
      });
      return;
    }

    try {
      await interaction.deferReply();

      const embed = new EmbedBuilder()
        .setColor('#F04747')
        .setTitle('🔒 Ticket Fermé')
        .setDescription(`Ticket fermé par ${interaction.user.tag}`)
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });

      // Attendre 3 secondes avant de supprimer le salon
      setTimeout(async () => {
        try {
          await interaction.channel?.delete('Ticket fermé');
        } catch (error) {
          logger.error('Erreur lors de la suppression du salon:', error);
        }
      }, 3000);
    } catch (error) {
      logger.error('Erreur lors de la fermeture du ticket:', error);
      throw error;
    }
  },
};

export default button;
