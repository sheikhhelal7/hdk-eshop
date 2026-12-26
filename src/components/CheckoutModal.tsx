import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, ClipboardCheck, Loader2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../lib/firestoreQueries';
import { formatBDT, generateOrderCode, generateTrackingNumber } from '../lib/format';
import {
  DELIVERY_CHARGES,
  getCartItemKey,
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
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setName(profile?.name || user?.displayName || '');
    setPhone(profile?.phone || '');
    setAddress(profile?.address || '');
    setError('');
  }, [open, profile, user]);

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
    setSubmitting(true);
    setError('');
    try {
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

      await updateContactDetails(name, phone, address).catch(() => {
        // Non-fatal profile sync error
      });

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
            disabled={submitting}
            className="w-full bg-gradient-to-r from-amberbrand-500 to-amberbrand-600 hover:from-amberbrand-600 hover:to-amberbrand-700 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl shadow-md transition flex items-center justify-center gap-2 text-sm sm:text-base"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            অর্ডার নিশ্চিত করুন (COD)
          </button>
        </form>
      </div>
    </div>
  );
}
