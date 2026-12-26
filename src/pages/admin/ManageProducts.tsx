import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CloudUpload,
  Loader2,
  Palette,
  Pencil,
  Plus,
  PlusCircle,
  Ruler,
  Sparkles,
  Star,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { ImageCropModal } from '../../components/ImageCropModal';
import { useToast } from '../../context/ToastContext';
import {
  createProduct,
  deleteProduct,
  fetchCategories,
  fetchProducts,
  seedInitialProducts,
  updateProduct,
} from '../../lib/firestoreQueries';
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from '../../lib/cloudinary';
import {
  extractYouTubeVideoId,
  formatBDT,
  getDiscountPercent,
  PLACEHOLDER_PRODUCT_IMAGE,
} from '../../lib/format';
import type { Category, Product, ProductColorOption } from '../../types';

const PRESET_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '38', '40', '42', '44'];

const PRODUCT_ASPECT_PRESETS = [
  { label: 'স্কয়ার (1:1)', value: 1 },
  { label: 'পোর্ট্রেট (4:5)', value: 4 / 5 },
  { label: 'ল্যান্ডস্কেপ (4:3)', value: 4 / 3 },
];

type CropTarget =
  | { kind: 'gallery'; fileName: string; src: string }
  | { kind: 'color'; index: number; fileName: string; src: string };

export function ManageProducts() {
  const { showToast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState(''); // অফার মূল্য
  const [oldPrice, setOldPrice] = useState(''); // বিক্রয় মূল্য / রেগুলার মূল্য
  const [stock, setStock] = useState('20');
  const [description, setDescription] = useState('');
  const [gallery, setGallery] = useState<string[]>([]);
  const [urlInput, setUrlInput] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [colors, setColors] = useState<ProductColorOption[]>([]);
  const [sizes, setSizes] = useState<string[]>([]);
  const [customSizeInput, setCustomSizeInput] = useState('');

  const [skipCrop, setSkipCrop] = useState(false);
  const [cropQueue, setCropQueue] = useState<CropTarget[]>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [prods, cats] = await Promise.all([fetchProducts(), fetchCategories()]);
      setProducts(prods);
      setCategories(cats);
      if (cats.length > 0 && !category) {
        setCategory(cats[0].name);
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'পণ্য লোড করতে সমস্যা হয়েছে।',
        'error',
      );
    } finally {
      setLoading(false);
    }
  }, [category, showToast]);

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedCategoryObj = useMemo(
    () => categories.find((c) => c.name === category) ?? null,
    [categories, category],
  );

  const showColorSection = Boolean(
    selectedCategoryObj?.enableColorOption || colors.length > 0,
  );
  const showSizeSection = Boolean(
    selectedCategoryObj?.enableSizeOption || sizes.length > 0,
  );

  const parsedPrice = Number.parseFloat(price);
  const parsedOldPrice = oldPrice ? Number.parseFloat(oldPrice) : 0;
  const autoDiscount =
    Number.isFinite(parsedPrice) && Number.isFinite(parsedOldPrice)
      ? getDiscountPercent(parsedPrice, parsedOldPrice)
      : 0;
  const savingsAmount =
    Number.isFinite(parsedPrice) &&
    Number.isFinite(parsedOldPrice) &&
    parsedOldPrice > parsedPrice
      ? parsedOldPrice - parsedPrice
      : 0;

  const youtubeId = useMemo(() => extractYouTubeVideoId(youtubeUrl), [youtubeUrl]);

  const activeCrop = cropQueue[0] ?? null;

  const revokeTarget = (target: CropTarget) => {
    if (target.src.startsWith('blob:')) {
      URL.revokeObjectURL(target.src);
    }
  };

  const resetForm = () => {
    setEditId(null);
    setName('');
    setCategory(categories[0]?.name ?? '');
    setPrice('');
    setOldPrice('');
    setStock('20');
    setDescription('');
    setGallery([]);
    setUrlInput('');
    setYoutubeUrl('');
    setColors([]);
    setSizes([]);
    setCustomSizeInput('');
    cropQueue.forEach(revokeTarget);
    setCropQueue([]);
  };

  const uploadGalleryFilesDirectly = async (files: File[]) => {
    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const url = await uploadImageToCloudinary(file);
        uploadedUrls.push(url);
      }
      setGallery((prev) => [...prev, ...uploadedUrls].slice(0, 15));
      showToast(`${uploadedUrls.length}টি ছবি Cloudinary-তে আপলোড হয়েছে!`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'ছবি আপলোড করতে সমস্যা হয়েছে।',
        'error',
      );
    } finally {
      setUploading(false);
    }
  };

  const handleGalleryFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    e.target.value = '';
    if (files.length === 0) {
      showToast('শুধুমাত্র ইমেজ ফাইল আপলোড করা যাবে।', 'error');
      return;
    }

    const remaining = Math.max(0, 15 - gallery.length);
    if (remaining === 0) {
      showToast('সর্বোচ্চ ১৫টি ছবি যোগ করা যাবে।', 'error');
      return;
    }
    const batch = files.slice(0, remaining);

    if (skipCrop) {
      void uploadGalleryFilesDirectly(batch);
      return;
    }

    const targets: CropTarget[] = batch.map((file) => ({
      kind: 'gallery',
      fileName: file.name,
      src: URL.createObjectURL(file),
    }));
    setCropQueue((prev) => [...prev, ...targets]);
  };

  const handleColorFileChange = (index: number, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('শুধুমাত্র ইমেজ ফাইল আপলোড করা যাবে।', 'error');
      return;
    }
    if (skipCrop) {
      setUploading(true);
      uploadImageToCloudinary(file)
        .then((url) => {
          setColors((prev) =>
            prev.map((c, i) => (i === index ? { ...c, imageUrl: url } : c)),
          );
          showToast('কালারের ছবি আপলোড হয়েছে!');
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : 'ছবি আপলোড করা যায়নি।',
            'error',
          );
        })
        .finally(() => setUploading(false));
      return;
    }
    setCropQueue((prev) => [
      ...prev,
      {
        kind: 'color',
        index,
        fileName: file.name,
        src: URL.createObjectURL(file),
      },
    ]);
  };

  const handleCropCancel = () => {
    if (!activeCrop) return;
    revokeTarget(activeCrop);
    setCropQueue((prev) => prev.slice(1));
  };

  const handleCropConfirm = async (croppedFile: File) => {
    if (!activeCrop) return;
    const current = activeCrop;
    revokeTarget(current);
    setCropQueue((prev) => prev.slice(1));
    setUploading(true);
    try {
      const url = await uploadImageToCloudinary(croppedFile);
      if (current.kind === 'gallery') {
        setGallery((prev) => [...prev, url].slice(0, 15));
        showToast('ক্রপ করা ছবি গ্যালারিতে যোগ হয়েছে!');
      } else {
        setColors((prev) =>
          prev.map((c, i) => (i === current.index ? { ...c, imageUrl: url } : c)),
        );
        showToast('কালারের ছবি আপলোড হয়েছে!');
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'ছবি আপলোড করতে সমস্যা হয়েছে।',
        'error',
      );
    } finally {
      setUploading(false);
    }
  };

  const handleAddGalleryUrl = () => {
    const clean = urlInput.trim();
    if (!clean) return;
    if (!/^https?:\/\//i.test(clean)) {
      showToast('সঠিক http/https ইমেজ URL দিন।', 'error');
      return;
    }
    if (gallery.length >= 15) {
      showToast('সর্বোচ্চ ১৫টি ছবি যোগ করা যাবে।', 'error');
      return;
    }
    if (!gallery.includes(clean)) {
      setGallery((prev) => [...prev, clean]);
    }
    setUrlInput('');
  };

  const moveGalleryImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= gallery.length) return;
    setGallery((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const setPrimaryImage = (index: number) => {
    if (index === 0) return;
    setGallery((prev) => {
      const chosen = prev[index];
      const rest = prev.filter((_, i) => i !== index);
      return [chosen, ...rest];
    });
  };

  const removeGalleryImage = (index: number) => {
    setGallery((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddColor = () => {
    if (colors.length >= 20) {
      showToast('সর্বোচ্চ ২০টি কালার যোগ করা যাবে।', 'error');
      return;
    }
    setColors((prev) => [...prev, { name: '', hex: '#0F422D', imageUrl: '' }]);
  };

  const handleUpdateColor = (
    index: number,
    patch: Partial<ProductColorOption>,
  ) => {
    setColors((prev) =>
      prev.map((c, i) => (i === index ? { ...c, ...patch } : c)),
    );
  };

  const handleRemoveColor = (index: number) => {
    setColors((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleSize = (sz: string) => {
    setSizes((prev) =>
      prev.includes(sz) ? prev.filter((item) => item !== sz) : [...prev, sz].slice(0, 20),
    );
  };

  const handleAddCustomSize = () => {
    const clean = customSizeInput.trim();
    if (!clean) return;
    if (!sizes.includes(clean)) {
      setSizes((prev) => [...prev, clean].slice(0, 20));
    }
    setCustomSizeInput('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      showToast('সঠিক অফার মূল্য লিখুন।', 'error');
      return;
    }
    const cleanYoutube = youtubeUrl.trim();
    if (cleanYoutube && !extractYouTubeVideoId(cleanYoutube)) {
      showToast('সঠিক YouTube ভিডিও লিংক দিন অথবা ঘরটি ফাঁকা রাখুন।', 'error');
      return;
    }

    const parsedStock = Number.parseInt(stock, 10);
    const primaryImage = gallery[0] || PLACEHOLDER_PRODUCT_IMAGE;
    const extraImages = gallery.slice(1);
    const cleanColors = colors
      .map((c) => ({
        name: c.name.trim(),
        hex: c.hex?.trim() || '#334155',
        ...(c.imageUrl?.trim() ? { imageUrl: c.imageUrl.trim() } : {}),
      }))
      .filter((c) => c.name.length > 0);

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        category: category.trim(),
        price: parsedPrice,
        oldPrice: Number.isFinite(parsedOldPrice) && parsedOldPrice > 0 ? parsedOldPrice : 0,
        stock: Number.isFinite(parsedStock) && parsedStock >= 0 ? parsedStock : 0,
        description: description.trim(),
        imageUrl: primaryImage,
        imageUrls: extraImages,
        youtubeUrl: cleanYoutube,
        colors: cleanColors,
        sizes,
      };
      if (editId) {
        await updateProduct(editId, payload);
        showToast('পণ্য আপডেট হয়েছে!');
      } else {
        await createProduct(payload);
        showToast('নতুন পণ্য যোগ হয়েছে!');
      }
      resetForm();
      await loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'পণ্য সেভ করতে সমস্যা হয়েছে।',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product: Product) => {
    setEditId(product.id);
    setName(product.name);
    setCategory(product.category);
    setPrice(String(product.price));
    setOldPrice(product.oldPrice ? String(product.oldPrice) : '');
    setStock(String(product.stock));
    setDescription(product.description);
    const mergedGallery: string[] = [];
    if (product.imageUrl) mergedGallery.push(product.imageUrl);
    for (const url of product.imageUrls ?? []) {
      if (url && !mergedGallery.includes(url)) mergedGallery.push(url);
    }
    setGallery(mergedGallery);
    setYoutubeUrl(product.youtubeUrl ?? '');
    setColors(product.colors ? product.colors.map((c) => ({ ...c })) : []);
    setSizes(product.sizes ? [...product.sizes] : []);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`"${product.name}" পণ্যটি মুছে ফেলবেন?`)) return;
    try {
      await deleteProduct(product.id);
      showToast('পণ্য ডিলিট হয়েছে।', 'info');
      await loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'পণ্য ডিলিট করা যায়নি।',
        'error',
      );
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedInitialProducts();
      showToast('১২টি নমুনা গ্যাজেট Firestore-এ যুক্ত হয়েছে!');
      await loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'নমুনা পণ্য যোগ করা যায়নি।',
        'error',
      );
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6">
        <h2 className="text-lg font-bold text-forest-900 mb-4 pb-3 border-b border-gray-100 flex items-center gap-2">
          {editId ? (
            <>
              <Pencil className="w-5 h-5 text-blue-600" aria-hidden="true" />
              পণ্য এডিট করুন
            </>
          ) : (
            <>
              <PlusCircle className="w-5 h-5 text-amberbrand-600" aria-hidden="true" />
              নতুন পণ্য যোগ করুন
            </>
          )}
        </h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prod-name" className="block text-xs font-bold text-gray-700 mb-1">
              পণ্যের নাম *
            </label>
            <input
              id="prod-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="যেমন: Oraimo FreePods 4 TWS বা কটন পাঞ্জাবি"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="prod-category"
              className="block text-xs font-bold text-gray-700 mb-1"
            >
              ক্যাটাগরি *
            </label>
            {categories.length > 0 ? (
              <select
                id="prod-category"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="prod-category"
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="আগে ক্যাটাগরি যোগ করুন বা নাম লিখুন"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
              />
            )}
          </div>

          <div>
            <label
              htmlFor="prod-old-price"
              className="block text-xs font-bold text-gray-700 mb-1"
            >
              বিক্রয় মূল্য / রেগুলার মূল্য (৳)
            </label>
            <input
              id="prod-old-price"
              type="number"
              min="0"
              value={oldPrice}
              onChange={(e) => setOldPrice(e.target.value)}
              placeholder="1850"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm tabular-nums"
            />
            <p className="text-[11px] text-gray-500 mt-0.5">
              ছাড় থাকলে আসল/রেগুলার দাম এখানে লিখুন (কাটা দাগ দেখাবে)।
            </p>
          </div>

          <div>
            <label htmlFor="prod-price" className="block text-xs font-bold text-gray-700 mb-1">
              অফার মূল্য (৳) *
            </label>
            <input
              id="prod-price"
              type="number"
              required
              min="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="1490"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm tabular-nums"
            />
            <p className="text-[11px] text-gray-500 mt-0.5">
              ক্রেতা যে মূল্যে কিনবেন (ফাইনাল প্রাইস)।
            </p>
          </div>

          <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center bg-emerald-50/70 border border-emerald-200 rounded-xl p-3">
            <div className="sm:col-span-2 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
              <span className="font-bold text-forest-900">অটো ডিসকাউন্ট হিসাব:</span>
              {autoDiscount > 0 ? (
                <span className="inline-flex items-center gap-1.5 bg-amberbrand-600 text-white font-extrabold px-3 py-1 rounded-full tabular-nums">
                  -{autoDiscount}% ছাড় (সাশ্রয় {formatBDT(savingsAmount)})
                </span>
              ) : (
                <span className="text-gray-600 text-xs">
                  কোনো ছাড় নেই (বিক্রয় মূল্য &gt; অফার মূল্য হলে স্বয়ংক্রিয়ভাবে % দেখাবে)
                </span>
              )}
            </div>

            <div>
              <label htmlFor="prod-stock" className="block text-xs font-bold text-gray-700 mb-1">
                স্টক পরিমাণ *
              </label>
              <input
                id="prod-stock"
                type="number"
                required
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white focus:border-forest-700 outline-none text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="prod-desc" className="block text-xs font-bold text-gray-700 mb-1">
              বিস্তারিত বিবরণ *
            </label>
            <textarea
              id="prod-desc"
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="ফিচার, কাপড়/ম্যাটেরিয়াল, ওয়ারেন্টি ও স্পেসিফিকেশন লিখুন..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
            />
          </div>

          <div className="sm:col-span-2 bg-gray-50 p-4 rounded-xl border border-dashed border-gray-300 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-xs font-bold text-forest-900">
                <CloudUpload className="w-4 h-4 text-amberbrand-600" aria-hidden="true" />
                একাধিক ছবি আপলোড ও ক্রপ করুন ({gallery.length}/15)
              </label>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={skipCrop}
                  onChange={(e) => setSkipCrop(e.target.checked)}
                  className="accent-forest-900"
                />
                ক্রপ ছাড়া দ্রুত আপলোড
              </label>
            </div>

            {!isCloudinaryConfigured && (
              <p className="text-[11px] text-amberbrand-700">
                Cloudinary কী সেট না থাকলে সরাসরি ছবির HTTPS URL যোগ করুন।
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploading}
                onChange={handleGalleryFileChange}
                className="text-xs text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-forest-900 file:text-white hover:file:bg-forest-700 cursor-pointer disabled:opacity-50"
              />
              <div className="flex gap-2">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://... ছবির URL যোগ করুন"
                  className="flex-grow min-w-0 px-3 py-2 rounded-lg border border-gray-300 bg-white outline-none text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddGalleryUrl}
                  className="bg-forest-900 hover:bg-forest-700 text-white text-xs font-bold px-3 rounded-lg shrink-0"
                >
                  যোগ করুন
                </button>
              </div>
            </div>

            {uploading && (
              <p className="text-xs text-forest-800 flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ছবি আপলোড হচ্ছে...
              </p>
            )}

            {gallery.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 pt-1">
                {gallery.map((img, idx) => (
                  <div
                    key={`${img}-${idx}`}
                    className={`relative rounded-xl overflow-hidden border-2 bg-white ${
                      idx === 0 ? 'border-amberbrand-500' : 'border-gray-200'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`ছবি ${idx + 1}`}
                      onError={(e) => {
                        e.currentTarget.src = PLACEHOLDER_PRODUCT_IMAGE;
                      }}
                      className="w-full aspect-square object-cover"
                    />
                    {idx === 0 && (
                      <span className="absolute top-1 left-1 bg-amberbrand-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded inline-flex items-center gap-0.5">
                        <Star className="w-2.5 h-2.5 fill-white" aria-hidden="true" />
                        প্রাইমারি
                      </span>
                    )}
                    <div className="flex items-center justify-between p-1 bg-white border-t border-gray-100">
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveGalleryImage(idx, -1)}
                          aria-label="বামে নিন"
                          className="p-1 text-gray-600 hover:bg-gray-100 disabled:opacity-30 rounded"
                        >
                          <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === gallery.length - 1}
                          onClick={() => moveGalleryImage(idx, 1)}
                          aria-label="ডানে নিন"
                          className="p-1 text-gray-600 hover:bg-gray-100 disabled:opacity-30 rounded"
                        >
                          <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {idx !== 0 && (
                          <button
                            type="button"
                            onClick={() => setPrimaryImage(idx)}
                            title="প্রাইমারি করুন"
                            aria-label="প্রাইমারি ছবি বানান"
                            className="p-1 text-amberbrand-600 hover:bg-amber-50 rounded"
                          >
                            <Star className="w-3 h-3" aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(idx)}
                          aria-label="ছবি মুছুন"
                          className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="sm:col-span-2 bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2">
            <label
              htmlFor="prod-youtube"
              className="flex items-center gap-1.5 text-xs font-bold text-forest-900"
            >
              <Video className="w-4 h-4 text-rose-600" aria-hidden="true" />
              YouTube ভিডিও লিংক (ঐচ্ছিক)
            </label>
            <input
              id="prod-youtube"
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... বা https://youtu.be/..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:border-forest-700 outline-none text-sm"
            />
            {youtubeUrl.trim() && (
              youtubeId ? (
                <div className="flex items-center gap-3 pt-1">
                  <img
                    src={`https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`}
                    alt="YouTube প্রিভিউ"
                    className="w-28 h-16 object-cover rounded-lg border border-gray-300"
                  />
                  <span className="text-xs font-bold text-emerald-700">
                    ✓ সঠিক YouTube ভিডিও লিংক শনাক্ত হয়েছে
                  </span>
                </div>
              ) : (
                <p className="text-xs font-semibold text-rose-600">
                  সঠিক YouTube ভিডিও লিংক দিন (watch, youtu.be, shorts, বা embed)।
                </p>
              )
            )}
          </div>

          {showColorSection && (
            <div className="sm:col-span-2 bg-emerald-50/50 border border-emerald-200 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-bold text-forest-900 flex items-center gap-1.5">
                  <Palette className="w-4 h-4 text-amberbrand-600" aria-hidden="true" />
                  কালার অপশন ও প্রতিটি কালারের ছবি
                </h3>
                <button
                  type="button"
                  onClick={handleAddColor}
                  className="inline-flex items-center gap-1 text-xs font-bold bg-forest-900 hover:bg-forest-700 text-white px-3 py-1.5 rounded-lg transition"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  নতুন কালার যোগ করুন
                </button>
              </div>

              {colors.length === 0 ? (
                <p className="text-xs text-gray-600">
                  এই ক্যাটাগরিতে কালার অপশন চালু আছে। কালার ও ছবি যোগ করতে উপরের বাটনে ক্লিক করুন।
                </p>
              ) : (
                <div className="space-y-3">
                  {colors.map((color, idx) => (
                    <div
                      key={`color-row-${idx}`}
                      className="bg-white border border-gray-200 rounded-xl p-3 flex flex-col sm:flex-row gap-3 items-start sm:items-center"
                    >
                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <input
                          type="color"
                          value={color.hex || '#0F422D'}
                          onChange={(e) => handleUpdateColor(idx, { hex: e.target.value })}
                          aria-label="কালার সোয়াচ"
                          className="w-9 h-9 rounded-lg border border-gray-300 cursor-pointer shrink-0 p-0.5 bg-white"
                        />
                        <input
                          type="text"
                          value={color.name}
                          onChange={(e) => handleUpdateColor(idx, { name: e.target.value })}
                          placeholder="যেমন: কালো / মেরুন"
                          className="flex-grow sm:w-36 px-3 py-2 rounded-lg border border-gray-300 text-xs outline-none focus:border-forest-700"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2 flex-grow w-full">
                        {color.imageUrl && (
                          <img
                            src={color.imageUrl}
                            alt={color.name || 'কালার ছবি'}
                            className="w-10 h-10 rounded-lg object-cover border border-gray-300 shrink-0"
                          />
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploading}
                          onChange={(e) => handleColorFileChange(idx, e)}
                          className="text-[11px] text-gray-600 max-w-[190px] file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[11px] file:font-bold file:bg-amberbrand-500 file:text-white cursor-pointer"
                        />
                        <input
                          type="url"
                          value={color.imageUrl || ''}
                          onChange={(e) =>
                            handleUpdateColor(idx, { imageUrl: e.target.value })
                          }
                          placeholder="অথবা ছবির URL"
                          className="flex-grow min-w-[140px] px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs outline-none"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveColor(idx)}
                        aria-label="কালার মুছুন"
                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg shrink-0 self-end sm:self-center"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {showSizeSection && (
            <div className="sm:col-span-2 bg-amber-50/50 border border-amber-200 rounded-xl p-4 space-y-3">
              <h3 className="text-xs sm:text-sm font-bold text-forest-900 flex items-center gap-1.5">
                <Ruler className="w-4 h-4 text-amberbrand-600" aria-hidden="true" />
                সাইজ অপশন নির্বাচন করুন
              </h3>
              <div className="flex flex-wrap gap-2">
                {PRESET_SIZES.map((sz) => {
                  const active = sizes.includes(sz);
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => toggleSize(sz)}
                      className={`min-w-[42px] px-3 py-1.5 rounded-lg border text-xs font-bold transition ${
                        active
                          ? 'bg-forest-900 text-white border-forest-900'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-forest-700'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2 max-w-xs">
                <input
                  type="text"
                  value={customSizeInput}
                  onChange={(e) => setCustomSizeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomSize();
                    }
                  }}
                  placeholder="কাস্টম সাইজ (যেমন: 46 / Free)"
                  className="flex-grow px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddCustomSize}
                  className="bg-amberbrand-500 hover:bg-amberbrand-600 text-white text-xs font-bold px-3 rounded-lg"
                >
                  যোগ
                </button>
              </div>

              {sizes.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] font-bold text-gray-600">নির্বাচিত:</span>
                  {sizes.map((sz) => (
                    <span
                      key={sz}
                      className="inline-flex items-center gap-1 bg-white border border-gray-300 text-forest-900 text-xs font-bold px-2.5 py-0.5 rounded-full"
                    >
                      {sz}
                      <button
                        type="button"
                        onClick={() => toggleSize(sz)}
                        aria-label={`${sz} সরান`}
                        className="text-rose-500 hover:text-rose-700"
                      >
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="sm:col-span-2 flex gap-2 pt-1">
            <button
              type="submit"
              disabled={saving || uploading}
              className="flex-grow bg-forest-900 hover:bg-forest-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl shadow transition text-sm flex items-center justify-center gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              {editId ? 'আপডেট করুন' : 'পণ্য সেভ করুন'}
            </button>
            {editId && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold px-5 py-3 rounded-xl text-sm transition"
              >
                বাতিল
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-base font-bold text-forest-900">সকল পণ্যের তালিকা</h3>
          <div className="flex items-center gap-2">
            {products.length === 0 && !loading && (
              <button
                type="button"
                disabled={seeding}
                onClick={() => void handleSeed()}
                className="inline-flex items-center gap-1.5 text-xs font-bold bg-amberbrand-500 hover:bg-amberbrand-600 text-white px-3 py-1.5 rounded-lg transition disabled:opacity-50"
              >
                {seeding ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                নমুনা পণ্য যুক্ত করুন
              </button>
            )}
            <span className="text-xs font-bold bg-amber-100 text-amberbrand-700 px-3 py-1 rounded-full tabular-nums">
              {products.length}টি
            </span>
          </div>
        </div>

        {loading ? (
          <div className="py-10 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-amberbrand-500" aria-hidden="true" />
          </div>
        ) : products.length === 0 ? (
          <p className="text-center py-8 text-sm text-gray-500">
            এখনো কোনো পণ্য যুক্ত করা হয়নি।
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {products.map((product) => {
              const disc = getDiscountPercent(product.price, product.oldPrice);
              return (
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
                    <p className="text-xs text-gray-600 truncate">
                      {product.category} — স্টক: {product.stock}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 tabular-nums">
                      <span className="text-sm font-extrabold text-forest-900">
                        {formatBDT(product.price)}
                      </span>
                      {disc > 0 && (
                        <span className="text-[10px] bg-amberbrand-100 text-amberbrand-700 font-bold px-1.5 py-0.5 rounded">
                          -{disc}%
                        </span>
                      )}
                      {product.imageUrls && product.imageUrls.length > 0 && (
                        <span className="text-[10px] bg-gray-200 text-gray-700 font-bold px-1.5 py-0.5 rounded">
                          +{product.imageUrls.length} ছবি
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEdit(product)}
                      aria-label={`${product.name} এডিট করুন`}
                      className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(product)}
                      aria-label={`${product.name} ডিলিট করুন`}
                      className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ImageCropModal
        imageSrc={activeCrop?.src ?? null}
        aspect={1}
        aspectPresets={PRODUCT_ASPECT_PRESETS}
        fileName={activeCrop?.fileName ?? 'product.jpg'}
        maxOutputWidth={1000}
        title={
          activeCrop?.kind === 'color'
            ? 'কালারের ছবি ক্রপ করুন'
            : `পণ্যের ছবি ক্রপ করুন (${cropQueue.length}টি বাকি)`
        }
        onCancel={handleCropCancel}
        onConfirm={(file) => void handleCropConfirm(file)}
      />
    </div>
  );
}
