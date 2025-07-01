
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, PermissionFlagsBits, GuildMember } from 'discord.js';
import { logModerationAction } from '../utils/modlog';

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
        
        await interaction.deferReply({ ephemeral: true });

        if (!target) {
            await interaction.editReply({ content: "That user isn't in this server." });
            return;
        }

        if (target.id === interaction.user.id) {
            await interaction.editReply({ content: "You can't mute yourself!" });
            return;
        }

        if (!target.moderatable) {
            await interaction.editReply({ content: "I cannot mute that user. They may have a higher role than me or I lack permissions." });
            return;
        }
        
        const durationMs = parseDuration(durationStr);

        if (!durationMs) {
            await interaction.editReply({ content: "Invalid duration format. Use `s` for seconds, `m` for minutes, `h` for hours, or `d` for days (e.g., `10m`, `2h`, `1d`)." });
            return;
        }

        if (durationMs > MAX_TIMEOUT_DURATION) {
             await interaction.editReply({ content: "The maximum mute duration is 28 days." });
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
                    { name: 'Reason', value: reason, inline: false },
                )
                .setTimestamp();
            
            await interaction.editReply({ content: `Successfully muted ${target.user.tag}.`, embeds: [embed] });

            // Send log to mod-log channel
            await logModerationAction(interaction, {
                action: 'Mute',
                target: target.user,
                reason: `${reason} (Duration: ${durationStr})`,
                color: 0xFFA500,
            });

        } catch (error) {
            console.error("Error muting member:", error);
            await interaction.editReply({ content: "An error occurred while trying to mute the user." });
        }
    },
};
