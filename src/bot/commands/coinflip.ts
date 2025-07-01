
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction } from 'discord.js';

export default {
    data: new SlashCommandBuilder()
        .setName('coinflip')
        .setDescription('Flips a coin.'),
    async execute(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply();
        const result = Math.random() < 0.5 ? 'Heads' : 'Tails';

        const embed = new EmbedBuilder()
            .setTitle('🪙 Coin Flip')
            .setDescription(`The coin landed on... **${result}**!`)
            .setColor(result === 'Heads' ? 0xFFD700 : 0xC0C0C0) // Gold for Heads, Silver for Tails
            .setTimestamp()
            .setFooter({ text: `Flipped by ${interaction.user.tag}` });
        
        await interaction.editReply({ embeds: [embed] });
    },
};
