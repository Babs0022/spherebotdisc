
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction } from 'discord.js';

export default {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Lists all available commands.'),
    async execute(interaction: ChatInputCommandInteraction) {
        const { commands } = interaction.client;
        
        const memberCommands = commands
            .filter(cmd => !cmd.data.default_member_permissions)
            .map(cmd => `\`/${cmd.data.name}\`: ${cmd.data.description}`)
            .join('\n');

        const adminCommands = commands
            .filter(cmd => cmd.data.default_member_permissions)
            .map(cmd => `\`/${cmd.data.name}\`: ${cmd.data.description}`)
            .join('\n');

        const embed = new EmbedBuilder()
            .setTitle('MySphereBot Commands')
            .setColor(0x5865F2) // Discord Blurple
            .setDescription('Here is a list of all available commands.')
            .addFields(
                { name: 'Member Commands', value: memberCommands || 'No member commands available.' },
                { name: 'Admin Commands', value: adminCommands || 'No admin commands available.' }
            )
            .setTimestamp()
            .setFooter({ text: `Requested by ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL()! });

        await interaction.reply({ embeds: [embed], ephemeral: true });
    },
};
