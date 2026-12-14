import { useState } from 'react';
import { Loader2, LogIn, UserPlus, Scissors, Mail, Lock, User, Phone } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Mode = 'login' | 'signup';

export default function AuthScreen({ onDone }: { onDone: () => void }) {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === 'login') {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (err) throw err;
        onDone();
      } else {
        const { data, error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              phone: phone.trim(),
            },
          },
        });
        if (err) throw err;
        if (data.session) {
          onDone();
        } else {
          setNotice('Pendaftaran berhasil. Silakan masuk dengan akun Anda.');
          setMode('login');
        }
      }
    } catch (e: any) {
      const msg: string = e?.message ?? 'Terjadi kesalahan.';
      if (msg.toLowerCase().includes('invalid login credentials')) {
        setError('Email atau kata sandi salah.');
      } else if (msg.toLowerCase().includes('already registered')) {
        setError('Email sudah terdaftar. Silakan masuk.');
      } else if (msg.toLowerCase().includes('password')) {
        setError('Kata sandi minimal 6 karakter.');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    'w-full pl-10 pr-4 py-3 rounded-xl border border-stone-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100 outline-none transition-all text-stone-800';

  return (
    <section className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white rounded-2xl border border-stone-100 p-8 shadow-sm">
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center mb-3">
            <Scissors className="w-7 h-7 text-white" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-stone-800">
            {mode === 'login' ? 'Masuk' : 'Daftar Akun'}
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            {mode === 'login'
              ? 'Masuk sebagai customer, admin, atau staff stylist.'
              : 'Buat akun customer untuk memesan layanan salon.'}
          </p>
        </div>

        <div className="space-y-3">
          {mode === 'signup' && (
            <>
              <div className="relative">
                <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nama lengkap"
                  className={inputCls}
                />
              </div>
              <div className="relative">
                <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Nomor WhatsApp (08xxxxxxxxxx)"
                  className={inputCls}
                />
              </div>
            </>
          )}

          <div className="relative">
            <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className={inputCls}
            />
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder="Kata sandi"
              className={inputCls}
            />
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 text-sm">
            {error}
          </div>
        )}
        {notice && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm">
            {notice}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading || !email.trim() || !password || (mode === 'signup' && !fullName.trim())}
          className="w-full mt-5 py-3 rounded-xl bg-stone-900 text-white font-semibold hover:bg-stone-800 transition-all disabled:opacity-50 active:scale-95 flex items-center justify-center gap-2"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : mode === 'login' ? (
            <LogIn className="w-4 h-4" />
          ) : (
            <UserPlus className="w-4 h-4" />
          )}
          {mode === 'login' ? 'Masuk' : 'Daftar'}
        </button>

        <p className="text-center text-sm text-stone-500 mt-5">
          {mode === 'login' ? 'Belum punya akun? ' : 'Sudah punya akun? '}
          <button
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login');
              setError(null);
              setNotice(null);
            }}
            className="text-rose-500 font-semibold hover:text-rose-600 transition-colors"
          >
            {mode === 'login' ? 'Daftar di sini' : 'Masuk di sini'}
          </button>
        </p>
      </div>
    </section>
  );
}
