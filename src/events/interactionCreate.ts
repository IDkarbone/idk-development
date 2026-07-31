import { CommandInteraction, ButtonInteraction, SelectMenuInteraction, ModalSubmitInteraction, EmbedBuilder } from 'discord.js';
import { IBotClient } from '@/types/index.js';
import logger from '@/utils/logger.js';
import LoggingService from '@/services/logging.js';

const COOLDOWN_TIME = 3000; // 3 secondes par défaut

export default {
  name: 'interactionCreate',
  async execute(client: IBotClient, interaction: any) {
    try {
      // Gérer les commandes slash
      if (interaction.isChatInputCommand()) {
        await handleCommand(client, interaction);
      }
      // Gérer les boutons
      else if (interaction.isButton()) {
        await handleButton(client, interaction);
      }
      // Gérer les menus déroulants
      else if (interaction.isStringSelectMenu()) {
        await handleSelectMenu(client, interaction);
      }
      // Gérer les modales
      else if (interaction.isModalSubmit()) {
        await handleModal(client, interaction);
      }
    } catch (error) {
      logger.error('Erreur lors de la gestion de l\'interaction:', error);
      
      if (!interaction.replied) {
        try {
          await interaction.reply({
            content: '❌ Une erreur est survenue lors du traitement de votre action.',
            ephemeral: true,
          });
        } catch (replyError) {
          logger.error('Erreur lors de la réponse à l\'interaction:', replyError);
        }
      }
    }
  },
};

async function handleCommand(client: IBotClient, interaction: CommandInteraction): Promise<void> {
  const command = client.commands.get(interaction.commandName);

  if (!command) {
    await interaction.reply({
      content: '❌ Commande non trouvée.',
      ephemeral: true,
    });
    return;
  }

  // Vérifier le cooldown
  const cooldowns = client.cooldowns;
  if (!cooldowns.has(command.data.name)) {
    cooldowns.set(command.data.name, new Map());
  }

  const now = Date.now();
  const timestamps = cooldowns.get(command.data.name)!;
  const cooldownAmount = (command.cooldown || 3) * 1000;

  if (timestamps.has(interaction.user.id)) {
    const expirationTime = timestamps.get(interaction.user.id)! + cooldownAmount;
    if (now < expirationTime) {
      const timeLeft = (expirationTime - now) / 1000;
      await interaction.reply({
        content: `⏱️ Veuillez attendre ${timeLeft.toFixed(1)} secondes avant d'utiliser cette commande à nouveau.`,
        ephemeral: true,
      });
      return;
    }
  }

  timestamps.set(interaction.user.id, now);
  setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);

  // Exécuter la commande
  try {
    await command.execute(interaction);

    // Logger l'utilisation de la commande
    if (interaction.guild) {
      await LoggingService.logCommandUsage(
        interaction.guild,
        interaction.user,
        interaction.commandName,
        JSON.stringify(interaction.options.data)
      );
    }
  } catch (error) {
    logger.error(`Erreur lors de l'exécution de la commande ${interaction.commandName}:`, error);

    const errorEmbed = new EmbedBuilder()
      .setColor('#FF0000')
      .setTitle('❌ Erreur lors de l\'exécution')
      .setDescription('Une erreur est survenue lors de l\'exécution de la commande.')
      .setTimestamp();

    if (!interaction.replied) {
      await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
    } else {
      await interaction.editReply({ embeds: [errorEmbed] });
    }
  }
}

async function handleButton(client: IBotClient, interaction: ButtonInteraction): Promise<void> {
  const button = client.buttons.get(interaction.customId);

  if (!button) {
    await interaction.reply({
      content: '❌ Bouton non trouvé.',
      ephemeral: true,
    });
    return;
  }

  try {
    await button.execute(interaction);
  } catch (error) {
    logger.error(`Erreur lors de l'exécution du bouton ${interaction.customId}:`, error);

    const errorEmbed = new EmbedBuilder()
      .setColor('#FF0000')
      .setTitle('❌ Erreur lors de l\'exécution')
      .setDescription('Une erreur est survenue lors de l\'exécution du bouton.')
      .setTimestamp();

    if (!interaction.replied) {
      await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
    } else {
      await interaction.editReply({ embeds: [errorEmbed] });
    }
  }
}

async function handleSelectMenu(client: IBotClient, interaction: SelectMenuInteraction): Promise<void> {
  const selectMenu = client.selectMenus.get(interaction.customId);

  if (!selectMenu) {
    await interaction.reply({
      content: '❌ Menu non trouvé.',
      ephemeral: true,
    });
    return;
  }

  try {
    await selectMenu.execute(interaction);
  } catch (error) {
    logger.error(`Erreur lors de l'exécution du menu ${interaction.customId}:`, error);

    const errorEmbed = new EmbedBuilder()
      .setColor('#FF0000')
      .setTitle('❌ Erreur lors de l\'exécution')
      .setDescription('Une erreur est survenue lors de l\'exécution du menu.')
      .setTimestamp();

    if (!interaction.replied) {
      await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
    } else {
      await interaction.editReply({ embeds: [errorEmbed] });
    }
  }
}

async function handleModal(client: IBotClient, interaction: ModalSubmitInteraction): Promise<void> {
  const modal = client.modals.get(interaction.customId);

  if (!modal) {
    await interaction.reply({
      content: '❌ Modale non trouvée.',
      ephemeral: true,
    });
    return;
  }

  try {
    await modal.execute(interaction);
  } catch (error) {
    logger.error(`Erreur lors de l'exécution de la modale ${interaction.customId}:`, error);

    const errorEmbed = new EmbedBuilder()
      .setColor('#FF0000')
      .setTitle('❌ Erreur lors de l\'exécution')
      .setDescription('Une erreur est survenue lors de l\'exécution de la modale.')
      .setTimestamp();

    if (!interaction.replied) {
      await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
    } else {
      await interaction.editReply({ embeds: [errorEmbed] });
    }
  }
}
