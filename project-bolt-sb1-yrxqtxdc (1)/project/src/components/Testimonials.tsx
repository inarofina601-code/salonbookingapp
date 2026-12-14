import { Star, Quote } from 'lucide-react';

type Props = {
  onBook: () => void;
};

const REVIEWS = [
  {
    name: 'Maria Tanaka',
    text: 'Pelayanan sangat profesional dan hasilnya memuaskan. Booking onlinenya juga gampang banget!',
    rating: 5,
    service: 'Hair Coloring',
  },
  {
    name: 'Siti Rahmawati',
    text: 'Salonnya bersih dan nyaman. Stylistnya ramah dan ahli. Pasti balik lagi.',
    rating: 5,
    service: 'Facial Treatment',
  },
  {
    name: 'Putri Lestari',
    text: 'Nail art-nya cantik-cantik! Prosesnya cepat dan hasilnya tahan lama.',
    rating: 5,
    service: 'Nail Art',
  },
];

export default function Testimonials({ onBook }: Props) {
  return (
    <section className="bg-gradient-to-br from-stone-900 to-stone-800 text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-rose-400 font-medium text-sm uppercase tracking-wider mb-2">Testimoni</p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-3">Apa kata pelanggan kami</h2>
          <div className="flex items-center justify-center gap-1 text-amber-400">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="w-5 h-5 fill-current" />
            ))}
            <span className="text-sm text-stone-300 ml-2">4.9/5 dari 500+ ulasan</span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {REVIEWS.map((r) => (
            <div
              key={r.name}
              className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors"
            >
              <Quote className="w-8 h-8 text-rose-400/50 mb-3" />
              <p className="text-stone-200 text-sm leading-relaxed mb-4">&ldquo;{r.text}&rdquo;</p>
              <div className="flex items-center gap-1 mb-3">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <div className="flex items-center justify-between">
                <p className="font-semibold text-sm">{r.name}</p>
                <span className="text-xs text-rose-300 bg-rose-500/20 px-2 py-0.5 rounded-full">{r.service}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center bg-white/5 backdrop-blur border border-white/10 rounded-3xl p-8 md:p-10">
          <h3 className="font-serif text-2xl md:text-3xl font-bold mb-3">
            Siap tampil memukau?
          </h3>
          <p className="text-stone-300 mb-6 max-w-xl mx-auto">
            Pesan layanan favorit Anda sekarang dan rasakan pengalaman kecantikan terbaik.
          </p>
          <button
            onClick={onBook}
            className="px-8 py-3.5 rounded-full bg-gradient-to-r from-rose-500 to-pink-600 text-white font-semibold hover:shadow-xl hover:shadow-rose-500/20 transition-all active:scale-95"
          >
            Booking Sekarang
          </button>
        </div>
      </div>
    </section>
  );
}
