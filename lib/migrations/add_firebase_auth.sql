-- Migration: Add Firebase Authentication Support
-- This migration adds firebase_uid column and makes password_hash nullable
-- to support Firebase authentication alongside existing username/password auth

-- Add firebase_uid column
ALTER TABLE user_authentication 
ADD COLUMN IF NOT EXISTS firebase_uid VARCHAR(128) UNIQUE;

-- Make password_hash nullable (for Firebase-only users)
ALTER TABLE user_authentication 
ALTER COLUMN password_hash DROP NOT NULL;

-- Create unique index on firebase_uid
CREATE UNIQUE INDEX IF NOT EXISTS idx_user_auth_firebase_uid 
ON user_authentication (firebase_uid) WHERE firebase_uid IS NOT NULL;

-- Note: Existing users with username/password will continue to work
-- New users will use Firebase authentication and have firebase_uid set

