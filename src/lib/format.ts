import { Timestamp } from 'firebase/firestore';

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

export function generateOrderCode(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const timeSuffix = String(Date.now()).slice(-2);
  return `HDK-${randomDigits}${timeSuffix}`;
}
