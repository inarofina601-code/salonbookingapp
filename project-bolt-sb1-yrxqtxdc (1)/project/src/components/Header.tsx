import { Scissors, LogOut } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Role } from '@/lib/auth';

type Props = {
  onNavigate: (page: 'home' | 'services' | 'stylists' | 'bookings' | 'admin') => void;
  onBook: () => void;
  currentPage: string;
  session: unknown;
  role: Role | null;
};

export default function Header({ onNavigate, onBook, currentPage, session, role }: Props) {
  const navItems: { key: 'home' | 'services' | 'stylists' | 'bookings' | 'admin'; label: string }[] = [
    { key: 'home', label: 'Beranda' },
    { key: 'services', label: 'Layanan' },
    { key: 'stylists', label: 'Stylist' },
    { key: 'bookings', label: 'Booking Saya' },
    ...(role === 'admin' || role === 'staff'
      ? [{ key: 'admin' as const, label: role === 'admin' ? 'Admin' : 'Jadwal Saya' }]
      : []),
  ];

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    onNavigate('home');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-rose-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 group"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
              <Scissors className="w-5 h-5 text-white" />
            </div>
            <span className="font-serif text-lg font-bold text-stone-800 tracking-tight">
              Glow<span className="text-rose-500">&amp;Grace</span>
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => onNavigate(item.key)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  currentPage === item.key
                    ? 'bg-rose-50 text-rose-600'
                    : 'text-stone-600 hover:text-rose-500 hover:bg-rose-50/50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {session ? (
              <button
                onClick={handleSignOut}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-stone-200 text-stone-700 text-sm font-semibold hover:bg-stone-50 transition-all active:scale-95"
              >
                <LogOut className="w-4 h-4" />
                Keluar
              </button>
            ) : (
              <button
                onClick={onBook}
                className="px-5 py-2.5 rounded-full bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800 transition-all shadow-sm hover:shadow-md active:scale-95"
              >
                Booking Sekarang
              </button>
            )}
          </div>
        </div>

        {/* mobile nav */}
        <nav className="md:hidden flex items-center gap-1 overflow-x-auto pb-2 -mt-1">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => onNavigate(item.key)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                currentPage === item.key
                  ? 'bg-rose-50 text-rose-600'
                  : 'text-stone-600 hover:text-rose-500'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
