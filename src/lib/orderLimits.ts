import { getTimestampMs } from './format';
import type { CartItem, Order, OrderStatus } from '../types';

/**
 * Tuneable client-side order rate limiting & duplicate product detection rules.
 */
export const ORDER_COOLDOWN_MS = 2 * 60 * 1000; // 2 minutes between orders
export const MAX_ORDERS_PER_24H = 5; // Max non-cancelled orders per 24 hours
export const DUPLICATE_PRODUCT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const DAY_MS = 24 * 60 * 60 * 1000;
const RUNNING_STATUSES = new Set<OrderStatus>(['Pending', 'Confirmed', 'Shipped']);
const LAST_ORDER_KEY_PREFIX = 'hdk_last_order_ts_';

export interface DuplicateProductMatch {
  productId: string;
  productName: string;
  orderId: string;
  status: OrderStatus;
}

export interface OrderLimitCheckResult {
  rateLimited: boolean;
  reason: 'cooldown' | 'daily_cap' | null;
  waitSeconds: number;
  ordersLast24h: number;
  dailyLimit: number;
  exempt: boolean;
  duplicates: DuplicateProductMatch[];
}

export interface OrderLimitOptions {
  exempt?: boolean;
  dailyLimit?: number;
}

export function recordLocalOrderTimestamp(userId: string, tsMs = Date.now()): void {
  try {
    window.localStorage.setItem(`${LAST_ORDER_KEY_PREFIX}${userId}`, String(tsMs));
  } catch {
    // Ignore storage errors
  }
}

function readLocalOrderTimestamp(userId: string): number {
  try {
    const raw = window.localStorage.getItem(`${LAST_ORDER_KEY_PREFIX}${userId}`);
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

export function checkOrderLimits(
  userId: string,
  existingOrders: Order[],
  cartItems: CartItem[],
  nowMs = Date.now(),
  options?: OrderLimitOptions,
): OrderLimitCheckResult {
  const exempt = Boolean(options?.exempt);
  const dailyLimit =
    typeof options?.dailyLimit === 'number' &&
    Number.isFinite(options.dailyLimit) &&
    options.dailyLimit >= 1
      ? Math.floor(options.dailyLimit)
      : MAX_ORDERS_PER_24H;

  const nonCancelled = existingOrders.filter((o) => o.status !== 'Cancelled');

  // 1. Cooldown check (most recent order in Firestore or localStorage)
  let latestOrderMs = readLocalOrderTimestamp(userId);
  for (const order of nonCancelled) {
    const ms = getTimestampMs(order.createdAt);
    if (ms > latestOrderMs) latestOrderMs = ms;
  }
  const elapsed = latestOrderMs > 0 ? nowMs - latestOrderMs : Infinity;
  const cooldownWaitSeconds =
    !exempt && elapsed < ORDER_COOLDOWN_MS
      ? Math.ceil((ORDER_COOLDOWN_MS - elapsed) / 1000)
      : 0;

  // 2. Daily cap check (non-cancelled orders in last 24h)
  const ordersLast24h = nonCancelled.filter((o) => {
    const ms = getTimestampMs(o.createdAt);
    return ms > 0 && nowMs - ms <= DAY_MS;
  }).length;

  // 3. Duplicate same-product check (any running order, or ordered within last 7 days)
  const cartProductIds = new Set(cartItems.map((i) => i.productId));
  const seenMatches = new Set<string>();
  const duplicates: DuplicateProductMatch[] = [];

  for (const order of nonCancelled) {
    const ms = getTimestampMs(order.createdAt);
    const isRunning = RUNNING_STATUSES.has(order.status);
    const isRecent = ms > 0 && nowMs - ms <= DUPLICATE_PRODUCT_WINDOW_MS;
    if (!isRunning && !isRecent) continue;

    for (const item of order.items) {
      if (!cartProductIds.has(item.productId)) continue;
      if (seenMatches.has(item.productId)) continue;
      seenMatches.add(item.productId);
      duplicates.push({
        productId: item.productId,
        productName: item.name,
        orderId: order.orderId,
        status: order.status,
      });
    }
  }

  if (exempt) {
    return {
      rateLimited: false,
      reason: null,
      waitSeconds: 0,
      ordersLast24h,
      dailyLimit,
      exempt: true,
      duplicates,
    };
  }

  if (cooldownWaitSeconds > 0) {
    return {
      rateLimited: true,
      reason: 'cooldown',
      waitSeconds: cooldownWaitSeconds,
      ordersLast24h,
      dailyLimit,
      exempt: false,
      duplicates,
    };
  }

  if (ordersLast24h >= dailyLimit) {
    return {
      rateLimited: true,
      reason: 'daily_cap',
      waitSeconds: 0,
      ordersLast24h,
      dailyLimit,
      exempt: false,
      duplicates,
    };
  }

  return {
    rateLimited: false,
    reason: null,
    waitSeconds: 0,
    ordersLast24h,
    dailyLimit,
    exempt: false,
    duplicates,
  };
}
