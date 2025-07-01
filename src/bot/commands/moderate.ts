
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, PermissionFlagsBits } from 'discord.js';
import { moderateChatMessage } from '@/ai/flows/moderate-chat-messages';

// This is a placeholder. In a real application, you'd fetch this from a database or config file.
const defaultServerRules = `1. Be respectful to all members. No hate speech, harassment, or personal attacks.
2. No spamming or excessive self-promotion.
3. Keep conversations in the appropriate channels.
4. No NSFW content.
5. Do not share personal information of others.`;

export default {
    data: new SlashCommandBuilder()
        .setName('moderate')
        .setDescription('Uses AI to moderate a chat message against server rules.')
        .addStringOption(option =>
            option.setName('message')
                .setDescription('The message to moderate.')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .setDMPermission(false),
    async execute(interaction: ChatInputCommandInteraction) {
        // Defer reply to give the AI time to process
        await interaction.deferReply({ ephemeral: true });

        const message = interaction.options.getString('message', true);

        try {
            const result = await moderateChatMessage({
                message: message,
                serverRules: defaultServerRules,
            });

            const embed = new EmbedBuilder()
                .setTitle('AI Moderation Result')
                .addFields(
                    { name: 'Original Message', value: `> ${message.split('\n').join('\n> ')}` },
                    { name: 'Violates Rules?', value: result.violatesRules ? 'Yes' : 'No', inline: true },
                )
                .setColor(result.violatesRules ? 0xED4245 : 0x57F287) // Discord's Red and Green
                .setTimestamp()
                .setFooter({ text: 'Powered by MySphereBot AI' });

            if (result.explanation) {
                embed.addFields({ name: 'Explanation', value: result.explanation });
            }

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error('Error calling moderateChatMessage flow:', error);
            await interaction.editReply({ content: 'Sorry, I encountered an error and was unable to process that message.' });
        }
    },
};
