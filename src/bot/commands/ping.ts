import { SlashCommandBuilder, ChatInputCommandInteraction } from 'discord.js';

export default {
    data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription("Replies with Pong! and shows the bot's latency."),
    async execute(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply({ ephemeral: true });
        await interaction.editReply(`Pong! 🏓 API Latency is ${Math.round(interaction.client.ws.ping)}ms.`);
    },
};
