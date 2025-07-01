
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, ChannelType, PermissionFlagsBits } from 'discord.js';

// IMPORTANT: You must create a role named "Support Staff" in your server
// for this command to work correctly.
const SUPPORT_ROLE_NAME = 'Support Staff';

export default {
    data: new SlashCommandBuilder()
        .setName('ticket')
        .setDescription('Creates a new support ticket.')
        .addStringOption(option =>
            option.setName('topic')
                .setDescription('A brief description of your issue.')
                .setRequired(true))
        .setDMPermission(false),

    async execute(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply({ ephemeral: true });

        const topic = interaction.options.getString('topic', true);
        const guild = interaction.guild!;
        const member = interaction.member!;

        const supportRole = guild.roles.cache.find(role => role.name === SUPPORT_ROLE_NAME);
        if (!supportRole) {
            await interaction.editReply(`The "${SUPPORT_ROLE_NAME}" role could not be found. An administrator needs to create it.`);
            return;
        }

        // Optional: For better organization, create a category named "Tickets" in your server.
        // This command will place new tickets there if it exists.
        const ticketCategory = guild.channels.cache.find(c => c.name.toLowerCase() === 'tickets' && c.type === ChannelType.GuildCategory);

        try {
            const channel = await guild.channels.create({
                name: `ticket-${interaction.user.username.slice(0, 25)}`,
                type: ChannelType.GuildText,
                parent: ticketCategory?.id,
                permissionOverwrites: [
                    {
                        id: guild.id, // @everyone role
                        deny: [PermissionFlagsBits.ViewChannel],
                    },
                    {
                        id: member.id, // The ticket creator
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles],
                    },
                    {
                        id: supportRole.id, // Support staff
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageMessages],
                    },
                    {
                        id: interaction.client.user!.id, // The bot
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels],
                    }
                ],
            });

            const embed = new EmbedBuilder()
                .setColor(0x57F287) // Green
                .setTitle('Support Ticket')
                .setAuthor({ name: `Created by ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL()! })
                .setDescription(`Welcome! A member of the ${supportRole.toString()} team will be with you shortly.`)
                .addFields({ name: 'Topic', value: topic })
                .setTimestamp();

            await channel.send({ content: `${member.toString()}, ${supportRole.toString()}`, embeds: [embed] });

            await interaction.editReply(`Your support ticket has been created in ${channel.toString()}.`);

        } catch (error) {
            console.error('Failed to create ticket channel:', error);
            await interaction.editReply('I was unable to create a ticket channel. Please check if I have the "Manage Channels" permission.');
        }
    },
};
