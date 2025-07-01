
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, User } from 'discord.js';
import * as levelingService from '../services/leveling-service';

export default {
    data: new SlashCommandBuilder()
        .setName('rank')
        .setDescription('Displays your or another user\'s server rank and XP.')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('The user to check the rank of.')
                .setRequired(false))
        .setDMPermission(false),

    async execute(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply();

        const targetUser = interaction.options.getUser('user') || interaction.user;

        if (targetUser.bot) {
            await interaction.editReply("Bots don't have ranks!");
            return;
        }

        const userData = await levelingService.getUserData(targetUser.id);
        const xpForNextLevel = levelingService.calculateXpForLevel(userData.level + 1);
        
        const rank = await levelingService.getUserRank(targetUser.id);

        const embed = new EmbedBuilder()
            .setColor(0x5865F2)
            .setAuthor({ name: `${targetUser.username}'s Rank`, iconURL: targetUser.displayAvatarURL()! })
            .setThumbnail(targetUser.displayAvatarURL())
            .addFields(
                { name: 'Rank', value: `#${rank}`, inline: true },
                { name: 'Level', value: `${userData.level}`, inline: true },
                { name: 'XP', value: `${userData.xp} / ${xpForNextLevel}`, inline: true },
            )
            .setFooter({ text: 'XP is gained by sending messages in the server.'});

        await interaction.editReply({ embeds: [embed] });
    },
};
