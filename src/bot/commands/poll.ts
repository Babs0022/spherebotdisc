
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction } from 'discord.js';

const numberEmojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

export default {
    data: new SlashCommandBuilder()
        .setName('poll')
        .setDescription('Creates a poll with up to 10 options.')
        .addStringOption(option =>
            option.setName('question')
                .setDescription('The question to ask in the poll.')
                .setRequired(true))
        .addStringOption(option => option.setName('option1').setDescription('The first poll option.').setRequired(true))
        .addStringOption(option => option.setName('option2').setDescription('The second poll option.').setRequired(true))
        .addStringOption(option => option.setName('option3').setDescription('The third poll option.').setRequired(false))
        .addStringOption(option => option.setName('option4').setDescription('The fourth poll option.').setRequired(false))
        .addStringOption(option => option.setName('option5').setDescription('The fifth poll option.').setRequired(false))
        .addStringOption(option => option.setName('option6').setDescription('The sixth poll option.').setRequired(false))
        .addStringOption(option => option.setName('option7').setDescription('The seventh poll option.').setRequired(false))
        .addStringOption(option => option.setName('option8').setDescription('The eighth poll option.').setRequired(false))
        .addStringOption(option => option.setName('option9').setDescription('The ninth poll option.').setRequired(false))
        .addStringOption(option => option.setName('option10').setDescription('The tenth poll option.').setRequired(false))
        .setDMPermission(false),

    async execute(interaction: ChatInputCommandInteraction) {
        if (!interaction.channel) return;
        
        await interaction.deferReply({ ephemeral: true });

        const question = interaction.options.getString('question', true);
        const options = [];

        for (let i = 1; i <= 10; i++) {
            const option = interaction.options.getString(`option${i}`);
            if (option) {
                options.push(option);
            } else {
                break; // Stop if an option is not provided, as they are sequential
            }
        }

        const embed = new EmbedBuilder()
            .setTitle(`📊 Poll: ${question}`)
            .setDescription(options.map((opt, i) => `${numberEmojis[i]} ${opt}`).join('\n\n'))
            .setColor(0x5865F2) // Discord Blurple
            .setTimestamp()
            .setFooter({ text: `Poll created by ${interaction.user.tag}` });

        try {
            const pollMessage = await interaction.channel.send({ embeds: [embed] });
            
            for (let i = 0; i < options.length; i++) {
                await pollMessage.react(numberEmojis[i]);
            }
            
            await interaction.editReply({ content: 'Your poll has been successfully created!' });

        } catch (error) {
            console.error('Error creating poll:', error);
            await interaction.editReply({ content: 'There was an error trying to create the poll.' });
        }
    },
};
