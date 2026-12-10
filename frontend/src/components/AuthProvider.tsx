import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { api, ApiError, tokenStore, type User } from '../lib/api';
import { AuthContext } from '../lib/auth-context';

interface AuthResponse {
  token: string;
  user: User;
}

async function fetchMe() {
  if (!tokenStore.get()) return null;
  try {
    return (await api<{ user: User }>('/auth/me')).user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      tokenStore.clear();
      return null;
    }
    throw error;
  }
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const me = useQuery({ queryKey: ['me'], queryFn: fetchMe, staleTime: Infinity });

  async function authenticate(path: string, body: object) {
    const { token, user } = await api<AuthResponse>(path, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    tokenStore.set(token);
    queryClient.setQueryData(['me'], user);
    return user;
  }

  function logout() {
    tokenStore.clear();
    queryClient.setQueryData(['me'], null);
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'me' });
  }

  return (
    <AuthContext
      value={{
        user: me.data ?? null,
        isLoading: me.isPending,
        login: (email, password) => authenticate('/auth/login', { email, password }),
        register: (name, email, password) => authenticate('/auth/register', { name, email, password }),
        logout,
      }}
    >
      {children}
    </AuthContext>
  );
}