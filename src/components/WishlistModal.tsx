import { useEffect } from 'react';
import { Heart, Trash2, X } from 'lucide-react';
import { formatBDT, PLACEHOLDER_PRODUCT_IMAGE } from '../lib/format';
import type { Product } from '../types';

interface WishlistModalProps {
  open: boolean;
  products: Product[];
  wishlistIds: string[];
  onClose: () => void;
  onMoveToCart: (product: Product) => void;
  onRemove: (productId: string) => void;
}

export function WishlistModal({
  open,
  products,
  wishlistIds,
  onClose,
  onMoveToCart,
  onRemove,
}: WishlistModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="আপনার উইশলিস্ট"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden animate-modal-in"
      >
        <div className="p-5 bg-forest-900 text-white flex items-center justify-between">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Heart className="w-5 h-5 text-amberbrand-400" aria-hidden="true" />
            আপনার উইশলিস্ট
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="উইশলিস্ট বন্ধ করুন"
            className="w-8 h-8 rounded-full bg-forest-700 hover:bg-forest-600 flex items-center justify-center transition"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 max-h-96 overflow-y-auto space-y-3">
          {savedProducts.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <Heart className="w-11 h-11 mx-auto mb-2.5 text-gray-300" aria-hidden="true" />
              <p className="font-semibold text-gray-700">কোনো প্রিয় গ্যাজেট যুক্ত করা হয়নি</p>
              <p className="text-xs text-gray-500 mt-1">
                পছন্দের পণ্যের হার্ট আইকনে ক্লিক করে সেভ করুন।
              </p>
            </div>
          ) : (
            savedProducts.map((product) => (
              <div
                key={product.id}
                className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200"
              >
                <img
                  src={product.imageUrl || PLACEHOLDER_PRODUCT_IMAGE}
                  alt={product.name}
                  onError={(e) => {
                    e.currentTarget.src = PLACEHOLDER_PRODUCT_IMAGE;
                  }}
                  className="w-14 h-14 aspect-square rounded-lg object-cover shrink-0 bg-gray-100"
                />
                <div className="flex-grow min-w-0">
                  <h4 className="font-bold text-sm text-gray-900 truncate">
                    {product.name}
                  </h4>
                  <p className="text-sm font-extrabold text-forest-900 tabular-nums">
                    {formatBDT(product.price)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={() => onMoveToCart(product)}
                    className="bg-amberbrand-500 hover:bg-amberbrand-600 disabled:bg-gray-300 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition"
                  >
                    কার্টে দিন
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(product.id)}
                    aria-label={`${product.name} উইশলিস্ট থেকে সরান`}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
