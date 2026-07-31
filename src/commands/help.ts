import { SlashCommandBuilder, CommandInteraction, EmbedBuilder } from 'discord.js';
import { ICommand } from '@/types/index.js';

const command: ICommand = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Affiche l\'aide et la liste des commandes'),

  async execute(interaction: CommandInteraction) {
    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle('📚 Aide - IDK Development')
      .setDescription('Bienvenue sur le bot Discord premium d\'IDK Development!')
      .addFields(
        {
          name: '🎫 Système de Tickets',
          value: 'Utilisez `/ticket create` pour ouvrir un ticket d\'assistance',
          inline: false,
        },
        {
          name: '📊 Statistiques',
          value: 'Utilisez `/stats` pour voir les statistiques du serveur',
          inline: false,
        },
        {
          name: '💳 Boutique',
          value: 'Utilisez `/shop` pour accéder à la boutique en ligne',
          inline: false,
        },
        {
          name: '👤 Profil',
          value: 'Utilisez `/profile` pour voir votre profil',
          inline: false,
        },
        {
          name: '❓ Support',
          value: 'Utilisez `/support` pour obtenir de l\'aide',
          inline: false,
        }
      )
      .setFooter({ text: 'IDK Development © 2024' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};

export default command;
