import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Copy, Loader2, Package, Printer, UserCircle2 } from 'lucide-react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { PrintableInvoice } from '../components/PrintableInvoice';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { fetchUserOrders } from '../lib/firestoreQueries';
import { formatBDT, formatOrderDate } from '../lib/format';
import {
  getCartItemKey,
  ORDER_STATUS_LABELS,
  type Order,
  type OrderStatus,
} from '../types';

const STATUS_BADGE_STYLES: Record<OrderStatus, string> = {
  Pending: 'bg-amber-100 text-amberbrand-700',
  Confirmed: 'bg-sky-100 text-sky-800',
  Shipped: 'bg-indigo-100 text-indigo-800',
  Delivered: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-rose-100 text-rose-800',
};

export function MyOrders() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  const loadOrders = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const data = await fetchUserOrders(user.uid);
      setOrders(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'অর্ডার ইতিহাস লোড করতে সমস্যা হয়েছে।',
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const copyTracking = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      showToast('ট্র্যাকিং নম্বর কপি করা হয়েছে!');
    } catch {
      showToast('কপি করা যায়নি।', 'error');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      <Header showCategoryNav={false} showSearch={false} />

      <main className="flex-grow max-w-4xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl sm:text-3xl font-bold text-forest-900">
              আমার অর্ডারসমূহ
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              আপনার পূর্ববর্তী ও চলমান অর্ডারের বর্তমান অবস্থা ও ট্র্যাকিং নম্বর দেখুন
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-amberbrand-700 bg-amber-50 border border-amber-200 hover:bg-amber-100 px-3.5 py-2 rounded-xl transition"
            >
              <UserCircle2 className="w-4 h-4" aria-hidden="true" />
              প্রোফাইল ও ঠিকানা
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-forest-900 bg-white border border-gray-200 hover:border-forest-700 px-3.5 py-2 rounded-xl transition"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              দোকানে ফিরুন
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-forest-900">
            <Loader2 className="w-8 h-8 animate-spin text-amberbrand-500" aria-hidden="true" />
            <p className="text-sm font-semibold">অর্ডার লোড হচ্ছে...</p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl border border-rose-200 p-6 text-center">
            <p className="text-sm text-rose-700 font-semibold mb-3">{error}</p>
            <button
              type="button"
              onClick={() => void loadOrders()}
              className="bg-forest-900 hover:bg-forest-700 text-white text-sm font-bold px-5 py-2 rounded-xl"
            >
              আবার চেষ্টা করুন
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 py-16 px-6 text-center">
            <Package className="w-12 h-12 mx-auto text-gray-300 mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold text-gray-800">
              আপনার এখনো কোনো অর্ডার নেই
            </h2>
            <p className="text-sm text-gray-500 mt-1 mb-5">
              পছন্দের পণ্য বেছে নিয়ে প্রথম অর্ডারটি সম্পন্ন করুন।
            </p>
            <Link
              to="/"
              className="inline-block bg-amberbrand-500 hover:bg-amberbrand-600 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition"
            >
              কেনাকাটা শুরু করুন
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <article
                key={order.id}
                className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-gray-100">
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-base font-extrabold text-forest-900 tabular-nums">
                      {order.orderId}
                    </p>
                    {order.trackingNumber && (
                      <div className="flex items-center gap-1.5 text-xs text-amberbrand-700 font-bold tabular-nums">
                        <span className="truncate">ট্র্যাকিং: {order.trackingNumber}</span>
                        <button
                          type="button"
                          onClick={() => void copyTracking(order.trackingNumber!)}
                          aria-label="ট্র্যাকিং নম্বর কপি করুন"
                          className="p-0.5 hover:text-forest-900 rounded"
                        >
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                    <p className="text-xs text-gray-500">
                      {formatOrderDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full ${
                        STATUS_BADGE_STYLES[order.status]
                      }`}
                    >
                      {ORDER_STATUS_LABELS[order.status]} ({order.status})
                    </span>
                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(order)}
                      className="inline-flex items-center gap-1 text-xs font-bold bg-gray-100 hover:bg-gray-200 text-forest-900 px-3 py-1 rounded-full transition"
                    >
                      <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                      ইনভয়েস
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 text-sm">
                  {order.items.map((item) => (
                    <div
                      key={`${order.id}-${getCartItemKey(item)}`}
                      className="flex justify-between gap-2 text-gray-800"
                    >
                      <div className="min-w-0">
                        <span className="truncate block">
                          {item.name} × <strong className="tabular-nums">{item.qty}</strong>
                        </span>
                        {(item.selectedColor || item.selectedSize) && (
                          <span className="text-[11px] text-gray-500">
                            {[item.selectedColor, item.selectedSize]
                              .filter(Boolean)
                              .join(' • ')}
                          </span>
                        )}
                      </div>
                      <span className="font-semibold shrink-0 tabular-nums">
                        {formatBDT(item.price * item.qty)}
                      </span>
                    </div>
                  ))}
                </div>

                {order.courierNote && (
                  <p className="text-xs bg-amber-50 border border-amber-200 text-amber-900 rounded-lg px-3 py-2">
                    কুরিয়ার নোট: <strong>{order.courierNote}</strong>
                  </p>
                )}

                <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="text-gray-600">
                    ডেলিভারি:{' '}
                    {order.deliveryArea === 'Inside Dhaka' ? 'ঢাকার ভেতরে' : 'ঢাকার বাইরে'} (
                    {formatBDT(order.deliveryCharge)}) — {order.customerAddress}
                  </span>
                  <span className="text-base font-extrabold text-forest-900 tabular-nums">
                    মোট: {formatBDT(order.totalAmount)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <Footer />

      <PrintableInvoice order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
}
