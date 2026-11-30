import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, db, googleProvider } from '../lib/firebase';
import { ensureUserAndFarmerDocs } from '../services/firestoreService';
import type { FarmerRecord, UserProfile } from '../types/zaraa';

interface AuthContextValue {
  user: User | null;
  userProfile: UserProfile | null;
  farmerProfile: FarmerRecord | null;
  isAdmin: boolean;
  loading: boolean;
  adminVerifying: boolean;
  refreshProfiles: () => Promise<void>;
  signUpFarmer: (params: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<User>;
  signInWithGoogle: () => Promise<User>;
  sendResetEmail: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [farmerProfile, setFarmerProfile] = useState<FarmerRecord | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [adminVerifying, setAdminVerifying] = useState(false);

  const withTimeout = <T,>(promise: Promise<T>, ms: number, fallback: T): Promise<T> =>
    Promise.race([
      promise,
      new Promise<T>((resolve) => window.setTimeout(() => resolve(fallback), ms)),
    ]);

  const checkAdminRole = async (firebaseUser: User | null): Promise<boolean> => {
    if (!firebaseUser) return false;
    const isBootstrap =
      firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL &&
      firebaseUser.emailVerified === true;
    if (isBootstrap) return true;

    setAdminVerifying(true);
    try {
      const idToken = await withTimeout(firebaseUser.getIdToken(), 3000, '');
      if (idToken) {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 3500);
        try {
          const res = await fetch('/api/auth/verify-admin', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${idToken}`,
            },
            signal: controller.signal,
          });
          if (res.ok) {
            const data = (await res.json()) as { authorized?: boolean };
            if (data.authorized) {
              return true;
            }
          }
        } finally {
          window.clearTimeout(timer);
        }
      }
      if (firebaseUser.emailVerified) {
        const adminDoc = await withTimeout(
          getDoc(doc(db, 'admins', firebaseUser.uid)),
          3500,
          null
        );
        if (adminDoc && adminDoc.exists()) {
          return true;
        }
      }
      return false;
    } catch {
      return isBootstrap;
    } finally {
      setAdminVerifying(false);
    }
  };

  const loadProfiles = async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setUserProfile(null);
      setFarmerProfile(null);
      setIsAdmin(false);
      return;
    }

    try {
      const isBootstrap =
        firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL &&
        firebaseUser.emailVerified === true;

      const [adminOk] = await Promise.all([
        checkAdminRole(firebaseUser),
        isBootstrap
          ? Promise.resolve(undefined)
          : withTimeout(
              ensureUserAndFarmerDocs({
                uid: firebaseUser.uid,
                fullName: firebaseUser.displayName || 'ZARAA Farmer',
                email: firebaseUser.email || '',
              }).catch(() => undefined),
              3500,
              undefined
            ),
        withTimeout(
          getDoc(doc(db, 'users', firebaseUser.uid))
            .then((uSnap) => {
              if (uSnap.exists()) setUserProfile(uSnap.data() as UserProfile);
            })
            .catch(() => undefined),
          3500,
          undefined
        ),
        withTimeout(
          getDoc(doc(db, 'farmers', firebaseUser.uid))
            .then((fSnap) => {
              if (fSnap.exists()) setFarmerProfile(fSnap.data() as FarmerRecord);
            })
            .catch(() => undefined),
          3500,
          undefined
        ),
      ]);
      setIsAdmin(adminOk);
    } catch (err) {
      console.error('Error loading user profile:', err);
    }
  };

  useEffect(() => {
    const safetyTimer = window.setTimeout(() => {
      setLoading(false);
    }, 6000);

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      await loadProfiles(firebaseUser);
      window.clearTimeout(safetyTimer);
      setLoading(false);
    });
    return () => {
      window.clearTimeout(safetyTimer);
      unsub();
    };
  }, []);

  const refreshProfiles = async () => {
    await loadProfiles(auth.currentUser);
  };

  const signUpFarmer = async (params: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => {
    const cred = await createUserWithEmailAndPassword(auth, params.email, params.password);
    await updateProfile(cred.user, { displayName: params.fullName.trim() });
    await ensureUserAndFarmerDocs({
      uid: cred.user.uid,
      fullName: params.fullName.trim(),
      email: params.email.trim(),
      phone: params.phone.trim(),
    });
    try {
      await sendEmailVerification(cred.user);
    } catch {
      // Optional verification delivery
    }
    await loadProfiles(cred.user);
  };

  const signInWithEmail = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    await loadProfiles(cred.user);
    return cred.user;
  };

  const signInWithGoogle = async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    await loadProfiles(cred.user);
    return cred.user;
  };

  const sendResetEmail = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const logout = async () => {
    await signOut(auth);
    setUserProfile(null);
    setFarmerProfile(null);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        farmerProfile,
        isAdmin,
        loading,
        adminVerifying,
        refreshProfiles,
        signUpFarmer,
        signInWithEmail,
        signInWithGoogle,
        sendResetEmail,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
