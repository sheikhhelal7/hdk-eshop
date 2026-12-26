import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import {
  formatBDT,
  getDiscountPercent,
  isProductVariantRequired,
  PLACEHOLDER_PRODUCT_IMAGE,
} from '../lib/format';
import type { Product, ProductRatingSummary } from '../types';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  ratingSummary?: ProductRatingSummary;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onOrderNow: (product: Product) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  ratingSummary,
  onToggleWishlist,
  onAddToCart,
  onOrderNow,
}: ProductCardProps) {
  const navigate = useNavigate();
  const discount = getDiscountPercent(product.price, product.oldPrice);
  const inStock = product.stock > 0;
  const needsVariant = isProductVariantRequired(product);

  const handleCardAction = (action: 'cart' | 'order') => {
    if (needsVariant) {
      navigate(`/product/${product.id}`);
      return;
    }
    if (action === 'cart') onAddToCart(product);
    else onOrderNow(product);
  };

  return (
    <article className="bg-white rounded-xl sm:rounded-2xl border border-gray-200 hover:border-forest-700/50 transition-colors duration-200 overflow-hidden flex flex-col group">
      <Link
        to={`/product/${product.id}`}
        className="relative w-full aspect-square bg-gray-100 overflow-hidden block"
      >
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
          <span className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-amberbrand-600 text-white text-[10px] sm:text-[11px] font-bold px-2 sm:px-2.5 py-0.5 rounded-full tabular-nums">
            -{discount}% ছাড়
          </span>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? 'উইশলিস্ট থেকে সরান' : 'উইশলিস্টে যোগ করুন'}
          aria-pressed={isWishlisted}
          className={`absolute top-2 right-2 sm:top-3 sm:right-3 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 shadow flex items-center justify-center transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 ${
            isWishlisted ? 'text-rose-600' : 'text-gray-500 hover:text-rose-600'
          }`}
        >
          <Heart
            className="w-3.5 h-3.5 sm:w-4 sm:h-4"
            fill={isWishlisted ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
        <span
          className={`absolute bottom-2 left-2 sm:bottom-2.5 sm:left-2.5 text-[10px] sm:text-[11px] font-bold px-1.5 sm:px-2 py-0.5 rounded-md ${
            inStock
              ? 'bg-forest-900/90 text-amberbrand-400'
              : 'bg-rose-600 text-white'
          }`}
        >
          {inStock ? 'ইন স্টক' : 'স্টক আউট'}
        </span>
      </Link>

      <div className="p-2.5 sm:p-4 flex flex-col flex-grow">
        <span className="text-[10px] sm:text-[11px] font-semibold text-forest-700 mb-0.5 truncate">
          {product.category}
        </span>
        <Link to={`/product/${product.id}`}>
          <h3 className="font-bold text-gray-900 text-xs sm:text-base leading-snug line-clamp-2 mb-1.5 group-hover:text-forest-900">
            {product.name}
          </h3>
        </Link>

        {(ratingSummary && ratingSummary.count > 0) ||
        (product.colors && product.colors.length > 0) ? (
          <div className="flex items-center justify-between gap-2 mb-1.5 min-h-[16px]">
            {ratingSummary && ratingSummary.count > 0 ? (
              <div className="inline-flex items-center gap-1 text-[11px] text-gray-600 tabular-nums">
                <Star
                  className="w-3 h-3 text-amberbrand-500 fill-amberbrand-400"
                  aria-hidden="true"
                />
                <span className="font-bold text-gray-800">
                  {ratingSummary.avg.toFixed(1)}
                </span>
                <span className="text-[10px]">({ratingSummary.count})</span>
              </div>
            ) : (
              <span />
            )}

            {product.colors && product.colors.length > 0 && (
              <div className="flex items-center gap-1" aria-label="কালার অপশন">
                {product.colors.slice(0, 4).map((c) => (
                  <span
                    key={c.name}
                    title={c.name}
                    style={{ backgroundColor: c.hex || '#334155' }}
                    className="w-3 h-3 rounded-full border border-gray-300"
                  />
                ))}
                {product.colors.length > 4 && (
                  <span className="text-[10px] text-gray-500 font-bold">
                    +{product.colors.length - 4}
                  </span>
                )}
              </div>
            )}
          </div>
        ) : null}

        <div className="mt-auto pt-2 border-t border-gray-100">
          <div className="flex items-baseline flex-wrap gap-1.5 sm:gap-2 mb-2 sm:mb-3 tabular-nums">
            <span className="text-sm sm:text-xl font-extrabold text-forest-900">
              {formatBDT(product.price)}
            </span>
            {product.oldPrice && product.oldPrice > product.price ? (
              <span className="text-[10px] sm:text-xs text-gray-500 line-through">
                {formatBDT(product.oldPrice)}
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
            <button
              type="button"
              disabled={!inStock}
              onClick={() => handleCardAction('cart')}
              className="bg-forest-900 hover:bg-forest-700 disabled:bg-gray-300 disabled:text-gray-600 disabled:cursor-not-allowed text-white text-[10px] sm:text-xs font-bold py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition flex items-center justify-center gap-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700"
            >
              <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{needsVariant ? 'দেখুন' : 'কার্টে'}</span>
            </button>
            <button
              type="button"
              disabled={!inStock}
              onClick={() => handleCardAction('order')}
              className="bg-amberbrand-500 hover:bg-amberbrand-600 disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed text-white text-[10px] sm:text-xs font-bold py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amberbrand-600 truncate px-1"
            >
              অর্ডার
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
