import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownWideNarrow,
  Cpu,
  Filter,
  HandCoins,
  Headphones,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { ALL_CATEGORY_NAME, Header } from '../components/Header';
import { FloatingCart } from '../components/FloatingCart';
import { HeroBanner } from '../components/HeroBanner';
import { FeaturedCategories } from '../components/FeaturedCategories';
import { ProductCard } from '../components/ProductCard';
import { CartDrawer } from '../components/CartDrawer';
import { AuthPromptModal } from '../components/AuthPromptModal';
import { WishlistModal } from '../components/WishlistModal';
import { TrackOrderModal } from '../components/TrackOrderModal';
import { CheckoutModal, type OrderCreatedInfo } from '../components/CheckoutModal';
import { OrderSuccessModal } from '../components/OrderSuccessModal';
import { Footer } from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { fetchAllReviewsSummary, fetchCatalogData } from '../lib/firestoreQueries';
import { getTimestampMs } from '../lib/format';
import type { Banner, CartItem, Category, Product, ProductRatingSummary } from '../types';

type PriceFilter = 'ALL' | '0-500' | '500-1500' | '1500-3000' | '3000+';
type SortOption = 'newest' | 'price-asc' | 'price-desc';

export function Home() {
  const { user } = useAuth();
  const { items: cartItems, addItem, clearCart } = useCart();
  const {
    items: wishlistIds,
    has: isWishlisted,
    toggle: toggleWishlist,
    remove: removeWishlist,
  } = useWishlist();
  const { showToast } = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [ratingMap, setRatingMap] = useState<Record<string, ProductRatingSummary>>({});
  const [usingFallback, setUsingFallback] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [activeCategory, setActiveCategory] = useState<string>(ALL_CATEGORY_NAME);
  const [searchQuery, setSearchQuery] = useState('');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('ALL');
  const [sortOption, setSortOption] = useState<SortOption>('newest');

  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [trackOrderOpen, setTrackOrderOpen] = useState(false);
  const [authPromptOpen, setAuthPromptOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [pendingCheckoutItems, setPendingCheckoutItems] = useState<CartItem[]>([]);
  const [checkoutFromCart, setCheckoutFromCart] = useState(false);
  const [successOrder, setSuccessOrder] = useState<OrderCreatedInfo | null>(null);

  const catalogRef = useRef<HTMLElement>(null);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [data, ratings] = await Promise.all([
        fetchCatalogData(),
        fetchAllReviewsSummary(),
      ]);
      setCategories(data.categories);
      setProducts(data.products);
      setBanners(data.banners);
      setUsingFallback(data.usingFallback);
      setRatingMap(ratings);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'পণ্য তালিকা লোড করতে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const filterCategories = useMemo(
    () => [
      ALL_CATEGORY_NAME,
      ...categories.filter((c) => c.active !== false).map((c) => c.name),
    ],
    [categories],
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchCat =
        activeCategory === ALL_CATEGORY_NAME || p.category === activeCategory;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      let matchPrice = true;
      if (priceFilter === '0-500') matchPrice = p.price < 500;
      else if (priceFilter === '500-1500') matchPrice = p.price >= 500 && p.price <= 1500;
      else if (priceFilter === '1500-3000') matchPrice = p.price >= 1500 && p.price <= 3000;
      else if (priceFilter === '3000+') matchPrice = p.price > 3000;
      return matchCat && matchQuery && matchPrice;
    });

    if (sortOption === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortOption === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return [...list].sort(
      (a, b) => getTimestampMs(b.createdAt) - getTimestampMs(a.createdAt),
    );
  }, [products, activeCategory, searchQuery, priceFilter, sortOption]);

  const handleSelectCategory = (catName: string, scroll = false) => {
    setActiveCategory(catName);
    if (scroll) {
      catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleResetFilters = () => {
    setActiveCategory(ALL_CATEGORY_NAME);
    setPriceFilter('ALL');
    setSortOption('newest');
    setSearchQuery('');
  };

  const handleAddToCart = (product: Product, qty = 1) => {
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      qty,
      imageUrl: product.imageUrl,
    });
    showToast(`"${product.name}" কার্টে যোগ হয়েছে!`);
  };

  const handleToggleWishlist = (productId: string) => {
    const added = toggleWishlist(productId);
    showToast(
      added ? 'উইশলিস্টে যোগ করা হয়েছে!' : 'উইশলিস্ট থেকে সরানো হয়েছে।',
      added ? 'success' : 'info',
    );
  };

  const initiateCheckout = (items: CartItem[], fromCart: boolean) => {
    if (items.length === 0) return;
    setPendingCheckoutItems(items);
    setCheckoutFromCart(fromCart);
    setCartOpen(false);
    if (!user) {
      setAuthPromptOpen(true);
    } else {
      setCheckoutOpen(true);
    }
  };

  const handleOrderNow = (product: Product, qty = 1) => {
    initiateCheckout(
      [
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          qty,
          imageUrl: product.imageUrl,
        },
      ],
      false,
    );
  };

  const handleOrderSuccess = (info: OrderCreatedInfo, shouldClearCart: boolean) => {
    setCheckoutOpen(false);
    setPendingCheckoutItems([]);
    if (shouldClearCart) {
      clearCart();
    }
    setSuccessOrder(info);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] text-[#1F2937]">
      <FloatingCart onOpen={() => setCartOpen(true)} />

      <Header
        categories={categories}
        activeCategory={activeCategory}
        onSelectCategory={(cat) => handleSelectCategory(cat, true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenTrackOrder={() => setTrackOrderOpen(true)}
      />

      <main className="flex-grow">
        {usingFallback && (
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4">
            <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl px-4 py-2.5 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2">
              <span>
                ডেমো প্রিভিউ মোড চালু আছে (Firebase env কী এখনো `.env.local`-এ সেট করা হয়নি)। ব্রাউজিং, কার্ট ও উইশলিস্ট কাজ করবে।
              </span>
            </div>
          </div>
        )}

        <HeroBanner banners={banners} />

        <FeaturedCategories
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={(cat) => handleSelectCategory(cat, true)}
        />

        <section
          id="catalogSection"
          ref={catalogRef}
          className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-7 sm:py-12"
        >
          <div className="text-center mb-5 sm:mb-6">
            <h2 className="text-xl sm:text-3xl font-bold text-forest-900">
              জনপ্রিয় পণ্যসমূহ
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              ১০০% অরিজিনাল পণ্য — সেরা দামে ওয়ারেন্টিসহ
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-3 sm:p-4 mb-5 sm:mb-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-0.5 max-w-full">
                {filterCategories.map((cat) => {
                  const active = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleSelectCategory(cat, false)}
                      className={`shrink-0 px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-bold border transition ${
                        active
                          ? 'bg-forest-900 text-white border-forest-900'
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-amberbrand-500'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
              <span className="text-[11px] sm:text-xs font-bold bg-forest-900 text-amberbrand-400 px-3 py-1 rounded-full shrink-0 tabular-nums">
                {filteredProducts.length}টি পণ্য
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3 border-t border-gray-100">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor="priceRangeFilter"
                    className="text-xs sm:text-sm font-semibold text-gray-700 inline-flex items-center gap-1"
                  >
                    <Filter className="w-3.5 h-3.5 text-amberbrand-600" aria-hidden="true" />
                    দাম:
                  </label>
                  <select
                    id="priceRangeFilter"
                    value={priceFilter}
                    onChange={(e) => setPriceFilter(e.target.value as PriceFilter)}
                    className="px-2.5 sm:px-3 py-1.5 rounded-xl border border-gray-300 bg-gray-50 focus:bg-white focus:border-forest-700 outline-none text-xs sm:text-sm font-medium cursor-pointer"
                  >
                    <option value="ALL">সব দাম</option>
                    <option value="0-500">৫০০৳ এর নিচে</option>
                    <option value="500-1500">৫০০৳ - ১৫০০৳</option>
                    <option value="1500-3000">১৫০০৳ - ৩০০০৳</option>
                    <option value="3000+">৩০০০৳+</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor="sortFilter"
                    className="text-xs sm:text-sm font-semibold text-gray-700 inline-flex items-center gap-1"
                  >
                    <ArrowDownWideNarrow className="w-3.5 h-3.5 text-forest-700" aria-hidden="true" />
                    সাজান:
                  </label>
                  <select
                    id="sortFilter"
                    value={sortOption}
                    onChange={(e) => setSortOption(e.target.value as SortOption)}
                    className="px-2.5 sm:px-3 py-1.5 rounded-xl border border-gray-300 bg-gray-50 focus:bg-white focus:border-forest-700 outline-none text-xs sm:text-sm font-medium cursor-pointer"
                  >
                    <option value="newest">নতুন পণ্য</option>
                    <option value="price-asc">দাম কম থেকে বেশি</option>
                    <option value="price-desc">দাম বেশি থেকে কম</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetFilters}
                className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-amberbrand-700 hover:text-white bg-amber-50 hover:bg-amberbrand-600 border border-amber-200 px-3.5 py-1.5 rounded-xl transition"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                ফিল্টার রিসেট
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-forest-900">
              <Loader2 className="w-8 h-8 animate-spin text-amberbrand-500" aria-hidden="true" />
              <p className="text-sm font-semibold">পণ্য লোড হচ্ছে...</p>
            </div>
          ) : loadError ? (
            <div className="py-12 text-center bg-white rounded-2xl border border-rose-200 p-6">
              <p className="text-sm font-semibold text-rose-700 mb-3">{loadError}</p>
              <button
                type="button"
                onClick={() => void loadCatalog()}
                className="bg-forest-900 hover:bg-forest-700 text-white text-sm font-bold px-5 py-2 rounded-xl transition"
              >
                আবার চেষ্টা করুন
              </button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-2xl border border-gray-200 mt-4">
              <Cpu className="w-12 h-12 mx-auto text-gray-300 mb-3" aria-hidden="true" />
              <h3 className="text-lg font-bold text-gray-700">
                কোনো পণ্য পাওয়া যায়নি
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                অন্য কোনো নাম দিয়ে খুঁজুন অথবা ফিল্টার রিসেট বাটনে ক্লিক করুন।
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={isWishlisted(product.id)}
                  ratingSummary={ratingMap[product.id]}
                  onToggleWishlist={handleToggleWishlist}
                  onAddToCart={(p) => handleAddToCart(p, 1)}
                  onOrderNow={(p) => handleOrderNow(p, 1)}
                />
              ))}
            </div>
          )}
        </section>

        <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pb-20 md:pb-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white rounded-2xl p-3 sm:p-4 border border-gray-200 flex items-center gap-2.5 sm:gap-3">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-forest-900 text-amberbrand-400 flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-xs sm:text-sm text-gray-900 truncate">
                  দ্রুত ডেলিভারি
                </p>
                <p className="text-[11px] sm:text-xs text-gray-600">সারা বাংলাদেশে</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-3 sm:p-4 border border-gray-200 flex items-center gap-2.5 sm:gap-3">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-amberbrand-500 text-white flex items-center justify-center shrink-0">
                <HandCoins className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-xs sm:text-sm text-gray-900 truncate">
                  ক্যাশ অন ডেলিভারি
                </p>
                <p className="text-[11px] sm:text-xs text-gray-600">চেক করে টাকা দিন</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-3 sm:p-4 border border-gray-200 flex items-center gap-2.5 sm:gap-3">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-forest-700 text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-xs sm:text-sm text-gray-900 truncate">
                  অরিজিনাল পণ্য
                </p>
                <p className="text-[11px] sm:text-xs text-gray-600">ওয়ারেন্টি সাপোর্ট</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-3 sm:p-4 border border-gray-200 flex items-center gap-2.5 sm:gap-3">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-amberbrand-600 text-white flex items-center justify-center shrink-0">
                <Headphones className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-xs sm:text-sm text-gray-900 truncate">
                  ২৪/৭ সাপোর্ট
                </p>
                <p className="text-[11px] sm:text-xs text-gray-600">যেকোনো প্রয়োজনে</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => initiateCheckout([...cartItems], true)}
      />

      <WishlistModal
        open={wishlistOpen}
        products={products}
        wishlistIds={wishlistIds}
        onClose={() => setWishlistOpen(false)}
        onMoveToCart={(product) => handleAddToCart(product, 1)}
        onRemove={(productId) => {
          removeWishlist(productId);
          showToast('উইশলিস্ট থেকে সরানো হয়েছে।', 'info');
        }}
      />

      <TrackOrderModal
        open={trackOrderOpen}
        onClose={() => setTrackOrderOpen(false)}
      />

      <AuthPromptModal
        open={authPromptOpen}
        onClose={() => setAuthPromptOpen(false)}
        onAuthenticated={() => {
          setAuthPromptOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        items={pendingCheckoutItems}
        isFromCart={checkoutFromCart}
        onClose={() => setCheckoutOpen(false)}
        onOrderSuccess={handleOrderSuccess}
      />

      <OrderSuccessModal
        orderId={successOrder?.orderId ?? null}
        trackingNumber={successOrder?.trackingNumber ?? null}
        onClose={() => setSuccessOrder(null)}
      />
    </div>
  );
}
