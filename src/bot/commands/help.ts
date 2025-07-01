
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, ApplicationCommandOptionType } from 'discord.js';

export default {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Lists all commands or gets info on a specific command.')
        .addStringOption(option =>
            option.setName('command')
                .setDescription('The name of the command to get help for.')
                .setRequired(false)),
                
    async execute(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply({ ephemeral: true });

        const { commands } = interaction.client;
        const commandName = interaction.options.getString('command');

        if (commandName) {
            const command = commands.get(commandName.toLowerCase());

            if (!command) {
                await interaction.editReply({ content: `Sorry, I couldn't find a command named \`${commandName}\`.` });
                return;
            }

            const embed = new EmbedBuilder()
                .setColor(0x5865F2)
                .setTitle(`Help: \`/${command.data.name}\``)
                .setDescription(command.data.description);

            if (command.data.options?.length > 0) {
                const options = command.data.options.map((opt: any) => {
                    let optionDesc = `\`${opt.name}\`: ${opt.description}`;
                    if(opt.type === ApplicationCommandOptionType.Subcommand) {
                        return `\`/${command.data.name} ${opt.name}\`: ${opt.description}`;
                    }
                    if (opt.required) {
                        optionDesc += ' (Required)';
                    }
                    return optionDesc;
                }).join('\n');
                embed.addFields({ name: 'Usage', value: options });
            }

            await interaction.editReply({ embeds: [embed] });

        } else {
            const memberCommandsList: string[] = [];
            const adminCommandsList: string[] = [];
            
            commands.forEach(cmd => {
                if (cmd.data.default_member_permissions) {
                    adminCommandsList.push(`\`/${cmd.data.name}\``);
                } else {
                    memberCommandsList.push(`\`/${cmd.data.name}\``);
                }
            });

            const embed = new EmbedBuilder()
                .setTitle('MySphereBot Commands')
                .setColor(0x5865F2)
                .setDescription('Here is a list of all available commands. For more info on a specific command, use `/help [command name]`.')
                .addFields(
                    { name: 'Member Commands', value: memberCommandsList.sort().join(', ') || 'No member commands available.' },
                    { name: 'Admin Commands', value: adminCommandsList.sort().join(', ') || 'No admin commands available.' }
                )
                .setTimestamp()
                .setFooter({ text: `Requested by ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL()! });

            await interaction.editReply({ embeds: [embed] });
        }
    },
};
