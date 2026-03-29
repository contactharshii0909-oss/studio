'use client';

import React, { useMemo, useState, useEffect, type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const firebaseServices = useMemo(() => {
    if (typeof window === 'undefined') return null;
    try {
      return initializeFirebase();
    } catch (e) {
      console.error("Failed to initialize Firebase SDKs", e);
      return null;
    }
  }, []);

  // During SSR or early hydration, we still render the Provider 
  // with null services to avoid "useFirebase must be used within a FirebaseProvider" errors.
  return (
    <FirebaseProvider
      firebaseApp={firebaseServices?.firebaseApp ?? null}
      auth={firebaseServices?.auth ?? null}
      firestore={firebaseServices?.firestore ?? null}
      storage={firebaseServices?.storage ?? null}
    >
      <div style={!mounted ? { visibility: 'hidden' } : {}} aria-hidden={!mounted}>
        {children}
      </div>
    </FirebaseProvider>
  );
}
