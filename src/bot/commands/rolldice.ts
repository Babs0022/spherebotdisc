
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction } from 'discord.js';

export default {
    data: new SlashCommandBuilder()
        .setName('rolldice')
        .setDescription('Rolls a six-sided die.'),
    async execute(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply();
        const result = Math.floor(Math.random() * 6) + 1;
        
        const embed = new EmbedBuilder()
            .setTitle('🎲 Dice Roll')
            .setDescription(`You rolled a **${result}**!`)
            .setColor(0x5865F2)
            .setTimestamp()
            .setFooter({ text: `Rolled by ${interaction.user.tag}` });

        await interaction.editReply({ embeds: [embed] });
    },
};
