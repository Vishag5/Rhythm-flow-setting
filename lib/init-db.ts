import { sql } from './db';

export async function initializeDatabase() {
  try {
    // Create the user_authentication table
    await sql`
      CREATE TABLE IF NOT EXISTS user_authentication (
        id SERIAL PRIMARY KEY,
        firebase_uid VARCHAR(128) UNIQUE,
        username VARCHAR(50) UNIQUE NOT NULL,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(320),
        phone_country_code VARCHAR(8),
        phone_number VARCHAR(32),
        password_hash VARCHAR(255),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        last_login TIMESTAMP WITH TIME ZONE,
        CONSTRAINT email_or_phone_required CHECK (
          (email IS NOT NULL AND email != '') OR 
          (phone_country_code IS NOT NULL AND phone_number IS NOT NULL)
        )
      )
    `;

    // Create unique index on username (case-insensitive)
    await sql`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_user_auth_username 
      ON user_authentication (LOWER(username))
    `;

    // Create unique index on firebase_uid
    await sql`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_user_auth_firebase_uid 
      ON user_authentication (firebase_uid) WHERE firebase_uid IS NOT NULL
    `;

    // Create index on email for lookup
    await sql`
      CREATE INDEX IF NOT EXISTS idx_user_auth_email 
      ON user_authentication (LOWER(email)) WHERE email IS NOT NULL
    `;

    // Create index on phone for lookup
    await sql`
      CREATE INDEX IF NOT EXISTS idx_user_auth_phone 
      ON user_authentication (phone_country_code, phone_number)
      WHERE phone_country_code IS NOT NULL AND phone_number IS NOT NULL
    `;

    // Create the community_messages table
    await sql`
      CREATE TABLE IF NOT EXISTS community_messages (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create index on timestamp for efficient querying
    await sql`
      CREATE INDEX IF NOT EXISTS idx_community_messages_timestamp 
      ON community_messages(timestamp DESC)
    `;

    // Create the community_member_info table
    await sql`
      CREATE TABLE IF NOT EXISTS community_member_info (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) NOT NULL,
        contact_method VARCHAR(10) NOT NULL CHECK (contact_method IN ('email','phone')),
        email VARCHAR(320),
        phone_country_code VARCHAR(8),
        phone_number VARCHAR(32),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Helpful index for lookups by contact
    await sql`
      CREATE INDEX IF NOT EXISTS idx_member_info_email ON community_member_info (LOWER(email))
    `;
    await sql`
      CREATE INDEX IF NOT EXISTS idx_member_info_phone ON community_member_info (phone_country_code, phone_number)
    `;

    console.log('Database initialized successfully');
    return { success: true };
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
}

