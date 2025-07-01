
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, PermissionFlagsBits, GuildMember } from 'discord.js';
import { logModerationAction } from '../utils/modlog';

export default {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Kicks a member from the server.')
        .addUserOption(option => 
            option.setName('target')
                .setDescription('The member to kick.')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('reason')
                .setDescription('The reason for kicking the member.')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
        .setDMPermission(false),

    async execute(interaction: ChatInputCommandInteraction) {
        const target = interaction.options.getMember('target') as GuildMember;
        const reason = interaction.options.getString('reason') ?? 'No reason provided';
        
        await interaction.deferReply({ ephemeral: true });

        if (!target) {
            await interaction.editReply({ content: "That user isn't in this server." });
            return;
        }

        if (target.id === interaction.user.id) {
            await interaction.editReply({ content: "You can't kick yourself!" });
            return;
        }

        if (!target.kickable) {
            await interaction.editReply({ content: "I cannot kick that user. They may have a higher role than me or I lack permissions." });
            return;
        }

        const embed = new EmbedBuilder()
            .setColor(0xFFA500) // Orange
            .setTitle('User Kicked')
            .setDescription(`**${target.user.tag}** has been kicked from the server.`)
            .addFields(
                { name: 'Reason', value: reason },
            )
            .setTimestamp();

        try {
            await target.kick(reason);
            await interaction.editReply({ content: `Successfully kicked ${target.user.tag}.`, embeds: [embed] });

            // Send log to mod-log channel
            await logModerationAction(interaction, {
                action: 'Kick',
                target: target.user,
                reason: reason,
                color: 0xFFA500,
            });

        } catch (error) {
            console.error("Error kicking member:", error);
            await interaction.editReply({ content: "An error occurred while trying to kick the user." });
        }
    },
};
