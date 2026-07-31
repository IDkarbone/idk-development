import { SlashCommandBuilder, CommandInteraction, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } from 'discord.js';
import { ICommand } from '@/types/index.js';
import TicketService from '@/services/ticket.js';
import UserService from '@/services/user.js';

const command: ICommand = {
  data: new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Gestion des tickets')
    .addSubcommand((sub) =>
      sub
        .setName('create')
        .setDescription('Créer un nouveau ticket')
        .addStringOption((opt) =>
          opt
            .setName('category')
            .setDescription('Catégorie du ticket')
            .setRequired(true)
            .addChoices(
              { name: 'Développement FiveM', value: 'fivem_development' },
              { name: 'Développement Web', value: 'web_development' },
              { name: 'Support', value: 'support' },
              { name: 'Facture Tebex', value: 'tebex_invoice' },
              { name: 'Question', value: 'question' },
              { name: 'Bug', value: 'bug' },
              { name: 'Recrutement', value: 'recruitment' },
              { name: 'Partenariat', value: 'partnership' },
              { name: 'Signalement', value: 'report' }
            )
        )
        .addStringOption((opt) =>
          opt
            .setName('subject')
            .setDescription('Sujet du ticket')
            .setRequired(true)
            .setMaxLength(100)
        )
    ),

  async execute(interaction: CommandInteraction) {
    if (!interaction.guild) {
      await interaction.reply({ content: '❌ Cette commande ne peut être utilisée que sur un serveur.', ephemeral: true });
      return;
    }

    const subcommand = interaction.options.getSubcommand();

    if (subcommand === 'create') {
      const category = interaction.options.getString('category', true);
      const subject = interaction.options.getString('subject', true);

      // Créer une modale pour obtenir plus de détails
      const modal = new ModalBuilder()
        .setCustomId(`ticket_modal_${Date.now()}`)
        .setTitle('Créer un ticket');

      const descriptionInput = new TextInputBuilder()
        .setCustomId('ticket_description')
        .setLabel('Description du problème')
        .setStyle(TextInputStyle.Paragraph)
        .setRequired(true)
        .setMinLength(10)
        .setMaxLength(4000);

      const priorityInput = new TextInputBuilder()
        .setCustomId('ticket_priority')
        .setLabel('Priorité (low/normal/high/urgent)')
        .setStyle(TextInputStyle.Short)
        .setRequired(false)
        .setValue('normal');

      const row1 = new ActionRowBuilder<TextInputBuilder>().addComponents(descriptionInput);
      const row2 = new ActionRowBuilder<TextInputBuilder>().addComponents(priorityInput);

      modal.addComponents(row1, row2);

      await interaction.showModal(modal);

      // Attendre la soumission du modale
      const submitted = await interaction.awaitModalSubmit({ time: 15 * 60 * 1000 }).catch(() => null);

      if (!submitted) {
        return;
      }

      try {
        await submitted.deferReply({ ephemeral: true });

        // Créer l'utilisateur s'il n'existe pas
        await UserService.getOrCreateUser(interaction.user);

        // Créer le ticket
        const priority = (submitted.fields.getTextInputValue('ticket_priority') || 'normal') as any;
        const description = submitted.fields.getTextInputValue('ticket_description');

        const { ticket, channel } = await TicketService.createTicket(
          interaction.guild,
          interaction.user,
          category as any,
          subject,
          description,
          priority
        );

        const successEmbed = new EmbedBuilder()
          .setColor('#43B581')
          .setTitle('✅ Ticket créé avec succès')
          .setDescription(`Votre ticket a été créé: ${channel}`)
          .addFields(
            { name: 'ID Ticket', value: ticket.ticketId, inline: true },
            { name: 'Catégorie', value: category, inline: true },
            { name: 'Priorité', value: priority, inline: true }
          )
          .setTimestamp();

        await submitted.editReply({ embeds: [successEmbed] });

        // Envoyer un message dans le ticket
        const ticketEmbed = new EmbedBuilder()
          .setColor('#5865F2')
          .setTitle('🎫 Nouveau Ticket')
          .addFields(
            { name: 'ID Ticket', value: ticket.ticketId, inline: true },
            { name: 'Utilisateur', value: `${interaction.user.tag} (${interaction.user.id})`, inline: true },
            { name: 'Catégorie', value: category, inline: true },
            { name: 'Sujet', value: subject, inline: false },
            { name: 'Description', value: description, inline: false }
          )
          .setFooter({ text: 'IDK Development Ticket System' })
          .setTimestamp();

        const actionRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
          new ButtonBuilder()
            .setCustomId('ticket_close')
            .setLabel('Fermer')
            .setStyle(ButtonStyle.Danger)
            .setEmoji('🔒'),
          new ButtonBuilder()
            .setCustomId('ticket_lock')
            .setLabel('Verrouiller')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('🔐'),
          new ButtonBuilder()
            .setCustomId('ticket_transcript')
            .setLabel('Transcript')
            .setStyle(ButtonStyle.Primary)
            .setEmoji('📄')
        );

        await channel.send({ embeds: [ticketEmbed], components: [actionRow] });
      } catch (error) {
        await submitted.editReply({
          content: '❌ Une erreur est survenue lors de la création du ticket.',
        });
        throw error;
      }
    }
  },
};

export default command;
