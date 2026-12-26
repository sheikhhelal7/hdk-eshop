import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ClipboardCheck,
  Clock,
  Home,
  Loader2,
  ReceiptText,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createOrder, fetchUserOrders } from '../lib/firestoreQueries';
import {
  checkOrderLimits,
  MAX_ORDERS_PER_24H,
  recordLocalOrderTimestamp,
  type OrderLimitCheckResult,
} from '../lib/orderLimits';
import {
  formatBDT,
  formatCustomerAddress,
  generateOrderCode,
  generateTrackingNumber,
} from '../lib/format';
import {
  DELIVERY_CHARGES,
  getCartItemKey,
  ORDER_STATUS_LABELS,
  type CartItem,
  type DeliveryArea,
} from '../types';

export interface OrderCreatedInfo {
  orderId: string;
  trackingNumber: string;
}

interface CheckoutModalProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onOrderSuccess: (info: OrderCreatedInfo, clearCart: boolean) => void;
  isFromCart: boolean;
}

export function CheckoutModal({
  open,
  items,
  onClose,
  onOrderSuccess,
  isFromCart,
}: CheckoutModalProps) {
  const { user, profile, updateContactDetails } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryArea, setDeliveryArea] = useState<DeliveryArea>('Inside Dhaka');
  const [addressSource, setAddressSource] = useState<'home' | 'billing'>('home');
  const [submitting, setSubmitting] = useState(false);
  const [checkingLimits, setCheckingLimits] = useState(false);
  const [limitState, setLimitState] = useState<OrderLimitCheckResult | null>(null);
  const [duplicateAck, setDuplicateAck] = useState(false);
  const [error, setError] = useState('');

  const formattedHome = formatCustomerAddress(profile?.homeAddress) || profile?.address || '';
  const formattedBilling = formatCustomerAddress(profile?.billingAddress);
  const hasSeparateBilling = Boolean(
    profile?.billingSameAsHome === false && formattedBilling,
  );

  const applySavedAddress = (source: 'home' | 'billing') => {
    setAddressSource(source);
    if (source === 'billing' && hasSeparateBilling) {
      setName(profile?.billingAddress?.recipientName || profile?.name || user?.displayName || '');
      setPhone(profile?.billingAddress?.phone || profile?.phone || '');
      setAddress(formattedBilling);
    } else {
      setName(profile?.homeAddress?.recipientName || profile?.name || user?.displayName || '');
      setPhone(profile?.homeAddress?.phone || profile?.phone || '');
      setAddress(formattedHome);
    }
  };

  useEffect(() => {
    if (!open) return;
    setAddressSource('home');
    setName(profile?.homeAddress?.recipientName || profile?.name || user?.displayName || '');
    setPhone(profile?.homeAddress?.phone || profile?.phone || '');
    setAddress(formattedHome);
    setDeliveryArea(profile?.defaultDeliveryArea || 'Inside Dhaka');
    setDuplicateAck(false);
    setLimitState(null);
    setError('');
  }, [open, profile, user, formattedHome]);

  const limitOptions = {
    exempt: Boolean(profile?.orderLimitExempt),
    dailyLimit: profile?.dailyOrderLimit,
  };

  useEffect(() => {
    if (!open || !user) return;
    let cancelled = false;
    setCheckingLimits(true);
    fetchUserOrders(user.uid)
      .then((existing) => {
        if (cancelled) return;
        setLimitState(checkOrderLimits(user.uid, existing, items, Date.now(), limitOptions));
      })
      .catch(() => {
        if (cancelled) return;
        // Fallback to local cooldown check if Firestore read fails
        setLimitState(checkOrderLimits(user.uid, [], items, Date.now(), limitOptions));
      })
      .finally(() => {
        if (!cancelled) setCheckingLimits(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, user, items, profile?.orderLimitExempt, profile?.dailyOrderLimit]);

  useEffect(() => {
    if (!open || !limitState || limitState.reason !== 'cooldown' || limitState.waitSeconds <= 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setLimitState((prev) => {
        if (!prev || prev.reason !== 'cooldown') return prev;
        const nextWait = prev.waitSeconds - 1;
        if (nextWait <= 0) {
          return {
            ...prev,
            rateLimited: prev.ordersLast24h >= prev.dailyLimit,
            reason: prev.ordersLast24h >= prev.dailyLimit ? 'daily_cap' : null,
            waitSeconds: 0,
          };
        }
        return { ...prev, waitSeconds: nextWait };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, limitState?.reason, limitState?.waitSeconds]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryCharge = DELIVERY_CHARGES[deliveryArea];
  const grandTotal = subtotal + deliveryCharge;

  const hasDuplicates = Boolean(limitState && limitState.duplicates.length > 0);
  const isRateLimited = Boolean(limitState?.rateLimited);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('অর্ডার সম্পন্ন করতে অনুগ্রহ করে লগইন করুন।');
      return;
    }
    if (items.length === 0) {
      setError('অর্ডার করার জন্য অন্তত একটি পণ্য নির্বাচন করুন।');
      return;
    }
    if (isRateLimited) {
      setError('অর্ডার সীমা অতিক্রম হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর চেষ্টা করুন।');
      return;
    }
    if (hasDuplicates && !duplicateAck) {
      setError('একই পণ্য আবার অর্ডার করতে নিচের নিশ্চিতকরণ চেকবক্সে টিক দিন।');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const existing = await fetchUserOrders(user.uid).catch(() => []);
      const freshCheck = checkOrderLimits(user.uid, existing, items, Date.now(), limitOptions);
      setLimitState(freshCheck);
      if (freshCheck.rateLimited) {
        setError(
          freshCheck.reason === 'cooldown'
            ? `অনুগ্রহ করে ${freshCheck.waitSeconds} সেকেন্ড অপেক্ষা করে আবার অর্ডার করুন।`
            : `গত ২৪ ঘণ্টায় সর্বোচ্চ ${freshCheck.dailyLimit}টি অর্ডার করা হয়েছে। অনুগ্রহ করে আগামীকাল চেষ্টা করুন।`,
        );
        return;
      }
      if (freshCheck.duplicates.length > 0 && !duplicateAck) {
        setError('একই পণ্য আবার অর্ডার করতে সতর্কবার্তাটি নিশ্চিত করুন।');
        return;
      }

      const orderId = generateOrderCode();
      const trackingNumber = generateTrackingNumber();
      await createOrder({
        orderId,
        trackingNumber,
        userId: user.uid,
        customerName: name.trim(),
        customerPhone: phone.trim(),
        customerAddress: address.trim(),
        deliveryArea,
        deliveryCharge,
        items,
        totalAmount: grandTotal,
      });

      recordLocalOrderTimestamp(user.uid);

      if (!profile?.homeAddress?.street && addressSource === 'home') {
        await updateContactDetails(name, phone, address).catch(() => {
          // Non-fatal profile sync error
        });
      }

      onOrderSuccess({ orderId, trackingNumber }, isFromCart);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'অর্ডার জমা দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl sm:rounded-3xl max-w-xl w-full shadow-2xl animate-modal-in my-auto overflow-hidden flex flex-col max-h-[92dvh]"
      >
        <div className="bg-forest-900 text-white px-5 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between shrink-0">
          <h3
            id="checkout-modal-title"
            className="text-base sm:text-lg font-bold flex items-center gap-2"
          >
            <ClipboardCheck className="w-5 h-5 text-amberbrand-400" aria-hidden="true" />
            অর্ডার কনফার্ম করুন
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

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl p-3"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {isRateLimited && (
            <div
              role="alert"
              className="flex items-start gap-2.5 bg-rose-50 border border-rose-300 text-rose-900 text-xs rounded-xl p-3.5"
            >
              <Clock className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
              <div className="space-y-0.5">
                <p className="font-bold">অর্ডার রেট লিমিট চালু আছে</p>
                {limitState?.reason === 'cooldown' ? (
                  <p className="tabular-nums">
                    আপনি মাত্রই একটি অর্ডার করেছেন। আবার অর্ডার করতে অনুগ্রহ করে{' '}
                    <strong>{limitState.waitSeconds} সেকেন্ড</strong> অপেক্ষা করুন।
                  </p>
                ) : (
                  <p>
                    গত ২৪ ঘণ্টায় আপনি সর্বোচ্চ{' '}
                    <strong>{limitState?.dailyLimit ?? MAX_ORDERS_PER_24H}টি</strong> অর্ডার
                    করেছেন। নতুন অর্ডারের জন্য কিছুক্ষণ পরে চেষ্টা করুন অথবা আমাদের সাথে
                    যোগাযোগ করুন।
                  </p>
                )}
              </div>
            </div>
          )}

          {hasDuplicates && limitState && (
            <div
              role="alert"
              className="bg-amber-50 border-2 border-amber-300 text-amber-950 text-xs rounded-xl p-3.5 space-y-2"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle
                  className="w-4 h-4 shrink-0 mt-0.5 text-amberbrand-600"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="font-bold">সতর্কতা: একই পণ্য আগেও অর্ডার করা হয়েছে!</p>
                  <p className="text-amber-900">
                    নিচের পণ্যটি আপনার সাম্প্রতিক বা চলমান অর্ডারে রয়েছে:
                  </p>
                  <ul className="list-disc pl-4 space-y-0.5 font-semibold">
                    {limitState.duplicates.map((dup) => (
                      <li key={`${dup.productId}-${dup.orderId}`}>
                        {dup.productName} — অর্ডার{' '}
                        <span className="tabular-nums">{dup.orderId}</span> (
                        {ORDER_STATUS_LABELS[dup.status] ?? dup.status})
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <label className="flex items-center gap-2 pt-1.5 border-t border-amber-200 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={duplicateAck}
                  onChange={(e) => setDuplicateAck(e.target.checked)}
                  className="w-4 h-4 accent-amberbrand-600"
                />
                আমি বুঝেছি এবং আবার এই পণ্যটি অর্ডার করতে চাই
              </label>
            </div>
          )}

          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-3.5 sm:p-4">
            <p className="text-xs font-bold text-gray-600 mb-2">নির্বাচিত পণ্যসমূহ</p>
            <div className="space-y-1.5 text-xs sm:text-sm">
              {items.map((item) => (
                <div
                  key={getCartItemKey(item)}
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
                  <span className="font-bold shrink-0 tabular-nums">
                    {formatBDT(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {hasSeparateBilling ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => applySavedAddress('home')}
                  className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg border transition ${
                    addressSource === 'home'
                      ? 'bg-forest-900 text-white border-forest-900'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-forest-700'
                  }`}
                >
                  <Home className="w-3.5 h-3.5" aria-hidden="true" />
                  হোম ঠিকানা
                </button>
                <button
                  type="button"
                  onClick={() => applySavedAddress('billing')}
                  className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg border transition ${
                    addressSource === 'billing'
                      ? 'bg-forest-900 text-white border-forest-900'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-forest-700'
                  }`}
                >
                  <ReceiptText className="w-3.5 h-3.5" aria-hidden="true" />
                  বিলিং ঠিকানা
                </button>
              </div>
            ) : (
              <span className="text-xs font-semibold text-gray-500">
                ডেলিভারি তথ্য
              </span>
            )}
            <Link
              to="/profile"
              onClick={onClose}
              className="text-xs font-bold text-amberbrand-600 hover:text-forest-900 underline underline-offset-2"
            >
              প্রোফাইলে ঠিকানা পরিবর্তন →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="checkout-name"
                className="block text-xs font-bold text-gray-700 mb-1"
              >
                আপনার নাম *
              </label>
              <input
                id="checkout-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="পূর্ণ নাম লিখুন"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="checkout-phone"
                className="block text-xs font-bold text-gray-700 mb-1"
              >
                মোবাইল নম্বর *
              </label>
              <input
                id="checkout-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="checkout-address"
              className="block text-xs font-bold text-gray-700 mb-1"
            >
              সম্পূর্ণ ঠিকানা *
            </label>
            <textarea
              id="checkout-address"
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="বাসা নং, রোড, এলাকা, থানা ও জেলা"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
            />
          </div>

          <fieldset>
            <legend className="block text-xs font-bold text-gray-700 mb-2">
              ডেলিভারি এলাকা *
            </legend>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              <label
                className={`cursor-pointer border-2 rounded-xl p-2.5 sm:p-3 flex items-center justify-between gap-1 transition ${
                  deliveryArea === 'Inside Dhaka'
                    ? 'border-forest-900 bg-emerald-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <span className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-gray-900">
                  <input
                    type="radio"
                    name="deliveryArea"
                    checked={deliveryArea === 'Inside Dhaka'}
                    onChange={() => setDeliveryArea('Inside Dhaka')}
                    className="accent-forest-900"
                  />
                  ঢাকার ভেতরে
                </span>
                <span className="font-bold text-forest-900 text-xs sm:text-sm tabular-nums shrink-0">
                  ৳60
                </span>
              </label>

              <label
                className={`cursor-pointer border-2 rounded-xl p-2.5 sm:p-3 flex items-center justify-between gap-1 transition ${
                  deliveryArea === 'Outside Dhaka'
                    ? 'border-forest-900 bg-emerald-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <span className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-gray-900">
                  <input
                    type="radio"
                    name="deliveryArea"
                    checked={deliveryArea === 'Outside Dhaka'}
                    onChange={() => setDeliveryArea('Outside Dhaka')}
                    className="accent-forest-900"
                  />
                  ঢাকার বাইরে
                </span>
                <span className="font-bold text-gray-700 text-xs sm:text-sm tabular-nums shrink-0">
                  ৳120
                </span>
              </label>
            </div>
          </fieldset>

          <div className="border-t border-gray-200 pt-3 space-y-1.5 text-sm tabular-nums">
            <div className="flex justify-between text-gray-600">
              <span>সাবটোটাল:</span>
              <span className="font-bold text-gray-900">{formatBDT(subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>ডেলিভারি চার্জ:</span>
              <span className="font-bold text-gray-900">{formatBDT(deliveryCharge)}</span>
            </div>
            <div className="flex justify-between items-center text-base sm:text-lg font-extrabold text-forest-900 pt-2 border-t border-gray-100">
              <span>মোট বিল:</span>
              <span className="text-xl sm:text-2xl text-amberbrand-600">
                {formatBDT(grandTotal)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={
              submitting ||
              checkingLimits ||
              isRateLimited ||
              (hasDuplicates && !duplicateAck)
            }
            className="w-full bg-gradient-to-r from-amberbrand-500 to-amberbrand-600 hover:from-amberbrand-600 hover:to-amberbrand-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl shadow-md transition flex items-center justify-center gap-2 text-sm sm:text-base"
          >
            {(submitting || checkingLimits) && (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            )}
            {isRateLimited
              ? limitState?.reason === 'cooldown'
                ? `${limitState.waitSeconds} সেকেন্ড অপেক্ষা করুন`
                : 'দৈনিক অর্ডার সীমা পূর্ণ'
              : checkingLimits
                ? 'যাচাই করা হচ্ছে...'
                : 'অর্ডার নিশ্চিত করুন (COD)'}
          </button>
        </form>
      </div>
    </div>
  );
}
