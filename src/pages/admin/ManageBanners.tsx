import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { CloudUpload, Crop, Images, Loader2, Sparkles, Trash2 } from 'lucide-react';
import { ImageCropModal } from '../../components/ImageCropModal';
import { useToast } from '../../context/ToastContext';
import {
  createBanner,
  deleteBanner,
  fetchBanners,
  seedInitialBanners,
} from '../../lib/firestoreQueries';
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from '../../lib/cloudinary';
import { PLACEHOLDER_BANNER_IMAGE } from '../../lib/format';
import type { Banner, BannerType } from '../../types';

const MAIN_ASPECT_PRESETS = [
  { label: 'হিরো (2:1)', value: 2 },
  { label: 'ওয়াইড (16:9)', value: 16 / 9 },
  { label: 'ব্যানার (2.4:1)', value: 2.4 },
];

const SIDE_ASPECT_PRESETS = [
  { label: 'স্কয়ার (1:1)', value: 1 },
  { label: 'পোর্ট্রেট (4:5)', value: 4 / 5 },
  { label: 'ল্যান্ডস্কেপ (4:3)', value: 4 / 3 },
];

export function ManageBanners() {
  const { showToast } = useToast();

  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [type, setType] = useState<BannerType>('main');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [cropFileName, setCropFileName] = useState('banner.jpg');
  const [lastLocalPreview, setLastLocalPreview] = useState<string | null>(null);

  const loadBanners = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchBanners();
      setBanners(data);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'ব্যানার লোড করতে সমস্যা হয়েছে।',
        'error',
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadBanners();
  }, [loadBanners]);

  useEffect(() => {
    return () => {
      if (lastLocalPreview) URL.revokeObjectURL(lastLocalPreview);
    };
  }, [lastLocalPreview]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('শুধুমাত্র ইমেজ ফাইল আপলোড করা যাবে।', 'error');
      return;
    }
    if (lastLocalPreview) URL.revokeObjectURL(lastLocalPreview);
    const objectUrl = URL.createObjectURL(file);
    setLastLocalPreview(objectUrl);
    setCropFileName(file.name);
    setCropSrc(objectUrl);
  };

  const handleCroppedUpload = async (croppedFile: File) => {
    setCropSrc(null);
    setUploading(true);
    try {
      const url = await uploadImageToCloudinary(croppedFile);
      setImageUrl(url);
      showToast('ক্রপ করা ব্যানার ছবি Cloudinary-তে আপলোড হয়েছে!');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'ছবি আপলোড করতে সমস্যা হয়েছে।',
        'error',
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createBanner({
        type,
        title: title.trim(),
        subtitle: subtitle.trim(),
        imageUrl: imageUrl.trim() || PLACEHOLDER_BANNER_IMAGE,
      });
      setTitle('');
      setSubtitle('');
      setImageUrl('');
      setLastLocalPreview(null);
      showToast('নতুন ব্যানার যুক্ত হয়েছে!');
      await loadBanners();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'ব্যানার যুক্ত করা যায়নি।',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (banner: Banner) => {
    if (!window.confirm(`"${banner.title}" ব্যানারটি মুছে ফেলবেন?`)) return;
    try {
      await deleteBanner(banner.id);
      showToast('ব্যানার মুছে ফেলা হয়েছে।', 'info');
      await loadBanners();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'ব্যানার মুছে ফেলা যায়নি।',
        'error',
      );
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedInitialBanners();
      showToast('নমুনা ব্যানারসমূহ যুক্ত হয়েছে!');
      await loadBanners();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'নমুনা ব্যানার যুক্ত করা যায়নি।',
        'error',
      );
    } finally {
      setSeeding(false);
    }
  };

  const activePresets = type === 'side' ? SIDE_ASPECT_PRESETS : MAIN_ASPECT_PRESETS;

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6">
        <h2 className="text-lg font-bold text-forest-900 mb-4 pb-3 border-b border-gray-100 flex items-center gap-2">
          <Images className="w-5 h-5 text-amberbrand-600" aria-hidden="true" />
          নতুন ব্যানার যোগ করুন
        </h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="banner-type" className="block text-xs font-bold text-gray-700 mb-1">
              ব্যানারের ধরন *
            </label>
            <select
              id="banner-type"
              value={type}
              onChange={(e) => setType(e.target.value as BannerType)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white outline-none text-sm font-semibold"
            >
              <option value="main">মেইন হিরো স্লাইডার (২/৩ অংশ • ২:১)</option>
              <option value="side">ডান পাশের প্রোমো ব্যানার (১/৩ অংশ • ১:১)</option>
            </select>
          </div>

          <div>
            <label htmlFor="banner-title" className="block text-xs font-bold text-gray-700 mb-1">
              শিরোনাম *
            </label>
            <input
              id="banner-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="যেমন: ঈদ কালেকশনে বিশেষ ছাড়!"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 outline-none text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="banner-sub" className="block text-xs font-bold text-gray-700 mb-1">
              সাব-টাইটেল *
            </label>
            <input
              id="banner-sub"
              type="text"
              required
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="সেরা মানের পণ্যে আকর্ষণীয় অফার।"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 outline-none text-sm"
            />
          </div>

          <div className="sm:col-span-2 bg-gray-50 p-4 rounded-xl border border-dashed border-gray-300 space-y-2.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-forest-900">
              <CloudUpload className="w-4 h-4 text-amberbrand-600" aria-hidden="true" />
              ব্যানারের ছবি আপলোড ও ক্রপ করুন (Cloudinary) অথবা সরাসরি URL দিন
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
                onChange={handleFileChange}
                className="text-xs text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-forest-900 file:text-white hover:file:bg-forest-700 cursor-pointer disabled:opacity-50"
              />
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://res.cloudinary.com/... বা image URL"
                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white outline-none text-xs"
              />
            </div>

            {uploading && (
              <p className="text-xs text-forest-800 flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ক্রপ করা ব্যানার আপলোড হচ্ছে...
              </p>
            )}

            {imageUrl && (
              <div className="space-y-2 pt-1">
                <img
                  src={imageUrl}
                  alt="ব্যানার প্রিভিউ"
                  onError={(e) => {
                    e.currentTarget.src = PLACEHOLDER_BANNER_IMAGE;
                  }}
                  className={`w-full object-cover rounded-xl border border-gray-300 ${
                    type === 'side' ? 'max-w-[260px] h-52' : 'h-40 sm:h-44'
                  }`}
                />
                {lastLocalPreview && (
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => setCropSrc(lastLocalPreview)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold bg-white border border-gray-300 hover:border-forest-700 text-forest-900 px-3 py-1.5 rounded-lg transition"
                  >
                    <Crop className="w-3.5 h-3.5" aria-hidden="true" />
                    আবার ক্রপ / অ্যাডজাস্ট করুন
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving || uploading}
              className="w-full bg-amberbrand-500 hover:bg-amberbrand-600 disabled:opacity-50 text-white font-bold py-3 rounded-xl shadow transition text-sm flex items-center justify-center gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              ব্যানার যুক্ত করুন
            </button>
          </div>
        </form>
      </section>

      <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-base font-bold text-forest-900">বর্তমান ব্যানারসমূহ</h3>
          {banners.length === 0 && !loading && (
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
              নমুনা ব্যানার যুক্ত করুন
            </button>
          )}
        </div>

        {loading ? (
          <div className="py-10 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-amberbrand-500" aria-hidden="true" />
          </div>
        ) : banners.length === 0 ? (
          <p className="text-center py-8 text-sm text-gray-500">
            এখনো কোনো ব্যানার যুক্ত করা হয়নি।
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {banners.map((banner) => (
              <div
                key={banner.id}
                className="relative rounded-xl overflow-hidden border border-gray-200 h-36 bg-forest-900"
              >
                <img
                  src={banner.imageUrl || PLACEHOLDER_BANNER_IMAGE}
                  alt={banner.title}
                  onError={(e) => {
                    e.currentTarget.src = PLACEHOLDER_BANNER_IMAGE;
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-forest-950/70 p-3.5 flex items-end justify-between gap-2 text-white">
                  <div className="min-w-0">
                    <span className="inline-block text-[10px] bg-amberbrand-500 px-2 py-0.5 rounded font-bold">
                      {banner.type === 'side' ? 'সাইড ব্যানার' : 'মেইন স্লাইডার'}
                    </span>
                    <h4 className="font-bold text-sm mt-1 truncate">{banner.title}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDelete(banner)}
                    className="bg-rose-600 hover:bg-rose-700 px-2.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 shrink-0 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    মুছুন
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <ImageCropModal
        imageSrc={cropSrc}
        aspect={activePresets[0].value}
        aspectPresets={activePresets}
        fileName={cropFileName}
        maxOutputWidth={type === 'side' ? 900 : 1400}
        title={type === 'side' ? 'সাইড ব্যানার ক্রপ করুন' : 'হিরো ব্যানার ক্রপ করুন'}
        onCancel={() => setCropSrc(null)}
        onConfirm={(file) => void handleCroppedUpload(file)}
      />
    </div>
  );
}
