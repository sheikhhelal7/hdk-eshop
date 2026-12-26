import { useEffect } from 'react';
import { Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatBDT, PLACEHOLDER_PRODUCT_IMAGE } from '../lib/format';
import { getCartItemKey } from '../types';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

export function CartDrawer({ open, onClose, onCheckout }: CartDrawerProps) {
  const { items, subtotal, updateQty, removeItem } = useCart();

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="আপনার শপিং কার্ট"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl animate-drawer-in"
      >
        <div className="p-4 sm:p-5 bg-forest-900 text-white flex items-center justify-between shrink-0">
          <h3 className="text-base sm:text-lg font-bold flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-amberbrand-400" aria-hidden="true" />
            আপনার শপিং কার্ট
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="কার্ট বন্ধ করুন"
            className="w-9 h-9 rounded-full bg-forest-700 hover:bg-forest-600 flex items-center justify-center transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amberbrand-400"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-4 sm:p-5 space-y-3">
          {items.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <ShoppingCart className="w-12 h-12 mx-auto mb-3 text-gray-300" aria-hidden="true" />
              <p className="font-semibold text-gray-700">আপনার কার্ট খালি</p>
              <p className="text-xs text-gray-500 mt-1">
                পছন্দের পণ্য বেছে নিয়ে কার্টে যোগ করুন।
              </p>
            </div>
          ) : (
            items.map((item) => {
              const key = getCartItemKey(item);
              return (
                <div
                  key={key}
                  className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200"
                >
                  <img
                    src={item.imageUrl || PLACEHOLDER_PRODUCT_IMAGE}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src = PLACEHOLDER_PRODUCT_IMAGE;
                    }}
                    className="w-16 h-16 aspect-square rounded-lg object-cover shrink-0 bg-gray-100"
                  />
                  <div className="flex-grow min-w-0">
                    <h4 className="text-sm font-bold text-gray-900 truncate">
                      {item.name}
                    </h4>
                    {(item.selectedColor || item.selectedSize) && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {item.selectedColor && (
                          <span className="text-[10px] font-bold bg-emerald-100 text-forest-900 px-2 py-0.5 rounded-full">
                            কালার: {item.selectedColor}
                          </span>
                        )}
                        {item.selectedSize && (
                          <span className="text-[10px] font-bold bg-amber-100 text-amberbrand-700 px-2 py-0.5 rounded-full">
                            সাইজ: {item.selectedSize}
                          </span>
                        )}
                      </div>
                    )}
                    <p className="text-xs font-bold text-forest-900 tabular-nums mt-0.5">
                      {formatBDT(item.price)} × {item.qty} = {formatBDT(item.price * item.qty)}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        aria-label="পরিমাণ কমান"
                        onClick={() => updateQty(key, item.qty - 1)}
                        className="w-6 h-6 rounded bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition"
                      >
                        <Minus className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <span className="text-xs font-bold w-5 text-center tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        aria-label="পরিমাণ বাড়ান"
                        onClick={() => updateQty(key, item.qty + 1)}
                        className="w-6 h-6 rounded bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`${item.name} সরান`}
                    onClick={() => removeItem(key)}
                    className="text-rose-600 hover:bg-rose-50 p-2 rounded-lg transition shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="p-4 sm:p-5 border-t border-gray-200 bg-gray-50 space-y-3 shrink-0">
          <div className="flex justify-between items-center font-bold text-gray-900">
            <span className="text-sm">মোট মূল্য (ডেলিভারি ছাড়া):</span>
            <span className="text-xl text-forest-900 tabular-nums">
              {formatBDT(subtotal)}
            </span>
          </div>
          <button
            type="button"
            disabled={items.length === 0}
            onClick={onCheckout}
            className="w-full bg-gradient-to-r from-amberbrand-500 to-amberbrand-600 hover:from-amberbrand-600 hover:to-amberbrand-700 text-white font-bold py-3.5 rounded-xl shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            চেকআউট ও অর্ডার করুন
          </button>
        </div>
      </div>
    </div>
  );
}
