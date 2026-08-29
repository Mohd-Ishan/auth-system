import { createContext, useCallback, useEffect, useState } from 'react';
import { setAccessToken } from '../api/axiosClient';
import * as authApi from '../api/authApi';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  // On first load, try to silently establish a session from the httpOnly
  // refresh cookie (if the user still has a valid one from a previous visit).
  useEffect(() => {
    (async () => {
      try {
        const { data } = await authApi.refreshToken();
        setAccessToken(data.accessToken);
        const me = await authApi.getCurrentUser();
        setUser(me.data.user);
      } catch {
        setAccessToken(null);
        setUser(null);
      } finally {
        setInitializing(false);
      }
    })();
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await authApi.loginUser(credentials);
    setAccessToken(res.data.accessToken);
    setUser(res.data.user);
    return res;
  }, []);

  const loginWithGoogle = useCallback(async (idToken) => {
    const res = await authApi.googleLogin(idToken);
    setAccessToken(res.data.accessToken);
    setUser(res.data.user);
    return res;
  }, []);

  const logoutCurrent = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const logoutEverywhere = useCallback(async () => {
    try {
      await authApi.logoutAll();
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const value = {
    user,
    isAuthenticated: Boolean(user),
    initializing,
    login,
    loginWithGoogle,
    logout: logoutCurrent,
    logoutAll: logoutEverywhere,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
