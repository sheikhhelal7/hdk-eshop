import { Heart, ShoppingCart } from 'lucide-react';
import {
  formatBDT,
  getDiscountPercent,
  PLACEHOLDER_PRODUCT_IMAGE,
} from '../lib/format';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onOrderNow: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onOrderNow,
  onQuickView,
}: ProductCardProps) {
  const discount = getDiscountPercent(product.price, product.oldPrice);
  const inStock = product.stock > 0;

  return (
    <article
      onClick={() => onQuickView(product)}
      className="bg-white rounded-2xl border border-gray-200 hover:border-forest-700/50 transition-colors duration-200 overflow-hidden flex flex-col group cursor-pointer"
    >
      <div className="relative w-full aspect-square bg-gray-100 overflow-hidden">
        <img
          src={product.imageUrl || PLACEHOLDER_PRODUCT_IMAGE}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = PLACEHOLDER_PRODUCT_IMAGE;
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-amberbrand-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full tabular-nums">
            -{discount}% ছাড়
          </span>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? 'উইশলিস্ট থেকে সরান' : 'উইশলিস্টে যোগ করুন'}
          aria-pressed={isWishlisted}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 shadow flex items-center justify-center transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 ${
            isWishlisted ? 'text-rose-600' : 'text-gray-500 hover:text-rose-600'
          }`}
        >
          <Heart
            className="w-4 h-4"
            fill={isWishlisted ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
        <span
          className={`absolute bottom-2.5 left-2.5 text-[11px] font-bold px-2 py-0.5 rounded-md ${
            inStock
              ? 'bg-forest-900/90 text-amberbrand-400'
              : 'bg-rose-600 text-white'
          }`}
        >
          {inStock ? 'ইন স্টক' : 'স্টক আউট'}
        </span>
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <span className="text-[11px] font-semibold text-forest-700 mb-1">
          {product.category}
        </span>
        <h3 className="font-bold text-gray-900 text-sm sm:text-base leading-snug line-clamp-2 mb-2 group-hover:text-forest-900">
          {product.name}
        </h3>

        <div className="mt-auto pt-2.5 border-t border-gray-100">
          <div className="flex items-baseline gap-2 mb-3 tabular-nums">
            <span className="text-lg sm:text-xl font-extrabold text-forest-900">
              {formatBDT(product.price)}
            </span>
            {product.oldPrice && product.oldPrice > product.price ? (
              <span className="text-xs text-gray-500 line-through">
                {formatBDT(product.oldPrice)}
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!inStock}
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart(product);
              }}
              className="bg-forest-900 hover:bg-forest-700 disabled:bg-gray-300 disabled:text-gray-600 disabled:cursor-not-allowed text-white text-[11px] sm:text-xs font-bold py-2 rounded-xl transition flex items-center justify-center gap-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700"
            >
              <ShoppingCart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              কার্টে দিন
            </button>
            <button
              type="button"
              disabled={!inStock}
              onClick={(e) => {
                e.stopPropagation();
                onOrderNow(product);
              }}
              className="bg-amberbrand-500 hover:bg-amberbrand-600 disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed text-white text-[11px] sm:text-xs font-bold py-2 rounded-xl transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amberbrand-600"
            >
              অর্ডার করুন
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
