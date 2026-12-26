import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Home as HomeIcon,
  KeyRound,
  Loader2,
  LogOut,
  Package,
  ReceiptText,
  Save,
  UserCircle2,
} from 'lucide-react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { CustomerAddress, DeliveryArea } from '../types';

const EMPTY_ADDRESS: CustomerAddress = {
  recipientName: '',
  phone: '',
  street: '',
  area: '',
  district: '',
  postalCode: '',
};

export function CustomerProfile() {
  const { user, profile, updateCustomerProfile, changePassword, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [altPhone, setAltPhone] = useState('');
  const [defaultDeliveryArea, setDefaultDeliveryArea] =
    useState<DeliveryArea>('Inside Dhaka');
  const [homeAddress, setHomeAddress] = useState<CustomerAddress>(EMPTY_ADDRESS);
  const [billingAddress, setBillingAddress] = useState<CustomerAddress>(EMPTY_ADDRESS);
  const [billingSameAsHome, setBillingSameAsHome] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (!profile && !user) return;
    setName(profile?.name || user?.displayName || '');
    setUsername(profile?.username || '');
    setPhone(profile?.phone || '');
    setAltPhone(profile?.altPhone || '');
    setDefaultDeliveryArea(profile?.defaultDeliveryArea || 'Inside Dhaka');

    const hydratedHome: CustomerAddress = {
      recipientName: profile?.homeAddress?.recipientName || profile?.name || '',
      phone: profile?.homeAddress?.phone || profile?.phone || '',
      street: profile?.homeAddress?.street || profile?.address || '',
      area: profile?.homeAddress?.area || '',
      district: profile?.homeAddress?.district || '',
      postalCode: profile?.homeAddress?.postalCode || '',
    };
    setHomeAddress(hydratedHome);

    const same = profile?.billingSameAsHome ?? true;
    setBillingSameAsHome(same);

    setBillingAddress({
      recipientName: profile?.billingAddress?.recipientName || '',
      phone: profile?.billingAddress?.phone || '',
      street: same ? '' : profile?.billingAddress?.street || '',
      area: same ? '' : profile?.billingAddress?.area || '',
      district: same ? '' : profile?.billingAddress?.district || '',
      postalCode: same ? '' : profile?.billingAddress?.postalCode || '',
    });
  }, [profile, user]);

  const hasPasswordProvider = Boolean(
    user?.providerData.some((p) => p.providerId === 'password'),
  );

  const initials = (profile?.name || user?.displayName || user?.email || 'U')
    .trim()
    .slice(0, 2)
    .toUpperCase();

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('অনুগ্রহ করে আপনার নাম লিখুন।', 'error');
      return;
    }
    const cleanUsername = username.trim().toLowerCase().replace(/\s+/g, '');
    if (cleanUsername && !/^[a-z0-9._-]{3,32}$/.test(cleanUsername)) {
      showToast(
        'ইউজারনেম ৩–৩২ অক্ষরের মধ্যে হতে হবে (ইংরেজি ছোট অক্ষর, সংখ্যা, ., _ বা -)।',
        'error',
      );
      return;
    }
    setSavingProfile(true);
    try {
      await updateCustomerProfile({
        name: name.trim(),
        username: cleanUsername,
        phone: phone.trim(),
        altPhone: altPhone.trim(),
        defaultDeliveryArea,
        homeAddress,
        billingAddress: billingSameAsHome ? homeAddress : billingAddress,
        billingSameAsHome,
      });
      setUsername(cleanUsername);
      showToast('আপনার প্রোফাইল ও ঠিকানা সেভ হয়েছে!');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'প্রোফাইল আপডেট করতে সমস্যা হয়েছে।',
        'error',
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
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

  const handleSignOut = async () => {
    await signOut();
    showToast('সফলভাবে লগআউট হয়েছে।', 'info');
    navigate('/');
  };

  const updateHome = (patch: Partial<CustomerAddress>) => {
    setHomeAddress((prev) => ({ ...prev, ...patch }));
  };

  const updateBilling = (patch: Partial<CustomerAddress>) => {
    setBillingAddress((prev) => ({ ...prev, ...patch }));
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      <Header showCategoryNav={false} showSearch={false} />

      <main className="flex-grow max-w-4xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
        <section className="bg-gradient-to-r from-forest-900 via-forest-800 to-forest-700 text-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-amberbrand-500 text-white font-extrabold text-xl sm:text-2xl flex items-center justify-center shrink-0 shadow">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-2xl font-extrabold truncate">
                  {profile?.name || user?.displayName || 'কাস্টমার প্রোফাইল'}
                </h1>
                <span className="text-[10px] font-bold bg-emerald-100 text-forest-900 px-2 py-0.5 rounded-full uppercase">
                  {profile?.role === 'admin' ? 'Admin' : 'Customer'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-emerald-100 truncate">
                {profile?.username ? `@${profile.username} • ` : ''}
                {profile?.email || user?.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              to="/orders"
              className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition"
            >
              <Package className="w-3.5 h-3.5" aria-hidden="true" />
              আমার অর্ডার
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 bg-amberbrand-500 hover:bg-amberbrand-600 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              দোকানে ফিরুন
            </Link>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1.5 bg-rose-600/90 hover:bg-rose-600 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              লগআউট
            </button>
          </div>
        </section>

        <form onSubmit={handleSaveProfile} className="space-y-6">
          <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 space-y-4">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-base sm:text-lg font-bold text-forest-900 flex items-center gap-2">
                <UserCircle2 className="w-5 h-5 text-amberbrand-600" aria-hidden="true" />
                ব্যক্তিগত তথ্য
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                দ্রুত চেকআউটের জন্য আপনার নাম ও মোবাইল নম্বর আপডেট রাখুন।
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="cust-name"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  পূর্ণ নাম *
                </label>
                <input
                  id="cust-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="আপনার পূর্ণ নাম"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="cust-username"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  ইউজারনেম (ঐচ্ছিক)
                </label>
                <input
                  id="cust-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  placeholder="rahim_ahmed"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                />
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
                <label
                  htmlFor="cust-phone"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  মোবাইল নম্বর *
                </label>
                <input
                  id="cust-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="cust-alt-phone"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  বিকল্প মোবাইল নম্বর (ঐচ্ছিক)
                </label>
                <input
                  id="cust-alt-phone"
                  type="tel"
                  value={altPhone}
                  onChange={(e) => setAltPhone(e.target.value)}
                  placeholder="018XXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                />
              </div>

              <div>
                <span className="block text-xs font-bold text-gray-700 mb-1">
                  ডিফল্ট ডেলিভারি এলাকা
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <label
                    className={`cursor-pointer border-2 rounded-xl px-2.5 py-2 flex items-center justify-between text-xs font-bold transition ${
                      defaultDeliveryArea === 'Inside Dhaka'
                        ? 'border-forest-900 bg-emerald-50 text-forest-900'
                        : 'border-gray-200 text-gray-700'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <input
                        type="radio"
                        name="defaultArea"
                        checked={defaultDeliveryArea === 'Inside Dhaka'}
                        onChange={() => setDefaultDeliveryArea('Inside Dhaka')}
                        className="accent-forest-900"
                      />
                      ঢাকা
                    </span>
                    <span className="tabular-nums">৳60</span>
                  </label>

                  <label
                    className={`cursor-pointer border-2 rounded-xl px-2.5 py-2 flex items-center justify-between text-xs font-bold transition ${
                      defaultDeliveryArea === 'Outside Dhaka'
                        ? 'border-forest-900 bg-emerald-50 text-forest-900'
                        : 'border-gray-200 text-gray-700'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <input
                        type="radio"
                        name="defaultArea"
                        checked={defaultDeliveryArea === 'Outside Dhaka'}
                        onChange={() => setDefaultDeliveryArea('Outside Dhaka')}
                        className="accent-forest-900"
                      />
                      বাইরে
                    </span>
                    <span className="tabular-nums">৳120</span>
                  </label>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 space-y-4">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-base sm:text-lg font-bold text-forest-900 flex items-center gap-2">
                <HomeIcon className="w-5 h-5 text-amberbrand-600" aria-hidden="true" />
                বাসা / ডেলিভারি ঠিকানা (Home Address)
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                অর্ডার করার সময় এই ঠিকানাটি স্বয়ংক্রিয়ভাবে চেকআউটে বসবে।
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="home-recipient"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  প্রাপকের নাম
                </label>
                <input
                  id="home-recipient"
                  type="text"
                  value={homeAddress.recipientName || ''}
                  onChange={(e) => updateHome({ recipientName: e.target.value })}
                  placeholder="যিনি পণ্য গ্রহণ করবেন"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="home-phone"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  প্রাপকের মোবাইল নম্বর
                </label>
                <input
                  id="home-phone"
                  type="tel"
                  value={homeAddress.phone || ''}
                  onChange={(e) => updateHome({ phone: e.target.value })}
                  placeholder="017XXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="home-street"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  বাসা নং, রোড, গ্রাম / এলাকা
                </label>
                <textarea
                  id="home-street"
                  rows={2}
                  maxLength={220}
                  value={homeAddress.street}
                  onChange={(e) => updateHome({ street: e.target.value })}
                  placeholder="বাসা ১২, রোড ৫, মিরপুর ১০..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="home-area"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  থানা / উপজেলা
                </label>
                <input
                  id="home-area"
                  type="text"
                  maxLength={80}
                  value={homeAddress.area || ''}
                  onChange={(e) => updateHome({ area: e.target.value })}
                  placeholder="যেমন: মিরপুর / ধানমন্ডি"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="home-district"
                    className="block text-xs font-bold text-gray-700 mb-1"
                  >
                    জেলা
                  </label>
                  <input
                    id="home-district"
                    type="text"
                    maxLength={80}
                    value={homeAddress.district || ''}
                    onChange={(e) => updateHome({ district: e.target.value })}
                    placeholder="ঢাকা"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="home-postal"
                    className="block text-xs font-bold text-gray-700 mb-1"
                  >
                    পোস্ট কোড
                  </label>
                  <input
                    id="home-postal"
                    type="text"
                    maxLength={20}
                    value={homeAddress.postalCode || ''}
                    onChange={(e) => updateHome({ postalCode: e.target.value })}
                    placeholder="1216"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm tabular-nums"
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 space-y-4">
            <div className="border-b border-gray-100 pb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-forest-900 flex items-center gap-2">
                  <ReceiptText className="w-5 h-5 text-amberbrand-600" aria-hidden="true" />
                  বিলিং ঠিকানা (Billing Address)
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  ভিন্ন অফিস বা বিলিং ঠিকানা চাইলে নিচে যুক্ত করুন।
                </p>
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-gray-800 cursor-pointer bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
              <input
                type="checkbox"
                checked={billingSameAsHome}
                onChange={(e) => setBillingSameAsHome(e.target.checked)}
                className="w-4 h-4 accent-forest-900"
              />
              বিলিং ঠিকানা বাসার ঠিকানার মতোই
            </label>

            {!billingSameAsHome && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label
                    htmlFor="bill-recipient"
                    className="block text-xs font-bold text-gray-700 mb-1"
                  >
                    নাম / প্রতিষ্ঠান
                  </label>
                  <input
                    id="bill-recipient"
                    type="text"
                    value={billingAddress.recipientName || ''}
                    onChange={(e) => updateBilling({ recipientName: e.target.value })}
                    placeholder="ব্যক্তি বা প্রতিষ্ঠানের নাম"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bill-phone"
                    className="block text-xs font-bold text-gray-700 mb-1"
                  >
                    মোবাইল নম্বর
                  </label>
                  <input
                    id="bill-phone"
                    type="tel"
                    value={billingAddress.phone || ''}
                    onChange={(e) => updateBilling({ phone: e.target.value })}
                    placeholder="017XXXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="bill-street"
                    className="block text-xs font-bold text-gray-700 mb-1"
                  >
                    অফিস / বাসা নং, রোড, এলাকা
                  </label>
                  <textarea
                    id="bill-street"
                    rows={2}
                    maxLength={220}
                    value={billingAddress.street}
                    onChange={(e) => updateBilling({ street: e.target.value })}
                    placeholder="বিলিং ঠিকানা বিস্তারিত লিখুন..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bill-area"
                    className="block text-xs font-bold text-gray-700 mb-1"
                  >
                    থানা / উপজেলা
                  </label>
                  <input
                    id="bill-area"
                    type="text"
                    maxLength={80}
                    value={billingAddress.area || ''}
                    onChange={(e) => updateBilling({ area: e.target.value })}
                    placeholder="থানা / উপজেলা"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="bill-district"
                      className="block text-xs font-bold text-gray-700 mb-1"
                    >
                      জেলা
                    </label>
                    <input
                      id="bill-district"
                      type="text"
                      maxLength={80}
                      value={billingAddress.district || ''}
                      onChange={(e) => updateBilling({ district: e.target.value })}
                      placeholder="জেলা"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="bill-postal"
                      className="block text-xs font-bold text-gray-700 mb-1"
                    >
                      পোস্ট কোড
                    </label>
                    <input
                      id="bill-postal"
                      type="text"
                      maxLength={20}
                      value={billingAddress.postalCode || ''}
                      onChange={(e) => updateBilling({ postalCode: e.target.value })}
                      placeholder="1205"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm tabular-nums"
                    />
                  </div>
                </div>
              </div>
            )}
          </section>

          <button
            type="submit"
            disabled={savingProfile}
            className="w-full sm:w-auto bg-forest-900 hover:bg-forest-700 disabled:opacity-50 text-white font-bold px-8 py-3.5 rounded-xl shadow-md transition inline-flex items-center justify-center gap-2 text-sm sm:text-base"
          >
            {savingProfile ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="w-4 h-4" aria-hidden="true" />
            )}
            সব তথ্য সেভ করুন
          </button>
        </form>

        <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 space-y-4">
          <div className="border-b border-gray-100 pb-3">
            <h2 className="text-base sm:text-lg font-bold text-forest-900 flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-amberbrand-600" aria-hidden="true" />
              পাসওয়ার্ড পরিবর্তন
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              নিরাপত্তার জন্য বর্তমান পাসওয়ার্ড যাচাই করে নতুন পাসওয়ার্ড সেট করুন।
            </p>
          </div>

          {!hasPasswordProvider ? (
            <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl p-3.5">
              <AlertCircle
                className="w-4 h-4 shrink-0 mt-0.5 text-amberbrand-600"
                aria-hidden="true"
              />
              <span>
                আপনি Google অ্যাকাউন্ট দিয়ে লগইন করেছেন। পাসওয়ার্ড পরিবর্তন করতে আপনার Google অ্যাকাউন্টের সেটিংস ব্যবহার করুন।
              </span>
            </div>
          ) : (
            <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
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
                  htmlFor="cust-cur-pass"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  বর্তমান পাসওয়ার্ড *
                </label>
                <input
                  id="cust-cur-pass"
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
                    htmlFor="cust-new-pass"
                    className="block text-xs font-bold text-gray-700 mb-1"
                  >
                    নতুন পাসওয়ার্ড *
                  </label>
                  <input
                    id="cust-new-pass"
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
                    htmlFor="cust-conf-pass"
                    className="block text-xs font-bold text-gray-700 mb-1"
                  >
                    কনফার্ম পাসওয়ার্ড *
                  </label>
                  <input
                    id="cust-conf-pass"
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
      </main>

      <Footer />
    </div>
  );
}
