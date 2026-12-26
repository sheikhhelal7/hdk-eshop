import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { useAuth } from './AuthContext';
import { getCartItemKey, type CartItem } from '../types';

const GUEST_CART_KEY = 'hdk_cart_guest_v1';

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  addItem: (item: CartItem) => void;
  updateQty: (cartKeyOrProductId: string, qty: number) => void;
  removeItem: (cartKeyOrProductId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readGuestCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (i): i is CartItem =>
          Boolean(i) &&
          typeof i === 'object' &&
          typeof (i as CartItem).productId === 'string' &&
          typeof (i as CartItem).name === 'string' &&
          typeof (i as CartItem).price === 'number' &&
          typeof (i as CartItem).qty === 'number' &&
          typeof (i as CartItem).imageUrl === 'string',
      )
      .map((i) => ({
        productId: i.productId,
        name: i.name,
        price: i.price,
        qty: i.qty,
        imageUrl: i.imageUrl,
        ...(typeof i.selectedColor === 'string' && i.selectedColor.trim()
          ? { selectedColor: i.selectedColor.trim() }
          : {}),
        ...(typeof i.selectedSize === 'string' && i.selectedSize.trim()
          ? { selectedSize: i.selectedSize.trim() }
          : {}),
      }));
  } catch {
    return [];
  }
}

function writeGuestCart(items: CartItem[]): void {
  try {
    window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

function mergeCartItems(base: CartItem[], incoming: CartItem[]): CartItem[] {
  const map = new Map<string, CartItem>();
  for (const item of base) {
    map.set(getCartItemKey(item), { ...item });
  }
  for (const item of incoming) {
    const key = getCartItemKey(item);
    const existing = map.get(key);
    if (existing) {
      map.set(key, {
        ...existing,
        qty: Math.min(99, existing.qty + item.qty),
        price: item.price,
        name: item.name,
        imageUrl: item.imageUrl,
        selectedColor: item.selectedColor,
        selectedSize: item.selectedSize,
      });
    } else {
      map.set(key, { ...item, qty: Math.min(99, Math.max(1, item.qty)) });
    }
  }
  return Array.from(map.values());
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, profile, loading: authLoading } = useAuth();
  const [items, setItems] = useState<CartItem[]>(() => readGuestCart());
  const syncedUidRef = useRef<string | null>(null);

  const persist = useCallback(
    (next: CartItem[]) => {
      if (user && profile && isFirebaseConfigured && db) {
        updateDoc(doc(db, 'users', user.uid), { cart: next }).catch(() => {
          // Non-fatal sync error; state remains consistent locally
        });
      } else {
        writeGuestCart(next);
      }
    },
    [user, profile],
  );

  useEffect(() => {
    if (authLoading) return;

    if (!user || !isFirebaseConfigured || !db) {
      syncedUidRef.current = null;
      setItems(readGuestCart());
      return;
    }

    // Wait until AuthContext creates/loads users/{uid} before syncing cart
    if (!profile || profile.uid !== user.uid) return;

    if (syncedUidRef.current === user.uid) return;
    syncedUidRef.current = user.uid;

    const uid = user.uid;
    const firestore = db;
    const guestItems = readGuestCart();

    (async () => {
      try {
        const snap = await getDoc(doc(firestore, 'users', uid));
        const remoteCart =
          snap.exists() && Array.isArray(snap.data().cart)
            ? (snap.data().cart as CartItem[])
            : [];
        const merged =
          guestItems.length > 0 ? mergeCartItems(remoteCart, guestItems) : remoteCart;
        setItems(merged);
        if (guestItems.length > 0) {
          await updateDoc(doc(firestore, 'users', uid), { cart: merged });
          window.localStorage.removeItem(GUEST_CART_KEY);
        }
      } catch {
        setItems(guestItems);
      }
    })();
  }, [user, profile, authLoading]);

  const addItem = useCallback(
    (incoming: CartItem) => {
      setItems((prev) => {
        const next = mergeCartItems(prev, [incoming]);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const updateQty = useCallback(
    (cartKeyOrProductId: string, qty: number) => {
      setItems((prev) => {
        const matches = (item: CartItem) =>
          getCartItemKey(item) === cartKeyOrProductId ||
          item.productId === cartKeyOrProductId;
        const next =
          qty <= 0
            ? prev.filter((item) => !matches(item))
            : prev.map((item) =>
                matches(item) ? { ...item, qty: Math.min(99, qty) } : item,
              );
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const removeItem = useCallback(
    (cartKeyOrProductId: string) => {
      setItems((prev) => {
        const next = prev.filter(
          (item) =>
            getCartItemKey(item) !== cartKeyOrProductId &&
            item.productId !== cartKeyOrProductId,
        );
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const clearCart = useCallback(() => {
    setItems([]);
    persist([]);
  }, [persist]);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items],
  );
  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.qty, 0),
    [items],
  );

  return (
    <CartContext.Provider
      value={{ items, totalItems, subtotal, addItem, updateQty, removeItem, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
