import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  CloudUpload,
  Loader2,
  Pencil,
  PlusCircle,
  Sparkles,
  Trash2,
} from 'lucide-react';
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
import { formatBDT, PLACEHOLDER_PRODUCT_IMAGE } from '../../lib/format';
import type { Category, Product } from '../../types';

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
  const [price, setPrice] = useState('');
  const [oldPrice, setOldPrice] = useState('');
  const [stock, setStock] = useState('20');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');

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

  const resetForm = () => {
    setEditId(null);
    setName('');
    setCategory(categories[0]?.name ?? '');
    setPrice('');
    setOldPrice('');
    setStock('20');
    setDescription('');
    setImageUrl('');
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToCloudinary(file);
      setImageUrl(url);
      showToast('ছবি Cloudinary-তে আপলোড হয়েছে!');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'ছবি আপলোড করতে সমস্যা হয়েছে।',
        'error',
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number.parseFloat(price);
    const parsedOldPrice = oldPrice ? Number.parseFloat(oldPrice) : 0;
    const parsedStock = Number.parseInt(stock, 10);

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      showToast('সঠিক বিক্রয় মূল্য লিখুন।', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        category: category.trim(),
        price: parsedPrice,
        oldPrice: Number.isFinite(parsedOldPrice) ? parsedOldPrice : 0,
        stock: Number.isFinite(parsedStock) && parsedStock >= 0 ? parsedStock : 0,
        description: description.trim(),
        imageUrl: imageUrl.trim() || PLACEHOLDER_PRODUCT_IMAGE,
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
    setImageUrl(product.imageUrl);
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
      <section className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-forest-900 mb-4 pb-3 border-b border-gray-100 flex items-center gap-2">
          {editId ? (
            <>
              <Pencil className="w-5 h-5 text-blue-600" aria-hidden="true" />
              পণ্য এডিট করুন
            </>
          ) : (
            <>
              <PlusCircle className="w-5 h-5 text-amberbrand-600" aria-hidden="true" />
              নতুন গ্যাজেট যোগ করুন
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
              placeholder="যেমন: Oraimo FreePods 4 TWS"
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
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="prod-old-price"
                className="block text-xs font-bold text-gray-700 mb-1"
              >
                অফার মূল্য (৳)
              </label>
              <input
                id="prod-old-price"
                type="number"
                min="0"
                value={oldPrice}
                onChange={(e) => setOldPrice(e.target.value)}
                placeholder="1850"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
              />
            </div>
            <div>
              <label htmlFor="prod-stock" className="block text-xs font-bold text-gray-700 mb-1">
                স্টক *
              </label>
              <input
                id="prod-stock"
                type="number"
                required
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="prod-desc" className="block text-xs font-bold text-gray-700 mb-1">
              বিস্তারিত বিবরণ *
            </label>
            <textarea
              id="prod-desc"
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="ফিচার, ওয়ারেন্টি ও স্পেসিফিকেশন লিখুন..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
            />
          </div>

          <div className="sm:col-span-2 bg-gray-50 p-4 rounded-xl border border-dashed border-gray-300 space-y-2.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-forest-900">
              <CloudUpload className="w-4 h-4 text-amberbrand-600" aria-hidden="true" />
              পণ্যের ছবি আপলোড করুন (Cloudinary) অথবা সরাসরি URL দিন
            </label>
            {!isCloudinaryConfigured && (
              <p className="text-[11px] text-amberbrand-700">
                Cloudinary কী সেট না থাকলে সরাসরি ছবির HTTPS URL ব্যবহার করুন।
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <input
                type="file"
                accept="image/*"
                disabled={uploading}
                onChange={(e) => void handleFileChange(e)}
                className="text-xs text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-forest-900 file:text-white hover:file:bg-forest-700 cursor-pointer disabled:opacity-50"
              />
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://res.cloudinary.com/... বা যেকোনো image URL"
                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white outline-none text-xs"
              />
            </div>
            {uploading && (
              <p className="text-xs text-forest-800 flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ছবি আপলোড হচ্ছে...
              </p>
            )}
            {imageUrl && (
              <img
                src={imageUrl}
                alt="পণ্যের প্রিভিউ"
                onError={(e) => {
                  e.currentTarget.src = PLACEHOLDER_PRODUCT_IMAGE;
                }}
                className="w-24 h-24 aspect-square object-cover rounded-xl border border-gray-300 mt-2"
              />
            )}
          </div>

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

      <section className="bg-white rounded-2xl border border-gray-200 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-base font-bold text-forest-900">সকল গ্যাজেটের তালিকা</h3>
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
            {products.map((product) => (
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
                  <p className="text-sm font-extrabold text-forest-900 tabular-nums">
                    {formatBDT(product.price)}
                  </p>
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
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
