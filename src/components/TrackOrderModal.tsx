import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Loader2, Truck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchAllOrders, fetchUserOrders } from '../lib/firestoreQueries';
import { formatBDT, formatOrderDate } from '../lib/format';
import { ORDER_STATUS_LABELS, type Order } from '../types';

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
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden animate-modal-in"
      >
        <div className="p-5 bg-forest-900 text-white flex items-center justify-between">
          <h3 className="text-lg font-bold flex items-center gap-2">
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

        <div className="p-6 space-y-4">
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
              <p className="text-sm text-gray-600">
                আপনার অর্ডার আইডি (যেমন: <strong>HDK-1042</strong>) অথবা মোবাইল নম্বর দিয়ে অর্ডারের বর্তমান অবস্থা জানুন।
              </p>

              <form onSubmit={handleSearch} className="flex gap-2">
                <input
                  type="text"
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  placeholder="HDK-1042 বা 017XXXXXXXX"
                  aria-label="অর্ডার আইডি বা মোবাইল নম্বর"
                  className="flex-grow px-4 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
                />
                <button
                  type="submit"
                  disabled={busy || !queryText.trim()}
                  className="bg-amberbrand-500 hover:bg-amberbrand-600 disabled:opacity-50 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition flex items-center gap-1.5"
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
                <div className="space-y-2 pt-1 max-h-60 overflow-y-auto">
                  {results.length === 0 ? (
                    <p className="text-sm text-rose-600 font-semibold">
                      দুঃখিত, এই আইডি বা নম্বরে কোনো অর্ডার পাওয়া যায়নি।
                    </p>
                  ) : (
                    results.map((order) => (
                      <div
                        key={order.id}
                        className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm"
                      >
                        <div className="flex justify-between items-center font-bold text-forest-900">
                          <span className="tabular-nums">{order.orderId}</span>
                          <span className="bg-amber-100 text-amberbrand-700 px-2.5 py-0.5 rounded-full text-xs">
                            {ORDER_STATUS_LABELS[order.status] ?? order.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 mt-1 tabular-nums">
                          মোট বিল: <strong>{formatBDT(order.totalAmount)}</strong> —{' '}
                          {formatOrderDate(order.createdAt)}
                        </p>
                      </div>
                    ))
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
