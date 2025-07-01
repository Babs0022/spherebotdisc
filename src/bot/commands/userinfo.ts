import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, GuildMember } from 'discord.js';

export default {
    data: new SlashCommandBuilder()
        .setName('userinfo')
        .setDescription('Provides information about a server member.')
        .addUserOption(option =>
            option.setName('target')
                .setDescription('The member to get info about.')
                .setRequired(false)),
    async execute(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply();

        const targetUser = interaction.options.getUser('target') || interaction.user;
        
        let targetMember: GuildMember;
        try {
            targetMember = await interaction.guild!.members.fetch(targetUser.id);
        } catch (error) {
            console.error("Failed to fetch member:", error);
            await interaction.editReply({ content: "Could not find that member in the server.", ephemeral: true });
            return;
        }

        const roles = targetMember.roles.cache
            .filter(role => role.id !== interaction.guild!.id)
            .map(role => role.toString())
            .slice(0, 15); // Limit roles to prevent embed overflow

        const embed = new EmbedBuilder()
            .setColor(targetMember.displayHexColor === '#000000' ? '#5865F2' : targetMember.displayHexColor)
            .setAuthor({ name: targetMember.user.tag, iconURL: targetMember.user.displayAvatarURL()! })
            .setThumbnail(targetMember.user.displayAvatarURL()!)
            .addFields(
                { name: 'ID', value: `\`${targetMember.id}\``, inline: true },
                { name: 'Nickname', value: targetMember.nickname || 'None', inline: true },
                { name: '\u200B', value: '\u200B', inline: true },
                { name: 'Joined Server', value: `<t:${Math.floor(targetMember.joinedAt!.getTime() / 1000)}:R>`, inline: true },
                { name: 'Account Created', value: `<t:${Math.floor(targetMember.user.createdAt.getTime() / 1000)}:R>`, inline: true },
                { name: '\u200B', value: '\u200B', inline: true },
                { name: `Roles [${targetMember.roles.cache.size - 1}]`, value: roles.length > 0 ? roles.join(' ') : 'None' },
            )
            .setTimestamp()
            .setFooter({ text: `Requested by ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL()! });

        await interaction.editReply({ embeds: [embed] });
    },
};
