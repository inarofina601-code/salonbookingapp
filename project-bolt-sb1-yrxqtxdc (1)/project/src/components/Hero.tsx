import { Sparkles, Clock, Award, Heart } from 'lucide-react';

type Props = {
  onBook: () => void;
  onExplore: () => void;
};

export default function Hero({ onBook, onExplore }: Props) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-rose-50 via-stone-50 to-pink-50">
      <div className="absolute top-0 right-0 w-96 h-96 bg-rose-200/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-pink-200/30 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/70 backdrop-blur border border-rose-100 text-rose-600 text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              Salon Kecantikan Premium #1 di Jakarta
            </div>
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-stone-800 leading-[1.1] mb-6">
              Wujudkan kecantikan<br />
              <span className="bg-gradient-to-r from-rose-500 to-pink-600 bg-clip-text text-transparent">
                yang memikat
              </span>
            </h1>
            <p className="text-lg text-stone-600 leading-relaxed mb-8 max-w-xl">
              Pengalaman salon mewah dengan stylist profesional berpengalaman.
              Pesan layanan favorit Anda kapan saja, di mana saja.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={onBook}
                className="px-7 py-3.5 rounded-full bg-stone-900 text-white font-semibold hover:bg-stone-800 transition-all shadow-lg hover:shadow-xl active:scale-95"
              >
                Booking Sekarang
              </button>
              <button
                onClick={onExplore}
                className="px-7 py-3.5 rounded-full bg-white text-stone-800 font-semibold border border-stone-200 hover:border-rose-300 hover:text-rose-600 transition-all active:scale-95"
              >
                Lihat Layanan
              </button>
            </div>

            <div className="grid grid-cols-3 gap-6 mt-12">
              <Stat icon={<Award className="w-5 h-5 text-rose-500" />} value="8+" label="Tahun Pengalaman" />
              <Stat icon={<Heart className="w-5 h-5 text-rose-500" />} value="5K+" label="Pelanggan Puas" />
              <Stat icon={<Clock className="w-5 h-5 text-rose-500" />} value="20+" label="Layanan Tersedia" />
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4 mt-12">
                <img
                  src="https://images.pexels.com/photos/13068377/pexels-photo-13068377.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
                  alt="Interior salon"
                  className="rounded-2xl shadow-xl w-full h-64 object-cover"
                />
                <img
                  src="https://images.pexels.com/photos/6135675/pexels-photo-6135675.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
                  alt="Manicure"
                  className="rounded-2xl shadow-xl w-full h-48 object-cover"
                />
              </div>
              <div className="space-y-4">
                <img
                  src="https://images.pexels.com/photos/4981475/pexels-photo-4981475.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
                  alt="Hair styling"
                  className="rounded-2xl shadow-xl w-full h-48 object-cover"
                />
                <img
                  src="https://images.pexels.com/photos/36436447/pexels-photo-36436447.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
                  alt="Facial treatment"
                  className="rounded-2xl shadow-xl w-full h-64 object-cover"
                />
              </div>
            </div>
            <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl shadow-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-stone-800">Booking Online</p>
                <p className="text-xs text-stone-500">Mudah &amp; Cepat</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1">{icon}</div>
      <p className="text-2xl font-bold text-stone-800 font-serif">{value}</p>
      <p className="text-xs text-stone-500">{label}</p>
    </div>
  );
}
