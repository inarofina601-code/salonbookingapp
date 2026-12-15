/*
# Add user accounts with roles: customer, admin, staff

1. New Tables
- `profiles`: one row per signed-up user, linked to Supabase auth
  - `id` (uuid, primary key, references auth.users)
  - `full_name` (text)
  - `phone` (text, nullable — used to match customer bookings)
  - `role` (text: 'customer' | 'admin' | 'staff', defaults to 'customer')
  - `stylist_id` (uuid, nullable — links a staff account to a stylist)
  - `created_at` (timestamp)

2. Modified Tables
- none.

3. New Functions / Triggers
- `handle_new_user()` + trigger on auth.users: automatically creates a
  'customer' profile whenever someone signs up, copying full_name and
  phone from the signup metadata. SECURITY DEFINER so it can write to
  profiles for the brand-new user.

4. Security
- RLS enabled on `profiles`.
- Grants: SELECT for authenticated (own row only via policy);
  UPDATE restricted to (full_name, phone) columns only — role and
  stylist_id can NEVER be changed by users through the app.
- Policies: users can SELECT and UPDATE only their own profile row.
- Seeded two accounts directly in auth. Idempotent and safe to re-run.
- provider_id on identities uses the user id (this project's unique
  constraint only allows one row per (provider_id, provider)).

5. Cleanup
- Drops the temporary `admin_settings` table and `verify_admin_password`
  function from the previous password-based admin login (superseded by
  real accounts). No user data is lost — only the old password hash.

6. Notes
- Account: admin@glowgrace.id / admin123 (role: admin)
- Account: staff@glowgrace.id / staff123 (role: staff, linked to the
  first active stylist; customers sign up themselves as 'customer')
*/

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  phone text,
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer','admin','staff')),
  stylist_id uuid REFERENCES public.stylists(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, phone) ON public.profiles TO authenticated;

DROP POLICY IF EXISTS "select_own_profile" ON public.profiles;
CREATE POLICY "select_own_profile" ON public.profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON public.profiles;
CREATE POLICY "update_own_profile" ON public.profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Auto-create a customer profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, role)
  VALUES (
    NEW.id,
    coalesce(NEW.raw_user_meta_data->>'full_name', ''),
    NULLIF(NEW.raw_user_meta_data->>'phone', ''),
    'customer'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Seed admin & staff accounts (idempotent)
DO $$
DECLARE
  v_admin_id uuid;
  v_staff_id uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'admin@glowgrace.id') THEN
    v_admin_id := gen_random_uuid();
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change,
      raw_app_meta_data, raw_user_meta_data
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', v_admin_id, 'authenticated', 'authenticated',
      'admin@glowgrace.id', extensions.crypt('admin123', extensions.gen_salt('bf')),
      now(), now(), now(), '', '', '', '',
      '{"provider":"email","providers":["email"]}', '{}'
    );
    INSERT INTO auth.identities (
      user_id, provider_id, identity_data, provider,
      last_sign_in_at, created_at, updated_at
    ) VALUES (
      v_admin_id, v_admin_id::text, jsonb_build_object('sub', v_admin_id::text, 'email', 'admin@glowgrace.id', 'email_verified', true),
      'email', now(), now(), now()
    );
    INSERT INTO public.profiles (id, full_name, role) VALUES (v_admin_id, 'Admin Salon', 'admin')
      ON CONFLICT (id) DO UPDATE SET role = 'admin';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'staff@glowgrace.id') THEN
    v_staff_id := gen_random_uuid();
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change,
      raw_app_meta_data, raw_user_meta_data
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', v_staff_id, 'authenticated', 'authenticated',
      'staff@glowgrace.id', extensions.crypt('staff123', extensions.gen_salt('bf')),
      now(), now(), now(), '', '', '', '',
      '{"provider":"email","providers":["email"]}', '{}'
    );
    INSERT INTO auth.identities (
      user_id, provider_id, identity_data, provider,
      last_sign_in_at, created_at, updated_at
    ) VALUES (
      v_staff_id, v_staff_id::text, jsonb_build_object('sub', v_staff_id::text, 'email', 'staff@glowgrace.id', 'email_verified', true),
      'email', now(), now(), now()
    );
    INSERT INTO public.profiles (id, full_name, role) VALUES (v_staff_id, 'Staff Stylist', 'staff')
      ON CONFLICT (id) DO UPDATE SET role = 'staff';
  END IF;

  -- Link the staff account to an active stylist if not yet linked
  UPDATE public.profiles SET stylist_id = (
    SELECT id FROM public.stylists WHERE active = true ORDER BY created_at LIMIT 1
  ) WHERE role = 'staff' AND stylist_id IS NULL;
END $$;

-- Remove the old password-based admin login (superseded by accounts)
DROP FUNCTION IF EXISTS public.verify_admin_password(text);
DROP TABLE IF EXISTS public.admin_settings;
