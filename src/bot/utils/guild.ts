import type { Guild, Client } from 'discord.js';

/**
 * Fetches the configured guild instance.
 * @returns The guild instance, or null if not found or not configured.
 */
export async function getGuild(): Promise<Guild | null> {
    const client = (global as any).discordClient as Client;

    if (!client || !client.isReady()) {
        console.warn("getGuild called but client is not ready or not found on global scope.");
        return null;
    }
    
    const guildId = process.env.DISCORD_GUILD_ID;
    if (!guildId) {
        console.error("DISCORD_GUILD_ID is not set in .env file.");
        return null;
    }
    try {
        // Use client from the global scope
        return await client.guilds.fetch(guildId);
    } catch (error) {
        console.error("Could not fetch the configured guild:", error);
        return null;
    }
}
