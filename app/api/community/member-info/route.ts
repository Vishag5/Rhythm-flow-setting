import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { initializeDatabase } from '@/lib/init-db';

let dbInitialized = false;
async function ensureDbInitialized() {
  if (!dbInitialized) {
    await initializeDatabase();
    dbInitialized = true;
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureDbInitialized();
    const body = await request.json();
    const {
      username,
      contactMethod,
      email,
      phoneCountryCode,
      phoneNumber,
    } = body;

    if (!username || !username.trim()) {
      return NextResponse.json({ error: 'Username is required' }, { status: 400 });
    }

    if (contactMethod !== 'email' && contactMethod !== 'phone') {
      return NextResponse.json({ error: 'Invalid contact method' }, { status: 400 });
    }

    if (contactMethod === 'email') {
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
      }
    } else {
      if (!phoneCountryCode || !phoneNumber || !/^\+?\d{1,4}$/.test(phoneCountryCode) || !/^\d{4,15}$/.test(phoneNumber)) {
        return NextResponse.json({ error: 'Valid phone with country code is required' }, { status: 400 });
      }
    }

    const result = await sql`
      INSERT INTO community_member_info (username, contact_method, email, phone_country_code, phone_number)
      VALUES (
        ${username.trim()},
        ${contactMethod},
        ${contactMethod === 'email' ? email : null},
        ${contactMethod === 'phone' ? phoneCountryCode : null},
        ${contactMethod === 'phone' ? phoneNumber : null}
      )
      RETURNING id, username, contact_method as contactMethod, email, phone_country_code as phoneCountryCode, phone_number as phoneNumber, created_at as createdAt
    `;

    return NextResponse.json({ success: true, data: result[0] });
  } catch (error) {
    console.error('Failed to save member info:', error);
    return NextResponse.json({ error: 'Failed to save member info' }, { status: 500 });
  }
}


