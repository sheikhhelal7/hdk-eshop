import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

interface OrderSuccessModalProps {
  orderId: string | null;
  onClose: () => void;
}

export function OrderSuccessModal({ orderId, onClose }: OrderSuccessModalProps) {
  useEffect(() => {
    if (!orderId) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [orderId, onClose]);

  if (!orderId) return null;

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
        className="bg-white rounded-3xl max-w-md w-full p-8 text-center shadow-2xl animate-modal-in"
      >
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
          <Check className="w-8 h-8" strokeWidth={2.5} aria-hidden="true" />
        </div>
        <h3 id="order-success-title" className="text-2xl font-bold text-forest-900">
          ধন্যবাদ! অর্ডার সফল হয়েছে
        </h3>
        <p className="text-sm text-gray-600 mt-2">
          আপনার অর্ডারটি আমরা গ্রহণ করেছি। খুব শীঘ্রই আমাদের প্রতিনিধি যোগাযোগ করবেন।
        </p>
        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 my-5">
          <p className="text-xs text-gray-500 font-semibold">আপনার অর্ডার আইডি</p>
          <p className="text-2xl font-extrabold text-amberbrand-600 tracking-wider mt-1 tabular-nums">
            {orderId}
          </p>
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
