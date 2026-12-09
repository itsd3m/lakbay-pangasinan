import { createContext, useContext, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ApiItem, LoginInput, StaffUser } from '@ph/shared';
import { api, ApiError } from './api';

interface AuthState {
  user: StaffUser | null;
  loading: boolean;
  signIn: (input: LoginInput) => Promise<StaffUser>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

/** The session lives in an httpOnly cookie; the browser never sees the token. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const me = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      try {
        return (await api<ApiItem<StaffUser>>('/auth/me')).data;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) return null;
        throw err;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const login = useMutation({
    mutationFn: (input: LoginInput) =>
      api<ApiItem<{ user: StaffUser }>>('/auth/login', { method: 'POST', body: input }).then((r) => r.data.user),
    onSuccess: (user) => qc.setQueryData(['auth', 'me'], user),
  });

  const value: AuthState = {
    user: me.data ?? null,
    loading: me.isPending,
    signIn: (input) => login.mutateAsync(input),
    signOut: async () => {
      try {
        await api('/auth/logout', { method: 'POST' });
      } finally {
        qc.setQueryData(['auth', 'me'], null);
        qc.removeQueries({ queryKey: ['admin'] });
      }
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
