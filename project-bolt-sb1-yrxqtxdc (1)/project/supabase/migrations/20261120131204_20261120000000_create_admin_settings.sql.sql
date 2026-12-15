/*
# Admin access for salon owner

1. New Tables
- `admin_settings`: single-row table holding the admin password
  - `id` (boolean, primary key, always true — enforces one row)
  - `password_hash` (text, bcrypt hash via pgcrypto)
  - `updated_at` (timestamp)

2. New Functions
- `verify_admin_password(p_password text) RETURNS boolean`
  - SECURITY DEFINER so it can read `admin_settings` even though the table
    itself is NOT granted to anon/authenticated.
  - Compares the given password against the stored bcrypt hash.

3. Security
- RLS enabled on `admin_settings`. No table grants and no policies for
  anon/authenticated — the password hash can never be read or changed
  through the public API. Only the verification function is callable.
- `verify_admin_password` is revocated from PUBLIC and granted only to
  anon + authenticated (the frontend uses the anon key).

4. Notes
- Default password is "salon-admin-2026". The owner should change it later.
- Seed insert is idempotent (only inserts when the table is empty).
*/

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

CREATE TABLE IF NOT EXISTS admin_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
  password_hash text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE admin_settings ENABLE ROW LEVEL SECURITY;

-- No GRANT on the table for anon/authenticated: fully locked via RLS + grants.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_settings WHERE id = true) THEN
    INSERT INTO admin_settings (id, password_hash)
    VALUES (true, extensions.crypt('salon-admin-2026', extensions.gen_salt('bf')));
  END IF;
END $$;

CREATE OR REPLACE FUNCTION verify_admin_password(p_password text) RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
  SELECT EXISTS (
    SELECT 1 FROM admin_settings
    WHERE password_hash = crypt(p_password, password_hash)
  );
$$;

REVOKE EXECUTE ON FUNCTION verify_admin_password(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION verify_admin_password(text) TO anon, authenticated;
