
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, PermissionFlagsBits, GuildMember, User } from 'discord.js';
import { logModerationAction } from '../utils/modlog';

export default {
    data: new SlashCommandBuilder()
        .setName('warn')
        .setDescription('Issues a formal warning to a member.')
        .addUserOption(option => 
            option.setName('target')
                .setDescription('The member to warn.')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('reason')
                .setDescription('The reason for the warning.')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .setDMPermission(false),

    async execute(interaction: ChatInputCommandInteraction) {
        const targetUser = interaction.options.getUser('target', true) as User;
        const reason = interaction.options.getString('reason', true);
        
        await interaction.deferReply({ ephemeral: true });

        const targetMember = await interaction.guild!.members.fetch(targetUser.id).catch(() => null) as GuildMember | null;

        if (!targetMember) {
            await interaction.editReply({ content: "That user isn't in this server." });
            return;
        }

        const dmEmbed = new EmbedBuilder()
            .setColor(0xFFEB3B) // Yellow
            .setTitle('You Have Received a Warning')
            .setDescription(`You have been warned in **${interaction.guild!.name}**.`)
            .addFields({ name: 'Reason', value: reason })
            .setTimestamp()
            .setFooter({ text: `This is an official warning.` });

        try {
            await targetUser.send({ embeds: [dmEmbed] });
        } catch (error) {
            console.warn(`Could not send DM to ${targetUser.tag}. They may have DMs disabled.`);
            await interaction.editReply({ content: `I couldn't DM the user, but the warning has been issued and logged.` });
        }

        await interaction.editReply({ content: `Successfully warned **${targetUser.tag}**. The warning has been logged.` });
        
        await logModerationAction(interaction, {
            action: 'Warn',
            target: targetUser,
            reason: reason,
            color: 0xFFEB3B, // Yellow
        });
    },
};
