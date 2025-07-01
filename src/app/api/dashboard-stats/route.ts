import { NextResponse } from 'next/server';
import { getGuild } from '@/bot/utils/guild';
import { Collection, ChannelType } from 'discord.js';

export async function GET() {
    try {
        if (!getGuild) {
            return NextResponse.json({ error: 'Bot is not initialized.' }, { status: 503 });
        }
        const guild = await getGuild();
        if (!guild) {
            return NextResponse.json({ error: 'Bot is not configured to a guild or the guild is unavailable.' }, { status: 500 });
        }
        
        if (!guild.available) {
             return NextResponse.json({ error: 'The configured guild is currently unavailable.' }, { status: 503 });
        }

        const invites = await guild.invites.fetch().catch(() => new Collection());
        const totalInvites = invites.reduce((acc, invite) => acc + (invite.uses || 0), 0);

        const activeTickets = guild.channels.cache.filter(c => c.name.startsWith('ticket-') && c.type === ChannelType.GuildText).size;

        return NextResponse.json({
            totalMembers: guild.memberCount,
            activeTickets,
            totalInvites,
            moderationActions: 'N/A' // This would require a database to track properly
        });

    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        return NextResponse.json({ error: 'An internal error occurred while fetching dashboard stats.' }, { status: 500 });
    }
}
