import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface LocationState {
  unauthorized?: boolean;
}

export function AdminLogin() {
  const { user, isAdmin, loading, signInAdmin, isConfigured } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState | null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(
    state?.unauthorized
      ? 'এই অ্যাকাউন্টটির অ্যাডমিন অ্যাক্সেস নেই। অনুমোদিত অ্যাডমিন অ্যাকাউন্ট ব্যবহার করুন।'
      : '',
  );
  const [busy, setBusy] = useState(false);

  if (!loading && user && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await signInAdmin(email, password);
      showToast('অ্যাডমিন ড্যাশবোর্ডে স্বাগতম!');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'অ্যাডমিন লগইন ব্যর্থ হয়েছে। তথ্য যাচাই করুন।',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-forest-950 via-forest-900 to-forest-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">
        <div className="bg-forest-900 text-white px-6 py-7 text-center border-b-4 border-amberbrand-500">
          <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center overflow-hidden mx-auto mb-3 shadow-lg">
            <img
              src="/assets/logo.jpeg"
              alt="HDK E-Shop"
              className="w-full h-full object-contain scale-[1.75]"
            />
          </div>
          <h1 className="text-2xl font-bold">অ্যাডমিন পোর্টাল</h1>
          <p className="text-xs text-emerald-200 mt-1">
            শুধুমাত্র অনুমোদিত HDK E-Shop অ্যাডমিনদের জন্য সংরক্ষিত
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
          {!isConfigured && (
            <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl p-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amberbrand-600" aria-hidden="true" />
              <span>
                Firebase এখনো কনফিগার করা হয়নি। `.env.local` ফাইলে কীগুলো যুক্ত করে প্রথম অ্যাডমিন অ্যাকাউন্ট Firestore-এ সেট করুন।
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

          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-bold text-gray-700 mb-1"
            >
              অ্যাডমিন ইমেইল *
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@hdkshop.com"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-bold text-gray-700 mb-1"
            >
              পাসওয়ার্ড *
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={busy || !isConfigured}
            className="w-full bg-forest-900 hover:bg-forest-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm transition flex items-center justify-center gap-2"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            অ্যাডমিন হিসেবে লগইন করুন
          </button>

          <p className="text-[11px] text-gray-500 text-center">
            নতুন অ্যাডমিন অ্যাকাউন্ট এখানে তৈরি করা যায় না। অনুমোদিত অ্যাডমিন <strong>/admin/admins</strong> থেকে রোল প্রদান করবেন।
          </p>

          <div className="pt-2 border-t border-gray-100 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-forest-900"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              দোকানে ফিরে যান
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
