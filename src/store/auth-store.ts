import { create } from 'zustand';
import { getStoredToken, getStoredUser, persistAuth, clearAuthStorage } from '@/api/client';
import type { User } from '@/types';

/* ------------------------------------------------------------------ */
/*  Decode a JWT payload, handling GAS URL-safe base64                 */
/* ------------------------------------------------------------------ */

function decodeJwtPayload(token: string): { id: string; email: string; role: string; exp?: number } | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;

    // GAS uses base64EncodeWebSafe which replaces + with - and / with _
    // Standard atob() can't handle these, so we restore them first
    let base64 = parts[1]
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    // Pad with '=' if needed
    const padding = base64.length % 4;
    if (padding === 2) base64 += '==';
    else if (padding === 3) base64 += '=';

    const json = atob(base64);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/*  Generate a demo JWT-like token for offline / demo mode             */
/* ------------------------------------------------------------------ */

function createDemoToken(user: { id: string; email: string; role: string }): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({
    id: user.id,
    email: user.email,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + 24 * 3600, // 24 hours
  }));
  const signature = btoa('demo-signature');
  return `${header}.${payload}.${signature}`;
}

export { createDemoToken };

/* ------------------------------------------------------------------ */
/*  Store                                                              */
/* ------------------------------------------------------------------ */

interface AuthState {
  user: Pick<User, 'id' | 'email' | 'role'> | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: Pick<User, 'id' | 'email' | 'role'>, token: string) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user, token) => {
    persistAuth(token, user);
    set({ user, token, isAuthenticated: true, isLoading: false });
  },

  logout: () => {
    clearAuthStorage();
    set({ user: null, token: null, isAuthenticated: false, isLoading: false });
  },

  setLoading: (isLoading) => set({ isLoading }),

  initialize: () => {
    const token = getStoredToken();
    const storedUser = getStoredUser();

    if (token && storedUser) {
      // Try decoding the JWT to check expiry
      const payload = decodeJwtPayload(token);
      if (payload && typeof payload.exp === 'number') {
        if (payload.exp * 1000 > Date.now()) {
          // Token not expired — use stored user data (or payload if available)
          const user: Pick<User, 'id' | 'email' | 'role'> = {
            id: payload.id || storedUser.id,
            email: payload.email || storedUser.email,
            role: (payload.role as User['role']) || storedUser.role,
          };
          set({ token, user, isAuthenticated: true, isLoading: false });
          return;
        }
        // Token expired
        clearAuthStorage();
      } else {
        // Can't decode (e.g. demo token) — trust the stored user as long as token exists
        set({ token, user: storedUser, isAuthenticated: true, isLoading: false });
        return;
      }
    }

    // No valid auth
    set({ token: null, user: null, isAuthenticated: false, isLoading: false });
  },
}));
