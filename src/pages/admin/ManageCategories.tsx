import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  FolderTree,
  Loader2,
  Pencil,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import {
  createCategory,
  deleteCategory,
  fetchCategories,
  seedInitialCategories,
  updateCategory,
} from '../../lib/firestoreQueries';
import {
  CATEGORY_BG_OPTIONS,
  CATEGORY_ICON_OPTIONS,
  CategoryIcon,
} from '../../lib/icons';
import type { Category } from '../../types';

export function ManageCategories() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [label, setLabel] = useState('');
  const [bgColor, setBgColor] = useState('bg-amber-50');
  const [icon, setIcon] = useState('fa-headphones');
  const [order, setOrder] = useState('1');
  const [active, setActive] = useState(true);
  const [enableColorOption, setEnableColorOption] = useState(false);
  const [enableSizeOption, setEnableSizeOption] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchCategories();
      setCategories(data);
      if (!editId) {
        setOrder(String(data.length + 1));
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'ক্যাটাগরি লোড করতে সমস্যা হয়েছে।',
        'error',
      );
    } finally {
      setLoading(false);
    }
  }, [editId, showToast]);

  useEffect(() => {
    void loadCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetForm = () => {
    setEditId(null);
    setName('');
    setLabel('');
    setBgColor('bg-amber-50');
    setIcon('fa-headphones');
    setOrder(String(categories.length + 1));
    setActive(true);
    setEnableColorOption(false);
    setEnableSizeOption(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const parsedOrder = Number.parseInt(order, 10);
    const payload = {
      name: name.trim(),
      label: label.trim() || name.trim(),
      bgColor,
      icon,
      order: Number.isFinite(parsedOrder) ? parsedOrder : categories.length + 1,
      active,
      enableColorOption,
      enableSizeOption,
    };

    try {
      if (editId) {
        await updateCategory(editId, payload);
        showToast('ক্যাটাগরি আপডেট হয়েছে!');
      } else {
        await createCategory(payload);
        showToast('নতুন ক্যাটাগরি যোগ হয়েছে!');
      }
      resetForm();
      await loadCategories();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'ক্যাটাগরি সেভ করতে সমস্যা হয়েছে।',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cat: Category) => {
    setEditId(cat.id);
    setName(cat.name);
    setLabel(cat.label);
    setBgColor(cat.bgColor || 'bg-amber-50');
    setIcon(cat.icon || 'fa-microchip');
    setOrder(String(cat.order));
    setActive(cat.active !== false);
    setEnableColorOption(Boolean(cat.enableColorOption));
    setEnableSizeOption(Boolean(cat.enableSizeOption));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= categories.length) return;
    const current = categories[index];
    const target = categories[targetIndex];
    try {
      await Promise.all([
        updateCategory(current.id, { order: target.order }),
        updateCategory(target.id, { order: current.order }),
      ]);
      await loadCategories();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'ক্রম পরিবর্তন করা যায়নি।',
        'error',
      );
    }
  };

  const handleDelete = async (cat: Category) => {
    if (!window.confirm(`"${cat.name}" ক্যাটাগরিটি মুছে ফেলবেন?`)) return;
    try {
      await deleteCategory(cat.id);
      showToast('ক্যাটাগরি ডিলিট হয়েছে।', 'info');
      await loadCategories();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'ক্যাটাগরি ডিলিট করা যায়নি।',
        'error',
      );
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedInitialCategories();
      showToast('৮টি নমুনা ক্যাটাগরি Firestore-এ যুক্ত হয়েছে!');
      await loadCategories();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'নমুনা ক্যাটাগরি যোগ করা যায়নি।',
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
          <FolderTree className="w-5 h-5 text-amberbrand-600" aria-hidden="true" />
          {editId ? 'ক্যাটাগরি এডিট করুন' : 'নতুন ক্যাটাগরি যোগ করুন'}
        </h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cat-name" className="block text-xs font-bold text-gray-700 mb-1">
              ক্যাটাগরির পূর্ণ নাম *
            </label>
            <input
              id="cat-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="যেমন: ছেলেদের পাঞ্জাবি"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
            />
          </div>

          <div>
            <label htmlFor="cat-label" className="block text-xs font-bold text-gray-700 mb-1">
              সংক্ষিপ্ত লেবেল (ক্যারোসেল) *
            </label>
            <input
              id="cat-label"
              type="text"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="যেমন: পাঞ্জাবি"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-gray-700 mb-2">
              আইকন নির্বাচন করুন (পোশাক: Men, Women, Kids, Panjabi সহ)
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2 max-h-56 overflow-y-auto p-2 bg-gray-50 rounded-xl border border-gray-200">
              {CATEGORY_ICON_OPTIONS.map((opt) => {
                const selected = icon === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setIcon(opt.value)}
                    className={`p-2 rounded-xl border-2 flex flex-col items-center gap-1 transition text-center ${
                      selected
                        ? 'border-amberbrand-500 bg-white shadow-sm'
                        : 'border-transparent bg-white/70 hover:border-gray-300'
                    }`}
                  >
                    <CategoryIcon icon={opt.value} className="w-5 h-5" />
                    <span className="text-[10px] font-semibold text-gray-700 leading-tight line-clamp-2">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="cat-bg" className="block text-xs font-bold text-gray-700 mb-1">
              টাইল ব্যাকগ্রাউন্ড
            </label>
            <select
              id="cat-bg"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white outline-none text-sm"
            >
              {CATEGORY_BG_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cat-order" className="block text-xs font-bold text-gray-700 mb-1">
              ক্রম
            </label>
            <input
              id="cat-order"
              type="number"
              min="0"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 outline-none text-sm tabular-nums"
            />
          </div>

          <div className="sm:col-span-2 bg-gray-50 border border-gray-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="w-4 h-4 accent-forest-900"
                />
                সক্রিয় রাখুন
              </label>

              <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableColorOption}
                  onChange={(e) => setEnableColorOption(e.target.checked)}
                  className="w-4 h-4 accent-amberbrand-600"
                />
                কালার অপশন চালু
              </label>

              <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableSizeOption}
                  onChange={(e) => setEnableSizeOption(e.target.checked)}
                  className="w-4 h-4 accent-amberbrand-600"
                />
                সাইজ অপশন চালু
              </label>
            </div>

            <div
              className={`w-11 h-11 rounded-xl ${bgColor} flex items-center justify-center border border-gray-200 shrink-0`}
            >
              <CategoryIcon icon={icon} className="w-6 h-6" />
            </div>
          </div>

          <div className="sm:col-span-2 flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-grow bg-forest-900 hover:bg-forest-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl shadow transition text-sm flex items-center justify-center gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              {editId ? 'আপডেট করুন' : 'ক্যাটাগরি যোগ করুন'}
            </button>
            {editId && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold px-5 py-3 rounded-xl text-sm"
              >
                বাতিল
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-base font-bold text-forest-900">সকল ক্যাটাগরি</h3>
          {categories.length === 0 && !loading && (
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
              নমুনা ক্যাটাগরি যুক্ত করুন
            </button>
          )}
        </div>

        {loading ? (
          <div className="py-10 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-amberbrand-500" aria-hidden="true" />
          </div>
        ) : categories.length === 0 ? (
          <p className="text-center py-8 text-sm text-gray-500">
            এখনো কোনো ক্যাটাগরি যুক্ত করা হয়নি।
          </p>
        ) : (
          <div className="space-y-2.5">
            {categories.map((cat, idx) => (
              <div
                key={cat.id}
                className="flex flex-wrap sm:flex-nowrap items-center gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200"
              >
                <div
                  className={`w-11 h-11 rounded-xl ${
                    cat.bgColor?.startsWith('bg-') ? cat.bgColor : 'bg-emerald-50'
                  } flex items-center justify-center shrink-0`}
                >
                  <CategoryIcon icon={cat.icon} className="w-5 h-5" />
                </div>
                <div className="flex-grow min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h4 className="font-bold text-sm text-gray-900 truncate">
                      {cat.name}
                    </h4>
                    {!cat.active && (
                      <span className="text-[10px] bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full font-semibold">
                        নিষ্ক্রিয়
                      </span>
                    )}
                    {cat.enableColorOption && (
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                        কালার
                      </span>
                    )}
                    {cat.enableSizeOption && (
                      <span className="text-[10px] bg-amber-100 text-amberbrand-700 px-2 py-0.5 rounded-full font-bold">
                        সাইজ
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-600 tabular-nums">
                    লেবেল: {cat.label} — ক্রম: {cat.order}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0 ml-auto">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => void handleMove(idx, -1)}
                    aria-label="উপরে নিন"
                    className="p-1.5 bg-white border border-gray-200 hover:bg-gray-100 disabled:opacity-40 rounded-lg"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === categories.length - 1}
                    onClick={() => void handleMove(idx, 1)}
                    aria-label="নিচে নিন"
                    className="p-1.5 bg-white border border-gray-200 hover:bg-gray-100 disabled:opacity-40 rounded-lg"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(cat)}
                    aria-label={`${cat.name} এডিট করুন`}
                    className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(cat)}
                    aria-label={`${cat.name} ডিলিট করুন`}
                    className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg"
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
