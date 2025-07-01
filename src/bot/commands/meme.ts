import { SlashCommandBuilder, ChatInputCommandInteraction, AttachmentBuilder } from 'discord.js';
import { generateMeme } from '@/ai/flows/generate-meme-flow';

export default {
    data: new SlashCommandBuilder()
        .setName('meme')
        .setDescription('Generates a meme with the given text using AI.')
        .addStringOption(option =>
            option.setName('text')
                .setDescription('The text for the meme.')
                .setRequired(true)),
    async execute(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply();

        const text = interaction.options.getString('text', true);

        try {
            const result = await generateMeme({ text });
            const imageBuffer = Buffer.from(result.imageUrl.split(',')[1], 'base64');
            const attachment = new AttachmentBuilder(imageBuffer, { name: 'meme.png' });

            await interaction.editReply({
                content: `Here's your meme for "${text}":`,
                files: [attachment]
            });

        } catch (error) {
            console.error('Error generating meme:', error);
            await interaction.editReply({ content: 'Sorry, I had trouble creating that meme. The AI might be busy or the request may have been blocked.' });
        }
    },
};
