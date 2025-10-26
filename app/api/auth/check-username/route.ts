import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username } = body;

    if (!username) {
      return NextResponse.json(
        { error: 'Username is required' },
        { status: 400 }
      );
    }

    // Username validation (3-50 characters, alphanumeric and underscores)
    if (!/^[a-zA-Z0-9_]{3,50}$/.test(username)) {
      return NextResponse.json({
        available: false,
        error: 'Username must be 3-50 characters and contain only letters, numbers, and underscores',
      });
    }

    // Check if username already exists (case-insensitive)
    const existingUser = await sql`
      SELECT id FROM user_authentication 
      WHERE LOWER(username) = LOWER(${username})
    `;

    if (existingUser.length > 0) {
      return NextResponse.json({
        available: false,
        error: 'Username already taken',
      });
    }

    return NextResponse.json({
      available: true,
    });
  } catch (error) {
    console.error('Username check error:', error);
    return NextResponse.json(
      { error: 'An error occurred while checking username availability' },
      { status: 500 }
    );
  }
}

