import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2, UserRound } from 'lucide-react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface LocationState {
  from?: string;
}

export function Login() {
  const { user, loading, signInWithEmail, signUpWithEmail, signInWithGoogle, isConfigured } =
    useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as LocationState | null)?.from || '/';

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      let target = redirectTo;
      try {
        const stored = window.sessionStorage.getItem('hdk_auth_redirect_to');
        if (stored) {
          target = stored;
          window.sessionStorage.removeItem('hdk_auth_redirect_to');
        }
      } catch {
        // Ignore storage errors
      }
      navigate(target, { replace: true });
    }
  }, [user, loading, navigate, redirectTo]);

  const handleGoogle = async () => {
    setError('');
    setBusy(true);
    try {
      const signedIn = await signInWithGoogle(redirectTo);
      if (signedIn) {
        showToast('Google দিয়ে সফলভাবে লগইন হয়েছে!');
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google লগইন ব্যর্থ হয়েছে।');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await signInWithEmail(email, password);
        showToast('সফলভাবে লগইন হয়েছে!');
      } else {
        await signUpWithEmail(name, email, password, phone);
        showToast('আপনার অ্যাকাউন্ট তৈরি হয়েছে!');
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'লগইন করতে সমস্যা হয়েছে।');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      <Header showCategoryNav={false} showSearch={false} />

      <main className="flex-grow flex items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-md bg-white rounded-3xl border border-gray-200 shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-forest-900 to-forest-700 text-white px-6 py-6 text-center">
            <div className="w-12 h-12 rounded-2xl bg-amberbrand-500 text-white flex items-center justify-center mx-auto mb-3">
              <UserRound className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold">
              {mode === 'login' ? 'কাস্টমার লগইন' : 'নতুন অ্যাকাউন্ট তৈরি করুন'}
            </h1>
            <p className="text-xs text-emerald-100 mt-1">
              কার্ট ও উইশলিস্ট সিঙ্ক করুন এবং সহজেই অর্ডার ট্র্যাক করুন
            </p>
          </div>

          <div className="p-6 space-y-4">
            {!isConfigured && (
              <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl p-3">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amberbrand-600" aria-hidden="true" />
                <span>
                  Firebase এখনো কনফিগার করা হয়নি। `.env.local` ফাইলে আপনার Firebase কীগুলো যোগ করুন।
                </span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl p-3"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              disabled={busy || !isConfigured}
              onClick={handleGoogle}
              className="w-full border border-gray-300 hover:border-forest-700 bg-white hover:bg-gray-50 disabled:opacity-50 text-gray-800 font-bold text-sm py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-2.5"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Google দিয়ে চালিয়ে যান
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-gray-200" />
              <span className="px-3 text-xs text-gray-500">অথবা ইমেইল</span>
              <div className="flex-grow border-t border-gray-200" />
            </div>

            <div className="grid grid-cols-2 gap-1 bg-gray-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`py-2 text-xs font-bold rounded-lg transition ${
                  mode === 'login' ? 'bg-white text-forest-900 shadow-sm' : 'text-gray-600'
                }`}
              >
                লগইন
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`py-2 text-xs font-bold rounded-lg transition ${
                  mode === 'signup' ? 'bg-white text-forest-900 shadow-sm' : 'text-gray-600'
                }`}
              >
                সাইন আপ
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'signup' && (
                <>
                  <div>
                    <label
                      htmlFor="login-name"
                      className="block text-xs font-bold text-gray-700 mb-1"
                    >
                      পূর্ণ নাম *
                    </label>
                    <input
                      id="login-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="আপনার নাম লিখুন"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="login-phone"
                      className="block text-xs font-bold text-gray-700 mb-1"
                    >
                      মোবাইল নম্বর
                    </label>
                    <input
                      id="login-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                    />
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  ইমেইল *
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  পাসওয়ার্ড *
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="কমপক্ষে ৬ অক্ষর"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={busy || !isConfigured}
                className="w-full bg-forest-900 hover:bg-forest-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm transition flex items-center justify-center gap-2"
              >
                {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                {mode === 'login' ? 'লগইন করুন' : 'অ্যাকাউন্ট তৈরি করুন'}
              </button>
            </form>

            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
              <Link
                to="/"
                className="inline-flex items-center gap-1 font-semibold text-gray-600 hover:text-forest-900"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                দোকানে ফিরুন
              </Link>
              <Link
                to="/admin-login"
                className="font-semibold text-forest-800 hover:text-amberbrand-600"
              >
                অ্যাডমিন লগইন
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
