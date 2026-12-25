import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingCart, X, Zap } from 'lucide-react';
import { formatBDT, PLACEHOLDER_PRODUCT_IMAGE } from '../lib/format';
import type { Product } from '../types';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, qty: number) => void;
  onOrderNow: (product: Product, qty: number) => void;
}

export function ProductModal({
  product,
  onClose,
  onAddToCart,
  onOrderNow,
}: ProductModalProps) {
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const inStock = product.stock > 0;
  const maxQty = Math.max(1, product.stock);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl animate-modal-in my-auto relative"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="বন্ধ করুন"
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/95 hover:bg-gray-100 text-gray-800 shadow flex items-center justify-center transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="bg-gray-100 aspect-square w-full relative overflow-hidden">
            <img
              src={product.imageUrl || PLACEHOLDER_PRODUCT_IMAGE}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src = PLACEHOLDER_PRODUCT_IMAGE;
              }}
              className="w-full h-full object-cover"
            />
            <span
              className={`absolute top-4 left-4 text-xs font-bold px-3 py-1 rounded-full shadow tabular-nums ${
                inStock
                  ? 'bg-forest-900 text-amberbrand-400'
                  : 'bg-rose-600 text-white'
              }`}
            >
              {inStock ? `স্টকে আছে (${product.stock}টি)` : 'স্টক আউট'}
            </span>
          </div>

          <div className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <span className="inline-block text-xs font-bold text-forest-900 bg-emerald-100 px-3 py-1 rounded-full">
                {product.category}
              </span>
              <h2
                id="product-modal-title"
                className="text-2xl font-bold text-gray-900 mt-3 leading-snug"
              >
                {product.name}
              </h2>
              <div className="flex items-baseline gap-2.5 mt-2 tabular-nums">
                <span className="text-3xl font-extrabold text-forest-900">
                  {formatBDT(product.price)}
                </span>
                {product.oldPrice && product.oldPrice > product.price ? (
                  <span className="text-sm text-gray-500 line-through">
                    {formatBDT(product.oldPrice)}
                  </span>
                ) : null}
              </div>
              <p className="text-sm text-gray-600 mt-4 leading-relaxed max-w-[65ch]">
                {product.description}
              </p>
            </div>

            <div className="mt-6 pt-5 border-t border-gray-100 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-700 text-sm">পরিমাণ:</span>
                <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    aria-label="পরিমাণ কমান"
                    disabled={!inStock || qty <= 1}
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    className="px-3.5 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 transition"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={maxQty}
                    value={qty}
                    onChange={(e) => {
                      const val = Number.parseInt(e.target.value, 10);
                      if (Number.isNaN(val)) return;
                      setQty(Math.min(maxQty, Math.max(1, val)));
                    }}
                    aria-label="পণ্যের পরিমাণ"
                    className="w-12 text-center py-2 font-bold outline-none tabular-nums"
                  />
                  <button
                    type="button"
                    aria-label="পরিমাণ বাড়ান"
                    disabled={!inStock || qty >= maxQty}
                    onClick={() => setQty((prev) => Math.min(maxQty, prev + 1))}
                    className="px-3.5 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 transition"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={() => {
                    onAddToCart(product, qty);
                    onClose();
                  }}
                  className="bg-forest-900 hover:bg-forest-700 disabled:bg-gray-300 disabled:text-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-xl transition flex items-center justify-center gap-2 text-sm"
                >
                  <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                  কার্টে যোগ করুন
                </button>
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={() => onOrderNow(product, qty)}
                  className="bg-gradient-to-r from-amberbrand-500 to-amberbrand-600 hover:from-amberbrand-600 hover:to-amberbrand-700 disabled:from-gray-200 disabled:to-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-xl transition flex items-center justify-center gap-2 text-sm"
                >
                  <Zap className="w-4 h-4" aria-hidden="true" />
                  সরাসরি অর্ডার করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
