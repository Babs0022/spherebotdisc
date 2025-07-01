
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, PermissionFlagsBits, GuildMember } from 'discord.js';
import { logModerationAction } from '../utils/modlog';

export default {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Bans a member from the server.')
        .addUserOption(option => 
            option.setName('target')
                .setDescription('The member to ban.')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('reason')
                .setDescription('The reason for banning the member.')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
        .setDMPermission(false),

    async execute(interaction: ChatInputCommandInteraction) {
        const targetUser = interaction.options.getUser('target', true);
        const reason = interaction.options.getString('reason') ?? 'No reason provided';
        
        await interaction.deferReply({ ephemeral: true });

        if (targetUser.id === interaction.user.id) {
            await interaction.editReply({ content: "You can't ban yourself!" });
            return;
        }
        
        const targetMember = await interaction.guild!.members.fetch(targetUser.id).catch(() => null) as GuildMember | null;

        if (targetMember && !targetMember.bannable) {
            await interaction.editReply({ content: "I cannot ban that user. They may have a higher role than me or I lack permissions." });
            return;
        }

        const embed = new EmbedBuilder()
            .setColor(0xED4245) // Discord Red
            .setTitle('User Banned')
            .setDescription(`**${targetUser.tag}** has been banned from the server.`)
            .addFields(
                { name: 'Reason', value: reason },
            )
            .setTimestamp();

        try {
            await interaction.guild!.members.ban(targetUser, { reason });
            await interaction.editReply({ content: `Successfully banned ${targetUser.tag}.`, embeds: [embed] });
            
            // Send log to mod-log channel
            await logModerationAction(interaction, {
                action: 'Ban',
                target: targetUser,
                reason: reason,
                color: 0xED4245,
            });

        } catch (error) {
            console.error("Error banning member:", error);
            await interaction.editReply({ content: "An error occurred while trying to ban the user." });
        }
    },
};
