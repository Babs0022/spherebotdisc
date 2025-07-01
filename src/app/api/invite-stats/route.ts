import { NextResponse } from 'next/server';
import { getGuild } from '@/bot/utils/guild';
import { Collection } from 'discord.js';

export async function GET() {
    try {
        const guild = await getGuild();
        if (!guild) {
            return NextResponse.json({ error: 'Bot is not configured to a guild or the guild is unavailable.' }, { status: 500 });
        }

        if (!guild.available) {
             return NextResponse.json({ error: 'The configured guild is currently unavailable.' }, { status: 503 });
        }

        const invites = await guild.invites.fetch().catch(() => new Collection());
        const inviteCount = new Collection<string, { username: string, invites: number }>();

        for (const invite of invites.values()) {
            if (invite.inviter) {
                const user = inviteCount.get(invite.inviter.id) || { username: invite.inviter.username, invites: 0 };
                user.invites += invite.uses || 0;
                inviteCount.set(invite.inviter.id, user);
            }
        }
        
        const totalInvites = invites.reduce((acc, invite) => acc + (invite.uses || 0), 0);
        const topInviter = inviteCount.sort((a, b) => b.invites - a.invites).first() || { username: 'N/A', invites: 0 };

        return NextResponse.json({
            totalInvites,
            topInviter,
            conversionRate: 'N/A' // This is complex to calculate accurately without more data
        });

    } catch (error) {
        console.error('Error fetching invite stats:', error);
        return NextResponse.json({ error: 'An internal error occurred while fetching invite stats.' }, { status: 500 });
    }
}
