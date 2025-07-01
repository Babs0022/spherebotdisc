
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, PermissionFlagsBits } from 'discord.js';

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

        const memberCommands = commands
            .filter(cmd => !cmd.data.default_member_permissions && cmd.data.name !== 'ticket') // Filter out complex commands
            .map(cmd => `\`/${cmd.data.name}\``)
            .sort()
            .join(', ');
        
        const ticketCommand = '`/ticket create`, `/ticket close`';

        const adminCommands = commands
            .filter(cmd => cmd.data.default_member_permissions)
            .map(cmd => `\`/${cmd.data.name}\``)
            .sort()
            .join(', ');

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
                    let optionDesc = `\`${opt.name}\`: ${opt.description}`;
                    if (opt.required) {
                        optionDesc += ' (Required)';
                    }
                    if (opt.options) { // For subcommands
                         return opt.options.map((subOpt: any) => `\`${opt.name} ${subOpt.name}\`: ${subOpt.description}`).join('\n');
                    }
                    return optionDesc;
                }).join('\n');
                embed.addFields({ name: 'Usage', value: options });
            }

            await interaction.reply({ embeds: [embed], ephemeral: true });

        } else {
            const embed = new EmbedBuilder()
                .setTitle('MySphereBot Commands')
                .setColor(0x5865F2)
                .setDescription('Here is a list of all available commands. For more info on a specific command, use `/help [command name]`.')
                .addFields(
                    { name: 'Member Commands', value: memberCommands || 'No member commands available.' },
                    { name: 'Support Tickets', value: ticketCommand },
                    { name: 'Admin Commands', value: adminCommands || 'No admin commands available.' }
                )
                .setTimestamp()
                .setFooter({ text: `Requested by ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL()! });

            await interaction.reply({ embeds: [embed], ephemeral: true });
        }
    },
};
