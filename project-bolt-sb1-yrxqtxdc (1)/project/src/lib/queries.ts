import { supabase } from '@/lib/supabase';
import type { Booking, BookingStatus, BookingWithRelations, Service, Stylist } from '@/lib/supabase';

export async function fetchServices(): Promise<Service[]> {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('active', true)
    .order('category', { ascending: true })
    .order('price', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function fetchStylists(): Promise<Stylist[]> {
  const { data, error } = await supabase
    .from('stylists')
    .select('*')
    .eq('active', true)
    .order('name', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function fetchBookingsByPhone(phone: string): Promise<BookingWithRelations[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*, service:services(*), stylist:stylists(*)')
    .eq('customer_phone', phone)
    .order('booking_date', { ascending: false })
    .order('booking_time', { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as BookingWithRelations[];
}

export async function fetchTakenSlots(
  stylistId: string,
  date: string
): Promise<string[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('booking_time')
    .eq('stylist_id', stylistId)
    .eq('booking_date', date)
    .neq('status', 'cancelled');
  if (error) throw error;
  return (data ?? []).map((b) => b.booking_time);
}

export type CreateBookingInput = {
  service_id: string;
  stylist_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  booking_date: string;
  booking_time: string;
  notes?: string;
};

export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .insert(input)
    .select('*')
    .single();
  if (error) throw error;
  return data as unknown as Booking;
}

export async function cancelBooking(id: string): Promise<void> {
  const { error } = await supabase
    .from('bookings')
    .update({ status: 'cancelled' })
    .eq('id', id);
  if (error) throw error;
}

export async function fetchAllBookings(): Promise<BookingWithRelations[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*, service:services(*), stylist:stylists(*)')
    .order('booking_date', { ascending: false })
    .order('booking_time', { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as BookingWithRelations[];
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatus
): Promise<void> {
  const { error } = await supabase
    .from('bookings')
    .update({ status })
    .eq('id', id);
  if (error) throw error;
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('verify_admin_password', {
    p_password: password,
  });
  if (error) throw error;
  return data === true;
}
