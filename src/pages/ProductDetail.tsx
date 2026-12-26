import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  Copy,
  HandCoins,
  Heart,
  Loader2,
  MessageCircle,
  Minus,
  Play,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Star,
  Trash2,
  Truck,
  Zap,
  Plus,
} from 'lucide-react';
import { Header } from '../components/Header';
import { FloatingCart } from '../components/FloatingCart';
import { Footer } from '../components/Footer';
import { ImageZoomViewer } from '../components/ImageZoomViewer';
import { ProductCard } from '../components/ProductCard';
import { CartDrawer } from '../components/CartDrawer';
import { WishlistModal } from '../components/WishlistModal';
import { TrackOrderModal } from '../components/TrackOrderModal';
import { AuthPromptModal } from '../components/AuthPromptModal';
import { CheckoutModal, type OrderCreatedInfo } from '../components/CheckoutModal';
import { OrderSuccessModal } from '../components/OrderSuccessModal';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import {
  createProductReview,
  deleteProductReview,
  fetchAllReviewsSummary,
  fetchCatalogData,
  fetchProductById,
  fetchProductReviews,
} from '../lib/firestoreQueries';
import {
  extractYouTubeVideoId,
  formatBDT,
  formatOrderDate,
  getDiscountPercent,
  getProductGallery,
  PLACEHOLDER_PRODUCT_IMAGE,
} from '../lib/format';
import type {
  CartItem,
  Category,
  Product,
  ProductRatingSummary,
  ProductReview,
} from '../types';

function shuffleWithSeed<T>(items: T[], seed: string): T[] {
  const arr = [...items];
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const rand = () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile, isAdmin, isConfigured } = useAuth();
  const { items: cartItems, addItem, clearCart } = useCart();
  const {
    items: wishlistIds,
    has: isWishlisted,
    toggle: toggleWishlist,
    remove: removeWishlist,
  } = useWishlist();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [ratingMap, setRatingMap] = useState<Record<string, ProductRatingSummary>>({});
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [activeMedia, setActiveMedia] = useState<string>('');
  const [showVideo, setShowVideo] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [qty, setQty] = useState(1);
  const [shareOpen, setShareOpen] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [trackOrderOpen, setTrackOrderOpen] = useState(false);
  const [authPromptOpen, setAuthPromptOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [pendingCheckoutItems, setPendingCheckoutItems] = useState<CartItem[]>([]);
  const [checkoutFromCart, setCheckoutFromCart] = useState(false);
  const [successOrder, setSuccessOrder] = useState<OrderCreatedInfo | null>(null);

  const reviewsRef = useRef<HTMLElement>(null);

  const loadData = useCallback(async () => {
    if (!id) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    setNotFound(false);
    try {
      const [prod, catalog, prodReviews, ratings] = await Promise.all([
        fetchProductById(id),
        fetchCatalogData(),
        fetchProductReviews(id),
        fetchAllReviewsSummary(),
      ]);
      setAllProducts(catalog.products);
      setCategories(catalog.categories);
      setReviews(prodReviews);
      setRatingMap(ratings);
      if (!prod) {
        setProduct(null);
        setNotFound(true);
      } else {
        setProduct(prod);
        const gallery = getProductGallery(prod);
        setActiveMedia(gallery[0]);
        setShowVideo(false);
        setSelectedColor(prod.colors?.[0]?.name ?? '');
        setSelectedSize(prod.sizes?.[0] ?? '');
        setQty(1);
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadData();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [loadData]);

  const gallery = useMemo(() => (product ? getProductGallery(product) : []), [product]);
  const youtubeId = useMemo(
    () => (product ? extractYouTubeVideoId(product.youtubeUrl) : null),
    [product],
  );

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }, [reviews]);

  const ratingCounts = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    for (const r of reviews) {
      const idx = Math.min(5, Math.max(1, Math.round(r.rating))) - 1;
      counts[idx] += 1;
    }
    return counts;
  }, [reviews]);

  const suggestedProducts = useMemo(() => {
    if (!product) return [];
    const sameCategory = allProducts.filter(
      (p) => p.id !== product.id && p.category === product.category,
    );
    return shuffleWithSeed(sameCategory, product.id).slice(0, 4);
  }, [allProducts, product]);

  const handleSelectColor = (colorName: string, imageUrl?: string) => {
    setSelectedColor(colorName);
    if (imageUrl) {
      setShowVideo(false);
      setActiveMedia(imageUrl);
    }
  };

  const buildCartItem = (target: Product, quantity: number): CartItem => {
    const chosenColorObj = target.colors?.find((c) => c.name === selectedColor);
    const chosenImage =
      target.id === product?.id && chosenColorObj?.imageUrl
        ? chosenColorObj.imageUrl
        : target.imageUrl || PLACEHOLDER_PRODUCT_IMAGE;
    return {
      productId: target.id,
      name: target.name,
      price: target.price,
      qty: quantity,
      imageUrl: chosenImage,
      ...(target.id === product?.id && selectedColor ? { selectedColor } : {}),
      ...(target.id === product?.id && selectedSize ? { selectedSize } : {}),
    };
  };

  const handleAddToCart = (target: Product, quantity = 1) => {
    addItem(buildCartItem(target, quantity));
    showToast(`"${target.name}" কার্টে যোগ হয়েছে!`);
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

  const handleBuyNow = (target: Product, quantity = 1) => {
    initiateCheckout([buildCartItem(target, quantity)], false);
  };

  const handleOrderSuccess = (info: OrderCreatedInfo, shouldClearCart: boolean) => {
    setCheckoutOpen(false);
    setPendingCheckoutItems([]);
    if (shouldClearCart) clearCart();
    setSuccessOrder(info);
  };

  const handleShare = async (method: 'native' | 'copy' | 'whatsapp' | 'facebook') => {
    if (!product) return;
    const url = window.location.href;
    const text = `${product.name} — ${formatBDT(product.price)} | HDK E-Shop`;

    if (method === 'native' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: product.name, text, url });
        setShareOpen(false);
        return;
      } catch {
        // User cancelled or unsupported
        return;
      }
    }
    if (method === 'copy') {
      try {
        await navigator.clipboard.writeText(url);
        showToast('পণ্যের লিংক কপি হয়েছে!');
      } catch {
        showToast('লিংক কপি করা যায়নি।', 'error');
      }
      setShareOpen(false);
      return;
    }
    if (method === 'whatsapp') {
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`,
        '_blank',
        'noopener,noreferrer',
      );
      setShareOpen(false);
      return;
    }
    if (method === 'facebook') {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
        '_blank',
        'noopener,noreferrer',
      );
      setShareOpen(false);
    }
  };

  const handleSubmitReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!product || !user) return;
    const cleanComment = reviewComment.trim();
    if (!cleanComment) {
      showToast('অনুগ্রহ করে আপনার মতামত লিখুন।', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      await createProductReview({
        productId: product.id,
        userId: user.uid,
        userName: profile?.name || user.displayName || 'Customer',
        rating: reviewRating,
        comment: cleanComment,
      });
      setReviewComment('');
      setReviewRating(5);
      showToast('আপনার রিভিউ জমা হয়েছে! ধন্যবাদ।');
      const [freshReviews, freshRatings] = await Promise.all([
        fetchProductReviews(product.id),
        fetchAllReviewsSummary(),
      ]);
      setReviews(freshReviews);
      setRatingMap(freshRatings);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'রিভিউ জমা দিতে সমস্যা হয়েছে।',
        'error',
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!product) return;
    if (!window.confirm('এই রিভিউটি মুছে ফেলবেন?')) return;
    try {
      await deleteProductReview(reviewId);
      showToast('রিভিউ মুছে ফেলা হয়েছে।', 'info');
      const [freshReviews, freshRatings] = await Promise.all([
        fetchProductReviews(product.id),
        fetchAllReviewsSummary(),
      ]);
      setReviews(freshReviews);
      setRatingMap(freshRatings);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'রিভিউ মুছে ফেলা যায়নি।',
        'error',
      );
    }
  };

  const discount = product ? getDiscountPercent(product.price, product.oldPrice) : 0;
  const inStock = (product?.stock ?? 0) > 0;
  const maxQty = Math.max(1, product?.stock ?? 1);
  const wishlisted = product ? isWishlisted(product.id) : false;

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] text-[#1F2937]">
      <FloatingCart onOpen={() => setCartOpen(true)} />

      <Header
        categories={categories}
        onSelectCategory={() => navigate('/')}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenTrackOrder={() => setTrackOrderOpen(true)}
        showCategoryNav={false}
        showSearch={false}
      />

      <main className="flex-grow max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 pb-24 md:pb-12">
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-forest-900">
            <Loader2 className="w-8 h-8 animate-spin text-amberbrand-500" aria-hidden="true" />
            <p className="text-sm font-semibold">পণ্যের তথ্য লোড হচ্ছে...</p>
          </div>
        ) : notFound || !product ? (
          <div className="bg-white rounded-3xl border border-gray-200 py-16 px-6 text-center max-w-xl mx-auto">
            <h1 className="text-xl font-bold text-gray-900 mb-2">পণ্যটি পাওয়া যায়নি</h1>
            <p className="text-sm text-gray-600 mb-6">
              হয়তো পণ্যটি সরানো হয়েছে অথবা লিংকটি সঠিক নয়।
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-forest-900 hover:bg-forest-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              দোকানে ফিরে যান
            </Link>
          </div>
        ) : (
          <div className="space-y-8 sm:space-y-12">
            <nav
              aria-label="ব্রেডক্রাম্ব"
              className="flex items-center gap-1.5 text-xs sm:text-sm text-gray-600 overflow-x-auto no-scrollbar whitespace-nowrap"
            >
              <Link to="/" className="hover:text-forest-900 font-semibold">
                হোম
              </Link>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-gray-400" aria-hidden="true" />
              <span className="text-forest-700 font-semibold">{product.category}</span>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-gray-400" aria-hidden="true" />
              <span className="text-gray-900 font-bold truncate max-w-[220px] sm:max-w-sm">
                {product.name}
              </span>
            </nav>

            <section className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-4 sm:p-6 lg:p-8 shadow-sm">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
                <div className="lg:col-span-6 space-y-3">
                  {showVideo && youtubeId ? (
                    <div className="relative w-full aspect-square sm:aspect-video bg-black rounded-2xl overflow-hidden border border-gray-200">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`}
                        title={`${product.name} ভিডিও`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full"
                      />
                    </div>
                  ) : (
                    <ImageZoomViewer
                      src={activeMedia || product.imageUrl}
                      alt={product.name}
                      badgeText={discount > 0 ? `-${discount}% ছাড়` : undefined}
                    />
                  )}

                  {(gallery.length > 1 || youtubeId) && (
                    <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1">
                      {gallery.map((imgUrl, idx) => {
                        const isActive = !showVideo && activeMedia === imgUrl;
                        return (
                          <button
                            key={`${imgUrl}-${idx}`}
                            type="button"
                            onClick={() => {
                              setShowVideo(false);
                              setActiveMedia(imgUrl);
                            }}
                            aria-label={`ছবি ${idx + 1}`}
                            className={`shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition ${
                              isActive
                                ? 'border-amberbrand-500 ring-2 ring-amberbrand-500/30'
                                : 'border-gray-200 hover:border-forest-700'
                            }`}
                          >
                            <img
                              src={imgUrl}
                              alt={`${product.name} ${idx + 1}`}
                              onError={(e) => {
                                e.currentTarget.src = PLACEHOLDER_PRODUCT_IMAGE;
                              }}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        );
                      })}

                      {youtubeId && (
                        <button
                          type="button"
                          onClick={() => setShowVideo(true)}
                          aria-label="পণ্যের ভিডিও দেখুন"
                          className={`relative shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition bg-gray-900 ${
                            showVideo
                              ? 'border-amberbrand-500 ring-2 ring-amberbrand-500/30'
                              : 'border-gray-200 hover:border-forest-700'
                          }`}
                        >
                          <img
                            src={`https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`}
                            alt="ভিডিও থাম্বনেইল"
                            className="w-full h-full object-cover opacity-75"
                          />
                          <span className="absolute inset-0 flex flex-col items-center justify-center text-white">
                            <Play className="w-6 h-6 fill-white" aria-hidden="true" />
                            <span className="text-[9px] font-bold">ভিডিও</span>
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-6 flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-forest-900 bg-emerald-100 px-3 py-1 rounded-full">
                      {product.category}
                    </span>
                    <div className="flex items-center gap-2 relative">
                      <button
                        type="button"
                        onClick={() => {
                          const added = toggleWishlist(product.id);
                          showToast(
                            added
                              ? 'উইশলিস্টে যোগ করা হয়েছে!'
                              : 'উইশলিস্ট থেকে সরানো হয়েছে।',
                            added ? 'success' : 'info',
                          );
                        }}
                        aria-label={wishlisted ? 'উইশলিস্ট থেকে সরান' : 'উইশলিস্টে যোগ করুন'}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                          wishlisted
                            ? 'bg-rose-50 border-rose-200 text-rose-600'
                            : 'bg-gray-50 border-gray-200 text-gray-700 hover:border-rose-300 hover:text-rose-600'
                        }`}
                      >
                        <Heart
                          className="w-3.5 h-3.5"
                          fill={wishlisted ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                        <span className="hidden sm:inline">উইশলিস্ট</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShareOpen((prev) => !prev)}
                        aria-label="শেয়ার করুন"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border bg-gray-50 border-gray-200 text-gray-700 hover:border-forest-700 hover:text-forest-900 transition"
                      >
                        <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                        শেয়ার
                      </button>

                      {shareOpen && (
                        <div className="absolute right-0 top-10 z-20 bg-white border border-gray-200 rounded-2xl shadow-xl p-2 min-w-[170px] space-y-1 text-xs font-bold">
                          {typeof navigator !== 'undefined' &&
                            typeof navigator.share === 'function' && (
                              <button
                                type="button"
                                onClick={() => void handleShare('native')}
                                className="w-full text-left px-3 py-2 rounded-xl hover:bg-gray-100 flex items-center gap-2 text-gray-800"
                              >
                                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                                ডিভাইস শেয়ার
                              </button>
                            )}
                          <button
                            type="button"
                            onClick={() => void handleShare('copy')}
                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-gray-100 flex items-center gap-2 text-gray-800"
                          >
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            লিংক কপি করুন
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleShare('whatsapp')}
                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50 flex items-center gap-2 text-emerald-700"
                          >
                            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            WhatsApp
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleShare('facebook')}
                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-blue-50 flex items-center gap-2 text-blue-700"
                          >
                            <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Facebook
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <h1 className="text-xl sm:text-3xl font-extrabold text-gray-900 leading-snug">
                    {product.name}
                  </h1>

                  <button
                    type="button"
                    onClick={() =>
                      reviewsRef.current?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="self-start inline-flex items-center gap-2 text-xs sm:text-sm text-gray-600 hover:text-forest-900"
                  >
                    <span className="inline-flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${
                            star <= Math.round(avgRating)
                              ? 'text-amberbrand-500 fill-amberbrand-400'
                              : 'text-gray-300'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                    <span className="font-bold text-gray-800 tabular-nums">
                      {reviews.length > 0 ? avgRating.toFixed(1) : 'নতুন'}
                    </span>
                    <span className="underline underline-offset-2 tabular-nums">
                      ({reviews.length}টি রিভিউ)
                    </span>
                  </button>

                  <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="tabular-nums">
                      <p className="text-[11px] font-bold text-gray-500">অফার মূল্য</p>
                      <div className="flex items-baseline gap-2.5 flex-wrap">
                        <span className="text-2xl sm:text-4xl font-extrabold text-forest-900">
                          {formatBDT(product.price)}
                        </span>
                        {product.oldPrice && product.oldPrice > product.price ? (
                          <span className="text-sm sm:text-base text-gray-500 line-through">
                            {formatBDT(product.oldPrice)}
                          </span>
                        ) : null}
                      </div>
                      {discount > 0 && product.oldPrice && (
                        <p className="text-xs font-bold text-amberbrand-600 mt-0.5">
                          সাশ্রয় {formatBDT(product.oldPrice - product.price)} ({discount}% ছাড়)
                        </p>
                      )}
                    </div>

                    <span
                      className={`text-xs font-bold px-3 py-1.5 rounded-full tabular-nums ${
                        inStock
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {inStock ? `স্টকে আছে (${product.stock}টি)` : 'স্টক আউট'}
                    </span>
                  </div>

                  {product.colors && product.colors.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs sm:text-sm font-bold text-gray-800">
                        কালার নির্বাচন করুন:{' '}
                        <span className="text-forest-900">{selectedColor}</span>
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {product.colors.map((color) => {
                          const active = selectedColor === color.name;
                          return (
                            <button
                              key={color.name}
                              type="button"
                              onClick={() => handleSelectColor(color.name, color.imageUrl)}
                              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 text-xs sm:text-sm font-bold transition ${
                                active
                                  ? 'border-forest-900 bg-emerald-50 text-forest-900'
                                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-400'
                              }`}
                            >
                              {color.imageUrl ? (
                                <img
                                  src={color.imageUrl}
                                  alt={color.name}
                                  className="w-5 h-5 rounded-md object-cover border border-gray-200"
                                />
                              ) : (
                                <span
                                  style={{ backgroundColor: color.hex || '#334155' }}
                                  className="w-4 h-4 rounded-full border border-gray-300"
                                />
                              )}
                              {color.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {product.sizes && product.sizes.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs sm:text-sm font-bold text-gray-800">
                        সাইজ নির্বাচন করুন:{' '}
                        <span className="text-forest-900">{selectedSize}</span>
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {product.sizes.map((sz) => {
                          const active = selectedSize === sz;
                          return (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => setSelectedSize(sz)}
                              className={`min-w-[44px] px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold transition ${
                                active
                                  ? 'border-forest-900 bg-forest-900 text-white'
                                  : 'border-gray-200 bg-white text-gray-800 hover:border-forest-700'
                              }`}
                            >
                              {sz}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-4 pt-1">
                    <span className="text-sm font-bold text-gray-700">পরিমাণ:</span>
                    <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden bg-white">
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
                        className="w-12 text-center py-2 font-bold outline-none tabular-nums text-sm"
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      disabled={!inStock}
                      onClick={() => handleAddToCart(product, qty)}
                      className="bg-forest-900 hover:bg-forest-700 disabled:bg-gray-300 disabled:text-gray-600 disabled:cursor-not-allowed text-white font-bold py-3.5 px-5 rounded-xl transition flex items-center justify-center gap-2 text-sm sm:text-base shadow-sm"
                    >
                      <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                      কার্টে যোগ করুন
                    </button>
                    <button
                      type="button"
                      disabled={!inStock}
                      onClick={() => handleBuyNow(product, qty)}
                      className="bg-gradient-to-r from-amberbrand-500 to-amberbrand-600 hover:from-amberbrand-600 hover:to-amberbrand-700 disabled:from-gray-200 disabled:to-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-bold py-3.5 px-5 rounded-xl transition flex items-center justify-center gap-2 text-sm sm:text-base shadow-md"
                    >
                      <Zap className="w-4 h-4" aria-hidden="true" />
                      এখনই কিনুন (Buy Now)
                    </button>
                  </div>

                  <div className="border-t border-gray-100 pt-4">
                    <h2 className="text-sm font-bold text-forest-900 mb-1.5">
                      পণ্যের বিস্তারিত বিবরণ
                    </h2>
                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                      {product.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-2 text-xs">
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-2.5 flex items-center gap-2">
                      <Truck className="w-4 h-4 text-forest-800 shrink-0" aria-hidden="true" />
                      <span>ঢাকা ৳60 • বাইরে ৳120</span>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-2.5 flex items-center gap-2">
                      <HandCoins className="w-4 h-4 text-amberbrand-600 shrink-0" aria-hidden="true" />
                      <span>ক্যাশ অন ডেলিভারি</span>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-2.5 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                      <span>অরিজিনাল পণ্য</span>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-2.5 flex items-center gap-2">
                      <RotateCcw className="w-4 h-4 text-amberbrand-700 shrink-0" aria-hidden="true" />
                      <span>৭ দিনে সহজ রিটার্ন</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section
              ref={reviewsRef}
              id="reviews"
              className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-4 sm:p-6 lg:p-8 shadow-sm space-y-6"
            >
              <h2 className="text-lg sm:text-2xl font-bold text-forest-900">
                কাস্টমার রিভিউ ও রেটিং
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div className="md:col-span-4 bg-gray-50 border border-gray-200 rounded-2xl p-5 space-y-4">
                  <div className="text-center">
                    <p className="text-4xl font-extrabold text-forest-900 tabular-nums">
                      {reviews.length > 0 ? avgRating.toFixed(1) : '0.0'}
                    </p>
                    <div className="flex justify-center gap-0.5 my-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${
                            star <= Math.round(avgRating)
                              ? 'text-amberbrand-500 fill-amberbrand-400'
                              : 'text-gray-300'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="text-xs text-gray-600 tabular-nums">
                      মোট {reviews.length}টি রিভিউ
                    </p>
                  </div>

                  <div className="space-y-1.5 text-xs tabular-nums">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = ratingCounts[star - 1];
                      const pct =
                        reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
                      return (
                        <div key={star} className="flex items-center gap-2">
                          <span className="w-7 font-bold text-gray-700">{star}★</span>
                          <div className="flex-grow h-2 rounded-full bg-gray-200 overflow-hidden">
                            <div
                              style={{ width: `${pct}%` }}
                              className="h-full bg-amberbrand-500 rounded-full"
                            />
                          </div>
                          <span className="w-6 text-right text-gray-500">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="md:col-span-8 space-y-5">
                  {!isConfigured ? (
                    <div className="bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl p-3.5">
                      ডেমো মোডে রিভিউ সাবমিট করা যাবে না। Firebase কনফিগার করুন।
                    </div>
                  ) : user ? (
                    <form
                      onSubmit={handleSubmitReview}
                      className="bg-gray-50 border border-gray-200 rounded-2xl p-4 space-y-3"
                    >
                      <p className="text-sm font-bold text-forest-900">
                        আপনার রিভিউ দিন
                      </p>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-gray-600 mr-1">
                          রেটিং:
                        </span>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            aria-label={`${star} স্টার`}
                            className="p-0.5 focus:outline-none"
                          >
                            <Star
                              className={`w-6 h-6 transition ${
                                star <= reviewRating
                                  ? 'text-amberbrand-500 fill-amberbrand-400 scale-110'
                                  : 'text-gray-300 hover:text-amberbrand-300'
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={3}
                        required
                        maxLength={1000}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="পণ্যটি সম্পর্কে আপনার অভিজ্ঞতা লিখুন..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:border-forest-700 outline-none text-sm"
                      />
                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="bg-forest-900 hover:bg-forest-700 disabled:opacity-50 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition inline-flex items-center gap-2"
                      >
                        {submittingReview && (
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        )}
                        রিভিউ সাবমিট করুন
                      </button>
                    </form>
                  ) : (
                    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs sm:text-sm text-gray-700">
                        রিভিউ ও রেটিং দিতে অনুগ্রহ করে লগইন করুন।
                      </p>
                      <Link
                        to="/login"
                        className="bg-forest-900 hover:bg-forest-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition"
                      >
                        লগইন করুন
                      </Link>
                    </div>
                  )}

                  {reviews.length === 0 ? (
                    <p className="text-sm text-gray-500 py-4 text-center">
                      এখনো কোনো রিভিউ নেই। প্রথম রিভিউটি আপনিই দিন!
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {reviews.map((rev) => {
                        const isDummyReview = rev.id.startsWith('dummy-rev-');
                        const canDelete =
                          !isDummyReview &&
                          (isAdmin || (user && rev.userId === user.uid));
                        return (
                          <article
                            key={rev.id}
                            className="border border-gray-200 rounded-2xl p-4 space-y-1.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-bold text-sm text-gray-900">
                                  {rev.userName}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="inline-flex items-center gap-0.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <Star
                                        key={star}
                                        className={`w-3.5 h-3.5 ${
                                          star <= rev.rating
                                            ? 'text-amberbrand-500 fill-amberbrand-400'
                                            : 'text-gray-300'
                                        }`}
                                        aria-hidden="true"
                                      />
                                    ))}
                                  </span>
                                  <span className="text-[11px] text-gray-500">
                                    {formatOrderDate(rev.createdAt)}
                                  </span>
                                </div>
                              </div>
                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteReview(rev.id)}
                                  aria-label="রিভিউ মুছে ফেলুন"
                                  className="text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                              {rev.comment}
                            </p>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {suggestedProducts.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg sm:text-2xl font-bold text-forest-900">
                    একই ক্যাটাগরির আরও পণ্য
                  </h2>
                  <Link
                    to="/"
                    className="text-xs sm:text-sm font-bold text-amberbrand-600 hover:text-forest-900 transition"
                  >
                    সব দেখুন →
                  </Link>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                  {suggestedProducts.map((sug) => (
                    <ProductCard
                      key={sug.id}
                      product={sug}
                      isWishlisted={isWishlisted(sug.id)}
                      ratingSummary={ratingMap[sug.id]}
                      onToggleWishlist={(pid) => {
                        const added = toggleWishlist(pid);
                        showToast(
                          added
                            ? 'উইশলিস্টে যোগ করা হয়েছে!'
                            : 'উইশলিস্ট থেকে সরানো হয়েছে।',
                          added ? 'success' : 'info',
                        );
                      }}
                      onAddToCart={(p) => handleAddToCart(p, 1)}
                      onOrderNow={(p) => handleBuyNow(p, 1)}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <Footer />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => initiateCheckout([...cartItems], true)}
      />

      <WishlistModal
        open={wishlistOpen}
        products={allProducts}
        wishlistIds={wishlistIds}
        onClose={() => setWishlistOpen(false)}
        onMoveToCart={(p) => handleAddToCart(p, 1)}
        onRemove={(pid) => {
          removeWishlist(pid);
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
