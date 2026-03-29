'use client';

import React, { useMemo, type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

/**
 * FirebaseClientProvider initializes the Firebase SDK on the client side.
 * It ensures that Firebase services are only instantiated in a browser environment
 * and provides them to the rest of the application via FirebaseProvider.
 */
export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const firebaseServices = useMemo(() => {
    // Ensure Firebase is only initialized on the client.
    if (typeof window === 'undefined') return null;
    try {
      return initializeFirebase();
    } catch (e) {
      console.error("Failed to initialize Firebase SDKs", e);
      return null;
    }
  }, []);

  // We provide the services to the FirebaseProvider.
  // Structural div with visibility:hidden was removed to prevent hydration mismatches.
  // Content visibility is now managed within individual components or via the provider context.
  return (
    <FirebaseProvider
      firebaseApp={firebaseServices?.firebaseApp ?? null}
      auth={firebaseServices?.auth ?? null}
      firestore={firebaseServices?.firestore ?? null}
      storage={firebaseServices?.storage ?? null}
    >
      {children}
    </FirebaseProvider>
  );
}
