import { useEffect, useState } from 'react';
import { Clock, Tag } from 'lucide-react';
import type { Service } from '@/lib/supabase';
import { fetchServices } from '@/lib/queries';
import { formatCurrency, formatDuration } from '@/lib/format';

type Props = {
  onBookService: (service: Service) => void;
};

const CATEGORY_COLORS: Record<string, string> = {
  Rambut: 'bg-rose-50 text-rose-600 border-rose-200',
  Kuku: 'bg-pink-50 text-pink-600 border-pink-200',
  Wajah: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  Makeup: 'bg-amber-50 text-amber-600 border-amber-200',
  Tubuh: 'bg-sky-50 text-sky-600 border-sky-200',
};

export default function ServicesSection({ onBookService }: Props) {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    fetchServices()
      .then(setServices)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const categories = ['all', ...Array.from(new Set(services.map((s) => s.category)))];
  const filtered = filter === 'all' ? services : services.filter((s) => s.category === filter);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-10">
        <p className="text-rose-500 font-medium text-sm uppercase tracking-wider mb-2">Layanan Kami</p>
        <h2 className="font-serif text-3xl md:text-4xl font-bold text-stone-800 mb-3">
          Pilihan Layanan Terlengkap
        </h2>
        <p className="text-stone-600 max-w-2xl mx-auto">
          Dari perawatan rambut hingga makeup profesional, semua dilakukan oleh ahli bersertifikat.
        </p>
      </div>

      {loading && <LoadingGrid />}
      {error && <ErrorState message={error} />}

      {!loading && !error && (
        <>
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  filter === cat
                    ? 'bg-stone-900 text-white'
                    : 'bg-white text-stone-600 border border-stone-200 hover:border-rose-300'
                }`}
              >
                {cat === 'all' ? 'Semua' : cat}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((service) => (
              <article
                key={service.id}
                className="group bg-white rounded-2xl border border-stone-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="relative h-52 overflow-hidden">
                  {service.image_url && (
                    <img
                      src={service.image_url}
                      alt={service.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <span
                    className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold border backdrop-blur ${
                      CATEGORY_COLORS[service.category] ?? 'bg-white/90 text-stone-600 border-stone-200'
                    }`}
                  >
                    {service.category}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-serif text-lg font-bold text-stone-800 mb-1">{service.name}</h3>
                  <p className="text-sm text-stone-500 leading-relaxed mb-4 line-clamp-2">
                    {service.description}
                  </p>
                  <div className="flex items-center justify-between text-sm text-stone-600 mb-4">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-rose-400" />
                      {formatDuration(service.duration_minutes)}
                    </span>
                    <span className="flex items-center gap-1 font-bold text-stone-800 text-base">
                      <Tag className="w-4 h-4 text-rose-400" />
                      {formatCurrency(Number(service.price))}
                    </span>
                  </div>
                  <button
                    onClick={() => onBookService(service)}
                    className="w-full py-2.5 rounded-full bg-rose-50 text-rose-600 font-semibold text-sm hover:bg-rose-500 hover:text-white transition-all active:scale-95"
                  >
                    Booking Layanan Ini
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function LoadingGrid() {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-stone-100 overflow-hidden animate-pulse">
          <div className="h-52 bg-stone-100" />
          <div className="p-5 space-y-3">
            <div className="h-5 bg-stone-100 rounded w-2/3" />
            <div className="h-4 bg-stone-100 rounded w-full" />
            <div className="h-10 bg-stone-100 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="text-center py-12">
      <p className="text-rose-600">Gagal memuat layanan: {message}</p>
    </div>
  );
}
