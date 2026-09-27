'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, onIdTokenChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true });

export const useAuth = () => useContext(AuthContext);

/**
 * Helper to set the auth cookie with production security flags.
 * - max-age=3600 (1 hour) matches Firebase ID token lifetime
 * - SameSite=Strict prevents CSRF
 * - Secure ensures HTTPS-only transmission
 */
function setAuthCookie(idToken: string) {
  document.cookie = `auth_token=${idToken}; path=/; max-age=${60 * 60}; SameSite=Strict; Secure`;
}

function clearAuthCookie() {
  document.cookie = 'auth_token=; path=/; max-age=0; SameSite=Strict; Secure';
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // onAuthStateChanged: fires on login/logout — drives UI state
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);

      if (!currentUser) {
        clearAuthCookie();
      }
    });

    // onIdTokenChanged: fires on login/logout AND on every automatic token refresh (~55 min)
    // This keeps the cookie always fresh so server-side API routes never see an expired token
    const unsubToken = onIdTokenChanged(auth, async (currentUser) => {
      if (currentUser) {
        try {
          const idToken = await currentUser.getIdToken();
          setAuthCookie(idToken);
        } catch {
          // Token refresh failed — clear stale cookie
          clearAuthCookie();
        }
      } else {
        clearAuthCookie();
      }
    });

    return () => {
      unsubAuth();
      unsubToken();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
