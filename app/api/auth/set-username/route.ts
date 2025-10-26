import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { firebaseUid, username, name, email } = body;

    // Validation
    if (!firebaseUid || !username || !name || !email) {
      return NextResponse.json(
        { error: 'Firebase UID, username, name, and email are required' },
        { status: 400 }
      );
    }

    // Username validation (3-50 characters, alphanumeric and underscores)
    if (!/^[a-zA-Z0-9_]{3,50}$/.test(username)) {
      return NextResponse.json(
        { error: 'Username must be 3-50 characters and contain only letters, numbers, and underscores' },
        { status: 400 }
      );
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address' },
        { status: 400 }
      );
    }

    // Check if username already exists (case-insensitive)
    const existingUser = await sql`
      SELECT id FROM user_authentication 
      WHERE LOWER(username) = LOWER(${username})
    `;

    if (existingUser.length > 0) {
      return NextResponse.json(
        { error: 'Username already taken. Please choose another one.' },
        { status: 409 }
      );
    }

    // Check if Firebase UID already exists
    const existingFirebaseUser = await sql`
      SELECT id, username FROM user_authentication 
      WHERE firebase_uid = ${firebaseUid}
    `;

    if (existingFirebaseUser.length > 0) {
      return NextResponse.json(
        { error: 'User already exists with this account' },
        { status: 409 }
      );
    }

    // Insert new user
    const result = await sql`
      INSERT INTO user_authentication (
        firebase_uid, username, name, email
      ) VALUES (
        ${firebaseUid}, ${username}, ${name}, ${email}
      )
      RETURNING id, firebase_uid as "firebaseUid", username, name, email
    `;

    const newUser = result[0];

    return NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        firebaseUid: newUser.firebaseUid,
        username: newUser.username,
        name: newUser.name,
        email: newUser.email,
      },
    });
  } catch (error) {
    console.error('Set username error:', error);
    return NextResponse.json(
      { error: 'An error occurred while setting username. Please try again.' },
      { status: 500 }
    );
  }
}

