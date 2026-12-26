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
  UserCircle2,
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
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 sm:gap-6 h-14 sm:h-20">
          <Link to="/" className="flex items-center gap-2 shrink-0 text-left group min-w-0">
            <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-white border border-gray-200 flex items-center justify-center overflow-hidden shadow-sm shrink-0 group-hover:scale-105 transition-transform">
              <img
                src="/assets/logo.jpeg"
                alt="HDK E-Shop"
                className="w-full h-full object-contain scale-[1.75]"
              />
            </div>
            <div className="leading-none min-w-0">
              <span className="block text-base sm:text-2xl font-extrabold text-forest-900 tracking-tight whitespace-nowrap">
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
                placeholder="পণ্য খুঁজুন..."
                aria-label="পণ্য খুঁজুন"
                className="w-full pl-5 pr-12 py-2.5 rounded-full bg-gray-100 border border-gray-200 focus:bg-white focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15 outline-none text-sm transition"
              />
              <Search
                className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          )}

          <div className="flex items-center gap-1 sm:gap-5 shrink-0">
            {onOpenTrackOrder && (
              <button
                type="button"
                onClick={onOpenTrackOrder}
                aria-label="অর্ডার ট্র্যাক"
                title="অর্ডার ট্র্যাক"
                className={`${user ? 'hidden sm:flex' : 'flex'} flex-col items-center justify-center min-w-[36px] min-h-[36px] text-gray-700 hover:text-amberbrand-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 rounded-lg p-1`}
              >
                <Truck className="w-5 h-5" aria-hidden="true" />
                <span className="hidden sm:inline text-[11px] font-semibold mt-0.5 whitespace-nowrap">
                  অর্ডার ট্র্যাক
                </span>
              </button>
            )}

            {onOpenWishlist && (
              <button
                type="button"
                onClick={onOpenWishlist}
                aria-label={`উইশলিস্ট (${wishlistItems.length})`}
                title="উইশলিস্ট"
                className="relative flex flex-col items-center justify-center min-w-[36px] min-h-[36px] text-gray-700 hover:text-amberbrand-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 rounded-lg p-1"
              >
                <span className="relative">
                  <Heart className="w-5 h-5" aria-hidden="true" />
                  <span className="absolute -top-2 -right-2.5 bg-amberbrand-600 text-white text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[16px] sm:min-w-[18px] text-center leading-none tabular-nums">
                    {wishlistItems.length}
                  </span>
                </span>
                <span className="hidden sm:inline text-[11px] font-semibold mt-0.5 whitespace-nowrap">
                  উইশলিস্ট
                </span>
              </button>
            )}

            {onOpenCart && (
              <button
                type="button"
                onClick={onOpenCart}
                aria-label={`কার্ট (${totalItems})`}
                title="কার্ট"
                className="relative flex flex-col items-center justify-center min-w-[36px] min-h-[36px] text-gray-700 hover:text-amberbrand-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 rounded-lg p-1"
              >
                <span className="relative">
                  <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                  <span className="absolute -top-2 -right-2.5 bg-amberbrand-500 text-white text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[16px] sm:min-w-[18px] text-center leading-none tabular-nums">
                    {totalItems}
                  </span>
                </span>
                <span className="hidden sm:inline text-[11px] font-semibold mt-0.5 whitespace-nowrap">
                  কার্ট
                </span>
              </button>
            )}

            {user ? (
              <>
                {isAdmin ? (
                  <Link
                    to="/admin"
                    aria-label="অ্যাডমিন প্যানেল"
                    title="অ্যাডমিন প্যানেল"
                    className="flex flex-col items-center justify-center min-w-[36px] min-h-[36px] text-forest-900 hover:text-amberbrand-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 rounded-lg p-1"
                  >
                    <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                    <span className="hidden sm:inline text-[11px] font-bold mt-0.5 whitespace-nowrap">
                      অ্যাডমিন
                    </span>
                  </Link>
                ) : (
                  <Link
                    to="/orders"
                    aria-label="আমার অর্ডার"
                    title="আমার অর্ডার"
                    className="flex flex-col items-center justify-center min-w-[36px] min-h-[36px] text-forest-900 hover:text-amberbrand-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 rounded-lg p-1"
                  >
                    <Package className="w-5 h-5" aria-hidden="true" />
                    <span className="hidden sm:inline text-[11px] font-bold mt-0.5 whitespace-nowrap">
                      আমার অর্ডার
                    </span>
                  </Link>
                )}
                <Link
                  to="/profile"
                  aria-label="প্রোফাইল"
                  title="আমার প্রোফাইল"
                  className="flex flex-col items-center justify-center min-w-[36px] min-h-[36px] text-forest-900 hover:text-amberbrand-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 rounded-lg p-1"
                >
                  <UserCircle2 className="w-5 h-5" aria-hidden="true" />
                  <span className="hidden sm:inline text-[11px] font-bold mt-0.5 whitespace-nowrap">
                    প্রোফাইল
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  title={profile?.name || user.email || 'লগআউট'}
                  aria-label="লগআউট করুন"
                  className="hidden sm:flex flex-col items-center justify-center min-w-[36px] min-h-[36px] text-gray-600 hover:text-rose-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 rounded-lg p-1"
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
                aria-label="লগইন"
                title="লগইন"
                className="flex flex-col items-center justify-center min-w-[36px] min-h-[36px] text-forest-900 hover:text-amberbrand-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 rounded-lg p-1"
              >
                <User className="w-5 h-5" aria-hidden="true" />
                <span className="hidden sm:inline text-[11px] font-bold mt-0.5 whitespace-nowrap">
                  লগইন
                </span>
              </Link>
            )}
          </div>
        </div>

        {showSearch && (
          <div className="md:hidden pb-2.5">
            <div className="relative">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="পণ্য খুঁজুন..."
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
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar py-2 text-xs sm:text-sm font-medium whitespace-nowrap">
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
