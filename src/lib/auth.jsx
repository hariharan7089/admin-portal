import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setUnauthorizedHandler, tokenStore } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authed, setAuthed] = useState(() => Boolean(tokenStore.get()));

  const logout = useCallback(() => {
    tokenStore.clear();
    setAuthed(false);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    // auto-logout when the token expires while the tab is open
    const t = setInterval(() => { if (!tokenStore.get()) setAuthed(false); }, 30_000);
    return () => clearInterval(t);
  }, [logout]);

  const login = useCallback(async (password) => {
    const { token, expiresAt } = await api.login(password);
    tokenStore.set(token, expiresAt);
    setAuthed(true);
  }, []);

  const value = useMemo(() => ({ authed, login, logout }), [authed, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
