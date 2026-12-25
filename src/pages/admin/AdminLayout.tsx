import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  FolderTree,
  Images,
  LogOut,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Store,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { fetchAllOrders } from '../../lib/firestoreQueries';
import { formatBDT } from '../../lib/format';
import type { Order } from '../../types';

export interface AdminOutletContext {
  orders: Order[];
  ordersLoading: boolean;
  ordersError: string;
  refreshOrders: () => Promise<void>;
}

const NAV_ITEMS = [
  { to: '/admin', label: 'ড্যাশবোর্ড ও অর্ডার সমূহ', icon: ClipboardList, end: true },
  { to: '/admin/products', label: 'পণ্য ম্যানেজমেন্ট', icon: Smartphone, end: false },
  { to: '/admin/categories', label: 'ক্যাটাগরি ম্যানেজমেন্ট', icon: FolderTree, end: false },
  { to: '/admin/banners', label: 'ব্যানার ম্যানেজমেন্ট', icon: Images, end: false },
  { to: '/admin/admins', label: 'অ্যাডমিন ম্যানেজমেন্ট', icon: ShieldCheck, end: false },
];

export function AdminLayout() {
  const { profile, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState('');

  const refreshOrders = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError('');
    try {
      const data = await fetchAllOrders();
      setOrders(data);
    } catch (err) {
      setOrdersError(
        err instanceof Error ? err.message : 'অর্ডার তালিকা লোড করতে সমস্যা হয়েছে।',
      );
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshOrders();
  }, [refreshOrders]);

  const kpis = useMemo(() => {
    const totalSales = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const pendingCount = orders.filter((o) => o.status === 'Pending').length;
    const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;
    return {
      totalOrders: orders.length,
      totalSales,
      pendingCount,
      deliveredCount,
    };
  }, [orders]);

  const handleSignOut = async () => {
    await signOut();
    showToast('অ্যাডমিন প্যানেল থেকে লগআউট হয়েছে।', 'info');
    navigate('/admin-login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-gray-100 py-5 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="bg-gradient-to-r from-forest-900 via-forest-800 to-forest-700 text-white rounded-2xl p-5 sm:p-6 shadow-xl flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center overflow-hidden shadow-md shrink-0">
              <img
                src="/assets/logo.jpeg"
                alt="HDK E-Shop"
                className="w-full h-full object-contain scale-[1.75]"
              />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">
                HDK E-Shop — অ্যাডমিন ড্যাশবোর্ড
              </h1>
              <p className="text-xs sm:text-sm text-emerald-200">
                {profile?.name ? `${profile.name} — ` : ''}অর্ডার, পণ্য, ক্যাটাগরি, ব্যানার ও অ্যাডমিন পরিচালনা করুন
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-amberbrand-500 hover:bg-amberbrand-600 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow transition"
            >
              <Store className="w-4 h-4" aria-hidden="true" />
              দোকানে ফিরে যান
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 bg-forest-950/60 hover:bg-rose-600 text-white font-bold text-sm px-4 py-2.5 rounded-xl transition"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              লগআউট
            </button>
          </div>
        </header>

        <section
          aria-label="প্রধান পরিসংখ্যান"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
        >
          <div className="bg-white rounded-2xl p-5 border border-gray-200 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-gray-600">মোট অর্ডার</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-forest-900 mt-1 tabular-nums">
                {kpis.totalOrders}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-forest-900/10 text-forest-900 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-200 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-gray-600">মোট বিক্রি (৳)</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1 tabular-nums">
                {formatBDT(kpis.totalSales)}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-200 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-gray-600">পেন্ডিং অর্ডার</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-amberbrand-600 mt-1 tabular-nums">
                {kpis.pendingCount}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-amberbrand-600 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-200 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-gray-600">ডেলিভারড অর্ডার</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-blue-700 mt-1 tabular-nums">
                {kpis.deliveredCount}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <aside className="lg:col-span-3">
            <nav
              aria-label="অ্যাডমিন নেভিগেশন"
              className="bg-forest-900 text-white rounded-2xl p-3 space-y-1.5 shadow-lg lg:sticky lg:top-6"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition ${
                        isActive
                          ? 'bg-amberbrand-500 text-white'
                          : 'text-emerald-50 hover:bg-forest-700'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </aside>

          <main className="lg:col-span-9 min-w-0">
            <Outlet
              context={
                {
                  orders,
                  ordersLoading,
                  ordersError,
                  refreshOrders,
                } satisfies AdminOutletContext
              }
            />
          </main>
        </div>
      </div>
    </div>
  );
}
