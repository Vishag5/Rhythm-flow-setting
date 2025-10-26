import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { firebaseUid } = body;

    if (!firebaseUid) {
      return NextResponse.json(
        { error: 'Firebase UID is required' },
        { status: 400 }
      );
    }

    // Find user by Firebase UID
    const users = await sql`
      SELECT id, firebase_uid as "firebaseUid", username, name, email
      FROM user_authentication 
      WHERE firebase_uid = ${firebaseUid}
    `;

    if (users.length === 0) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const user = users[0];

    // Update last login
    await sql`
      UPDATE user_authentication 
      SET last_login = CURRENT_TIMESTAMP 
      WHERE id = ${user.id}
    `;

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        firebaseUid: user.firebaseUid,
        username: user.username,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { error: 'An error occurred while fetching user. Please try again.' },
      { status: 500 }
    );
  }
}

