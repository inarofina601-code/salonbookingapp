import { useEffect, useState } from 'react';
import { Loader2, Search, CalendarX2, XCircle, Scissors, Calendar, Clock, User, Phone } from 'lucide-react';
import { fetchBookingsByPhone, cancelBooking } from '@/lib/queries';
import type { BookingWithRelations } from '@/lib/supabase';
import { formatCurrency, formatDate, formatDuration, formatTime, statusLabel, statusClass } from '@/lib/format';

export default function MyBookings() {
  const [phone, setPhone] = useState('');
  const [searchedPhone, setSearchedPhone] = useState('');
  const [bookings, setBookings] = useState<BookingWithRelations[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const handleSearch = async () => {
    const p = phone.trim();
    if (!p) return;
    setLoading(true);
    setError(null);
    setSearched(true);
    setSearchedPhone(p);
    try {
      const data = await fetchBookingsByPhone(p);
      setBookings(data);
    } catch (e: any) {
      setError(e?.message ?? 'Gagal memuat booking.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: string) => {
    setCancellingId(id);
    try {
      await cancelBooking(id);
      const data = await fetchBookingsByPhone(searchedPhone);
      setBookings(data);
    } catch (e: any) {
      setError(e?.message ?? 'Gagal membatalkan booking.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-8">
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-stone-800 mb-2">Booking Saya</h1>
        <p className="text-stone-600">Lihat dan kelola janji temu Anda dengan nomor WhatsApp.</p>
      </div>

      <div className="bg-white rounded-2xl border border-stone-100 p-5 mb-8 shadow-sm">
        <label className="flex items-center gap-1.5 text-sm font-medium text-stone-700 mb-2">
          <Phone className="w-4 h-4 text-rose-500" />
          Masukkan nomor WhatsApp Anda
        </label>
        <div className="flex gap-2">
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="08xxxxxxxxxx"
            className="flex-1 px-4 py-3 rounded-xl border border-stone-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100 outline-none transition-all text-stone-800"
          />
          <button
            onClick={handleSearch}
            disabled={loading || !phone.trim()}
            className="px-6 py-3 rounded-xl bg-stone-900 text-white font-semibold hover:bg-stone-800 transition-all disabled:opacity-50 active:scale-95 flex items-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Cari
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 text-sm">
          {error}
        </div>
      )}

      {searched && !loading && bookings.length === 0 && !error && (
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto rounded-full bg-stone-100 flex items-center justify-center mb-4">
            <CalendarX2 className="w-8 h-8 text-stone-400" />
          </div>
          <p className="text-stone-600 font-medium">Belum ada booking untuk nomor ini.</p>
          <p className="text-sm text-stone-400 mt-1">Coba nomor lain atau buat booking baru.</p>
        </div>
      )}

      {bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((b) => (
            <article
              key={b.id}
              className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex flex-col sm:flex-row gap-4">
                {b.service?.image_url && (
                  <img
                    src={b.service.image_url}
                    alt={b.service.name}
                    className="w-full sm:w-32 h-32 rounded-xl object-cover shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h3 className="font-serif text-lg font-bold text-stone-800 flex items-center gap-1.5">
                        <Scissors className="w-4 h-4 text-rose-500" />
                        {b.service?.name}
                      </h3>
                      <p className="text-sm text-stone-500 flex items-center gap-1 mt-0.5">
                        <User className="w-3.5 h-3.5" />
                        {b.stylist?.name}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold border ${statusClass(
                        b.status
                      )}`}
                    >
                      {statusLabel(b.status)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm text-stone-600 mt-3">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-rose-400" />
                      {formatDate(b.booking_date)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-rose-400" />
                      {formatTime(b.booking_time)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-stone-100">
                    <div className="text-sm">
                      <span className="text-stone-500">{formatDuration(b.service?.duration_minutes ?? 0)} • </span>
                      <span className="font-bold text-stone-800">{formatCurrency(Number(b.service?.price ?? 0))}</span>
                    </div>
                    {(b.status === 'pending' || b.status === 'confirmed') && (
                      <button
                        onClick={() => handleCancel(b.id)}
                        disabled={cancellingId === b.id}
                        className="flex items-center gap-1 px-4 py-2 rounded-full bg-rose-50 text-rose-600 text-sm font-medium hover:bg-rose-500 hover:text-white transition-all disabled:opacity-50 active:scale-95"
                      >
                        {cancellingId === b.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <XCircle className="w-4 h-4" />
                        )}
                        Batalkan
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
