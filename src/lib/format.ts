import { Timestamp } from 'firebase/firestore';
import type { CustomerAddress, Product } from '../types';

export const PLACEHOLDER_PRODUCT_IMAGE =
  'https://placehold.co/600x600/0F422D/FBBF24?text=HDK+Gadget';
export const PLACEHOLDER_BANNER_IMAGE =
  'https://placehold.co/960x480/072A1C/FBBF24?text=HDK+E-Shop+Gadgets';
export const PLACEHOLDER_SIDE_BANNER_IMAGE =
  'https://placehold.co/480x480/0B2E1E/F59E0B?text=Gaming+Combo';

export function formatBDT(amount: number, decimals = 0): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (decimals > 0) {
    return `৳${safe.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;
  }
  return `৳${Math.round(safe).toLocaleString('en-US')}`;
}

export function getDiscountPercent(price: number, oldPrice?: number): number {
  if (!oldPrice || oldPrice <= price || oldPrice <= 0) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function formatOrderDate(value: Timestamp | Date | string | undefined): string {
  if (!value) return '—';
  let date: Date;
  if (value instanceof Timestamp) {
    date = value.toDate();
  } else if (value instanceof Date) {
    date = value;
  } else {
    date = new Date(value);
  }
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('bn-BD', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getTimestampMs(value: Timestamp | Date | string | undefined): number {
  if (!value) return 0;
  if (value instanceof Timestamp) return value.toMillis();
  if (value instanceof Date) return value.getTime();
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

const TRACKING_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function randomFromAlphabet(length: number, alphabet: string): string {
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

export function generateOrderCode(): string {
  const digits = randomFromAlphabet(6, '0123456789');
  return `HDK-${digits}`;
}

export function generateTrackingNumber(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const suffix = randomFromAlphabet(6, TRACKING_ALPHABET);
  return `HDK-${yy}${mm}${dd}-${suffix}`;
}

export function extractYouTubeVideoId(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return /^[a-zA-Z0-9_-]{6,15}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const v = parsed.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{6,15}$/.test(v)) return v;
      const parts = parsed.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live');
      if (markerIdx >= 0 && parts[markerIdx + 1]) {
        const id = parts[markerIdx + 1];
        return /^[a-zA-Z0-9_-]{6,15}$/.test(id) ? id : null;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function getProductGallery(product: Product): string[] {
  const list: string[] = [];
  const pushUnique = (u?: string) => {
    const clean = u?.trim();
    if (!clean) return;
    if (!list.includes(clean)) list.push(clean);
  };
  pushUnique(product.imageUrl);
  for (const url of product.imageUrls ?? []) {
    pushUnique(url);
  }
  for (const color of product.colors ?? []) {
    pushUnique(color.imageUrl);
  }
  if (list.length === 0) {
    list.push(PLACEHOLDER_PRODUCT_IMAGE);
  }
  return list;
}

export function isProductVariantRequired(product: Product): boolean {
  return Boolean(
    (product.colors && product.colors.length > 0) ||
      (product.sizes && product.sizes.length > 0),
  );
}

export function formatCustomerAddress(addr?: CustomerAddress): string {
  if (!addr) return '';
  return [addr.street, addr.area, addr.district, addr.postalCode]
    .map((part) => (part ?? '').trim())
    .filter(Boolean)
    .join(', ');
}
