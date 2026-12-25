import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured, requireFirebase } from './firebase';
import {
  FALLBACK_BANNERS,
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  SEED_BANNERS,
  SEED_CATEGORIES,
  SEED_PRODUCTS,
} from './seedData';
import type {
  Banner,
  Category,
  Order,
  OrderStatus,
  Product,
  UserProfile,
  UserRole,
} from '../types';

export interface CatalogData {
  categories: Category[];
  products: Product[];
  banners: Banner[];
  usingFallback: boolean;
}

export async function fetchCategories(): Promise<Category[]> {
  if (!isFirebaseConfigured || !db) return FALLBACK_CATEGORIES;
  const q = query(collection(db, 'categories'), orderBy('order', 'asc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Category, 'id'>),
  }));
}

export async function fetchProducts(): Promise<Product[]> {
  if (!isFirebaseConfigured || !db) return FALLBACK_PRODUCTS;
  const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Product, 'id'>),
  }));
}

export async function fetchBanners(): Promise<Banner[]> {
  if (!isFirebaseConfigured || !db) return FALLBACK_BANNERS;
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
      categories: FALLBACK_CATEGORIES,
      products: FALLBACK_PRODUCTS,
      banners: FALLBACK_BANNERS,
      usingFallback: true,
    };
  }
  const [categories, products, banners] = await Promise.all([
    fetchCategories(),
    fetchProducts(),
    fetchBanners(),
  ]);
  return {
    categories,
    products,
    banners,
    usingFallback: false,
  };
}

export async function createCategory(
  data: Omit<Category, 'id'>,
): Promise<string> {
  const { db: firestore } = requireFirebase();
  const ref = await addDoc(collection(firestore, 'categories'), data);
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

export async function createProduct(
  data: Omit<Product, 'id' | 'createdAt'>,
): Promise<string> {
  const { db: firestore } = requireFirebase();
  const payload = {
    name: data.name,
    category: data.category,
    price: data.price,
    oldPrice: data.oldPrice ?? 0,
    stock: data.stock,
    description: data.description,
    imageUrl: data.imageUrl,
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
  await updateDoc(doc(firestore, 'products', id), {
    name: data.name,
    category: data.category,
    price: data.price,
    oldPrice: data.oldPrice ?? 0,
    stock: data.stock,
    description: data.description,
    imageUrl: data.imageUrl,
  });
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

export async function deleteBanner(id: string): Promise<void> {
  const { db: firestore } = requireFirebase();
  await deleteDoc(doc(firestore, 'banners', id));
}

export async function createOrder(
  data: Omit<Order, 'id' | 'createdAt' | 'status'>,
): Promise<string> {
  const { db: firestore } = requireFirebase();
  const ref = await addDoc(collection(firestore, 'orders'), {
    orderId: data.orderId,
    userId: data.userId,
    customerName: data.customerName,
    customerPhone: data.customerPhone,
    customerAddress: data.customerAddress,
    deliveryArea: data.deliveryArea,
    deliveryCharge: data.deliveryCharge,
    items: data.items,
    totalAmount: data.totalAmount,
    status: 'Pending' as OrderStatus,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function fetchUserOrders(userId: string): Promise<Order[]> {
  const { db: firestore } = requireFirebase();
  const q = query(
    collection(firestore, 'orders'),
    where('userId', '==', userId),
  );
  const snap = await getDocs(q);
  const orders = snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Order, 'id'>),
  }));
  return orders.sort((a, b) => {
    const aTime =
      a.createdAt && typeof a.createdAt === 'object' && 'toMillis' in a.createdAt
        ? a.createdAt.toMillis()
        : 0;
    const bTime =
      b.createdAt && typeof b.createdAt === 'object' && 'toMillis' in b.createdAt
        ? b.createdAt.toMillis()
        : 0;
    return bTime - aTime;
  });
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
): Promise<void> {
  const { db: firestore } = requireFirebase();
  await updateDoc(doc(firestore, 'orders', id), { status });
}

export async function deleteOrder(id: string): Promise<void> {
  const { db: firestore } = requireFirebase();
  await deleteDoc(doc(firestore, 'orders', id));
}

export async function fetchAdminUsers(): Promise<UserProfile[]> {
  const { db: firestore } = requireFirebase();
  const q = query(collection(firestore, 'users'), where('role', '==', 'admin'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as UserProfile);
}

export async function findUserByEmail(
  email: string,
): Promise<UserProfile | null> {
  const { db: firestore } = requireFirebase();
  const normalized = email.trim().toLowerCase();
  const q = query(collection(firestore, 'users'), where('email', '==', normalized));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return snap.docs[0].data() as UserProfile;
}

export async function updateUserRole(
  uid: string,
  role: UserRole,
): Promise<void> {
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
