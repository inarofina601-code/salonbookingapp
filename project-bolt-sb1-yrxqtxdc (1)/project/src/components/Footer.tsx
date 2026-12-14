import { Scissors, Instagram, Facebook, Mail, Phone, MapPin, Download } from 'lucide-react';

type Props = {
  onNavigate: (page: 'home' | 'services' | 'stylists' | 'bookings' | 'admin') => void;
  isAdmin?: boolean;
  isStaff?: boolean;
};

export default function Footer({ onNavigate, isAdmin = false, isStaff = false }: Props) {
  return (
    <footer className="bg-stone-900 text-stone-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center">
                <Scissors className="w-5 h-5 text-white" />
              </div>
              <span className="font-serif text-lg font-bold text-white">
                Glow<span className="text-rose-400">&amp;Grace</span>
              </span>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed">
              Salon kecantikan premium untuk merawat keindahan dan kepercayaan diri Anda.
            </p>
            <div className="flex items-center gap-3 mt-4">
              <a href="#" className="w-9 h-9 rounded-full bg-stone-800 hover:bg-rose-500 transition-colors flex items-center justify-center">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-stone-800 hover:bg-rose-500 transition-colors flex items-center justify-center">
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Navigasi</h4>
            <ul className="space-y-2 text-sm">
              <li><button onClick={() => onNavigate('home')} className="hover:text-rose-400 transition-colors">Beranda</button></li>
              <li><button onClick={() => onNavigate('services')} className="hover:text-rose-400 transition-colors">Layanan</button></li>
              <li><button onClick={() => onNavigate('stylists')} className="hover:text-rose-400 transition-colors">Stylist</button></li>
              <li><button onClick={() => onNavigate('bookings')} className="hover:text-rose-400 transition-colors">Booking Saya</button></li>
              {(isAdmin || isStaff) && (
                <li><button onClick={() => onNavigate('admin')} className="hover:text-rose-400 transition-colors">{isStaff ? 'Jadwal Saya' : 'Admin'}</button></li>
              )}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Jam Operasional</h4>
            <ul className="space-y-2 text-sm text-stone-400">
              <li>Senin - Jumat: 09.00 - 18.00</li>
              <li>Sabtu: 09.00 - 17.00</li>
              <li>Minggu: Tutup</li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Kontak</h4>
            <ul className="space-y-3 text-sm text-stone-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-rose-400" />
                <span>Jl. Melati No. 12, Jakarta Selatan</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0 text-rose-400" />
                <span>(021) 555-1234</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0 text-rose-400" />
                <span>hello@glowgrace.id</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-stone-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>&copy; {new Date().getFullYear()} Glow&amp;Grace Beauty Salon. All rights reserved.</p>
          <a
            href="/project.zip"
            download
            className="flex items-center gap-1.5 text-stone-400 hover:text-rose-400 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Download Project (.zip)
          </a>
        </div>
      </div>
    </footer>
  );
}
