import { ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatBDT } from '../lib/format';

interface FloatingCartProps {
  onOpen: () => void;
}

export function FloatingCart({ onOpen }: FloatingCartProps) {
  const { totalItems, subtotal } = useCart();

  return (
    <>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`শপিং কার্ট খুলুন — ${totalItems} টি পণ্য`}
        className="hidden md:block fixed right-0 top-1/2 -translate-y-1/2 z-40 shadow-xl rounded-l-xl overflow-hidden border border-r-0 border-amber-300 hover:scale-[1.03] active:scale-[0.99] transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-amberbrand-400"
      >
        <div className="bg-gradient-to-b from-amberbrand-500 to-amberbrand-600 text-white px-3.5 py-2.5 flex flex-col items-center justify-center">
          <ShoppingBag className="w-5 h-5 mb-0.5" aria-hidden="true" />
          <span className="text-[11px] font-bold leading-tight whitespace-nowrap tabular-nums">
            {totalItems} টি পণ্য
          </span>
        </div>
        <div className="bg-white text-forest-900 px-3 py-1.5 text-center border-t border-amber-100">
          <span className="text-xs font-extrabold whitespace-nowrap tabular-nums">
            {formatBDT(subtotal, 2)}
          </span>
        </div>
      </button>

      <button
        type="button"
        onClick={onOpen}
        aria-label={`শপিং কার্ট খুলুন — ${totalItems} টি পণ্য`}
        className="md:hidden fixed bottom-4 right-4 z-40 bg-forest-900 hover:bg-forest-800 text-white shadow-2xl rounded-full px-4 py-2.5 flex items-center gap-2 border-2 border-amberbrand-400 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amberbrand-400"
      >
        <span className="relative">
          <ShoppingBag className="w-5 h-5 text-amberbrand-400" aria-hidden="true" />
          {totalItems > 0 && (
            <span className="absolute -top-2 -right-2 bg-amberbrand-500 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full min-w-[18px] leading-none text-center tabular-nums">
              {totalItems}
            </span>
          )}
        </span>
        <span className="text-xs font-extrabold tabular-nums">
          {formatBDT(subtotal)}
        </span>
      </button>
    </>
  );
}
