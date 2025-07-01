
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, PermissionFlagsBits, TextChannel, ChannelType } from 'discord.js';

export default {
    data: new SlashCommandBuilder()
        .setName('announce')
        .setDescription('Creates and sends an announcement to the designated channel.')
        .addStringOption(option =>
            option.setName('title')
                .setDescription('The title of the announcement.')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('message')
                .setDescription('The content of the announcement. Supports Markdown.')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild) // Only members who can manage the server can use this
        .setDMPermission(false), // This command cannot be used in DMs

    async execute(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply({ ephemeral: true });

        const title = interaction.options.getString('title', true);
        const message = interaction.options.getString('message', true);
        const channelId = process.env.DISCORD_ANNOUNCEMENT_CHANNEL_ID;

        if (!channelId) {
            await interaction.editReply({ content: 'The announcement channel has not been configured. Please set `DISCORD_ANNOUNCEMENT_CHANNEL_ID` in the .env file.' });
            return;
        }

        try {
            const channel = await interaction.client.channels.fetch(channelId);

            if (!channel || channel.type !== ChannelType.GuildText) {
                await interaction.editReply({ content: 'The configured announcement channel could not be found or is not a text channel.' });
                return;
            }
            
            const textChannel = channel as TextChannel;

            const embed = new EmbedBuilder()
                .setTitle(title)
                .setDescription(message)
                .setColor(0x5865F2) // Discord Blurple
                .setTimestamp()
                .setFooter({ text: `Announcement by ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL()! });
            
            await textChannel.send({ embeds: [embed] });

            await interaction.editReply({ content: `Announcement successfully sent to ${channel.toString()}.` });

        } catch (error) {
            console.error('Error sending announcement via command:', error);
            await interaction.editReply({ content: 'There was an error trying to send the announcement.' });
        }
    },
};
