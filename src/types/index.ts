import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'customer' | 'admin';

export type DeliveryArea = 'Inside Dhaka' | 'Outside Dhaka';
export type DeliveryCharge = 60 | 120;

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type BannerType = 'main' | 'side';

export interface ProductColorOption {
  name: string;
  hex?: string;
  imageUrl?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
  imageUrl: string;
  selectedColor?: string;
  selectedSize?: string;
}

export type WishlistItem = string;

export interface CustomerAddress {
  recipientName?: string;
  phone?: string;
  street: string;
  area?: string;
  district?: string;
  postalCode?: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  username?: string;
  email: string;
  role: UserRole;
  phone: string;
  altPhone?: string;
  address: string;
  homeAddress?: CustomerAddress;
  billingAddress?: CustomerAddress;
  billingSameAsHome?: boolean;
  defaultDeliveryArea?: DeliveryArea;
  banned?: boolean;
  banReason?: string;
  orderLimitExempt?: boolean;
  dailyOrderLimit?: number;
  cart?: CartItem[];
  wishlist?: WishlistItem[];
  createdAt?: Timestamp | Date | string;
}

export interface Category {
  id: string;
  name: string;
  label: string;
  bgColor?: string;
  icon: string;
  order: number;
  active: boolean;
  enableColorOption?: boolean;
  enableSizeOption?: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number; // Offer price (current payable price)
  oldPrice?: number; // Regular/selling price (crossed out when > price)
  stock: number;
  description: string;
  imageUrl: string; // Primary cover image
  imageUrls?: string[]; // Additional gallery images
  youtubeUrl?: string; // Optional YouTube video link
  colors?: ProductColorOption[];
  sizes?: string[];
  createdAt?: Timestamp | Date | string;
}

export interface ProductReview {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt?: Timestamp | Date | string;
}

export interface ProductRatingSummary {
  avg: number;
  count: number;
}

export interface Banner {
  id: string;
  type: BannerType;
  title: string;
  subtitle: string;
  imageUrl: string;
  createdAt?: Timestamp | Date | string;
}

export interface OrderStatusHistoryItem {
  status: OrderStatus;
  at: Timestamp | Date | string;
  note?: string;
}

export interface Order {
  id: string;
  orderId: string;
  trackingNumber?: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  deliveryArea: DeliveryArea;
  deliveryCharge: DeliveryCharge;
  items: CartItem[];
  totalAmount: number;
  status: OrderStatus;
  statusHistory?: OrderStatusHistoryItem[];
  courierNote?: string;
  createdAt?: Timestamp | Date | string;
}

export function getCartItemKey(
  item: Pick<CartItem, 'productId' | 'selectedColor' | 'selectedSize'>,
): string {
  const color = (item.selectedColor ?? '').trim().toLowerCase();
  const size = (item.selectedSize ?? '').trim().toLowerCase();
  return `${item.productId}__${color}__${size}`;
}

export const DELIVERY_CHARGES: Record<DeliveryArea, DeliveryCharge> = {
  'Inside Dhaka': 60,
  'Outside Dhaka': 120,
};

export const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  Pending: 'পেন্ডিং',
  Confirmed: 'কনফার্মড',
  Shipped: 'শিপড',
  Delivered: 'ডেলিভারড',
  Cancelled: 'বাতিল',
};
