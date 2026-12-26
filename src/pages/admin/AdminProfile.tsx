import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, KeyRound, Loader2, Save, UserCog } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function AdminProfile() {
  const { user, profile, updateAccountProfile, changePassword } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    setName(profile?.name || user?.displayName || '');
    setUsername(profile?.username || '');
    setPhone(profile?.phone || '');
    setAddress(profile?.address || '');
  }, [profile, user]);

  const hasPasswordProvider = Boolean(
    user?.providerData.some((p) => p.providerId === 'password'),
  );

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('অনুগ্রহ করে নাম লিখুন।', 'error');
      return;
    }
    const cleanUsername = username.trim().toLowerCase().replace(/\s+/g, '');
    if (cleanUsername && !/^[a-z0-9._-]{3,32}$/.test(cleanUsername)) {
      showToast(
        'ইউজারনেম ৩–৩২ অক্ষরের মধ্যে হতে হবে (শুধু ইংরেজি ছোট হাতের অক্ষর, সংখ্যা, ., _ বা -)।',
        'error',
      );
      return;
    }

    setSavingProfile(true);
    try {
      await updateAccountProfile({
        name: name.trim(),
        username: cleanUsername,
        phone: phone.trim(),
        address: address.trim(),
      });
      setUsername(cleanUsername);
      showToast('প্রোফাইল তথ্য সফলভাবে আপডেট হয়েছে!');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'প্রোফাইল আপডেট করা যায়নি।',
        'error',
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError('');

    if (newPassword.length < 6) {
      setPasswordError('নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('নতুন পাসওয়ার্ড ও কনফার্ম পাসওয়ার্ড মিলছে না।');
      return;
    }

    setSavingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!');
    } catch (err) {
      setPasswordError(
        err instanceof Error ? err.message : 'পাসওয়ার্ড পরিবর্তন করা যায়নি।',
      );
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-forest-900 mb-1 flex items-center gap-2">
          <UserCog className="w-5 h-5 text-amberbrand-600" aria-hidden="true" />
          অ্যাডমিন প্রোফাইল আপডেট
        </h2>
        <p className="text-xs text-gray-600 mb-4 pb-3 border-b border-gray-100">
          আপনার নাম, ইউজারনেম এবং যোগাযোগের তথ্য পরিবর্তন করুন। লগইনের জন্য ইমেইল ব্যবহৃত হবে।
        </p>

        <form onSubmit={handleProfileSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="admin-prof-name" className="block text-xs font-bold text-gray-700 mb-1">
              পূর্ণ নাম *
            </label>
            <input
              id="admin-prof-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="আপনার নাম"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="admin-prof-username"
              className="block text-xs font-bold text-gray-700 mb-1"
            >
              ইউজারনেম (Username)
            </label>
            <input
              id="admin-prof-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              placeholder="hdk_admin"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
            />
            <p className="text-[11px] text-gray-500 mt-1">
              ইংরেজি ছোট অক্ষর ও সংখ্যা ব্যবহার করুন (যেমন: hdk_owner)
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              ইমেইল (পরিবর্তনযোগ্য নয়)
            </label>
            <input
              type="email"
              readOnly
              value={profile?.email || user?.email || ''}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-100 text-gray-600 text-sm cursor-not-allowed"
            />
          </div>

          <div>
            <label htmlFor="admin-prof-phone" className="block text-xs font-bold text-gray-700 mb-1">
              মোবাইল নম্বর
            </label>
            <input
              id="admin-prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="admin-prof-address"
              className="block text-xs font-bold text-gray-700 mb-1"
            >
              ঠিকানা
            </label>
            <input
              id="admin-prof-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="ঢাকা, বাংলাদেশ"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="bg-forest-900 hover:bg-forest-700 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition inline-flex items-center gap-2"
            >
              {savingProfile ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="w-4 h-4" aria-hidden="true" />
              )}
              প্রোফাইল সেভ করুন
            </button>
          </div>
        </form>
      </section>

      <section className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-forest-900 mb-1 flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-amberbrand-600" aria-hidden="true" />
          পাসওয়ার্ড পরিবর্তন করুন
        </h2>
        <p className="text-xs text-gray-600 mb-4 pb-3 border-b border-gray-100">
          নিরাপত্তার জন্য পাসওয়ার্ড পরিবর্তনের আগে আপনার বর্তমান পাসওয়ার্ড যাচাই করা হবে।
        </p>

        {!hasPasswordProvider ? (
          <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl p-3.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amberbrand-600" aria-hidden="true" />
            <span>
              আপনি Google অ্যাকাউন্ট দিয়ে লগইন করেছেন। পাসওয়ার্ড পরিবর্তন করতে আপনার Google অ্যাকাউন্টের সেটিংস ব্যবহার করুন।
            </span>
          </div>
        ) : (
          <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-lg">
            {passwordError && (
              <div
                role="alert"
                className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl p-3"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{passwordError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="admin-cur-pass"
                className="block text-xs font-bold text-gray-700 mb-1"
              >
                বর্তমান পাসওয়ার্ড *
              </label>
              <input
                id="admin-cur-pass"
                type="password"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="admin-new-pass"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  নতুন পাসওয়ার্ড *
                </label>
                <input
                  id="admin-new-pass"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="কমপক্ষে ৬ অক্ষর"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-confirm-pass"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  পাসওয়ার্ড নিশ্চিত করুন *
                </label>
                <input
                  id="admin-confirm-pass"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="আবার লিখুন"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="bg-amberbrand-500 hover:bg-amberbrand-600 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition inline-flex items-center gap-2"
            >
              {savingPassword && (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              )}
              পাসওয়ার্ড আপডেট করুন
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
