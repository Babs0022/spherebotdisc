
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, PermissionFlagsBits } from 'discord.js';

function parseDuration(durationStr: string): number | null {
    const match = durationStr.match(/^(\d+)([smhd])$/i);
    if (!match) return null;

    const value = parseInt(match[1], 10);
    const unit = match[2].toLowerCase();
    
    let durationMs = 0;
    switch (unit) {
        case 's': durationMs = value * 1000; break;
        case 'm': durationMs = value * 60 * 1000; break;
        case 'h': durationMs = value * 60 * 60 * 1000; break;
        case 'd': durationMs = value * 24 * 60 * 60 * 1000; break;
        default: return null;
    }
    
    return durationMs;
}


export default {
    data: new SlashCommandBuilder()
        .setName('giveaway')
        .setDescription('Starts a giveaway for a prize.')
        .addStringOption(option =>
            option.setName('duration')
                .setDescription('How long the giveaway should last (e.g., 10m, 1h, 2d).')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('winners')
                .setDescription('How many winners to pick.')
                .setRequired(true)
                .setMinValue(1))
        .addStringOption(option =>
            option.setName('prize')
                .setDescription('What the prize for the giveaway is.')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .setDMPermission(false),

    async execute(interaction: ChatInputCommandInteraction) {
        if (!interaction.channel) {
            return;
        }

        await interaction.deferReply({ ephemeral: true });

        const durationStr = interaction.options.getString('duration', true);
        const winnerCount = interaction.options.getInteger('winners', true);
        const prize = interaction.options.getString('prize', true);

        const durationMs = parseDuration(durationStr);
        if (!durationMs) {
            await interaction.editReply({ content: "Invalid duration format. Use `s` for seconds, `m` for minutes, `h` for hours, or `d` for days (e.g., `10m`, `2h`, `1d`)." });
            return;
        }
        
        const endTime = Math.floor((Date.now() + durationMs) / 1000);

        const embed = new EmbedBuilder()
            .setTitle(`🎉 Giveaway: ${prize} 🎉`)
            .setDescription(`React with 🎉 to enter!\nEnds: <t:${endTime}:R>\nHosted by: ${interaction.user.toString()}`)
            .setColor(0x57F287) // Green
            .setFooter({ text: `${winnerCount} Winner(s) | Ends at` })
            .setTimestamp(new Date(Date.now() + durationMs));

        try {
            const giveawayMessage = await interaction.channel.send({ embeds: [embed] });
            await giveawayMessage.react('🎉');
            await interaction.editReply({ content: 'Giveaway started successfully!' });

            setTimeout(async () => {
                try {
                    const fetchedMessage = await interaction.channel!.messages.fetch(giveawayMessage.id);
                    const reaction = fetchedMessage.reactions.cache.get('🎉');
                    const users = await reaction?.users.fetch();
                    const entrants = users?.filter(user => !user.bot).map(user => user) || [];

                    const endEmbed = new EmbedBuilder()
                        .setTitle(`🎉 Giveaway Ended: ${prize} 🎉`)
                        .setColor(0xED4245); // Red

                    if (entrants.length < winnerCount) {
                        endEmbed.setDescription(`The giveaway ended with not enough participants to determine ${winnerCount} winner(s).`);
                        await giveawayMessage.edit({ embeds: [endEmbed] });
                        await interaction.channel!.send("The giveaway for **" + prize + "** ended with not enough people to draw a winner.");
                        return;
                    }
                    
                    const winners = [];
                    const shuffledEntrants = [...entrants].sort(() => 0.5 - Math.random());
                    for (let i = 0; i < winnerCount; i++) {
                        winners.push(shuffledEntrants[i]);
                    }

                    const winnerString = winners.map(w => w.toString()).join(', ');
                    endEmbed.setDescription(`The giveaway has ended!\n\n**Winner(s):** ${winnerString}`);
                    await giveawayMessage.edit({ embeds: [endEmbed] });

                    await interaction.channel!.send(`Congratulations ${winnerString}! You won the **${prize}**!`);
                } catch (endError) {
                    console.error('Error ending giveaway:', endError);
                     await interaction.channel!.send('There was an error determining the winner for the giveaway.');
                }
            }, durationMs);

        } catch (error) {
            console.error('Failed to start giveaway:', error);
            await interaction.editReply({ content: 'There was an error starting the giveaway.' });
        }
    },
};
