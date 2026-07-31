import { SlashCommandBuilder, CommandInteraction, EmbedBuilder } from 'discord.js';
import { ICommand } from '@/types/index.js';
import UserService from '@/services/user.js';

const command: ICommand = {
  data: new SlashCommandBuilder()
    .setName('profile')
    .setDescription('Affiche votre profil'),

  async execute(interaction: CommandInteraction) {
    try {
      await interaction.deferReply({ ephemeral: true });

      const userStats = await UserService.getUserStats(interaction.user.id);

      if (!userStats) {
        await interaction.editReply('❌ Profil non trouvé');
        return;
      }

      const embed = new EmbedBuilder()
        .setColor('#5865F2')
        .setTitle('👤 Mon Profil')
        .setThumbnail(interaction.user.displayAvatarURL())
        .addFields(
          { name: 'Nom d\'utilisateur', value: userStats.user.username, inline: true },
          { name: 'Email', value: userStats.user.email || 'Non configuré', inline: true },
          { name: 'Rôle', value: userStats.user.role, inline: true },
          { name: 'Premium', value: userStats.stats.isPremium ? '✅ Oui' : '❌ Non', inline: true },
          {
            name: 'Tickets',
            value: userStats.stats.ticketCount.toString(),
            inline: true,
          },
          {
            name: 'Commandes',
            value: userStats.stats.orderCount.toString(),
            inline: true,
          },
          {
            name: 'Avis',
            value: userStats.stats.reviewCount.toString(),
            inline: true,
          },
          {
            name: 'Avertissements',
            value: userStats.stats.warningCount.toString(),
            inline: true,
          }
        )
        .setFooter({ text: 'IDK Development © 2024' })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      await interaction.editReply('❌ Une erreur est survenue lors de la récupération de votre profil');
      throw error;
    }
  },
};

export default command;
