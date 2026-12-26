import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy } from 'lucide-react';
import { useToast } from '../context/ToastContext';

interface OrderSuccessModalProps {
  orderId: string | null;
  trackingNumber?: string | null;
  onClose: () => void;
}

export function OrderSuccessModal({
  orderId,
  trackingNumber,
  onClose,
}: OrderSuccessModalProps) {
  const { showToast } = useToast();

  useEffect(() => {
    if (!orderId) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [orderId, onClose]);

  if (!orderId) return null;

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} কপি করা হয়েছে!`);
    } catch {
      showToast('কপি করা যায়নি।', 'error');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-success-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 text-center shadow-2xl animate-modal-in max-h-[92dvh] overflow-y-auto"
      >
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
          <Check className="w-8 h-8" strokeWidth={2.5} aria-hidden="true" />
        </div>
        <h3 id="order-success-title" className="text-xl sm:text-2xl font-bold text-forest-900">
          ধন্যবাদ! অর্ডার সফল হয়েছে
        </h3>
        <p className="text-xs sm:text-sm text-gray-600 mt-2">
          আপনার অর্ডারটি আমরা গ্রহণ করেছি। খুব শীঘ্রই আমাদের প্রতিনিধি যোগাযোগ করবেন।
        </p>

        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 my-5 space-y-3">
          <div>
            <p className="text-[11px] text-gray-500 font-semibold">অর্ডার আইডি</p>
            <div className="flex items-center justify-center gap-2 mt-0.5">
              <p className="text-lg font-extrabold text-forest-900 tracking-wider tabular-nums">
                {orderId}
              </p>
              <button
                type="button"
                onClick={() => void handleCopy(orderId, 'অর্ডার আইডি')}
                aria-label="অর্ডার আইডি কপি করুন"
                className="p-1 text-gray-500 hover:text-forest-900 rounded"
              >
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {trackingNumber && (
            <div className="pt-3 border-t border-gray-200">
              <p className="text-[11px] text-gray-500 font-semibold">
                ইউনিক ট্র্যাকিং নম্বর
              </p>
              <div className="flex items-center justify-center gap-2 mt-0.5">
                <p className="text-xl font-extrabold text-amberbrand-600 tracking-wider tabular-nums break-all">
                  {trackingNumber}
                </p>
                <button
                  type="button"
                  onClick={() => void handleCopy(trackingNumber, 'ট্র্যাকিং নম্বর')}
                  aria-label="ট্র্যাকিং নম্বর কপি করুন"
                  className="p-1 text-gray-500 hover:text-amberbrand-600 rounded shrink-0"
                >
                  <Copy className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <p className="text-[10px] text-gray-500 mt-1">
                অর্ডার ট্র্যাক করতে এই নম্বরটি সংরক্ষণ করুন।
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <Link
            to="/orders"
            onClick={onClose}
            className="flex-1 bg-amberbrand-500 hover:bg-amberbrand-600 text-white font-bold py-3 rounded-xl text-sm transition"
          >
            আমার অর্ডার দেখুন
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 bg-forest-900 hover:bg-forest-700 text-white font-bold py-3 rounded-xl text-sm transition"
          >
            ঠিক আছে
          </button>
        </div>
      </div>
    </div>
  );
}
