import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { useAuth } from './AuthContext';
import type { WishlistItem } from '../types';

const GUEST_WISHLIST_KEY = 'hdk_wishlist_guest_v1';

interface WishlistContextValue {
  items: WishlistItem[];
  has: (productId: string) => boolean;
  toggle: (productId: string) => boolean;
  remove: (productId: string) => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

function readGuestWishlist(): WishlistItem[] {
  try {
    const raw = window.localStorage.getItem(GUEST_WISHLIST_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

function writeGuestWishlist(items: WishlistItem[]): void {
  try {
    window.localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user, profile, loading: authLoading } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>(() => readGuestWishlist());
  const syncedUidRef = useRef<string | null>(null);

  const persist = useCallback(
    (next: WishlistItem[]) => {
      if (user && profile && isFirebaseConfigured && db) {
        updateDoc(doc(db, 'users', user.uid), { wishlist: next }).catch(() => {
          // Non-fatal sync error; state remains consistent locally
        });
      } else {
        writeGuestWishlist(next);
      }
    },
    [user, profile],
  );

  useEffect(() => {
    if (authLoading) return;

    if (!user || !isFirebaseConfigured || !db) {
      syncedUidRef.current = null;
      setItems(readGuestWishlist());
      return;
    }

    // Wait until AuthContext creates/loads users/{uid} before syncing wishlist
    if (!profile || profile.uid !== user.uid) return;

    if (syncedUidRef.current === user.uid) return;
    syncedUidRef.current = user.uid;

    const uid = user.uid;
    const firestore = db;
    const guestItems = readGuestWishlist();

    (async () => {
      try {
        const snap = await getDoc(doc(firestore, 'users', uid));
        const remoteList = snap.exists() && Array.isArray(snap.data().wishlist)
          ? (snap.data().wishlist as WishlistItem[])
          : [];
        const merged = Array.from(new Set([...remoteList, ...guestItems])).slice(0, 100);
        setItems(merged);
        if (guestItems.length > 0) {
          await updateDoc(doc(firestore, 'users', uid), { wishlist: merged });
          window.localStorage.removeItem(GUEST_WISHLIST_KEY);
        }
      } catch {
        setItems(guestItems);
      }
    })();
  }, [user, profile, authLoading]);

  const has = useCallback(
    (productId: string) => items.includes(productId),
    [items],
  );

  const toggle = useCallback(
    (productId: string): boolean => {
      let added = false;
      setItems((prev) => {
        const exists = prev.includes(productId);
        added = !exists;
        const next = exists
          ? prev.filter((id) => id !== productId)
          : [...prev, productId].slice(0, 100);
        persist(next);
        return next;
      });
      return added;
    },
    [persist],
  );

  const remove = useCallback(
    (productId: string) => {
      setItems((prev) => {
        const next = prev.filter((id) => id !== productId);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  return (
    <WishlistContext.Provider value={{ items, has, toggle, remove }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
