
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, PermissionFlagsBits, GuildMember } from 'discord.js';

const MAX_TIMEOUT_DURATION = 28 * 24 * 60 * 60 * 1000; // 28 days in milliseconds

function parseDuration(durationStr: string): number | null {
    const match = durationStr.match(/^(\d+)([smhd])$/);
    if (!match) return null;

    const value = parseInt(match[1], 10);
    const unit = match[2];
    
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
        .setName('mute')
        .setDescription('Mutes a member for a specified duration.')
        .addUserOption(option => 
            option.setName('target')
                .setDescription('The member to mute.')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('duration')
                .setDescription('Duration of the mute (e.g., 10m, 1h, 7d). Max is 28 days.')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('reason')
                .setDescription('The reason for muting the member.')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .setDMPermission(false),

    async execute(interaction: ChatInputCommandInteraction) {
        const target = interaction.options.getMember('target') as GuildMember;
        const durationStr = interaction.options.getString('duration', true);
        const reason = interaction.options.getString('reason') ?? 'No reason provided';
        
        if (!target) {
            await interaction.reply({ content: "That user isn't in this server.", ephemeral: true });
            return;
        }

        if (target.id === interaction.user.id) {
            await interaction.reply({ content: "You can't mute yourself!", ephemeral: true });
            return;
        }

        if (!target.moderatable) {
            await interaction.reply({ content: "I cannot mute that user. They may have a higher role than me or I lack permissions.", ephemeral: true });
            return;
        }
        
        const durationMs = parseDuration(durationStr);

        if (!durationMs) {
            await interaction.reply({ content: "Invalid duration format. Use `s` for seconds, `m` for minutes, `h` for hours, or `d` for days (e.g., `10m`, `2h`, `1d`).", ephemeral: true });
            return;
        }

        if (durationMs > MAX_TIMEOUT_DURATION) {
             await interaction.reply({ content: "The maximum mute duration is 28 days.", ephemeral: true });
            return;
        }

        try {
            await target.timeout(durationMs, reason);

            const embed = new EmbedBuilder()
                .setColor(0xFFA500) // Orange
                .setTitle('User Muted')
                .setDescription(`**${target.user.tag}** has been muted.`)
                .addFields(
                    { name: 'Duration', value: durationStr, inline: true },
                    { name: 'Reason', value: reason, inline: true },
                    { name: 'Moderator', value: interaction.user.tag }
                )
                .setTimestamp();
            
            await interaction.reply({ embeds: [embed] });
        } catch (error) {
            console.error("Error muting member:", error);
            await interaction.reply({ content: "An error occurred while trying to mute the user.", ephemeral: true });
        }
    },
};
