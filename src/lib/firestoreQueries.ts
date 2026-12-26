import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured, requireFirebase } from './firebase';
import { ENABLE_DUMMY_DATA } from '../config/dummyData';
import {
  FALLBACK_BANNERS,
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  FALLBACK_REVIEWS,
  SEED_BANNERS,
  SEED_CATEGORIES,
  SEED_PRODUCTS,
} from './seedData';
import type {
  Banner,
  Category,
  Order,
  OrderStatus,
  OrderStatusHistoryItem,
  Product,
  ProductRatingSummary,
  ProductReview,
  UserProfile,
  UserRole,
} from '../types';
import { getTimestampMs } from './format';

export interface CatalogData {
  categories: Category[];
  products: Product[];
  banners: Banner[];
  usingFallback: boolean;
}

export async function fetchCategories(): Promise<Category[]> {
  if (!isFirebaseConfigured || !db) {
    return ENABLE_DUMMY_DATA ? FALLBACK_CATEGORIES : [];
  }
  const q = query(collection(db, 'categories'), orderBy('order', 'asc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Category, 'id'>),
  }));
}

export async function fetchProducts(): Promise<Product[]> {
  if (!isFirebaseConfigured || !db) {
    return ENABLE_DUMMY_DATA ? FALLBACK_PRODUCTS : [];
  }
  const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Product, 'id'>),
  }));
}

export async function fetchProductById(id: string): Promise<Product | null> {
  if (ENABLE_DUMMY_DATA && id.startsWith('dummy-')) {
    return FALLBACK_PRODUCTS.find((p) => p.id === id) ?? null;
  }
  if (!isFirebaseConfigured || !db) {
    return ENABLE_DUMMY_DATA
      ? FALLBACK_PRODUCTS.find((p) => p.id === id) ?? null
      : null;
  }
  const snap = await getDoc(doc(db, 'products', id));
  if (!snap.exists()) return null;
  return {
    id: snap.id,
    ...(snap.data() as Omit<Product, 'id'>),
  };
}

export async function fetchBanners(): Promise<Banner[]> {
  if (!isFirebaseConfigured || !db) {
    return ENABLE_DUMMY_DATA ? FALLBACK_BANNERS : [];
  }
  const q = query(collection(db, 'banners'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Banner, 'id'>),
  }));
}

export async function fetchCatalogData(): Promise<CatalogData> {
  if (!isFirebaseConfigured || !db) {
    return {
      categories: ENABLE_DUMMY_DATA ? FALLBACK_CATEGORIES : [],
      products: ENABLE_DUMMY_DATA ? FALLBACK_PRODUCTS : [],
      banners: ENABLE_DUMMY_DATA ? FALLBACK_BANNERS : [],
      usingFallback: true,
    };
  }
  const [liveCategories, liveProducts, liveBanners] = await Promise.all([
    fetchCategories(),
    fetchProducts(),
    fetchBanners(),
  ]);

  if (!ENABLE_DUMMY_DATA) {
    return {
      categories: liveCategories,
      products: liveProducts,
      banners: liveBanners,
      usingFallback: false,
    };
  }

  // Merge live Firestore data first, then append dummy items without name collisions
  const liveCatNames = new Set(liveCategories.map((c) => c.name));
  const mergedCategories = [
    ...liveCategories,
    ...FALLBACK_CATEGORIES.filter((c) => !liveCatNames.has(c.name)),
  ];

  const liveProdNames = new Set(liveProducts.map((p) => p.name));
  const mergedProducts = [
    ...liveProducts,
    ...FALLBACK_PRODUCTS.filter((p) => !liveProdNames.has(p.name)),
  ];

  const liveBannerTitles = new Set(liveBanners.map((b) => b.title));
  const mergedBanners = [
    ...liveBanners,
    ...FALLBACK_BANNERS.filter((b) => !liveBannerTitles.has(b.title)),
  ];

  return {
    categories: mergedCategories,
    products: mergedProducts,
    banners: mergedBanners,
    usingFallback: false,
  };
}

export async function createCategory(
  data: Omit<Category, 'id'>,
): Promise<string> {
  const { db: firestore } = requireFirebase();
  const payload: Record<string, unknown> = {
    name: data.name,
    label: data.label,
    bgColor: data.bgColor ?? 'bg-emerald-50',
    icon: data.icon,
    order: data.order,
    active: data.active,
    enableColorOption: Boolean(data.enableColorOption),
    enableSizeOption: Boolean(data.enableSizeOption),
  };
  const ref = await addDoc(collection(firestore, 'categories'), payload);
  return ref.id;
}

export async function updateCategory(
  id: string,
  data: Partial<Omit<Category, 'id'>>,
): Promise<void> {
  const { db: firestore } = requireFirebase();
  await updateDoc(doc(firestore, 'categories', id), data);
}

export async function deleteCategory(id: string): Promise<void> {
  const { db: firestore } = requireFirebase();
  await deleteDoc(doc(firestore, 'categories', id));
}

function buildProductPayload(
  data: Omit<Product, 'id' | 'createdAt'>,
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    name: data.name,
    category: data.category,
    price: data.price,
    oldPrice: data.oldPrice ?? 0,
    stock: data.stock,
    description: data.description,
    imageUrl: data.imageUrl,
  };
  if (data.imageUrls && data.imageUrls.length > 0) {
    payload.imageUrls = data.imageUrls;
  } else {
    payload.imageUrls = [];
  }
  payload.youtubeUrl = (data.youtubeUrl ?? '').trim();
  payload.colors = data.colors ?? [];
  payload.sizes = data.sizes ?? [];
  return payload;
}

export async function createProduct(
  data: Omit<Product, 'id' | 'createdAt'>,
): Promise<string> {
  const { db: firestore } = requireFirebase();
  const payload = {
    ...buildProductPayload(data),
    createdAt: serverTimestamp(),
  };
  const ref = await addDoc(collection(firestore, 'products'), payload);
  return ref.id;
}

export async function updateProduct(
  id: string,
  data: Omit<Product, 'id' | 'createdAt'>,
): Promise<void> {
  const { db: firestore } = requireFirebase();
  await updateDoc(doc(firestore, 'products', id), buildProductPayload(data));
}

export async function deleteProduct(id: string): Promise<void> {
  const { db: firestore } = requireFirebase();
  await deleteDoc(doc(firestore, 'products', id));
}

export async function createBanner(
  data: Omit<Banner, 'id' | 'createdAt'>,
): Promise<string> {
  const { db: firestore } = requireFirebase();
  const ref = await addDoc(collection(firestore, 'banners'), {
    type: data.type,
    title: data.title,
    subtitle: data.subtitle,
    imageUrl: data.imageUrl,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateBanner(
  id: string,
  data: Partial<Omit<Banner, 'id' | 'createdAt'>>,
): Promise<void> {
  const { db: firestore } = requireFirebase();
  await updateDoc(doc(firestore, 'banners', id), data);
}

export async function deleteBanner(id: string): Promise<void> {
  const { db: firestore } = requireFirebase();
  await deleteDoc(doc(firestore, 'banners', id));
}

export async function createOrder(
  data: Omit<Order, 'id' | 'createdAt' | 'status' | 'statusHistory'>,
): Promise<string> {
  const { db: firestore } = requireFirebase();
  const initialHistory: OrderStatusHistoryItem[] = [
    {
      status: 'Pending',
      at: Timestamp.now(),
      note: 'অর্ডার গ্রহণ করা হয়েছে',
    },
  ];
  const cleanItems = data.items.map((item) => ({
    productId: item.productId,
    name: item.name,
    price: item.price,
    qty: item.qty,
    imageUrl: item.imageUrl,
    ...(item.selectedColor ? { selectedColor: item.selectedColor } : {}),
    ...(item.selectedSize ? { selectedSize: item.selectedSize } : {}),
  }));
  const payload: Record<string, unknown> = {
    orderId: data.orderId,
    userId: data.userId,
    customerName: data.customerName,
    customerPhone: data.customerPhone,
    customerAddress: data.customerAddress,
    deliveryArea: data.deliveryArea,
    deliveryCharge: data.deliveryCharge,
    items: cleanItems,
    totalAmount: data.totalAmount,
    status: 'Pending' as OrderStatus,
    statusHistory: initialHistory,
    createdAt: serverTimestamp(),
  };
  if (data.trackingNumber) {
    payload.trackingNumber = data.trackingNumber;
  }
  const ref = await addDoc(collection(firestore, 'orders'), payload);
  return ref.id;
}

export async function fetchUserOrders(userId: string): Promise<Order[]> {
  const { db: firestore } = requireFirebase();
  const q = query(collection(firestore, 'orders'), where('userId', '==', userId));
  const snap = await getDocs(q);
  const orders = snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Order, 'id'>),
  }));
  return orders.sort(
    (a, b) => getTimestampMs(b.createdAt) - getTimestampMs(a.createdAt),
  );
}

export async function fetchAllOrders(): Promise<Order[]> {
  const { db: firestore } = requireFirebase();
  const q = query(collection(firestore, 'orders'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Order, 'id'>),
  }));
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  options?: {
    note?: string;
    courierNote?: string;
    existingHistory?: OrderStatusHistoryItem[];
  },
): Promise<void> {
  const { db: firestore } = requireFirebase();
  const historyEntry: OrderStatusHistoryItem = {
    status,
    at: Timestamp.now(),
    ...(options?.note?.trim() ? { note: options.note.trim() } : {}),
  };
  const nextHistory = [...(options?.existingHistory ?? []), historyEntry].slice(-30);
  const payload: Record<string, unknown> = {
    status,
    statusHistory: nextHistory,
  };
  if (options?.courierNote !== undefined) {
    payload.courierNote = options.courierNote.trim().slice(0, 300);
  }
  await updateDoc(doc(firestore, 'orders', id), payload);
}

export async function deleteOrder(id: string): Promise<void> {
  const { db: firestore } = requireFirebase();
  await deleteDoc(doc(firestore, 'orders', id));
}

export async function fetchProductReviews(productId: string): Promise<ProductReview[]> {
  const dummyList = ENABLE_DUMMY_DATA
    ? FALLBACK_REVIEWS.filter((r) => r.productId === productId)
    : [];

  if (!isFirebaseConfigured || !db) {
    return dummyList.sort(
      (a, b) => getTimestampMs(b.createdAt) - getTimestampMs(a.createdAt),
    );
  }
  try {
    const q = query(collection(db, 'reviews'), where('productId', '==', productId));
    const snap = await getDocs(q);
    const liveList = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ProductReview, 'id'>),
    }));
    return [...liveList, ...dummyList].sort(
      (a, b) => getTimestampMs(b.createdAt) - getTimestampMs(a.createdAt),
    );
  } catch {
    return dummyList.sort(
      (a, b) => getTimestampMs(b.createdAt) - getTimestampMs(a.createdAt),
    );
  }
}

export async function fetchAllReviewsSummary(): Promise<Record<string, ProductRatingSummary>> {
  const agg: Record<string, { sum: number; count: number }> = {};

  if (ENABLE_DUMMY_DATA) {
    for (const r of FALLBACK_REVIEWS) {
      if (!agg[r.productId]) {
        agg[r.productId] = { sum: 0, count: 0 };
      }
      agg[r.productId].sum += r.rating;
      agg[r.productId].count += 1;
    }
  }

  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, 'reviews'));
      for (const d of snap.docs) {
        const data = d.data() as Partial<ProductReview>;
        if (!data.productId || typeof data.rating !== 'number') continue;
        if (!agg[data.productId]) {
          agg[data.productId] = { sum: 0, count: 0 };
        }
        agg[data.productId].sum += data.rating;
        agg[data.productId].count += 1;
      }
    } catch {
      // Fall back to already accumulated dummy ratings if enabled
    }
  }

  const result: Record<string, ProductRatingSummary> = {};
  for (const [productId, { sum, count }] of Object.entries(agg)) {
    result[productId] = { avg: sum / count, count };
  }
  return result;
}

export async function createProductReview(data: {
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
}): Promise<string> {
  const { db: firestore } = requireFirebase();
  const ref = await addDoc(collection(firestore, 'reviews'), {
    productId: data.productId,
    userId: data.userId,
    userName: data.userName.trim().slice(0, 120) || 'Customer',
    rating: Math.min(5, Math.max(1, Math.round(data.rating))),
    comment: data.comment.trim().slice(0, 1000),
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function deleteProductReview(reviewId: string): Promise<void> {
  const { db: firestore } = requireFirebase();
  await deleteDoc(doc(firestore, 'reviews', reviewId));
}

export async function fetchAllUsers(): Promise<UserProfile[]> {
  const { db: firestore } = requireFirebase();
  const snap = await getDocs(collection(firestore, 'users'));
  const list = snap.docs.map((d) => {
    const data = d.data() as Partial<UserProfile>;
    return {
      uid: data.uid || d.id,
      name: data.name || 'Customer',
      email: data.email || '',
      role: data.role || 'customer',
      phone: data.phone || '',
      address: data.address || '',
      ...data,
    } as UserProfile;
  });
  return list.sort((a, b) => getTimestampMs(b.createdAt) - getTimestampMs(a.createdAt));
}

export async function updateUserBanStatus(
  uid: string,
  banned: boolean,
  banReason = '',
): Promise<void> {
  const { db: firestore } = requireFirebase();
  await updateDoc(doc(firestore, 'users', uid), {
    banned,
    banReason: banned ? banReason.trim().slice(0, 300) : '',
  });
}

export async function updateUserOrderLimit(
  uid: string,
  data: { orderLimitExempt: boolean; dailyOrderLimit?: number },
): Promise<void> {
  const { db: firestore } = requireFirebase();
  const payload: Record<string, unknown> = {
    orderLimitExempt: data.orderLimitExempt,
    dailyOrderLimit:
      !data.orderLimitExempt &&
      typeof data.dailyOrderLimit === 'number' &&
      Number.isFinite(data.dailyOrderLimit) &&
      data.dailyOrderLimit >= 1
        ? Math.min(1000, Math.floor(data.dailyOrderLimit))
        : deleteField(),
  };
  await updateDoc(doc(firestore, 'users', uid), payload);
}

export async function deleteUserProfileDoc(uid: string): Promise<void> {
  const { db: firestore } = requireFirebase();
  await deleteDoc(doc(firestore, 'users', uid));
}

export async function fetchAdminUsers(): Promise<UserProfile[]> {
  const { db: firestore } = requireFirebase();
  const q = query(collection(firestore, 'users'), where('role', '==', 'admin'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as UserProfile);
}

export async function findUserByEmail(email: string): Promise<UserProfile | null> {
  const { db: firestore } = requireFirebase();
  const normalized = email.trim().toLowerCase();
  const q = query(collection(firestore, 'users'), where('email', '==', normalized));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return snap.docs[0].data() as UserProfile;
}

export async function updateUserRole(uid: string, role: UserRole): Promise<void> {
  const { db: firestore } = requireFirebase();
  await updateDoc(doc(firestore, 'users', uid), { role });
}

export async function seedInitialCategories(): Promise<void> {
  for (const cat of SEED_CATEGORIES) {
    await createCategory(cat);
  }
}

export async function seedInitialProducts(): Promise<void> {
  for (const prod of SEED_PRODUCTS) {
    await createProduct(prod);
  }
}

export async function seedInitialBanners(): Promise<void> {
  for (const banner of SEED_BANNERS) {
    await createBanner(banner);
  }
}
