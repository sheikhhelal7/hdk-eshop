import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  getRedirectResult,
  linkWithCredential,
  onAuthStateChanged,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  updatePassword,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured, requireFirebase } from '../lib/firebase';
import { formatCustomerAddress } from '../lib/format';
import type { CustomerAddress, DeliveryArea, UserProfile } from '../types';

const REDIRECT_TARGET_KEY = 'hdk_auth_redirect_to';
const REDIRECT_PENDING_KEY = 'hdk_auth_redirect_pending';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  isConfigured: boolean;
  hasPasswordProvider: boolean;
  authError: string;
  clearAuthError: () => void;
  signInWithEmail: (email: string, password: string) => Promise<UserProfile>;
  signUpWithEmail: (
    name: string,
    email: string,
    password: string,
    phone?: string,
  ) => Promise<UserProfile>;
  signInWithGoogle: (redirectTo?: string) => Promise<UserProfile | null>;
  signInAdmin: (email: string, password: string) => Promise<UserProfile>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateContactDetails: (name: string, phone: string, address: string) => Promise<void>;
  updateAccountProfile: (data: {
    name: string;
    username: string;
    phone: string;
    address: string;
  }) => Promise<void>;
  updateCustomerProfile: (data: {
    name: string;
    username: string;
    phone: string;
    altPhone: string;
    defaultDeliveryArea: DeliveryArea;
    homeAddress: CustomerAddress;
    billingAddress?: CustomerAddress;
    billingSameAsHome: boolean;
  }) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  setPasswordForGoogleAccount: (newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function normalizeAuthError(error: unknown): Error {
  if (error instanceof Error) {
    const msg = error.message;
    if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
      return new Error('ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।');
    }
    if (msg.includes('auth/user-not-found')) {
      return new Error('এই ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি।');
    }
    if (msg.includes('auth/email-already-in-use')) {
      return new Error('এই ইমেইল দিয়ে ইতিমধ্যেই একটি অ্যাকাউন্ট খোলা হয়েছে।');
    }
    if (msg.includes('auth/weak-password')) {
      return new Error('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
    }
    if (
      msg.includes('auth/provider-already-linked') ||
      msg.includes('auth/credential-already-in-use') ||
      msg.includes('auth/email-already-in-use')
    ) {
      return new Error(
        'এই ইমেইলে ইতিমধ্যেই একটি পাসওয়ার্ড অ্যাকাউন্ট রয়েছে। নিরাপত্তার জন্য পাসওয়ার্ড পরিবর্তন করা হয়নি।',
      );
    }
    if (msg.includes('auth/requires-recent-login')) {
      return new Error('নিরাপত্তার জন্য আবার লগইন করে তারপর চেষ্টা করুন।');
    }
    if (msg.includes('auth/popup-closed-by-user') || msg.includes('auth/cancelled-popup-request')) {
      return new Error('Google লগইন বাতিল করা হয়েছে।');
    }
    if (msg.includes('auth/popup-blocked')) {
      return new Error(
        'ব্রাউজার পপ-আপ ব্লক করেছে। অনুগ্রহ করে এই সাইটের জন্য পপ-আপ চালু করুন অথবা Chrome/Safari ব্রাউজার থেকে চেষ্টা করুন।',
      );
    }
    if (msg.includes('auth/unauthorized-domain')) {
      return new Error('এই ডোমেইনটি Firebase Authorized Domains-এ যুক্ত করা হয়নি।');
    }
    return error;
  }
  return new Error('লগইন করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
}

const inFlightProfileEnsures = new Map<string, Promise<UserProfile>>();

async function ensureUserProfile(
  firebaseUser: User,
  overrides?: { name?: string; phone?: string },
): Promise<UserProfile> {
  const existingPromise = inFlightProfileEnsures.get(firebaseUser.uid);
  if (existingPromise && !overrides?.name && !overrides?.phone) {
    return existingPromise;
  }

  const run = (async (): Promise<UserProfile> => {
    const { db: firestore } = requireFirebase();
    const userRef = doc(firestore, 'users', firebaseUser.uid);
    const snap = await getDoc(userRef);

    if (snap.exists()) {
      const existing = snap.data() as UserProfile;
      const trimmedName = (overrides?.name?.trim() || firebaseUser.displayName?.trim() || '').slice(0, 120);
      const trimmedPhone = (overrides?.phone?.trim() || '').slice(0, 30);
      const patch: Partial<Pick<UserProfile, 'name' | 'phone'>> = {};
      if (trimmedName && (!existing.name || existing.name === 'Customer')) {
        patch.name = trimmedName;
      }
      if (trimmedPhone && !existing.phone) {
        patch.phone = trimmedPhone;
      }
      if (Object.keys(patch).length > 0) {
        await updateDoc(userRef, patch);
        return { ...existing, ...patch };
      }
      return existing;
    }

    const safeName = (
      overrides?.name?.trim() ||
      firebaseUser.displayName?.trim() ||
      firebaseUser.providerData.find((p) => p.displayName)?.displayName?.trim() ||
      'Customer'
    ).slice(0, 120);
    const rawEmail =
      firebaseUser.email ||
      firebaseUser.providerData.find((p) => p.email)?.email ||
      '';
    const safeEmail = rawEmail.trim().toLowerCase().slice(0, 180);
    const safePhone = (overrides?.phone?.trim() || '').slice(0, 30);

    if (!safeEmail) {
      throw new Error('Google অ্যাকাউন্ট থেকে ইমেইল পাওয়া যায়নি। অন্য একটি ইমেইল দিয়ে চেষ্টা করুন।');
    }

    const newProfile: UserProfile = {
      uid: firebaseUser.uid,
      name: safeName,
      email: safeEmail,
      role: 'customer',
      phone: safePhone,
      address: '',
      cart: [],
      wishlist: [],
      createdAt: new Date().toISOString(),
    };

    try {
      await setDoc(userRef, {
        ...newProfile,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('[Auth] Failed to create users/{uid} document:', err);
      throw err;
    }

    return newProfile;
  })();

  inFlightProfileEnsures.set(firebaseUser.uid, run);
  try {
    return await run;
  } finally {
    if (inFlightProfileEnsures.get(firebaseUser.uid) === run) {
      inFlightProfileEnsures.delete(firebaseUser.uid);
    }
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [hasPasswordProvider, setHasPasswordProvider] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const isSigningUpRef = useRef(false);

  const clearAuthError = useCallback(() => setAuthError(''), []);

  const syncPasswordProvider = useCallback((nextUser: User | null) => {
    setHasPasswordProvider(
      Boolean(nextUser?.providerData.some((p) => p.providerId === 'password')),
    );
  }, []);

  const formatBanMessage = (target: UserProfile): string =>
    target.banReason
      ? `আপনার অ্যাকাউন্টটি স্থগিত (ব্যান) করা হয়েছে। কারণ: ${target.banReason}`
      : 'আপনার অ্যাকাউন্টটি অ্যাডমিন কর্তৃক স্থগিত (ব্যান) করা হয়েছে।';

  const loadProfile = useCallback(async (firebaseUser: User): Promise<UserProfile | null> => {
    try {
      const loaded = await ensureUserProfile(firebaseUser);
      if (loaded.banned) {
        if (auth) await firebaseSignOut(auth);
        setUser(null);
        setHasPasswordProvider(false);
        setProfile(null);
        setAuthError(formatBanMessage(loaded));
        return null;
      }
      setProfile(loaded);
      setAuthError('');
      return loaded;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'ইউজার প্রোফাইল লোড বা তৈরি করতে সমস্যা হয়েছে।';
      setProfile(null);
      setAuthError(message);
      return null;
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    // Complete Google redirect sign-in if the browser used redirect fallback
    getRedirectResult(auth)
      .then(async (result) => {
        let wasPending = false;
        try {
          wasPending = window.sessionStorage.getItem(REDIRECT_PENDING_KEY) === '1';
          window.sessionStorage.removeItem(REDIRECT_PENDING_KEY);
        } catch {
          // Ignore storage restrictions
        }

        if (result?.user) {
          const loaded = await ensureUserProfile(result.user);
          setUser(result.user);
          syncPasswordProvider(result.user);
          setProfile(loaded);
          setAuthError('');
        } else if (wasPending && !auth?.currentUser) {
          setAuthError(
            'ব্রাউজার Google রিডাইরেক্ট সেশন ব্লক করেছে। অনুগ্রহ করে এই সাইটের জন্য পপ-আপ চালু করুন অথবা Chrome/Safari ব্রাউজার থেকে চেষ্টা করুন।',
          );
        }
      })
      .catch((err) => {
        try {
          window.sessionStorage.removeItem(REDIRECT_PENDING_KEY);
        } catch {
          // Ignore storage restrictions
        }
        setAuthError(normalizeAuthError(err).message);
      });

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      syncPasswordProvider(nextUser);
      if (nextUser) {
        if (isSigningUpRef.current) {
          return;
        }
        await loadProfile(nextUser);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [loadProfile, syncPasswordProvider]);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<UserProfile> => {
      try {
        const { auth: firebaseAuth } = requireFirebase();
        const credential = await signInWithEmailAndPassword(
          firebaseAuth,
          email.trim().toLowerCase(),
          password,
        );
        const loaded = await ensureUserProfile(credential.user);
        if (loaded.banned) {
          await firebaseSignOut(firebaseAuth);
          setUser(null);
          setHasPasswordProvider(false);
          setProfile(null);
          throw new Error(formatBanMessage(loaded));
        }
        setUser(credential.user);
        syncPasswordProvider(credential.user);
        setProfile(loaded);
        return loaded;
      } catch (err) {
        throw normalizeAuthError(err);
      }
    },
    [syncPasswordProvider],
  );

  const signUpWithEmail = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      phone?: string,
    ): Promise<UserProfile> => {
      isSigningUpRef.current = true;
      try {
        const { auth: firebaseAuth } = requireFirebase();
        const credential = await createUserWithEmailAndPassword(
          firebaseAuth,
          email.trim().toLowerCase(),
          password,
        );
        if (name.trim()) {
          await updateProfile(credential.user, { displayName: name.trim() });
        }
        const loaded = await ensureUserProfile(credential.user, { name, phone });
        setUser(credential.user);
        syncPasswordProvider(credential.user);
        setProfile(loaded);
        setLoading(false);
        return loaded;
      } catch (err) {
        throw normalizeAuthError(err);
      } finally {
        isSigningUpRef.current = false;
      }
    },
    [syncPasswordProvider],
  );

  const signInWithGoogle = useCallback(
    async (redirectTo?: string): Promise<UserProfile | null> => {
      const { auth: firebaseAuth, googleProvider: provider } = requireFirebase();
      try {
        const credential = await signInWithPopup(firebaseAuth, provider);
        const loaded = await ensureUserProfile(credential.user);
        if (loaded.banned) {
          await firebaseSignOut(firebaseAuth);
          setUser(null);
          setHasPasswordProvider(false);
          setProfile(null);
          throw new Error(formatBanMessage(loaded));
        }
        setUser(credential.user);
        syncPasswordProvider(credential.user);
        setProfile(loaded);
        return loaded;
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (
          msg.includes('auth/popup-blocked') ||
          msg.includes('auth/operation-not-supported-in-this-environment')
        ) {
          try {
            window.sessionStorage.setItem(REDIRECT_PENDING_KEY, '1');
            if (redirectTo) {
              window.sessionStorage.setItem(REDIRECT_TARGET_KEY, redirectTo);
            }
          } catch {
            // Ignore sessionStorage restrictions
          }
          await signInWithRedirect(firebaseAuth, provider);
          return null;
        }
        throw normalizeAuthError(err);
      }
    },
    [syncPasswordProvider],
  );

  const signInAdmin = useCallback(
    async (email: string, password: string): Promise<UserProfile> => {
      try {
        const { auth: firebaseAuth } = requireFirebase();
        const credential = await signInWithEmailAndPassword(
          firebaseAuth,
          email.trim().toLowerCase(),
          password,
        );
        const loaded = await ensureUserProfile(credential.user);
        if (loaded.role !== 'admin') {
          await firebaseSignOut(firebaseAuth);
          setUser(null);
          setProfile(null);
          throw new Error(
            'এই অ্যাকাউন্টটির অ্যাডমিন অ্যাক্সেস নেই। শুধুমাত্র অনুমোদিত অ্যাডমিন লগইন করতে পারবেন।',
          );
        }
        setUser(credential.user);
        syncPasswordProvider(credential.user);
        setProfile(loaded);
        return loaded;
      } catch (err) {
        throw normalizeAuthError(err);
      }
    },
    [syncPasswordProvider],
  );

  const signOut = useCallback(async (): Promise<void> => {
    if (!auth) return;
    await firebaseSignOut(auth);
    setUser(null);
    setHasPasswordProvider(false);
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async (): Promise<void> => {
    if (!user || !db) return;
    const snap = await getDoc(doc(db, 'users', user.uid));
    if (snap.exists()) {
      setProfile(snap.data() as UserProfile);
    }
  }, [user]);

  const updateContactDetails = useCallback(
    async (name: string, phone: string, address: string): Promise<void> => {
      if (!user || !db) return;
      const updates = {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
      };
      await updateDoc(doc(db, 'users', user.uid), updates);
      setProfile((prev) => (prev ? { ...prev, ...updates } : prev));
    },
    [user],
  );

  const updateAccountProfile = useCallback(
    async (data: {
      name: string;
      username: string;
      phone: string;
      address: string;
    }): Promise<void> => {
      const { db: firestore } = requireFirebase();
      if (!user) throw new Error('প্রোফাইল আপডেট করতে লগইন করুন।');
      const cleanName = data.name.trim();
      const cleanUsername = data.username.trim().toLowerCase().replace(/\s+/g, '');
      const updates = {
        name: cleanName,
        username: cleanUsername,
        phone: data.phone.trim(),
        address: data.address.trim(),
      };
      await updateDoc(doc(firestore, 'users', user.uid), updates);
      if (cleanName && user.displayName !== cleanName) {
        await updateProfile(user, { displayName: cleanName }).catch(() => {
          // Non-fatal auth displayName sync error
        });
      }
      setProfile((prev) => (prev ? { ...prev, ...updates } : prev));
    },
    [user],
  );

  const updateCustomerProfile = useCallback(
    async (data: {
      name: string;
      username: string;
      phone: string;
      altPhone: string;
      defaultDeliveryArea: DeliveryArea;
      homeAddress: CustomerAddress;
      billingAddress?: CustomerAddress;
      billingSameAsHome: boolean;
    }): Promise<void> => {
      const { db: firestore } = requireFirebase();
      if (!user) throw new Error('প্রোফাইল আপডেট করতে লগইন করুন।');

      const sanitizeAddress = (addr?: CustomerAddress): CustomerAddress => {
        const cleaned: CustomerAddress = {
          street: (addr?.street ?? '').trim().slice(0, 220),
        };
        const recipientName = (addr?.recipientName ?? '').trim().slice(0, 120);
        const phone = (addr?.phone ?? '').trim().slice(0, 30);
        const area = (addr?.area ?? '').trim().slice(0, 80);
        const district = (addr?.district ?? '').trim().slice(0, 80);
        const postalCode = (addr?.postalCode ?? '').trim().slice(0, 20);
        if (recipientName) cleaned.recipientName = recipientName;
        if (phone) cleaned.phone = phone;
        if (area) cleaned.area = area;
        if (district) cleaned.district = district;
        if (postalCode) cleaned.postalCode = postalCode;
        return cleaned;
      };

      const cleanName = data.name.trim().slice(0, 120);
      const cleanUsername = data.username
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '')
        .slice(0, 40);
      const cleanHome = sanitizeAddress(data.homeAddress);
      const cleanBilling = data.billingSameAsHome
        ? cleanHome
        : sanitizeAddress(data.billingAddress);
      const flatAddress = formatCustomerAddress(cleanHome).slice(0, 400);

      const updates = {
        name: cleanName,
        username: cleanUsername,
        phone: data.phone.trim().slice(0, 30),
        altPhone: data.altPhone.trim().slice(0, 30),
        address: flatAddress,
        homeAddress: cleanHome,
        billingAddress: cleanBilling,
        billingSameAsHome: data.billingSameAsHome,
        defaultDeliveryArea: data.defaultDeliveryArea,
      };

      await updateDoc(doc(firestore, 'users', user.uid), updates);
      if (cleanName && user.displayName !== cleanName) {
        await updateProfile(user, { displayName: cleanName }).catch(() => {
          // Non-fatal auth displayName sync error
        });
      }
      setProfile((prev) => (prev ? { ...prev, ...updates } : prev));
    },
    [user],
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<void> => {
      if (!user || !user.email) {
        throw new Error('পাসওয়ার্ড পরিবর্তন করতে লগইন করুন।');
      }
      const hasPasswordProvider = user.providerData.some(
        (p) => p.providerId === 'password',
      );
      if (!hasPasswordProvider) {
        throw new Error(
          'এই অ্যাকাউন্টটি Google লগইন দিয়ে খোলা হয়েছে, তাই এখানে পাসওয়ার্ড পরিবর্তন করা যাবে না।',
        );
      }
      if (newPassword.length < 6) {
        throw new Error('নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      }
      try {
        const credential = EmailAuthProvider.credential(user.email, currentPassword);
        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, newPassword);
      } catch (err) {
        throw normalizeAuthError(err);
      }
    },
    [user],
  );

  const setPasswordForGoogleAccount = useCallback(
    async (newPassword: string): Promise<void> => {
      const { auth: firebaseAuth } = requireFirebase();
      const current = firebaseAuth.currentUser ?? user;
      if (!current || !current.email) {
        throw new Error('পাসওয়ার্ড সেট করতে লগইন করুন।');
      }
      if (newPassword.length < 6) {
        throw new Error('নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      }
      try {
        await current.reload();
        const refreshed = firebaseAuth.currentUser ?? current;
        const alreadyHasPassword = refreshed.providerData.some(
          (p) => p.providerId === 'password',
        );
        if (alreadyHasPassword) {
          syncPasswordProvider(refreshed);
          throw new Error(
            'এই অ্যাকাউন্টে ইতিমধ্যেই একটি পাসওয়ার্ড সেট করা আছে। নিরাপত্তার জন্য তা পরিবর্তন করা হয়নি — পরিবর্তন করতে বর্তমান পাসওয়ার্ড ব্যবহার করুন।',
          );
        }
        const credential = EmailAuthProvider.credential(refreshed.email!, newPassword);
        await linkWithCredential(refreshed, credential);
        await refreshed.reload();
        syncPasswordProvider(firebaseAuth.currentUser ?? refreshed);
      } catch (err) {
        throw normalizeAuthError(err);
      }
    },
    [user, syncPasswordProvider],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAdmin: profile?.role === 'admin',
        isConfigured: isFirebaseConfigured,
        hasPasswordProvider,
        authError,
        clearAuthError,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        signInAdmin,
        signOut,
        refreshProfile,
        updateContactDetails,
        updateAccountProfile,
        updateCustomerProfile,
        changePassword,
        setPasswordForGoogleAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
