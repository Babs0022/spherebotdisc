
import { EmbedBuilder, TextChannel, User, Guild, ColorResolvable, CommandInteraction, Message, Client } from 'discord.js';

type LogContext = CommandInteraction | Message;

/**
 * Sends a standardized moderation log to the designated log channel.
 * @param context - The interaction or message that triggered the log.
 * @param details - The details of the moderation action.
 */
export async function logModerationAction(
    context: LogContext,
    details: {
        action: string;
        target: User;
        reason: string;
        color: ColorResolvable;
    }
) {
    const logChannelId = process.env.DISCORD_LOG_CHANNEL_ID;
    if (!logChannelId) {
        console.warn("DISCORD_LOG_CHANNEL_ID is not set. Skipping moderation log.");
        return;
    }

    const guild = context.guild;
    if (!guild) return;

    try {
        const channel = await guild.channels.fetch(logChannelId);
        if (!(channel instanceof TextChannel)) {
            console.warn(`Log channel (${logChannelId}) not found or is not a text channel.`);
            return;
        }

        const moderator = (context instanceof CommandInteraction) ? context.user : context.client.user!;
        
        const embed = new EmbedBuilder()
            .setColor(details.color)
            .setTitle(`Moderation Log: ${details.action}`)
            .addFields(
                { name: 'Target User', value: `${details.target.tag} (\`${details.target.id}\`)`, inline: true },
                { name: 'Moderator', value: `${moderator.tag}`, inline: true },
                { name: 'Reason', value: details.reason }
            )
            .setThumbnail(details.target.displayAvatarURL())
            .setTimestamp();

        await channel.send({ embeds: [embed] });
    } catch (error) {
        console.error("Failed to send moderation log:", error);
    }
}
