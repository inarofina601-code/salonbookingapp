import { ShieldCheck, CalendarCheck, Sparkles, Users } from 'lucide-react';

const FEATURES = [
  {
    icon: <CalendarCheck className="w-6 h-6" />,
    title: 'Booking Online 24/7',
    desc: 'Pesan layanan kapan saja tanpa antrian. Konfirmasi langsung dan otomatis.',
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: 'Stylist Profesional',
    desc: 'Tim bersertifikat dengan pengalaman bertahun-tahun di industri kecantikan.',
  },
  {
    icon: <ShieldCheck className="w-6 h-6" />,
    title: 'Produk Premium',
    desc: 'Menggunakan produk berkualitas tinggi yang aman dan teruji.',
  },
  {
    icon: <Sparkles className="w-6 h-6" />,
    title: 'Pengalaman Mewah',
    desc: 'Suasana salon yang nyaman dan elegan untuk relaksasi total.',
  },
];

type Props = {
  onBook: () => void;
};

export default function Features({ onBook }: Props) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid lg:grid-cols-2 gap-12 items-center">
        <div className="relative order-2 lg:order-1">
          <img
            src="https://images.pexels.com/photos/7750114/pexels-photo-7750114.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
            alt="Interior salon mewah"
            className="rounded-3xl shadow-xl w-full h-[420px] object-cover"
          />
          <div className="absolute -bottom-6 -right-6 bg-white rounded-2xl shadow-xl p-5 max-w-xs hidden sm:block">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {['33867520', '33867554', '33867535'].map((id) => (
                  <img
                    key={id}
                    src={`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&h=100&w=100`}
                    alt=""
                    className="w-9 h-9 rounded-full object-cover border-2 border-white"
                  />
                ))}
              </div>
              <div>
                <p className="text-sm font-bold text-stone-800">5.000+ pelanggan</p>
                <p className="text-xs text-stone-500">mempercayakan kecantikan mereka pada kami</p>
              </div>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <p className="text-rose-500 font-medium text-sm uppercase tracking-wider mb-2">Kenapa Glow&amp;Grace?</p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-stone-800 mb-4">
            Pengalaman salon yang berbeda
          </h2>
          <p className="text-stone-600 mb-8">
            Kami menggabungkan keahlian profesional, produk premium, dan teknologi booking modern
            untuk memberikan pengalaman terbaik bagi setiap pelanggan.
          </p>

          <div className="grid sm:grid-cols-2 gap-5">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex gap-3">
                <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  {f.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-stone-800 text-sm mb-1">{f.title}</h3>
                  <p className="text-xs text-stone-500 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={onBook}
            className="mt-8 px-6 py-3 rounded-full bg-stone-900 text-white font-semibold hover:bg-stone-800 transition-all active:scale-95"
          >
            Mulai Booking
          </button>
        </div>
      </div>
    </section>
  );
}
