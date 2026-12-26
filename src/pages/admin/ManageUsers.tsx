import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Ban,
  CheckCircle2,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  deleteUserProfileDoc,
  fetchAllUsers,
  updateUserBanStatus,
  updateUserOrderLimit,
} from '../../lib/firestoreQueries';
import { MAX_ORDERS_PER_24H } from '../../lib/orderLimits';
import { formatCustomerAddress, formatOrderDate } from '../../lib/format';
import type { UserProfile } from '../../types';

type UserFilter = 'ALL' | 'customer' | 'admin' | 'banned';

export function ManageUsers() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<UserFilter>('ALL');
  const [busyUid, setBusyUid] = useState<string | null>(null);

  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [banTarget, setBanTarget] = useState<UserProfile | null>(null);
  const [banReason, setBanReason] = useState('');
  const [limitTarget, setLimitTarget] = useState<UserProfile | null>(null);
  const [limitMode, setLimitMode] = useState<'default' | 'custom' | 'unlimited'>('default');
  const [customDailyLimit, setCustomDailyLimit] = useState('10');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAllUsers();
      setUsers(list);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'ইউজার তালিকা লোড করতে সমস্যা হয়েছে।',
        'error',
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchFilter =
        filter === 'ALL' ||
        (filter === 'banned' ? Boolean(u.banned) : u.role === filter);
      const matchQuery =
        !q ||
        (u.name ?? '').toLowerCase().includes(q) ||
        (u.username ?? '').toLowerCase().includes(q) ||
        (u.email ?? '').toLowerCase().includes(q) ||
        (u.phone ?? '').includes(q);
      return matchFilter && matchQuery;
    });
  }, [users, search, filter]);

  const counts = useMemo(
    () => ({
      total: users.length,
      customers: users.filter((u) => u.role === 'customer').length,
      admins: users.filter((u) => u.role === 'admin').length,
      banned: users.filter((u) => Boolean(u.banned)).length,
    }),
    [users],
  );

  const handleConfirmBan = async (e: FormEvent) => {
    e.preventDefault();
    if (!banTarget) return;
    setBusyUid(banTarget.uid);
    try {
      await updateUserBanStatus(banTarget.uid, true, banReason);
      showToast(`${banTarget.email} ব্যান করা হয়েছে।`, 'info');
      setBanTarget(null);
      setBanReason('');
      await loadUsers();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'ইউজার ব্যান করা যায়নি।',
        'error',
      );
    } finally {
      setBusyUid(null);
    }
  };

  const handleUnban = async (target: UserProfile) => {
    if (!window.confirm(`${target.email} এর ব্যান তুলে নিবেন?`)) return;
    setBusyUid(target.uid);
    try {
      await updateUserBanStatus(target.uid, false, '');
      showToast(`${target.email} এর ব্যান সরানো হয়েছে!`);
      await loadUsers();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'ব্যান সরাতে সমস্যা হয়েছে।',
        'error',
      );
    } finally {
      setBusyUid(null);
    }
  };

  const openLimitModal = (target: UserProfile) => {
    setLimitTarget(target);
    if (target.orderLimitExempt) {
      setLimitMode('unlimited');
      setCustomDailyLimit(String(target.dailyOrderLimit || 10));
    } else if (typeof target.dailyOrderLimit === 'number' && target.dailyOrderLimit >= 1) {
      setLimitMode('custom');
      setCustomDailyLimit(String(target.dailyOrderLimit));
    } else {
      setLimitMode('default');
      setCustomDailyLimit('10');
    }
  };

  const handleSaveOrderLimit = async (e: FormEvent) => {
    e.preventDefault();
    if (!limitTarget) return;
    const parsedLimit = Number.parseInt(customDailyLimit, 10);
    if (limitMode === 'custom' && (!Number.isFinite(parsedLimit) || parsedLimit < 1 || parsedLimit > 1000)) {
      showToast('দৈনিক অর্ডার সীমা ১ থেকে ১০০০ এর মধ্যে হতে হবে।', 'error');
      return;
    }

    setBusyUid(limitTarget.uid);
    try {
      await updateUserOrderLimit(limitTarget.uid, {
        orderLimitExempt: limitMode === 'unlimited',
        dailyOrderLimit: limitMode === 'custom' ? parsedLimit : undefined,
      });
      showToast(`${limitTarget.email} এর অর্ডার লিমিট আপডেট হয়েছে!`);
      setLimitTarget(null);
      await loadUsers();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'অর্ডার লিমিট আপডেট করা যায়নি।',
        'error',
      );
    } finally {
      setBusyUid(null);
    }
  };

  const handleDelete = async (target: UserProfile) => {
    if (target.uid === currentUser?.uid) {
      showToast('নিজের অ্যাকাউন্ট আপনি নিজে ডিলিট করতে পারবেন না।', 'error');
      return;
    }
    const ok = window.confirm(
      `"${target.name || target.email}" এর প্রোফাইল ডকুমেন্ট Firestore থেকে স্থায়ীভাবে মুছে ফেলবেন?\n\nনোট: Firebase Auth থেকে সম্পূর্ণ লগইন অ্যাকাউন্ট মুছতে হলে Firebase Console → Authentication → Users ব্যবহার করুন।`,
    );
    if (!ok) return;
    setBusyUid(target.uid);
    try {
      await deleteUserProfileDoc(target.uid);
      showToast(`${target.email} এর প্রোফাইল মুছে ফেলা হয়েছে।`, 'info');
      if (selectedUser?.uid === target.uid) setSelectedUser(null);
      await loadUsers();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'ইউজার মুছে ফেলা যায়নি।',
        'error',
      );
    } finally {
      setBusyUid(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-gray-200 p-3.5">
          <p className="text-[11px] font-semibold text-gray-500">মোট ইউজার</p>
          <p className="text-xl font-extrabold text-forest-900 tabular-nums">
            {counts.total}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-3.5">
          <p className="text-[11px] font-semibold text-gray-500">কাস্টমার</p>
          <p className="text-xl font-extrabold text-emerald-700 tabular-nums">
            {counts.customers}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-3.5">
          <p className="text-[11px] font-semibold text-gray-500">অ্যাডমিন</p>
          <p className="text-xl font-extrabold text-blue-700 tabular-nums">
            {counts.admins}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-3.5">
          <p className="text-[11px] font-semibold text-gray-500">ব্যানড ইউজার</p>
          <p className="text-xl font-extrabold text-rose-600 tabular-nums">
            {counts.banned}
          </p>
        </div>
      </div>

      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-gray-200 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-grow max-w-md">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="নাম, ইউজারনেম, ইমেইল বা ফোন দিয়ে খুঁজুন..."
            aria-label="ইউজার খুঁজুন"
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as UserFilter)}
            aria-label="ইউজার ফিল্টার"
            className="flex-grow sm:flex-grow-0 px-3.5 py-2 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm bg-white font-semibold"
          >
            <option value="ALL">সকল ইউজার</option>
            <option value="customer">কাস্টমার</option>
            <option value="admin">অ্যাডমিন</option>
            <option value="banned">ব্যানড</option>
          </select>
          <button
            type="button"
            onClick={() => void loadUsers()}
            aria-label="রিফ্রেশ করুন"
            className="p-2.5 rounded-xl border border-gray-300 hover:bg-gray-50 text-gray-700 transition shrink-0"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="py-14 flex flex-col items-center justify-center gap-2.5 text-gray-600">
            <Loader2 className="w-7 h-7 animate-spin text-amberbrand-500" aria-hidden="true" />
            <p className="text-sm font-semibold">ইউজার তালিকা লোড হচ্ছে...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-14 text-center text-gray-500">
            <Users className="w-10 h-10 mx-auto text-gray-300 mb-2" aria-hidden="true" />
            <p className="font-semibold text-gray-700">কোনো ইউজার পাওয়া যায়নি</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="bg-forest-900 text-white text-xs font-bold">
                  <th className="py-3.5 px-4">ইউজার</th>
                  <th className="py-3.5 px-4">যোগাযোগ</th>
                  <th className="py-3.5 px-4">ঠিকানা</th>
                  <th className="py-3.5 px-4">রোল ও স্ট্যাটাস</th>
                  <th className="py-3.5 px-4">যোগদানের তারিখ</th>
                  <th className="py-3.5 px-4 text-center">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filtered.map((u) => {
                  const isSelf = u.uid === currentUser?.uid;
                  const displayAddr =
                    formatCustomerAddress(u.homeAddress) || u.address || '—';
                  return (
                    <tr key={u.uid} className="hover:bg-gray-50 align-top">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-gray-900">
                            {u.name || 'Customer'}
                          </span>
                          {isSelf && (
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded-full">
                              আপনি
                            </span>
                          )}
                        </div>
                        {u.username && (
                          <p className="text-xs text-forest-700 font-semibold">
                            @{u.username}
                          </p>
                        )}
                        <p className="text-xs text-gray-500">{u.email}</p>
                      </td>
                      <td className="py-3 px-4 text-xs tabular-nums">
                        <p className="font-semibold text-gray-800">
                          {u.phone || '—'}
                        </p>
                        {u.altPhone && (
                          <p className="text-gray-500">বিকল্প: {u.altPhone}</p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-gray-600 max-w-[200px]">
                        <p className="line-clamp-2">{displayAddr}</p>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              u.role === 'admin'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {u.role === 'admin' && (
                              <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                            )}
                            {u.role === 'admin' ? 'Admin' : 'Customer'}
                          </span>
                          {u.banned ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                              <Ban className="w-3 h-3" aria-hidden="true" />
                              ব্যানড
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                              <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                              সক্রিয়
                            </span>
                          )}
                          {u.orderLimitExempt ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                              আনলিমিটেড অর্ডার
                            </span>
                          ) : typeof u.dailyOrderLimit === 'number' && u.dailyOrderLimit >= 1 ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amberbrand-700 tabular-nums">
                              লিমিট: {u.dailyOrderLimit}/দিন
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-gray-600 whitespace-nowrap">
                        {formatOrderDate(u.createdAt)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedUser(u)}
                            title="বিস্তারিত দেখুন"
                            aria-label={`${u.email} বিস্তারিত দেখুন`}
                            className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition"
                          >
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          </button>

                          {!isSelf && (
                            <button
                              type="button"
                              disabled={busyUid === u.uid}
                              onClick={() => openLimitModal(u)}
                              title="অর্ডার লিমিট পরিবর্তন করুন"
                              aria-label={`${u.email} অর্ডার লিমিট পরিবর্তন করুন`}
                              className="p-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg transition disabled:opacity-50"
                            >
                              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                            </button>
                          )}

                          {!isSelf &&
                            (u.banned ? (
                              <button
                                type="button"
                                disabled={busyUid === u.uid}
                                onClick={() => void handleUnban(u)}
                                title="ব্যান তুলে নিন"
                                aria-label={`${u.email} আনব্যান করুন`}
                                className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg transition disabled:opacity-50"
                              >
                                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={busyUid === u.uid}
                                onClick={() => {
                                  setBanTarget(u);
                                  setBanReason('');
                                }}
                                title="ইউজার ব্যান করুন"
                                aria-label={`${u.email} ব্যান করুন`}
                                className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amberbrand-700 rounded-lg transition disabled:opacity-50"
                              >
                                <Ban className="w-4 h-4" aria-hidden="true" />
                              </button>
                            ))}

                          {!isSelf && (
                            <button
                              type="button"
                              disabled={busyUid === u.uid}
                              onClick={() => void handleDelete(u)}
                              title="প্রোফাইল ডিলিট করুন"
                              aria-label={`${u.email} ডিলিট করুন`}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition disabled:opacity-50"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedUser && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ইউজারের বিস্তারিত তথ্য"
          onClick={() => setSelectedUser(null)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden max-h-[90dvh] flex flex-col animate-modal-in"
          >
            <div className="bg-forest-900 text-white px-5 py-4 flex items-center justify-between shrink-0">
              <div className="min-w-0">
                <h3 className="text-base font-bold truncate">
                  {selectedUser.name || 'Customer'}
                </h3>
                <p className="text-xs text-emerald-200 truncate">
                  {selectedUser.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="বন্ধ করুন"
                className="w-8 h-8 rounded-full bg-forest-700 hover:bg-forest-600 flex items-center justify-center"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-sm overflow-y-auto">
              <div className="grid grid-cols-2 gap-3 bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-xs">
                <div>
                  <span className="text-gray-500 block">UID</span>
                  <span className="font-mono font-bold text-gray-800 break-all">
                    {selectedUser.uid}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block">ইউজারনেম</span>
                  <span className="font-bold text-gray-800">
                    {selectedUser.username ? `@${selectedUser.username}` : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block">মোবাইল</span>
                  <span className="font-bold text-gray-800 tabular-nums">
                    {selectedUser.phone || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block">বিকল্প মোবাইল</span>
                  <span className="font-bold text-gray-800 tabular-nums">
                    {selectedUser.altPhone || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block">ডিফল্ট এলাকা</span>
                  <span className="font-bold text-gray-800">
                    {selectedUser.defaultDeliveryArea === 'Outside Dhaka'
                      ? 'ঢাকার বাইরে (৳120)'
                      : selectedUser.defaultDeliveryArea === 'Inside Dhaka'
                        ? 'ঢাকার ভেতরে (৳60)'
                        : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block">যোগদান</span>
                  <span className="font-bold text-gray-800">
                    {formatOrderDate(selectedUser.createdAt)}
                  </span>
                </div>
              </div>

              <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3.5 text-xs space-y-1">
                <p className="font-bold text-forest-900">বাসা / ডেলিভারি ঠিকানা</p>
                {selectedUser.homeAddress?.recipientName && (
                  <p>প্রাপক: {selectedUser.homeAddress.recipientName}</p>
                )}
                {selectedUser.homeAddress?.phone && (
                  <p className="tabular-nums">
                    ফোন: {selectedUser.homeAddress.phone}
                  </p>
                )}
                <p className="text-gray-800">
                  {formatCustomerAddress(selectedUser.homeAddress) ||
                    selectedUser.address ||
                    'সংরক্ষিত নেই'}
                </p>
              </div>

              <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3.5 text-xs space-y-1">
                <p className="font-bold text-forest-900">বিলিং ঠিকানা</p>
                {selectedUser.billingSameAsHome ? (
                  <p className="text-gray-700">বাসার ঠিকানার মতোই</p>
                ) : (
                  <>
                    {selectedUser.billingAddress?.recipientName && (
                      <p>নাম: {selectedUser.billingAddress.recipientName}</p>
                    )}
                    {selectedUser.billingAddress?.phone && (
                      <p className="tabular-nums">
                        ফোন: {selectedUser.billingAddress.phone}
                      </p>
                    )}
                    <p className="text-gray-800">
                      {formatCustomerAddress(selectedUser.billingAddress) ||
                        'সংরক্ষিত নেই'}
                    </p>
                  </>
                )}
              </div>

              {selectedUser.banned && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3 text-xs">
                  <p className="font-bold">এই ইউজারটি ব্যানড অবস্থায় আছেন</p>
                  {selectedUser.banReason && (
                    <p className="mt-0.5">কারণ: {selectedUser.banReason}</p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap justify-between gap-2 pt-2 border-t border-gray-100 text-xs text-gray-600 tabular-nums">
                <span>কার্ট আইটেম: {selectedUser.cart?.length ?? 0}</span>
                <span>উইশলিস্ট আইটেম: {selectedUser.wishlist?.length ?? 0}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {limitTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="কাস্টমারের অর্ডার লিমিট পরিবর্তন করুন"
          onClick={() => setLimitTarget(null)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden animate-modal-in"
          >
            <div className="bg-forest-900 text-white px-5 py-4 flex items-center justify-between">
              <div className="min-w-0">
                <h3 className="text-base font-bold flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-amberbrand-400" aria-hidden="true" />
                  অর্ডার রেট লিমিট সেটিংস
                </h3>
                <p className="text-xs text-emerald-200 truncate mt-0.5">
                  {limitTarget.name || limitTarget.email} ({limitTarget.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLimitTarget(null)}
                aria-label="বন্ধ করুন"
                className="w-8 h-8 rounded-full bg-forest-700 hover:bg-forest-600 flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveOrderLimit} className="p-5 space-y-4">
              <fieldset className="space-y-2.5">
                <legend className="text-xs font-bold text-gray-700 mb-1">
                  লিমিট ধরন নির্বাচন করুন
                </legend>

                <label
                  className={`cursor-pointer border-2 rounded-xl p-3 flex items-start gap-2.5 transition ${
                    limitMode === 'default'
                      ? 'border-forest-900 bg-emerald-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="limitMode"
                    checked={limitMode === 'default'}
                    onChange={() => setLimitMode('default')}
                    className="mt-0.5 accent-forest-900"
                  />
                  <div>
                    <p className="text-sm font-bold text-gray-900">ডিফল্ট লিমিট</p>
                    <p className="text-xs text-gray-600">
                      ২৪ ঘণ্টায় সর্বোচ্চ {MAX_ORDERS_PER_24H}টি অর্ডার এবং ২ মিনিট বিরতি
                    </p>
                  </div>
                </label>

                <label
                  className={`cursor-pointer border-2 rounded-xl p-3 flex items-start gap-2.5 transition ${
                    limitMode === 'custom'
                      ? 'border-amberbrand-500 bg-amber-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="limitMode"
                    checked={limitMode === 'custom'}
                    onChange={() => setLimitMode('custom')}
                    className="mt-0.5 accent-amberbrand-600"
                  />
                  <div className="w-full">
                    <p className="text-sm font-bold text-gray-900">কাস্টম দৈনিক সীমা</p>
                    <p className="text-xs text-gray-600 mb-2">
                      এই কাস্টমারের জন্য নির্দিষ্ট সংখ্যক অর্ডারের অনুমতি দিন
                    </p>
                    {limitMode === 'custom' && (
                      <input
                        type="number"
                        min={1}
                        max={1000}
                        required
                        value={customDailyLimit}
                        onChange={(e) => setCustomDailyLimit(e.target.value)}
                        aria-label="দৈনিক সর্বোচ্চ অর্ডার"
                        className="w-28 px-3 py-1.5 rounded-lg border border-amber-300 bg-white text-sm font-bold tabular-nums outline-none focus:border-amberbrand-600"
                      />
                    )}
                  </div>
                </label>

                <label
                  className={`cursor-pointer border-2 rounded-xl p-3 flex items-start gap-2.5 transition ${
                    limitMode === 'unlimited'
                      ? 'border-purple-600 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="limitMode"
                    checked={limitMode === 'unlimited'}
                    onChange={() => setLimitMode('unlimited')}
                    className="mt-0.5 accent-purple-600"
                  />
                  <div>
                    <p className="text-sm font-bold text-gray-900">
                      কোনো লিমিট নেই (Unlimited)
                    </p>
                    <p className="text-xs text-gray-600">
                      দৈনিক সীমা ও ২ মিনিটের কুলডাউন — দুটিই বন্ধ থাকবে
                    </p>
                  </div>
                </label>
              </fieldset>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setLimitTarget(null)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2.5 rounded-xl text-sm"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={busyUid === limitTarget.uid}
                  className="flex-1 bg-forest-900 hover:bg-forest-700 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-sm inline-flex items-center justify-center gap-2"
                >
                  {busyUid === limitTarget.uid && (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  )}
                  সেভ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {banTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ইউজার ব্যান করুন"
          onClick={() => setBanTarget(null)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden animate-modal-in"
          >
            <div className="bg-rose-700 text-white px-5 py-4 flex items-center justify-between">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Ban className="w-5 h-5" aria-hidden="true" />
                ইউজার ব্যান করুন
              </h3>
              <button
                type="button"
                onClick={() => setBanTarget(null)}
                aria-label="বন্ধ করুন"
                className="w-8 h-8 rounded-full bg-rose-800 hover:bg-rose-900 flex items-center justify-center"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleConfirmBan} className="p-5 space-y-4">
              <p className="text-sm text-gray-700">
                <strong>{banTarget.name || banTarget.email}</strong> ({banTarget.email})
                কে ব্যান করলে তিনি লগইন বা নতুন অর্ডার করতে পারবেন না।
              </p>
              <div>
                <label
                  htmlFor="ban-reason-input"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  ব্যান করার কারণ (ঐচ্ছিক)
                </label>
                <textarea
                  id="ban-reason-input"
                  rows={2}
                  maxLength={300}
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  placeholder="যেমন: ফেক অর্ডার / বারবার ক্যান্সেল"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 outline-none text-sm focus:border-rose-600"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setBanTarget(null)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2.5 rounded-xl text-sm"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={busyUid === banTarget.uid}
                  className="flex-1 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-sm inline-flex items-center justify-center gap-2"
                >
                  {busyUid === banTarget.uid && (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  )}
                  ব্যান নিশ্চিত করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
