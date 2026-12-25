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

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
  imageUrl: string;
}

export type WishlistItem = string;

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  address: string;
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
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  stock: number;
  description: string;
  imageUrl: string;
  createdAt?: Timestamp | Date | string;
}

export interface Banner {
  id: string;
  type: BannerType;
  title: string;
  subtitle: string;
  imageUrl: string;
  createdAt?: Timestamp | Date | string;
}

export interface Order {
  id: string;
  orderId: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  deliveryArea: DeliveryArea;
  deliveryCharge: DeliveryCharge;
  items: CartItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt?: Timestamp | Date | string;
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
