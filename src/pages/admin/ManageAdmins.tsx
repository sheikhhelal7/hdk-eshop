import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Loader2, ShieldCheck, UserMinus, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  fetchAdminUsers,
  findUserByEmail,
  updateUserRole,
} from '../../lib/firestoreQueries';
import type { UserProfile } from '../../types';

export function ManageAdmins() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [admins, setAdmins] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [emailInput, setEmailInput] = useState('');
  const [busy, setBusy] = useState(false);

  const loadAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAdminUsers();
      setAdmins(list);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'অ্যাডমিন তালিকা লোড করা যায়নি।',
        'error',
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadAdmins();
  }, [loadAdmins]);

  const handlePromote = async (e: FormEvent) => {
    e.preventDefault();
    const targetEmail = emailInput.trim().toLowerCase();
    if (!targetEmail) return;
    setBusy(true);
    try {
      const targetUser = await findUserByEmail(targetEmail);
      if (!targetUser) {
        showToast(
          'এই ইমেইলে কোনো নিবন্ধিত অ্যাকাউন্ট পাওয়া যায়নি। ব্যবহারকারীকে আগে /login দিয়ে অ্যাকাউন্ট খুলতে বলুন।',
          'error',
        );
        return;
      }
      if (targetUser.role === 'admin') {
        showToast('এই ব্যবহারকারী ইতিমধ্যেই অ্যাডমিন।', 'info');
        return;
      }
      await updateUserRole(targetUser.uid, 'admin');
      setEmailInput('');
      showToast(`${targetUser.email} এখন অ্যাডমিন!`);
      await loadAdmins();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'রোল পরিবর্তন করা যায়নি।',
        'error',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDemote = async (admin: UserProfile) => {
    if (admin.uid === currentUser?.uid) {
      showToast('নিজের অ্যাডমিন রোল আপনি নিজে সরিয়ে নিতে পারবেন না।', 'error');
      return;
    }
    if (
      !window.confirm(
        `${admin.email} এর অ্যাডমিন অ্যাক্সেস সরিয়ে সাধারণ কাস্টমারে নামাবেন?`,
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      await updateUserRole(admin.uid, 'customer');
      showToast(`${admin.email} এর অ্যাডমিন অ্যাক্সেস সরানো হয়েছে।`, 'info');
      await loadAdmins();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'রোল পরিবর্তন করা যায়নি।',
        'error',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-forest-900 mb-2 flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-amberbrand-600" aria-hidden="true" />
          নতুন অ্যাডমিন যুক্ত করুন
        </h2>
        <p className="text-xs text-gray-600 mb-4">
          যাকে অ্যাডমিন করতে চান তাঁকে আগে <strong>/login</strong> পেজ থেকে অ্যাকাউন্ট তৈরি করতে বলুন, তারপর এখানে তাঁর ইমেইল দিয়ে প্রমোট করুন।
        </p>

        <form onSubmit={handlePromote} className="flex flex-col sm:flex-row gap-3">
          <input
            type="email"
            required
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="registered-user@email.com"
            aria-label="নিবন্ধিত ব্যবহারকারীর ইমেইল"
            className="flex-grow px-4 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
          />
          <button
            type="submit"
            disabled={busy}
            className="bg-forest-900 hover:bg-forest-700 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition flex items-center justify-center gap-2 shrink-0"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            অ্যাডমিন বানান
          </button>
        </form>
      </section>

      <section className="bg-white rounded-2xl border border-gray-200 p-5">
        <h3 className="text-base font-bold text-forest-900 mb-4 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-forest-700" aria-hidden="true" />
          বর্তমান অ্যাডমিন তালিকা
        </h3>

        {loading ? (
          <div className="py-10 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-amberbrand-500" aria-hidden="true" />
          </div>
        ) : admins.length === 0 ? (
          <p className="text-center py-8 text-sm text-gray-500">
            কোনো অ্যাডমিন পাওয়া যায়নি।
          </p>
        ) : (
          <div className="space-y-2.5">
            {admins.map((admin) => {
              const isSelf = admin.uid === currentUser?.uid;
              return (
                <div
                  key={admin.uid}
                  className="flex flex-wrap items-center justify-between gap-3 bg-gray-50 p-4 rounded-xl border border-gray-200"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-gray-900 truncate">
                        {admin.name || 'Admin'}
                      </span>
                      {isSelf && (
                        <span className="text-[11px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                          আপনি
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 truncate">{admin.email}</p>
                  </div>

                  <button
                    type="button"
                    disabled={isSelf || busy}
                    onClick={() => void handleDemote(admin)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
                    <UserMinus className="w-3.5 h-3.5" aria-hidden="true" />
                    রোল সরান
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
