import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { Stylist } from '@/lib/supabase';
import { fetchStylists } from '@/lib/queries';

type Props = {
  onBookStylist: (stylist: Stylist) => void;
};

export default function StylistsSection({ onBookStylist }: Props) {
  const [stylists, setStylists] = useState<Stylist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStylists()
      .then(setStylists)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="bg-gradient-to-b from-stone-50 to-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-rose-500 font-medium text-sm uppercase tracking-wider mb-2">Tim Profesional</p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-stone-800 mb-3">
            Stylist Berpengalaman Kami
          </h2>
          <p className="text-stone-600 max-w-2xl mx-auto">
            Bertemu dengan tim ahli yang siap membantu Anda tampil memukau.
          </p>
        </div>

        {loading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-stone-100 p-6 text-center animate-pulse">
                <div className="w-24 h-24 mx-auto rounded-full bg-stone-100 mb-4" />
                <div className="h-5 bg-stone-100 rounded w-2/3 mx-auto mb-2" />
                <div className="h-4 bg-stone-100 rounded w-full" />
              </div>
            ))}
          </div>
        )}

        {error && <p className="text-center text-rose-600">Gagal memuat stylist: {error}</p>}

        {!loading && !error && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stylists.map((stylist) => (
              <article
                key={stylist.id}
                className="group bg-white rounded-2xl border border-stone-100 p-6 text-center hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="relative w-28 h-28 mx-auto mb-4">
                  {stylist.avatar_url && (
                    <img
                      src={stylist.avatar_url}
                      alt={stylist.name}
                      className="w-full h-full rounded-full object-cover ring-4 ring-rose-50 group-hover:ring-rose-100 transition-all"
                    />
                  )}
                  <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-emerald-400 border-2 border-white" />
                </div>
                <h3 className="font-serif text-lg font-bold text-stone-800 mb-1">{stylist.name}</h3>
                <p className="text-xs text-stone-500 leading-relaxed mb-3 line-clamp-2">{stylist.bio}</p>
                <div className="flex flex-wrap justify-center gap-1.5 mb-4">
                  {stylist.specialties.map((sp) => (
                    <span
                      key={sp}
                      className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 text-xs font-medium"
                    >
                      {sp}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => onBookStylist(stylist)}
                  className="w-full py-2 rounded-full bg-stone-50 text-stone-700 text-sm font-semibold hover:bg-stone-900 hover:text-white transition-all flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Pilih Stylist
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
