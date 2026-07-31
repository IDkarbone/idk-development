import { SlashCommandBuilder, CommandInteraction, EmbedBuilder } from 'discord.js';
import { ICommand } from '@/types/index.js';
import { PrismaClient } from '@prisma/client';
import DatabaseService from '@/services/database.js';

const command: ICommand = {
  data: new SlashCommandBuilder()
    .setName('stats')
    .setDescription('Affiche les statistiques du serveur'),

  async execute(interaction: CommandInteraction) {
    if (!interaction.guild) {
      await interaction.reply({ content: '❌ Cette commande ne peut être utilisée que sur un serveur.', ephemeral: true });
      return;
    }

    await interaction.deferReply();

    try {
      const prisma = DatabaseService.getInstance();

      // Récupérer les statistiques
      const totalMembers = interaction.guild.memberCount;
      const totalTickets = await prisma.ticket.count({
        where: { guildId: interaction.guild.id },
      });
      const openTickets = await prisma.ticket.count({
        where: { guildId: interaction.guild.id, status: 'open' },
      });
      const totalOrders = await prisma.order.count();
      const totalRevenue = await prisma.order.aggregate({
        where: { status: 'completed' },
        _sum: { totalAmount: true },
      });

      const userStats = await prisma.user.count();
      const premiumUsers = await prisma.user.count({
        where: { isPremium: true },
      });

      // Créer l'embed
      const statsEmbed = new EmbedBuilder()
        .setColor('#5865F2')
        .setTitle('📊 Statistiques - IDK Development')
        .setThumbnail(interaction.guild.iconURL() || null)
        .addFields(
          {
            name: '👥 Serveur',
            value: `Membres: **${totalMembers}**`,
            inline: true,
          },
          {
            name: '🎫 Tickets',
            value: `Total: **${totalTickets}**\nOuvert: **${openTickets}**`,
            inline: true,
          },
          {
            name: '💳 Commandes',
            value: `Total: **${totalOrders}**\nRevenu: **${(totalRevenue._sum.totalAmount || 0).toFixed(2)}€**`,
            inline: true,
          },
          {
            name: '👤 Utilisateurs',
            value: `Total: **${userStats}**\nPremium: **${premiumUsers}**`,
            inline: true,
          }
        )
        .setFooter({ text: 'IDK Development © 2024' })
        .setTimestamp();

      await interaction.editReply({ embeds: [statsEmbed] });
    } catch (error) {
      await interaction.editReply({
        content: '❌ Une erreur est survenue lors de la récupération des statistiques.',
      });
      throw error;
    }
  },
};

export default command;
