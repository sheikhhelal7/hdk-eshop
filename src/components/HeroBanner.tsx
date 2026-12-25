import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { PLACEHOLDER_BANNER_IMAGE, PLACEHOLDER_SIDE_BANNER_IMAGE } from '../lib/format';
import type { Banner } from '../types';

interface HeroBannerProps {
  banners: Banner[];
}

export function HeroBanner({ banners }: HeroBannerProps) {
  const mainBanners = banners.filter((b) => b.type !== 'side');
  const sideBanner = banners.find((b) => b.type === 'side') ?? null;
  const [currentSlide, setCurrentSlide] = useState(0);

  const slideCount = mainBanners.length;

  useEffect(() => {
    if (currentSlide >= slideCount && slideCount > 0) {
      setCurrentSlide(0);
    }
  }, [currentSlide, slideCount]);

  useEffect(() => {
    if (slideCount <= 1) return;
    const timer = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slideCount);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [slideCount]);

  const handlePrev = () => {
    if (slideCount <= 1) return;
    setCurrentSlide((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const handleNext = () => {
    if (slideCount <= 1) return;
    setCurrentSlide((prev) => (prev + 1) % slideCount);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        <div className="lg:col-span-8 relative h-64 sm:h-80 md:h-[360px] rounded-2xl overflow-hidden shadow-lg bg-gradient-to-br from-forest-900 to-forest-700 group">
          {mainBanners.length > 0 ? (
            mainBanners.map((banner, index) => (
              <div
                key={banner.id}
                aria-hidden={index !== currentSlide}
                className={`absolute inset-0 transition-opacity duration-700 ${
                  index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <img
                  src={banner.imageUrl || PLACEHOLDER_BANNER_IMAGE}
                  alt={banner.title}
                  onError={(e) => {
                    e.currentTarget.src = PLACEHOLDER_BANNER_IMAGE;
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-forest-950/90 via-forest-900/70 to-transparent flex items-center">
                  <div className="px-6 sm:px-10 max-w-xl text-white">
                    <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold leading-tight mb-2.5 text-balance">
                      {banner.title}
                    </h1>
                    <p className="text-xs sm:text-sm text-emerald-50/90 mb-5 line-clamp-2 max-w-[46ch]">
                      {banner.subtitle}
                    </p>
                    <a
                      href="#catalogSection"
                      className="inline-flex items-center gap-2 bg-gradient-to-r from-amberbrand-500 to-amberbrand-600 hover:from-amberbrand-600 hover:to-amberbrand-700 text-white text-xs sm:text-sm font-bold px-6 py-2.5 rounded-full shadow-lg transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      এখনই অর্ডার করুন
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="absolute inset-0 flex items-center px-6 sm:px-10 text-white">
              <div className="max-w-xl">
                <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight mb-3">
                  HDK E-Shop — প্রিমিয়াম গ্যাজেট ও অ্যাক্সেসরিজ
                </h1>
                <p className="text-sm text-emerald-100 mb-5">
                  অরিজিনাল পণ্য, দ্রুত ডেলিভারি এবং ক্যাশ অন ডেলিভারি সুবিধা।
                </p>
                <a
                  href="#catalogSection"
                  className="inline-flex items-center gap-2 bg-amberbrand-500 hover:bg-amberbrand-600 text-white text-sm font-bold px-6 py-2.5 rounded-full shadow-lg transition"
                >
                  পণ্য দেখুন
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}

          {slideCount > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="আগের ব্যানার"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-forest-950/60 hover:bg-amberbrand-500 text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition z-20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="পরের ব্যানার"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-forest-950/60 hover:bg-amberbrand-500 text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition z-20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <div className="absolute bottom-4 left-5 flex items-center gap-2 z-20">
                {mainBanners.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-label={`ব্যানার ${i + 1}`}
                    onClick={() => setCurrentSlide(i)}
                    className={`h-2 rounded-full transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      i === currentSlide
                        ? 'w-6 bg-amberbrand-400'
                        : 'w-2 bg-white/60 hover:bg-white'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="lg:col-span-4 relative h-52 sm:h-64 lg:h-[360px] rounded-2xl overflow-hidden shadow-lg bg-gradient-to-br from-forest-800 to-forest-950">
          <img
            src={sideBanner?.imageUrl || PLACEHOLDER_SIDE_BANNER_IMAGE}
            alt={sideBanner?.title || 'বিশেষ কম্বো অফার'}
            onError={(e) => {
              e.currentTarget.src = PLACEHOLDER_SIDE_BANNER_IMAGE;
            }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/95 via-forest-900/55 to-transparent flex flex-col justify-end p-6 text-white text-center">
            <h2 className="text-xl sm:text-2xl font-extrabold leading-snug">
              {sideBanner?.title || 'গেমিং ও ভ্লগিং গ্যাজেট কম্বো'}
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100 mt-1.5 mb-3.5">
              {sideBanner?.subtitle || 'সীমিত সময়ের জন্য সেরা অফার!'}
            </p>
            <a
              href="#catalogSection"
              className="inline-block mx-auto bg-white text-forest-900 hover:bg-amberbrand-400 text-xs font-extrabold px-5 py-2 rounded-full shadow transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amberbrand-400"
            >
              এখনই দেখুন
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
