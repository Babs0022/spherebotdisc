
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction } from 'discord.js';

export default {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Lists all commands or gets info on a specific command.')
        .addStringOption(option =>
            option.setName('command')
                .setDescription('The name of the command to get help for.')
                .setRequired(false)),
                
    async execute(interaction: ChatInputCommandInteraction) {
        const { commands } = interaction.client;
        const commandName = interaction.options.getString('command');

        if (commandName) {
            const command = commands.get(commandName.toLowerCase());

            if (!command) {
                await interaction.reply({ content: `Sorry, I couldn't find a command named \`${commandName}\`.`, ephemeral: true });
                return;
            }

            const embed = new EmbedBuilder()
                .setColor(0x5865F2)
                .setTitle(`Help: \`/${command.data.name}\``)
                .setDescription(command.data.description);

            if (command.data.options?.length > 0) {
                const options = command.data.options.map((opt: any) => {
                    return `\`${opt.name}\`: ${opt.description} ${opt.required ? '(Required)' : ''}`;
                }).join('\n');
                embed.addFields({ name: 'Options', value: options });
            }

            await interaction.reply({ embeds: [embed], ephemeral: true });

        } else {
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
                .setColor(0x5865F2)
                .setDescription('Here is a list of all available commands. For more info on a specific command, use `/help [command name]`.')
                .addFields(
                    { name: 'Member Commands', value: memberCommands || 'No member commands available.' },
                    { name: 'Admin Commands', value: adminCommands || 'No admin commands available.' }
                )
                .setTimestamp()
                .setFooter({ text: `Requested by ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL()! });

            await interaction.reply({ embeds: [embed], ephemeral: true });
        }
    },
};
