import {NextResponse} from 'next/server';
import { TextChannel, EmbedBuilder, type Client } from 'discord.js';

export async function POST(request: Request) {
  try {
    const {title, message} = await request.json();
    const client = (global as any).discordClient as Client;

    if (!title || !message) {
      return NextResponse.json(
        {error: 'Title and message are required.'},
        {status: 400}
      );
    }
    
    if (!client || !client.isReady()) {
       return NextResponse.json(
        { error: 'The bot is not ready yet. Please try again in a moment.' },
        { status: 503 }
      );
    }

    const channelId = process.env.DISCORD_ANNOUNCEMENT_CHANNEL_ID;
    if (!channelId) {
        console.error('DISCORD_ANNOUNCEMENT_CHANNEL_ID is not set in .env file.');
        return NextResponse.json({ error: 'Announcement channel is not configured on the bot server.' }, { status: 500 });
    }

    const channel = await client.channels.fetch(channelId);
    if (channel instanceof TextChannel) {
        const embed = new EmbedBuilder()
            .setTitle(title)
            .setDescription(message)
            .setColor(0x5865F2) // Discord Blurple
            .setTimestamp();
        
        await channel.send({ embeds: [embed] });
        return NextResponse.json({ success: true, message: "Announcement sent." });
    } else {
        return NextResponse.json({ error: 'Announcement channel not found or is not a text channel.' }, { status: 404 });
    }

  } catch (error) {
    console.error('API route error:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      {error: `Failed to send announcement: ${errorMessage}`},
      {status: 500}
    );
  }
}
