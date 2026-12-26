import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Loader2, Lock, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface AuthPromptModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: () => void;
}

export function AuthPromptModal({
  open,
  onClose,
  onAuthenticated,
}: AuthPromptModalProps) {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle, isConfigured } =
    useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleGoogle = async () => {
    setError('');
    setBusy(true);
    try {
      const signedIn = await signInWithGoogle(window.location.pathname);
      if (signedIn) {
        showToast('Google দিয়ে সফলভাবে লগইন হয়েছে!');
        onAuthenticated();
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
        await signUpWithEmail(name, email, password);
        showToast('অ্যাকাউন্ট তৈরি হয়েছে! এখন অর্ডার কনফার্ম করুন।');
      }
      onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'অ্যাক্সেস করতে সমস্যা হয়েছে।');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-prompt-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden animate-modal-in my-auto"
      >
        <div className="bg-forest-900 text-white px-6 py-4 flex items-center justify-between">
          <h3 id="auth-prompt-title" className="text-lg font-bold flex items-center gap-2">
            <Lock className="w-5 h-5 text-amberbrand-400" aria-hidden="true" />
            অর্ডার করতে লগইন করুন
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-8 h-8 rounded-full bg-forest-700 hover:bg-forest-600 flex items-center justify-center transition"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-gray-600">
            আপনার কার্টের পণ্যসমূহ সুরক্ষিত আছে। অর্ডার সম্পন্ন ও ট্র্যাক করতে অ্যাকাউন্টে লগইন বা নতুন অ্যাকাউন্ট তৈরি করুন।
          </p>

          {!isConfigured && (
            <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl p-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amberbrand-600" aria-hidden="true" />
              <span>
                Firebase এখনো কনফিগার করা হয়নি। `.env.local` ফাইলে আপনার Firebase কীগুলো যোগ করে পেজ রিলোড করুন।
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
            <span className="px-3 text-xs text-gray-500">অথবা ইমেইল দিয়ে</span>
            <div className="flex-grow border-t border-gray-200" />
          </div>

          <div className="grid grid-cols-2 gap-1 bg-gray-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-1.5 text-xs font-bold rounded-lg transition ${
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
              className={`py-1.5 text-xs font-bold rounded-lg transition ${
                mode === 'signup' ? 'bg-white text-forest-900 shadow-sm' : 'text-gray-600'
              }`}
            >
              নতুন অ্যাকাউন্ট
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-prompt-name"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  আপনার নাম
                </label>
                <input
                  id="auth-prompt-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="পূর্ণ নাম লিখুন"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                />
              </div>
            )}
            <div>
              <label
                htmlFor="auth-prompt-email"
                className="block text-xs font-bold text-gray-700 mb-1"
              >
                ইমেইল
              </label>
              <input
                id="auth-prompt-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="auth-prompt-password"
                className="block text-xs font-bold text-gray-700 mb-1"
              >
                পাসওয়ার্ড
              </label>
              <input
                id="auth-prompt-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="কমপক্ষে ৬ অক্ষর"
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={busy || !isConfigured}
              className="w-full bg-forest-900 hover:bg-forest-700 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-sm transition flex items-center justify-center gap-2"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              {mode === 'login' ? 'লগইন করে চেকআউটে যান' : 'অ্যাকাউন্ট তৈরি করুন'}
            </button>
          </form>

          <p className="text-center text-xs text-gray-500">
            সম্পূর্ণ পেজে যেতে চান?{' '}
            <Link
              to="/login"
              onClick={onClose}
              className="font-bold text-forest-800 hover:text-amberbrand-600 underline underline-offset-2"
            >
              লগইন পেজ খুলুন
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
