import { useQueryClient } from '@tanstack/react-query';
import { type ReactNode, createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useServices } from './ServicesContext';

interface AuthContextValue {
  token: string | null;
  login(token: string): void;
  logout(): void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
  initialToken,
}: {
  children: ReactNode;
  initialToken?: string | null;
}) {
  const services = useServices();
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | null>(
    initialToken !== undefined ? initialToken : services.tokens.get(),
  );

  const login = useCallback((next: string) => setToken(next), []);
  const logout = useCallback(() => {
    services.tokens.clear();
    queryClient.clear(); // drop cached PII on logout
    setToken(null);
  }, [services, queryClient]);

  // Any 401 from the API logs the user out (the client already cleared the token).
  useEffect(
    () =>
      services.authChannel.onUnauthorized(() => {
        queryClient.clear();
        setToken(null);
      }),
    [services, queryClient],
  );

  return <AuthContext.Provider value={{ token, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
