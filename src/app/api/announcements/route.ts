import {NextResponse} from 'next/server';

export async function POST(request: Request) {
  try {
    const {title, message} = await request.json();

    if (!title || !message) {
      return NextResponse.json(
        {error: 'Title and message are required.'},
        {status: 400}
      );
    }

    // The bot API runs on port 3001 by default
    const botApiUrl =
      process.env.BOT_API_URL || 'http://localhost:3001/announce';

    const res = await fetch(botApiUrl, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({title, message}),
    });

    const resData = await res.json();
    if (!res.ok) {
      throw new Error(resData.error || 'The bot API returned an error.');
    }

    return NextResponse.json({success: true});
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
