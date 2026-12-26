import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, Truck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchAllOrders, fetchUserOrders } from '../lib/firestoreQueries';
import { formatBDT, formatOrderDate } from '../lib/format';
import { ORDER_STATUS_LABELS, type Order, type OrderStatus } from '../types';

const TRACK_STEPS: OrderStatus[] = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];

interface TrackOrderModalProps {
  open: boolean;
  onClose: () => void;
}

export function TrackOrderModal({ open, onClose }: TrackOrderModalProps) {
  const { user, isAdmin, isConfigured } = useAuth();
  const [queryText, setQueryText] = useState('');
  const [results, setResults] = useState<Order[]>([]);
  const [searched, setSearched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setSearched(false);
    setResults([]);
    setError('');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    const q = queryText.trim().toLowerCase();
    if (!q || !user) return;
    setBusy(true);
    setError('');
    setSearched(true);
    try {
      const source = isAdmin ? await fetchAllOrders() : await fetchUserOrders(user.uid);
      const matched = source.filter(
        (order) =>
          (order.trackingNumber ?? '').toLowerCase().includes(q) ||
          order.orderId.toLowerCase().includes(q) ||
          order.customerPhone.includes(q),
      );
      setResults(matched);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'অর্ডার তথ্য লোড করতে সমস্যা হয়েছে।',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="অর্ডার ট্র্যাক করুন"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden animate-modal-in max-h-[90dvh] flex flex-col"
      >
        <div className="p-4 sm:p-5 bg-forest-900 text-white flex items-center justify-between shrink-0">
          <h3 className="text-base sm:text-lg font-bold flex items-center gap-2">
            <Truck className="w-5 h-5 text-amberbrand-400" aria-hidden="true" />
            অর্ডার ট্র্যাক করুন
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

        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto">
          {!isConfigured ? (
            <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl p-3.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amberbrand-600" aria-hidden="true" />
              <span>
                Firebase এখনো কনফিগার করা হয়নি। কনফিগার করলে আপনার অর্ডার ট্র্যাক করতে পারবেন।
              </span>
            </div>
          ) : !user ? (
            <div className="space-y-3 text-center py-2">
              <p className="text-sm text-gray-600">
                আপনার তথ্যের নিরাপত্তার জন্য অর্ডার ট্র্যাক করতে আগে লগইন করুন।
              </p>
              <Link
                to="/login"
                onClick={onClose}
                className="inline-block bg-forest-900 hover:bg-forest-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition"
              >
                লগইন পেজে যান
              </Link>
            </div>
          ) : (
            <>
              <p className="text-xs sm:text-sm text-gray-600">
                আপনার <strong>ট্র্যাকিং নম্বর</strong> (যেমন: HDK-261226-A7K9M2), <strong>অর্ডার আইডি</strong> অথবা মোবাইল নম্বর দিয়ে অর্ডারের অবস্থা জানুন।
              </p>

              <form onSubmit={handleSearch} className="flex gap-2">
                <input
                  type="text"
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  placeholder="ট্র্যাকিং নম্বর / অর্ডার আইডি / ফোন"
                  aria-label="ট্র্যাকিং নম্বর বা মোবাইল নম্বর"
                  className="flex-grow min-w-0 px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                />
                <button
                  type="submit"
                  disabled={busy || !queryText.trim()}
                  className="bg-amberbrand-500 hover:bg-amberbrand-600 disabled:opacity-50 text-white font-bold px-4 sm:px-5 py-2.5 rounded-xl text-sm transition flex items-center gap-1.5 shrink-0"
                >
                  {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  খুঁজুন
                </button>
              </form>

              {error && (
                <p role="alert" className="text-sm text-rose-600 font-medium">
                  {error}
                </p>
              )}

              {searched && !busy && !error && (
                <div className="space-y-3 pt-1">
                  {results.length === 0 ? (
                    <p className="text-sm text-rose-600 font-semibold">
                      দুঃখিত, এই নম্বর বা আইডিতে কোনো অর্ডার পাওয়া যায়নি।
                    </p>
                  ) : (
                    results.map((order) => {
                      const activeStepIdx = TRACK_STEPS.indexOf(order.status);
                      const isCancelled = order.status === 'Cancelled';
                      return (
                        <div
                          key={order.id}
                          className="bg-gray-50 border border-gray-200 rounded-xl p-3.5 space-y-3 text-sm"
                        >
                          <div className="flex flex-wrap justify-between items-start gap-2">
                            <div>
                              <p className="font-extrabold text-forest-900 tabular-nums">
                                {order.trackingNumber || order.orderId}
                              </p>
                              <p className="text-[11px] text-gray-500 tabular-nums">
                                অর্ডার আইডি: {order.orderId}
                              </p>
                            </div>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                isCancelled
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-amber-100 text-amberbrand-700'
                              }`}
                            >
                              {ORDER_STATUS_LABELS[order.status] ?? order.status}
                            </span>
                          </div>

                          {!isCancelled && (
                            <div className="grid grid-cols-4 gap-1 text-center">
                              {TRACK_STEPS.map((st, idx) => {
                                const done = idx <= activeStepIdx;
                                return (
                                  <div key={st} className="flex flex-col items-center gap-1">
                                    <div
                                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                                        done
                                          ? 'bg-emerald-600 text-white'
                                          : 'bg-gray-200 text-gray-500'
                                      }`}
                                    >
                                      {done ? (
                                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                      ) : (
                                        idx + 1
                                      )}
                                    </div>
                                    <span
                                      className={`text-[10px] font-semibold leading-tight ${
                                        done ? 'text-forest-900' : 'text-gray-400'
                                      }`}
                                    >
                                      {ORDER_STATUS_LABELS[st]}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {order.courierNote && (
                            <p className="text-xs bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-gray-700">
                              কুরিয়ার নোট: <strong>{order.courierNote}</strong>
                            </p>
                          )}

                          {order.statusHistory && order.statusHistory.length > 0 && (
                            <div className="border-t border-gray-200 pt-2 space-y-1">
                              {[...order.statusHistory].reverse().map((h, i) => (
                                <div
                                  key={`${order.id}-h-${i}`}
                                  className="flex justify-between gap-2 text-[11px] text-gray-600"
                                >
                                  <span>
                                    <strong className="text-gray-800">
                                      {ORDER_STATUS_LABELS[h.status]}
                                    </strong>
                                    {h.note ? ` — ${h.note}` : ''}
                                  </span>
                                  <span className="shrink-0 tabular-nums">
                                    {formatOrderDate(h.at)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          <p className="text-xs text-gray-600 tabular-nums border-t border-gray-200 pt-2">
                            মোট বিল: <strong>{formatBDT(order.totalAmount)}</strong> —{' '}
                            {formatOrderDate(order.createdAt)}
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              <div className="pt-2 border-t border-gray-100 text-center">
                <Link
                  to="/orders"
                  onClick={onClose}
                  className="text-xs font-bold text-forest-800 hover:text-amberbrand-600 underline underline-offset-2"
                >
                  সব অর্ডার ইতিহাস দেখুন
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
