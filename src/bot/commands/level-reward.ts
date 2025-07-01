
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, PermissionFlagsBits, Role } from 'discord.js';
import * as levelingService from '../services/leveling-service';

export default {
    data: new SlashCommandBuilder()
        .setName('level-reward')
        .setDescription('Manages role rewards for reaching specific levels.')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
        .setDMPermission(false)
        .addSubcommand(subcommand =>
            subcommand
                .setName('add')
                .setDescription('Adds a role reward for a level.')
                .addIntegerOption(option => option.setName('level').setDescription('The level to grant the reward at.').setRequired(true).setMinValue(1))
                .addRoleOption(option => option.setName('role').setDescription('The role to grant.').setRequired(true))
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('remove')
                .setDescription('Removes a role reward from a level.')
                .addIntegerOption(option => option.setName('level').setDescription('The level to remove the reward from.').setRequired(true).setMinValue(1))
        ),

    async execute(interaction: ChatInputCommandInteraction) {
        if (interaction.options.getSubcommand() === 'add') {
            await this.addReward(interaction);
        } else if (interaction.options.getSubcommand() === 'remove') {
            await this.removeReward(interaction);
        }
    },

    async addReward(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply({ ephemeral: true });

        const level = interaction.options.getInteger('level', true);
        const role = interaction.options.getRole('role', true) as Role;

        if (role.managed) {
            await interaction.editReply({ content: "I cannot assign managed roles (e.g., bot roles)." });
            return;
        }

        if (role.position >= interaction.guild!.members.me!.roles.highest.position) {
            await interaction.editReply({ content: `I cannot assign the role **${role.name}** because it is higher than or equal to my highest role.` });
            return;
        }

        await levelingService.addLevelReward(level, role.id);

        const embed = new EmbedBuilder()
            .setColor(0x57F287) // Green
            .setTitle('Level Reward Added')
            .setDescription(`Users will now receive the ${role.toString()} role when they reach **Level ${level}**.`);
        
        await interaction.editReply({ embeds: [embed] });
    },

    async removeReward(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply({ ephemeral: true });

        const level = interaction.options.getInteger('level', true);
        
        const success = await levelingService.removeLevelReward(level);
        
        if (success) {
            const embed = new EmbedBuilder()
                .setColor(0xED4245) // Red
                .setTitle('Level Reward Removed')
                .setDescription(`Successfully removed the role reward for **Level ${level}**.`);
            await interaction.editReply({ embeds: [embed] });
        } else {
            await interaction.editReply({ content: `No role reward was found for **Level ${level}**.` });
        }
    }
};
