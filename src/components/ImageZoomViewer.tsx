import { useEffect, useState, type MouseEvent } from 'react';
import { X, ZoomIn } from 'lucide-react';
import { PLACEHOLDER_PRODUCT_IMAGE } from '../lib/format';

interface ImageZoomViewerProps {
  src: string;
  alt: string;
  badgeText?: string;
}

export function ImageZoomViewer({ src, alt, badgeText }: ImageZoomViewerProps) {
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxOpen]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  };

  const safeSrc = src || PLACEHOLDER_PRODUCT_IMAGE;

  return (
    <>
      <div
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={handleMouseMove}
        onClick={() => setLightboxOpen(true)}
        role="button"
        tabIndex={0}
        aria-label={`${alt} — বড় করে দেখতে ক্লিক করুন`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setLightboxOpen(true);
          }
        }}
        className="relative w-full aspect-square bg-gray-100 rounded-2xl overflow-hidden border border-gray-200 cursor-zoom-in select-none group"
      >
        <img
          src={safeSrc}
          alt={alt}
          onError={(e) => {
            e.currentTarget.src = PLACEHOLDER_PRODUCT_IMAGE;
          }}
          style={
            zoomed
              ? {
                  transformOrigin: `${origin.x}% ${origin.y}%`,
                  transform: 'scale(2.15)',
                }
              : {
                  transformOrigin: 'center center',
                  transform: 'scale(1)',
                }
          }
          className="w-full h-full object-cover transition-transform duration-150 ease-out"
        />

        {badgeText && (
          <span className="absolute top-3 left-3 bg-amberbrand-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow tabular-nums pointer-events-none">
            {badgeText}
          </span>
        )}

        <span
          aria-hidden="true"
          className={`absolute bottom-3 right-3 bg-forest-950/75 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-full flex items-center gap-1.5 transition-opacity pointer-events-none ${
            zoomed ? 'opacity-0' : 'opacity-90'
          }`}
        >
          <ZoomIn className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">হোভার করে জুম করুন</span>
          <span className="sm:hidden">ট্যাপ করে দেখুন</span>
        </span>
      </div>

      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="বন্ধ করুন"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
          <img
            src={safeSrc}
            alt={alt}
            onClick={(e) => e.stopPropagation()}
            onError={(e) => {
              e.currentTarget.src = PLACEHOLDER_PRODUCT_IMAGE;
            }}
            className="max-w-full max-h-[88dvh] object-contain rounded-xl shadow-2xl"
          />
        </div>
      )}
    </>
  );
}
