import { Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  LogOut,
  Package,
  Search,
  ShieldCheck,
  ShoppingCart,
  Truck,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import type { Category } from '../types';

export const ALL_CATEGORY_NAME = 'সব পণ্য';

interface HeaderProps {
  categories?: Category[];
  activeCategory?: string;
  onSelectCategory?: (categoryName: string) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onOpenCart?: () => void;
  onOpenWishlist?: () => void;
  onOpenTrackOrder?: () => void;
  showCategoryNav?: boolean;
  showSearch?: boolean;
}

export function Header({
  categories = [],
  activeCategory = ALL_CATEGORY_NAME,
  onSelectCategory,
  searchQuery = '',
  onSearchChange,
  onOpenCart,
  onOpenWishlist,
  onOpenTrackOrder,
  showCategoryNav = true,
  showSearch = true,
}: HeaderProps) {
  const { user, profile, isAdmin, signOut } = useAuth();
  const { totalItems } = useCart();
  const { items: wishlistItems } = useWishlist();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const navCategories = [
    ALL_CATEGORY_NAME,
    ...categories.filter((c) => c.active !== false).map((c) => c.name),
  ];

  const handleSignOut = async () => {
    await signOut();
    showToast('সফলভাবে লগআউট হয়েছে।', 'info');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 sm:gap-6 h-16 sm:h-20">
          <Link to="/" className="flex items-center gap-2.5 shrink-0 text-left group">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-forest-900 to-forest-700 flex items-center justify-center shadow-md shadow-forest-900/20 group-hover:scale-105 transition-transform">
              <svg
                className="w-6 h-6"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect x="6" y="2" width="12" height="20" rx="3" stroke="#F59E0B" strokeWidth="2" />
                <path d="M12 6L9 12H12L11 16L15 10H12L12 6Z" fill="#FBBF24" />
              </svg>
            </div>
            <div className="leading-none">
              <span className="block text-xl sm:text-2xl font-extrabold text-forest-900 tracking-tight">
                HDK <span className="text-amberbrand-600">E-Shop</span>
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-forest-700 mt-0.5">
                গ্যাজেট ও মোবাইল অ্যাক্সেসরিজ
              </span>
            </div>
          </Link>

          {showSearch && (
            <div className="hidden md:flex flex-grow max-w-2xl relative">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="গ্যাজেট বা অ্যাক্সেসরিজ খুঁজুন..."
                aria-label="পণ্য খুঁজুন"
                className="w-full pl-5 pr-12 py-2.5 rounded-full bg-gray-100 border border-gray-200 focus:bg-white focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15 outline-none text-sm transition"
              />
              <Search
                className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          )}

          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            {onOpenTrackOrder && (
              <button
                type="button"
                onClick={onOpenTrackOrder}
                className="flex flex-col items-center justify-center text-gray-700 hover:text-amberbrand-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 rounded-lg px-1 py-0.5"
              >
                <Truck className="w-5 h-5" aria-hidden="true" />
                <span className="text-[11px] font-semibold mt-0.5 whitespace-nowrap">
                  অর্ডার ট্র্যাক
                </span>
              </button>
            )}

            {onOpenWishlist && (
              <button
                type="button"
                onClick={onOpenWishlist}
                className="relative flex flex-col items-center justify-center text-gray-700 hover:text-amberbrand-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 rounded-lg px-1 py-0.5"
              >
                <span className="relative">
                  <Heart className="w-5 h-5" aria-hidden="true" />
                  <span className="absolute -top-2 -right-2.5 bg-amberbrand-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none tabular-nums">
                    {wishlistItems.length}
                  </span>
                </span>
                <span className="text-[11px] font-semibold mt-0.5 whitespace-nowrap">
                  উইশলিস্ট
                </span>
              </button>
            )}

            {onOpenCart && (
              <button
                type="button"
                onClick={onOpenCart}
                className="relative flex flex-col items-center justify-center text-gray-700 hover:text-amberbrand-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 rounded-lg px-1 py-0.5"
              >
                <span className="relative">
                  <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                  <span className="absolute -top-2 -right-2.5 bg-amberbrand-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none tabular-nums">
                    {totalItems}
                  </span>
                </span>
                <span className="text-[11px] font-semibold mt-0.5 whitespace-nowrap">
                  কার্ট
                </span>
              </button>
            )}

            {user ? (
              <>
                {isAdmin ? (
                  <Link
                    to="/admin"
                    className="flex flex-col items-center justify-center text-forest-900 hover:text-amberbrand-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 rounded-lg px-1 py-0.5"
                  >
                    <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                    <span className="text-[11px] font-bold mt-0.5 whitespace-nowrap">
                      অ্যাডমিন
                    </span>
                  </Link>
                ) : (
                  <Link
                    to="/orders"
                    className="flex flex-col items-center justify-center text-forest-900 hover:text-amberbrand-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 rounded-lg px-1 py-0.5"
                  >
                    <Package className="w-5 h-5" aria-hidden="true" />
                    <span className="text-[11px] font-bold mt-0.5 whitespace-nowrap">
                      আমার অর্ডার
                    </span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  title={profile?.name || user.email || 'লগআউট'}
                  aria-label="লগআউট করুন"
                  className="hidden sm:flex flex-col items-center justify-center text-gray-600 hover:text-rose-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 rounded-lg px-1 py-0.5"
                >
                  <LogOut className="w-5 h-5" aria-hidden="true" />
                  <span className="text-[11px] font-semibold mt-0.5 whitespace-nowrap">
                    লগআউট
                  </span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="flex flex-col items-center justify-center text-forest-900 hover:text-amberbrand-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 rounded-lg px-1 py-0.5"
              >
                <User className="w-5 h-5" aria-hidden="true" />
                <span className="text-[11px] font-bold mt-0.5 whitespace-nowrap">
                  লগইন
                </span>
              </Link>
            )}
          </div>
        </div>

        {showSearch && (
          <div className="md:hidden pb-3">
            <div className="relative">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="গ্যাজেট বা অ্যাক্সেসরিজ খুঁজুন..."
                aria-label="পণ্য খুঁজুন"
                className="w-full pl-4 pr-10 py-2 rounded-full bg-gray-100 border border-gray-200 focus:bg-white focus:border-forest-700 outline-none text-sm"
              />
              <Search
                className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>
        )}
      </div>

      {showCategoryNav && navCategories.length > 0 && (
        <nav
          aria-label="ক্যাটাগরি নেভিগেশন"
          className="bg-gradient-to-r from-forest-900 via-forest-800 to-forest-900 text-white border-t border-forest-700/50"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap">
              {navCategories.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onSelectCategory?.(cat)}
                    className={`px-3 py-1 rounded-lg transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amberbrand-400 ${
                      active
                        ? 'bg-amberbrand-500 text-white font-bold'
                        : 'text-gray-100 hover:bg-forest-700 hover:text-amberbrand-400'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
