
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, ChannelType } from 'discord.js';

export default {
    data: new SlashCommandBuilder()
        .setName('serverinfo')
        .setDescription('Provides information about the server.')
        .setDMPermission(false),
    async execute(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply();

        const guild = interaction.guild;
        if (!guild) {
            await interaction.editReply({ content: "This command can only be used in a server." });
            return;
        }

        const owner = await guild.fetchOwner();

        const embed = new EmbedBuilder()
            .setColor(0x5865F2) // Discord Blurple
            .setTitle(guild.name)
            .setThumbnail(guild.iconURL({ size: 1024 }))
            .addFields(
                { name: 'ID', value: `\`${guild.id}\``, inline: true },
                { name: 'Owner', value: owner.user.tag, inline: true },
                { name: 'Created', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },
                
                { name: 'Members', value: `${guild.memberCount}`, inline: true },
                { name: 'Roles', value: `${guild.roles.cache.size}`, inline: true },
                { name: 'Boosts', value: `${guild.premiumSubscriptionCount ?? 0} (Tier ${guild.premiumTier})`, inline: true },

                { name: 'Channels', value: `**Text:** ${guild.channels.cache.filter(c => c.type === ChannelType.GuildText).size}\n**Voice:** ${guild.channels.cache.filter(c => c.type === ChannelType.GuildVoice).size}\n**Categories:** ${guild.channels.cache.filter(c => c.type === ChannelType.GuildCategory).size}`, inline: true },
                { name: 'Emojis', value: `${guild.emojis.cache.size}`, inline: true },
                { name: '\u200B', value: '\u200B', inline: true },
            )
            .setTimestamp()
            .setFooter({ text: `Requested by ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL()! });

        await interaction.editReply({ embeds: [embed] });
    },
};
