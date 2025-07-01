import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction } from 'discord.js';

export default {
    data: new SlashCommandBuilder()
        .setName('avatar')
        .setDescription("Get the avatar URL of the selected user, or your own avatar.")
        .addUserOption(option =>
            option.setName('target')
                .setDescription("The user's avatar to show")
                .setRequired(false)),
    async execute(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply();
        const user = interaction.options.getUser('target') || interaction.user;
        
        const embed = new EmbedBuilder()
            .setTitle(`${user.username}'s Avatar`)
            .setImage(user.displayAvatarURL({ size: 4096 }))
            .setColor(0x5865F2) // Discord Blurple
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    },
};
