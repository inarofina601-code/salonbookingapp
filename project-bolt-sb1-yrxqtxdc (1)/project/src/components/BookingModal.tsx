import { useEffect, useMemo, useState } from 'react';
import { X, Check, ChevronLeft, ChevronRight, Calendar, Clock, User, Phone, Scissors, Loader2, PartyPopper } from 'lucide-react';
import type { Service, Stylist } from '@/lib/supabase';
import { fetchServices, fetchStylists, fetchTakenSlots, createBooking } from '@/lib/queries';
import { generateTimeSlots, todayISO, maxBookingDate, dayLabel } from '@/lib/time';
import { formatCurrency, formatDuration, formatDate, formatTime } from '@/lib/format';

type Props = {
  open: boolean;
  onClose: () => void;
  preselectedService?: Service | null;
  preselectedStylist?: Stylist | null;
};

type Step = 1 | 2 | 3 | 4 | 5;

export default function BookingModal({ open, onClose, preselectedService, preselectedStylist }: Props) {
  const [step, setStep] = useState<Step>(preselectedService ? (preselectedStylist ? 3 : 2) : 1);
  const [services, setServices] = useState<Service[]>([]);
  const [stylists, setStylists] = useState<Stylist[]>([]);
  const [selectedService, setSelectedService] = useState<Service | null>(preselectedService ?? null);
  const [selectedStylist, setSelectedStylist] = useState<Stylist | null>(preselectedStylist ?? null);
  const [date, setDate] = useState<string>('');
  const [time, setTime] = useState<string>('');
  const [takenSlots, setTakenSlots] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    Promise.all([fetchServices(), fetchStylists()])
      .then(([s, st]) => {
        setServices(s);
        setStylists(st);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [open]);

  // reset when opening
  useEffect(() => {
    if (open) {
      setStep(preselectedService ? (preselectedStylist ? 3 : 2) : 1);
      setSelectedService(preselectedService ?? null);
      setSelectedStylist(preselectedStylist ?? null);
      setError(null);
      setSuccess(false);
      setDate('');
      setTime('');
      setName('');
      setPhone('');
      setEmail('');
      setNotes('');
    }
  }, [open, preselectedService, preselectedStylist]);

  // load taken slots when stylist + date chosen
  useEffect(() => {
    if (!selectedStylist || !date) {
      setTakenSlots([]);
      return;
    }
    fetchTakenSlots(selectedStylist.id, date)
      .then(setTakenSlots)
      .catch(() => setTakenSlots([]));
  }, [selectedStylist, date]);

  const timeSlots = useMemo(() => generateTimeSlots(), []);

  if (!open) return null;

  const close = () => {
    if (submitting) return;
    onClose();
  };

  const handleNext = () => {
    setError(null);
    setStep((s) => (Math.min(5, s + 1)) as Step);
  };

  const handleBack = () => {
    setError(null);
    setStep((s) => (Math.max(1, s - 1)) as Step);
  };

  const handleSubmit = async () => {
    if (!selectedService || !selectedStylist || !date || !time || !name.trim() || !phone.trim()) {
      setError('Mohon lengkapi semua data wajib.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await createBooking({
        service_id: selectedService.id,
        stylist_id: selectedStylist.id,
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        customer_email: email.trim() || undefined,
        booking_date: date,
        booking_time: time,
        notes: notes.trim() || undefined,
      });
      setSuccess(true);
      setStep(5);
    } catch (e: any) {
      if (e?.code === '23505') {
        setError('Slot waktu ini baru saja dipesan. Silakan pilih waktu lain.');
        setStep(3);
      } else {
        setError(e?.message ?? 'Gagal membuat booking.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-stone-900/50 backdrop-blur-sm" onClick={close} />
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
          <div>
            <h2 className="font-serif text-xl font-bold text-stone-800">
              {success ? 'Booking Berhasil' : 'Pesan Layanan'}
            </h2>
            {!success && (
              <p className="text-xs text-stone-500 mt-0.5">Langkah {step} dari 4</p>
            )}
          </div>
          <button
            onClick={close}
            className="w-9 h-9 rounded-full hover:bg-stone-100 flex items-center justify-center text-stone-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* progress bar */}
        {!success && (
          <div className="px-6 pt-3">
            <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-pink-600 rounded-full transition-all duration-500"
                style={{ width: `${(step / 4) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {loading && (
            <div className="flex items-center justify-center py-12 text-stone-400">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          )}

          {!loading && error && step !== 3 && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 text-sm">
              {error}
            </div>
          )}

          {!loading && !success && step === 1 && (
            <Step1
              services={services}
              selected={selectedService}
              onSelect={(s) => {
                setSelectedService(s);
                handleNext();
              }}
            />
          )}

          {!loading && !success && step === 2 && (
            <Step2
              stylists={stylists}
              selected={selectedStylist}
              onSelect={(s) => {
                setSelectedStylist(s);
                handleNext();
              }}
            />
          )}

          {!loading && !success && step === 3 && (
            <Step3
              date={date}
              time={time}
              timeSlots={timeSlots}
              takenSlots={takenSlots}
              minDate={todayISO()}
              maxDate={maxBookingDate()}
              onDateChange={(d) => {
                setDate(d);
                setTime('');
              }}
              onTimeChange={setTime}
              error={error}
            />
          )}

          {!loading && !success && step === 4 && (
            <Step4
              name={name}
              phone={phone}
              email={email}
              notes={notes}
              onName={setName}
              onPhone={setPhone}
              onEmail={setEmail}
              onNotes={setNotes}
            />
          )}

          {!loading && success && step === 5 && (
            <Step5
              service={selectedService}
              stylist={selectedStylist}
              date={date}
              time={time}
              name={name}
            />
          )}
        </div>

        {/* footer */}
        {!loading && !success && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-stone-100 bg-stone-50/50">
            <button
              onClick={handleBack}
              disabled={step === 1}
              className="flex items-center gap-1 px-4 py-2.5 rounded-full text-stone-600 text-sm font-medium disabled:opacity-0 transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
              Kembali
            </button>

            {step < 4 && (
              <button
                onClick={handleNext}
                disabled={(step === 1 && !selectedService) || (step === 2 && !selectedStylist) || (step === 3 && (!date || !time))}
                className="flex items-center gap-1 px-6 py-2.5 rounded-full bg-stone-900 text-white text-sm font-semibold disabled:bg-stone-300 disabled:cursor-not-allowed hover:bg-stone-800 transition-all active:scale-95"
              >
                Lanjut
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

            {step === 4 && (
              <button
                onClick={handleSubmit}
                disabled={submitting || !name.trim() || !phone.trim()}
                className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-rose-500 to-pink-600 text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all active:scale-95"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Konfirmasi Booking
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {success && (
          <div className="px-6 py-4 border-t border-stone-100 bg-stone-50/50">
            <button
              onClick={close}
              className="w-full py-3 rounded-full bg-stone-900 text-white font-semibold hover:bg-stone-800 transition-all active:scale-95"
            >
              Selesai
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Step components ---------- */

function Step1({
  services,
  selected,
  onSelect,
}: {
  services: Service[];
  selected: Service | null;
  onSelect: (s: Service) => void;
}) {
  return (
    <div>
      <h3 className="font-serif text-lg font-bold text-stone-800 mb-1">Pilih Layanan</h3>
      <p className="text-sm text-stone-500 mb-4">Pilih treatment yang Anda inginkan.</p>
      <div className="grid sm:grid-cols-2 gap-3">
        {services.map((s) => (
          <button
            key={s.id}
            onClick={() => onSelect(s)}
            className={`text-left p-4 rounded-2xl border-2 transition-all flex gap-3 ${
              selected?.id === s.id
                ? 'border-rose-500 bg-rose-50/50'
                : 'border-stone-100 hover:border-rose-200 bg-white'
            }`}
          >
            {s.image_url && (
              <img src={s.image_url} alt={s.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />
            )}
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-stone-800 text-sm">{s.name}</p>
              <p className="text-xs text-stone-500 mb-1">{s.category} • {formatDuration(s.duration_minutes)}</p>
              <p className="text-sm font-bold text-rose-600">{formatCurrency(Number(s.price))}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function Step2({
  stylists,
  selected,
  onSelect,
}: {
  stylists: Stylist[];
  selected: Stylist | null;
  onSelect: (s: Stylist) => void;
}) {
  return (
    <div>
      <h3 className="font-serif text-lg font-bold text-stone-800 mb-1">Pilih Stylist</h3>
      <p className="text-sm text-stone-500 mb-4">Pilih ahli yang akan menangani Anda.</p>
      <div className="grid sm:grid-cols-2 gap-3">
        {stylists.map((s) => (
          <button
            key={s.id}
            onClick={() => onSelect(s)}
            className={`text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-3 ${
              selected?.id === s.id
                ? 'border-rose-500 bg-rose-50/50'
                : 'border-stone-100 hover:border-rose-200 bg-white'
            }`}
          >
            {s.avatar_url && (
              <img src={s.avatar_url} alt={s.name} className="w-14 h-14 rounded-full object-cover shrink-0" />
            )}
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-stone-800 text-sm">{s.name}</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {s.specialties.map((sp) => (
                  <span key={sp} className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[10px] font-medium">
                    {sp}
                  </span>
                ))}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function Step3({
  date,
  time,
  timeSlots,
  takenSlots,
  minDate,
  maxDate,
  onDateChange,
  onTimeChange,
  error,
}: {
  date: string;
  time: string;
  timeSlots: string[];
  takenSlots: string[];
  minDate: string;
  maxDate: string;
  onDateChange: (d: string) => void;
  onTimeChange: (t: string) => void;
  error: string | null;
}) {
  // generate next 14 days
  const days = useMemo(() => {
    const arr: { iso: string; label: string; disabled: boolean }[] = [];
    const today = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const iso = d.toISOString().split('T')[0];
      const dow = d.getDay();
      arr.push({ iso, label: dayLabel(iso), disabled: dow === 0 }); // closed Sundays
    }
    return arr;
  }, []);

  return (
    <div>
      <h3 className="font-serif text-lg font-bold text-stone-800 mb-1">Pilih Tanggal &amp; Waktu</h3>
      <p className="text-sm text-stone-500 mb-4">Salon buka Senin-Sabtu, 09.00-17.00 WIB.</p>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 text-sm">
          {error}
        </div>
      )}

      <div className="mb-5">
        <label className="flex items-center gap-1.5 text-sm font-medium text-stone-700 mb-2">
          <Calendar className="w-4 h-4 text-rose-500" />
          Tanggal
        </label>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
          {days.map((d) => (
            <button
              key={d.iso}
              disabled={d.disabled}
              onClick={() => onDateChange(d.iso)}
              className={`px-2 py-2.5 rounded-xl text-xs font-medium transition-all ${
                date === d.iso
                  ? 'bg-stone-900 text-white'
                  : d.disabled
                  ? 'bg-stone-50 text-stone-300 cursor-not-allowed'
                  : 'bg-stone-50 text-stone-700 hover:bg-rose-50 hover:text-rose-600'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {date && (
        <div>
          <label className="flex items-center gap-1.5 text-sm font-medium text-stone-700 mb-2">
            <Clock className="w-4 h-4 text-rose-500" />
            Waktu tersedia
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {timeSlots.map((slot) => {
              const taken = takenSlots.includes(slot);
              return (
                <button
                  key={slot}
                  disabled={taken}
                  onClick={() => onTimeChange(slot)}
                  className={`px-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    time === slot
                      ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white'
                      : taken
                      ? 'bg-stone-50 text-stone-300 line-through cursor-not-allowed'
                      : 'bg-stone-50 text-stone-700 hover:bg-rose-50 hover:text-rose-600'
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function Step4({
  name,
  phone,
  email,
  notes,
  onName,
  onPhone,
  onEmail,
  onNotes,
}: {
  name: string;
  phone: string;
  email: string;
  notes: string;
  onName: (v: string) => void;
  onPhone: (v: string) => void;
  onEmail: (v: string) => void;
  onNotes: (v: string) => void;
}) {
  return (
    <div>
      <h3 className="font-serif text-lg font-bold text-stone-800 mb-1">Data Kontak</h3>
      <p className="text-sm text-stone-500 mb-4">Isi data Anda untuk konfirmasi booking.</p>

      <div className="space-y-4">
        <Field label="Nama Lengkap" icon={<User className="w-4 h-4" />} required>
          <input
            type="text"
            value={name}
            onChange={(e) => onName(e.target.value)}
            placeholder="Nama Anda"
            className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100 outline-none transition-all text-stone-800"
          />
        </Field>

        <Field label="No. WhatsApp" icon={<Phone className="w-4 h-4" />} required>
          <input
            type="tel"
            value={phone}
            onChange={(e) => onPhone(e.target.value)}
            placeholder="08xxxxxxxxxx"
            className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100 outline-none transition-all text-stone-800"
          />
        </Field>

        <Field label="Email" icon={<Calendar className="w-4 h-4" />}>
          <input
            type="email"
            value={email}
            onChange={(e) => onEmail(e.target.value)}
            placeholder="email@contoh.com"
            className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100 outline-none transition-all text-stone-800"
          />
        </Field>

        <Field label="Catatan (opsional)">
          <textarea
            value={notes}
            onChange={(e) => onNotes(e.target.value)}
            placeholder="Permintaan khusus atau catatan tambahan..."
            rows={3}
            className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100 outline-none transition-all text-stone-800 resize-none"
          />
        </Field>
      </div>
    </div>
  );
}

function Step5({
  service,
  stylist,
  date,
  time,
  name,
}: {
  service: Service | null;
  stylist: Stylist | null;
  date: string;
  time: string;
  name: string;
}) {
  return (
    <div className="text-center py-4">
      <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center mb-4 shadow-lg">
        <PartyPopper className="w-10 h-10 text-white" />
      </div>
      <h3 className="font-serif text-2xl font-bold text-stone-800 mb-2">Terima kasih, {name.split(' ')[0]}!</h3>
      <p className="text-stone-600 mb-6">Booking Anda berhasil dibuat. Kami tunggu kedatangan Anda.</p>

      <div className="bg-stone-50 rounded-2xl p-5 text-left max-w-md mx-auto space-y-3">
        {service && (
          <Row icon={<Scissors className="w-4 h-4 text-rose-500" />} label="Layanan" value={service.name} />
        )}
        {stylist && (
          <Row icon={<User className="w-4 h-4 text-rose-500" />} label="Stylist" value={stylist.name} />
        )}
        {date && (
          <Row icon={<Calendar className="w-4 h-4 text-rose-500" />} label="Tanggal" value={formatDate(date)} />
        )}
        {time && (
          <Row icon={<Clock className="w-4 h-4 text-rose-500" />} label="Waktu" value={formatTime(time)} />
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  icon,
  required,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-sm font-medium text-stone-700 mb-1.5">
        {icon}
        {label}
        {required && <span className="text-rose-500">*</span>}
      </label>
      {children}
    </div>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-stone-500">{label}</p>
        <p className="text-sm font-semibold text-stone-800 truncate">{value}</p>
      </div>
    </div>
  );
}
