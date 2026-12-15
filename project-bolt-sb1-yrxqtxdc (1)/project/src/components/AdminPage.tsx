import { useEffect, useMemo, useState } from 'react';
import {
  Loader2,
  RefreshCw,
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  Search,
  Scissors,
  NotebookPen,
} from 'lucide-react';
import { fetchAllBookings, updateBookingStatus } from '@/lib/queries';
import type { BookingStatus, BookingWithRelations } from '@/lib/supabase';
import {
  formatCurrency,
  formatDate,
  formatDuration,
  formatTime,
  statusLabel,
  statusClass,
} from '@/lib/format';

type StatusFilter = 'all' | BookingStatus;

type Props = {
  staffStylistId: string | null;
};

export default function AdminPage({ staffStylistId }: Props) {
  const [bookings, setBookings] = useState<BookingWithRelations[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAllBookings();
      setBookings(data);
    } catch (e: any) {
      setError(e?.message ?? 'Gagal memuat data booking.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const visible = useMemo(
    () =>
      staffStylistId
        ? bookings.filter((b) => b.stylist_id === staffStylistId)
        : bookings,
    [bookings, staffStylistId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visible.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.customer_name.toLowerCase().includes(q) ||
        b.customer_phone.includes(q) ||
        (b.service?.name ?? '').toLowerCase().includes(q) ||
        (b.stylist?.name ?? '').toLowerCase().includes(q)
      );
    });
  }, [visible, statusFilter, search]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: visible.length };
    for (const b of visible) c[b.status] = (c[b.status] ?? 0) + 1;
    return c;
  }, [visible]);

  const handleStatus = async (id: string, status: BookingStatus) => {
    setUpdatingId(id);
    try {
      await updateBookingStatus(id, status);
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status } : b))
      );
    } catch (e: any) {
      setError(e?.message ?? 'Gagal mengubah status booking.');
    } finally {
      setUpdatingId(null);
    }
  };

  const filters: { key: StatusFilter; label: string }[] = [
    { key: 'all', label: `Semua (${counts.all ?? 0})` },
    { key: 'pending', label: `Menunggu (${counts.pending ?? 0})` },
    { key: 'confirmed', label: `Dikonfirmasi (${counts.confirmed ?? 0})` },
    { key: 'completed', label: `Selesai (${counts.completed ?? 0})` },
    { key: 'cancelled', label: `Dibatalkan (${counts.cancelled ?? 0})` },
  ];

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-stone-800">
            {staffStylistId ? 'Jadwal Saya' : 'Admin — Semua Booking'}
          </h1>
          <p className="text-stone-600 mt-1">
            {staffStylistId
              ? 'Daftar janji temu pelanggan untuk stylist Anda.'
              : 'Kelola seluruh janji temu pelanggan salon.'}
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-700 text-sm font-medium hover:bg-stone-50 transition-all flex items-center gap-2 disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Muat Ulang
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-stone-100 p-4 mb-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, nomor WhatsApp, layanan, atau stylist..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100 outline-none transition-all text-sm text-stone-800"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setStatusFilter(f.key)}
                className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${
                  statusFilter === f.key
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 text-sm">
          {error}
        </div>
      )}

      {loading && bookings.length === 0 && (
        <div className="flex items-center justify-center py-20 text-stone-400">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      )}

      {!loading && filtered.length === 0 && !error && (
        <div className="text-center py-16 text-stone-500">
          <p className="font-medium">Tidak ada booking yang cocok.</p>
          <p className="text-sm text-stone-400 mt-1">Coba ubah filter atau kata kunci pencarian.</p>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="space-y-4">
          {filtered.map((b) => (
            <article
              key={b.id}
              className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex flex-col lg:flex-row gap-5">
                {b.service?.image_url && (
                  <img
                    src={b.service.image_url}
                    alt={b.service.name}
                    className="w-full lg:w-36 h-36 rounded-xl object-cover shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <h3 className="font-serif text-lg font-bold text-stone-800 flex items-center gap-1.5">
                        <Scissors className="w-4 h-4 text-rose-500" />
                        {b.service?.name}
                        <span className="text-xs font-sans font-medium text-stone-400">
                          ({formatCurrency(Number(b.service?.price ?? 0))} • {formatDuration(b.service?.duration_minutes ?? 0)})
                        </span>
                      </h3>
                      <p className="text-sm text-stone-500 flex items-center gap-1 mt-0.5">
                        <User className="w-3.5 h-3.5" />
                        Stylist: {b.stylist?.name}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold border ${statusClass(b.status)}`}
                    >
                      {statusLabel(b.status)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-stone-600">
                    <span className="flex items-center gap-1.5">
                      <User className="w-4 h-4 text-rose-400" />
                      {b.customer_name}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-rose-400" />
                      {b.customer_phone}
                    </span>
                    {b.customer_email && (
                      <span className="flex items-center gap-1.5">
                        <Mail className="w-4 h-4 text-rose-400" />
                        {b.customer_email}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-rose-400" />
                      {formatDate(b.booking_date)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-rose-400" />
                      {formatTime(b.booking_time)}
                    </span>
                    {b.notes && (
                      <span className="flex items-center gap-1.5 sm:col-span-2">
                        <NotebookPen className="w-4 h-4 text-rose-400 shrink-0" />
                        <span className="italic text-stone-500">{b.notes}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-stone-100">
                    {b.status !== 'confirmed' && b.status !== 'completed' && (
                      <button
                        onClick={() => handleStatus(b.id, 'confirmed')}
                        disabled={updatingId === b.id}
                        className="px-4 py-2 rounded-full text-sm font-medium transition-all disabled:opacity-50 active:scale-95 bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white"
                      >
                        Konfirmasi
                      </button>
                    )}
                    {b.status !== 'completed' && b.status !== 'cancelled' && (
                      <button
                        onClick={() => handleStatus(b.id, 'completed')}
                        disabled={updatingId === b.id}
                        className="px-4 py-2 rounded-full text-sm font-medium transition-all disabled:opacity-50 active:scale-95 bg-sky-50 text-sky-700 hover:bg-sky-500 hover:text-white"
                      >
                        Tandai Selesai
                      </button>
                    )}
                    {b.status !== 'cancelled' && (
                      <button
                        onClick={() => handleStatus(b.id, 'cancelled')}
                        disabled={updatingId === b.id}
                        className="px-4 py-2 rounded-full text-sm font-medium transition-all disabled:opacity-50 active:scale-95 bg-rose-50 text-rose-600 hover:bg-rose-500 hover:text-white"
                      >
                        Batalkan
                      </button>
                    )}
                    {updatingId === b.id && (
                      <Loader2 className="w-4 h-4 animate-spin text-stone-400" />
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
