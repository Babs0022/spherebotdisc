
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, PermissionFlagsBits, GuildMember } from 'discord.js';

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
        
        if (!target) {
            await interaction.reply({ content: "That user isn't in this server.", ephemeral: true });
            return;
        }

        if (target.id === interaction.user.id) {
            await interaction.reply({ content: "You can't kick yourself!", ephemeral: true });
            return;
        }

        if (!target.kickable) {
            await interaction.reply({ content: "I cannot kick that user. They may have a higher role than me or I lack permissions.", ephemeral: true });
            return;
        }

        const embed = new EmbedBuilder()
            .setColor(0xED4245) // Discord Red
            .setTitle('User Kicked')
            .setDescription(`**${target.user.tag}** has been kicked.`)
            .addFields(
                { name: 'Reason', value: reason },
                { name: 'Moderator', value: interaction.user.tag }
            )
            .setTimestamp();

        try {
            await target.kick(reason);
            await interaction.reply({ embeds: [embed] });
        } catch (error) {
            console.error("Error kicking member:", error);
            await interaction.reply({ content: "An error occurred while trying to kick the user.", ephemeral: true });
        }
    },
};
