import { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Hero from '@/components/Hero';
import Features from '@/components/Features';
import ServicesSection from '@/components/ServicesSection';
import StylistsSection from '@/components/StylistsSection';
import Testimonials from '@/components/Testimonials';
import MyBookings from '@/components/MyBookings';
import AdminPage from '@/components/AdminPage';
import AuthScreen from '@/components/AuthScreen';
import BookingModal from '@/components/BookingModal';
import { AuthProvider, useAuth } from '@/lib/auth';
import type { Service, Stylist } from '@/lib/supabase';

type Page = 'home' | 'services' | 'stylists' | 'bookings' | 'admin';

function Shell() {
  const { session, profile, loading } = useAuth();
  const [page, setPage] = useState<Page>('home');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [preService, setPreService] = useState<Service | null>(null);
  const [preStylist, setPreStylist] = useState<Stylist | null>(null);

  const navigate = (p: Page) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openBooking = (service?: Service | null, stylist?: Stylist | null) => {
    setPreService(service ?? null);
    setPreStylist(stylist ?? null);
    setBookingOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-rose-200 border-t-rose-500 animate-spin" />
      </div>
    );
  }

  const isStaff = profile?.role === 'staff';
  const isAdmin = profile?.role === 'admin';

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header
        onNavigate={navigate}
        onBook={() => openBooking()}
        currentPage={page}
        session={session}
        role={profile?.role ?? null}
      />

      <main className="flex-1">
        {!session ? (
          <AuthScreen onDone={() => navigate('home')} />
        ) : (
          <>
            {page === 'home' && (
              <>
                <Hero onBook={() => openBooking()} onExplore={() => navigate('services')} />
                <Features onBook={() => openBooking()} />
                <ServicesSection onBookService={(s) => openBooking(s)} />
                <StylistsSection onBookStylist={(s) => openBooking(null, s)} />
                <Testimonials onBook={() => openBooking()} />
              </>
            )}

            {page === 'services' && (
              <div className="pt-6">
                <ServicesSection onBookService={(s) => openBooking(s)} />
                <Features onBook={() => openBooking()} />
                <Testimonials onBook={() => openBooking()} />
              </div>
            )}

            {page === 'stylists' && (
              <div className="pt-6">
                <StylistsSection onBookStylist={(s) => openBooking(null, s)} />
              </div>
            )}

            {page === 'bookings' && <MyBookings />}

            {page === 'admin' && (isAdmin || isStaff) && (
              <AdminPage staffStylistId={isStaff ? profile?.stylist_id ?? null : null} />
            )}
          </>
        )}
      </main>

      <Footer onNavigate={navigate} isAdmin={isAdmin} isStaff={isStaff} />

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        preselectedService={preService}
        preselectedStylist={preStylist}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}
