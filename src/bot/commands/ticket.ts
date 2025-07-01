
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, ChannelType, PermissionFlagsBits, GuildMember, TextChannel } from 'discord.js';

const SUPPORT_ROLE_NAME = 'Support Staff';

export default {
    data: new SlashCommandBuilder()
        .setName('ticket')
        .setDescription('Manages support tickets.')
        .addSubcommand(subcommand =>
            subcommand
                .setName('create')
                .setDescription('Creates a new support ticket.')
                .addStringOption(option =>
                    option.setName('topic')
                        .setDescription('A brief description of your issue.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('close')
                .setDescription('Closes the current ticket channel. Requires Support Staff role.'))
        .setDMPermission(false),

    async execute(interaction: ChatInputCommandInteraction) {
        if (!interaction.guild) return;

        if (interaction.options.getSubcommand() === 'create') {
            await this.createTicket(interaction);
        } else if (interaction.options.getSubcommand() === 'close') {
            await this.closeTicket(interaction);
        }
    },

    async createTicket(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply({ ephemeral: true });

        const topic = interaction.options.getString('topic', true);
        const guild = interaction.guild!;
        const member = interaction.member! as GuildMember;

        const supportRole = guild.roles.cache.find(role => role.name === SUPPORT_ROLE_NAME);
        if (!supportRole) {
            await interaction.editReply(`The "${SUPPORT_ROLE_NAME}" role could not be found. An administrator needs to create it.`);
            return;
        }

        const ticketCategory = guild.channels.cache.find(c => c.name.toLowerCase() === 'tickets' && c.type === ChannelType.GuildCategory);

        try {
            const channel = await guild.channels.create({
                name: `ticket-${interaction.user.username.slice(0, 25)}`,
                type: ChannelType.GuildText,
                parent: ticketCategory?.id,
                permissionOverwrites: [
                    { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                    { id: member.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles] },
                    { id: supportRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageMessages] },
                    { id: interaction.client.user!.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels] }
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
    
    async closeTicket(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply({ ephemeral: true });

        const channel = interaction.channel as TextChannel;
        const member = interaction.member as GuildMember;

        const supportRole = interaction.guild!.roles.cache.find(role => role.name === SUPPORT_ROLE_NAME);
        if (!supportRole || !member.roles.cache.has(supportRole.id)) {
            await interaction.editReply(`You must have the "${SUPPORT_ROLE_NAME}" role to close a ticket.`);
            return;
        }

        if (!channel.name.startsWith('ticket-')) {
            await interaction.editReply('This command can only be used in a ticket channel.');
            return;
        }

        try {
            await interaction.editReply('This ticket will be closed and deleted in 5 seconds.');
            setTimeout(() => channel.delete('Ticket closed by staff.'), 5000);
        } catch (error) {
            console.error('Failed to close ticket channel:', error);
            await interaction.editReply('There was an error trying to close this ticket.');
        }
    }
};
