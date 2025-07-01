
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, PermissionFlagsBits, Role, TextChannel, Message } from 'discord.js';
import * as reactionRoleService from '../services/reaction-role-service';

export default {
    data: new SlashCommandBuilder()
        .setName('reaction-role')
        .setDescription('Manages reaction roles for a message.')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
        .setDMPermission(false)
        .addSubcommand(subcommand =>
            subcommand
                .setName('add')
                .setDescription('Adds a role to a message that is given when a user reacts with an emoji.')
                .addStringOption(option => option.setName('message_id').setDescription('The ID of the message to attach the reaction role to.').setRequired(true))
                .addStringOption(option => option.setName('emoji').setDescription('The emoji that users will react with.').setRequired(true))
                .addRoleOption(option => option.setName('role').setDescription('The role to grant to the user.').setRequired(true))
                .addChannelOption(option => option.setName('channel').setDescription('The channel the message is in. If not provided, I will search the current channel.').setRequired(false))
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('remove')
                .setDescription('Removes a reaction role from a message.')
                .addStringOption(option => option.setName('message_id').setDescription('The ID of the message to remove the reaction role from.').setRequired(true))
                .addStringOption(option => option.setName('emoji').setDescription('The emoji of the reaction role to remove.').setRequired(true))
        ),

    async execute(interaction: ChatInputCommandInteraction) {
        if (interaction.options.getSubcommand() === 'add') {
            await this.addReactionRole(interaction);
        } else if (interaction.options.getSubcommand() === 'remove') {
            await this.removeReactionRole(interaction);
        }
    },

    async addReactionRole(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply({ ephemeral: true });

        const messageId = interaction.options.getString('message_id', true);
        const emoji = interaction.options.getString('emoji', true);
        const role = interaction.options.getRole('role', true) as Role;
        const channel = (interaction.options.getChannel('channel') || interaction.channel) as TextChannel;

        let message: Message;
        try {
            message = await channel.messages.fetch(messageId);
        } catch {
            await interaction.editReply({ content: `Could not find a message with the ID \`${messageId}\` in ${channel.toString()}.` });
            return;
        }

        if (role.managed) {
            await interaction.editReply({ content: "I cannot assign managed roles (e.g., bot roles)." });
            return;
        }

        if (role.position >= interaction.guild!.members.me!.roles.highest.position) {
            await interaction.editReply({ content: `I cannot assign the role **${role.name}** because it is higher than or equal to my highest role.`});
            return;
        }
        
        try {
            await message.react(emoji);
        } catch (error) {
            await interaction.editReply({ content: `The emoji "${emoji}" is not valid or I couldn't react with it. Please use a standard Discord emoji or an emoji from a server I am in.`});
            return;
        }

        await reactionRoleService.addReactionRole(message.id, emoji, role.id);

        const embed = new EmbedBuilder()
            .setColor(0x57F287) // Green
            .setTitle('Reaction Role Added')
            .setDescription(`Successfully added a reaction role to the [message](${message.url}).`)
            .addFields(
                { name: 'Emoji', value: emoji, inline: true },
                { name: 'Role', value: role.toString(), inline: true },
            );
        
        await interaction.editReply({ embeds: [embed] });
    },

    async removeReactionRole(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply({ ephemeral: true });

        const messageId = interaction.options.getString('message_id', true);
        const emoji = interaction.options.getString('emoji', true);
        
        const success = await reactionRoleService.removeReactionRole(messageId, emoji);
        
        if (success) {
            const embed = new EmbedBuilder()
                .setColor(0xED4245) // Red
                .setTitle('Reaction Role Removed')
                .setDescription(`Successfully removed the reaction role with emoji ${emoji} from message \`${messageId}\`.`);
            await interaction.editReply({ embeds: [embed] });
        } else {
            await interaction.editReply({ content: `No reaction role was found for message \`${messageId}\` with emoji ${emoji}.`});
        }
    }
};
