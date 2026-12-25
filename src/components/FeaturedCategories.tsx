import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CategoryIcon } from '../lib/icons';
import type { Category } from '../types';

interface FeaturedCategoriesProps {
  categories: Category[];
  activeCategory: string;
  onSelectCategory: (categoryName: string) => void;
}

export function FeaturedCategories({
  categories,
  activeCategory,
  onSelectCategory,
}: FeaturedCategoriesProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const visible = categories.filter((c) => c.active !== false);

  if (visible.length === 0) return null;

  const scrollBy = (offset: number) => {
    trackRef.current?.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-4">
      <div className="text-center mb-6 sm:mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-forest-900">
          জনপ্রিয় ক্যাটাগরি
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 mt-1">
          জনপ্রিয় গ্যাজেট ও মোবাইল অ্যাক্সেসরিজ ক্যাটাগরি বেছে নিন
        </p>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => scrollBy(-280)}
          aria-label="বামে স্ক্রল করুন"
          className="hidden sm:flex absolute -left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-amberbrand-500 hover:bg-amberbrand-600 text-white shadow-md items-center justify-center transition active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-900"
        >
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
        </button>

        <div
          ref={trackRef}
          className="flex items-stretch gap-4 sm:gap-5 overflow-x-auto no-scrollbar scroll-smooth py-2 px-1"
        >
          {visible.map((cat) => {
            const isActive = activeCategory === cat.name;
            const bgClass = cat.bgColor?.startsWith('bg-') ? cat.bgColor : 'bg-emerald-50';
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.name)}
                className={`shrink-0 w-28 sm:w-32 bg-white rounded-2xl border p-4 flex flex-col items-center justify-center gap-2.5 transition group focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 ${
                  isActive
                    ? 'border-amberbrand-500 shadow-md'
                    : 'border-gray-200 hover:border-amberbrand-500 hover:shadow-sm'
                }`}
              >
                <div
                  className={`w-14 h-14 rounded-2xl ${bgClass} flex items-center justify-center group-hover:scale-105 transition-transform`}
                >
                  <CategoryIcon icon={cat.icon} className="w-7 h-7" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-gray-800 group-hover:text-forest-900 whitespace-nowrap">
                  {cat.label || cat.name}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollBy(280)}
          aria-label="ডানে স্ক্রল করুন"
          className="hidden sm:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-amberbrand-500 hover:bg-amberbrand-600 text-white shadow-md items-center justify-center transition active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-900"
        >
          <ChevronRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
