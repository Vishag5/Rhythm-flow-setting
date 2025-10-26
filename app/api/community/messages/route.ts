import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { initializeDatabase } from '@/lib/init-db';

// Initialize database on first request
let dbInitialized = false;

async function ensureDbInitialized() {
  if (!dbInitialized) {
    await initializeDatabase();
    dbInitialized = true;
  }
}

export async function GET(request: NextRequest) {
  try {
    await ensureDbInitialized();

    // Get limit from query params, default to 50
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    // Fetch messages from the database
    const messages = await sql`
      SELECT id, username, message, timestamp
      FROM community_messages
      ORDER BY timestamp DESC
      LIMIT ${limit}
    `;

    // Return messages in reverse order (oldest first for display)
    return NextResponse.json({
      messages: messages.reverse(),
      count: messages.length
    });
  } catch (error) {
    console.error('Failed to fetch messages:', error);
    return NextResponse.json(
      { error: 'Failed to fetch messages' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureDbInitialized();

    const body = await request.json();
    const { username, message } = body;

    // Validate input
    if (!username || !username.trim()) {
      return NextResponse.json(
        { error: 'Username is required' },
        { status: 400 }
      );
    }

    if (!message || !message.trim()) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Insert message into database
    const result = await sql`
      INSERT INTO community_messages (username, message)
      VALUES (${username.trim()}, ${message.trim()})
      RETURNING id, username, message, timestamp
    `;

    return NextResponse.json({
      message: 'Message sent successfully',
      data: result[0]
    });
  } catch (error) {
    console.error('Failed to send message:', error);
    return NextResponse.json(
      { error: 'Failed to send message' },
      { status: 500 }
    );
  }
}

