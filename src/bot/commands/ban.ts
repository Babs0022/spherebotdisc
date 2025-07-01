
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, PermissionFlagsBits, GuildMember } from 'discord.js';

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
        
        if (targetUser.id === interaction.user.id) {
            await interaction.reply({ content: "You can't ban yourself!", ephemeral: true });
            return;
        }
        
        const targetMember = await interaction.guild!.members.fetch(targetUser.id).catch(() => null) as GuildMember | null;

        if (targetMember && !targetMember.bannable) {
            await interaction.reply({ content: "I cannot ban that user. They may have a higher role than me or I lack permissions.", ephemeral: true });
            return;
        }

        const embed = new EmbedBuilder()
            .setColor(0xED4245) // Discord Red
            .setTitle('User Banned')
            .setDescription(`**${targetUser.tag}** has been banned.`)
            .addFields(
                { name: 'Reason', value: reason },
                { name: 'Moderator', value: interaction.user.tag }
            )
            .setTimestamp();

        try {
            await interaction.guild!.members.ban(targetUser, { reason });
            await interaction.reply({ embeds: [embed] });
        } catch (error) {
            console.error("Error banning member:", error);
            await interaction.reply({ content: "An error occurred while trying to ban the user.", ephemeral: true });
        }
    },
};
