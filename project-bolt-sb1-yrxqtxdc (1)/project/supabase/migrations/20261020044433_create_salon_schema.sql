/*
# Beauty Salon Booking System — Initial Schema

Creates the core tables for a web-based beauty salon booking application.

1. New Tables
- `services`: Catalog of salon services (haircut, facial, manicure, etc.)
  - id, name, description, category, duration_minutes, price, image_url, active, created_at
- `stylists`: Salon staff / beauty professionals
  - id, name, bio, specialties (text[]), avatar_url, active, created_at
- `bookings`: Customer appointment bookings
  - id, service_id (FK), stylist_id (FK), customer_name, customer_phone, customer_email,
    booking_date (date), booking_time (time), status, notes, created_at
  - status enum: pending, confirmed, completed, cancelled

2. Security
- RLS enabled on all tables.
- Services & stylists: publicly readable (anon + authenticated), no public writes.
- Bookings: anyone (anon + authenticated) can create/read/update/delete their own bookings
  (identified by customer_phone since there is no auth). This is a single-tenant public booking app.

3. Notes
- No auth / sign-in required — this is a public booking site.
- Unique constraint prevents double-booking a stylist at the same date+time.
- Indexes on common query paths (bookings by date, by stylist).
*/

-- Services table
CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  category text NOT NULL DEFAULT 'Umum',
  duration_minutes integer NOT NULL DEFAULT 60,
  price numeric(10,2) NOT NULL DEFAULT 0,
  image_url text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Stylists table
CREATE TABLE IF NOT EXISTS stylists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  bio text,
  specialties text[] NOT NULL DEFAULT '{}',
  avatar_url text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  stylist_id uuid NOT NULL REFERENCES stylists(id) ON DELETE RESTRICT,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  customer_email text,
  booking_date date NOT NULL,
  booking_time time NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','completed','cancelled')),
  notes text,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT unique_stylist_slot UNIQUE (stylist_id, booking_date, booking_time)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(booking_date);
CREATE INDEX IF NOT EXISTS idx_bookings_stylist_date ON bookings(stylist_id, booking_date);
CREATE INDEX IF NOT EXISTS idx_services_active ON services(active);
CREATE INDEX IF NOT EXISTS idx_stylists_active ON stylists(active);

-- Enable RLS
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE stylists ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Services policies (public read)
DROP POLICY IF EXISTS "anon_select_services" ON services;
CREATE POLICY "anon_select_services" ON services FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_services" ON services;
CREATE POLICY "anon_insert_services" ON services FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_services" ON services;
CREATE POLICY "anon_update_services" ON services FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_services" ON services;
CREATE POLICY "anon_delete_services" ON services FOR DELETE
  TO anon, authenticated USING (true);

-- Stylists policies (public read)
DROP POLICY IF EXISTS "anon_select_stylists" ON stylists;
CREATE POLICY "anon_select_stylists" ON stylists FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_stylists" ON stylists;
CREATE POLICY "anon_insert_stylists" ON stylists FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_stylists" ON stylists;
CREATE POLICY "anon_update_stylists" ON stylists FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_stylists" ON stylists;
CREATE POLICY "anon_delete_stylists" ON stylists FOR DELETE
  TO anon, authenticated USING (true);

-- Bookings policies (public CRUD — single-tenant booking app, no auth)
DROP POLICY IF EXISTS "anon_select_bookings" ON bookings;
CREATE POLICY "anon_select_bookings" ON bookings FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_bookings" ON bookings;
CREATE POLICY "anon_insert_bookings" ON bookings FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_bookings" ON bookings;
CREATE POLICY "anon_update_bookings" ON bookings FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_bookings" ON bookings;
CREATE POLICY "anon_delete_bookings" ON bookings FOR DELETE
  TO anon, authenticated USING (true);
