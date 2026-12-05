import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { UserRole, AuthState, LoginCredentials } from '@/types';
import { loginWithApi } from '@/lib/api';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  hasRole: (...roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null, token: null, isAuthenticated: false, loading: true,
  });

  useEffect(() => {
    try {
      const stored = localStorage.getItem('pharma_auth');
      if (stored) {
        const parsed = JSON.parse(stored) as AuthState;
        if (parsed.token && parsed.user) {
          setState({ ...parsed, isAuthenticated: true, loading: false });
          return;
        }
      }
    } catch {
      localStorage.removeItem('pharma_auth');
    }
    setState({ user: null, token: null, isAuthenticated: false, loading: false });
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    try {
      const response = await loginWithApi(credentials);
      const newState: AuthState = {
        user: response.user,
        token: response.access_token,
        isAuthenticated: true,
        loading: false,
      };
      localStorage.setItem('pharma_auth', JSON.stringify(newState));
      setState(newState);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unable to sign in',
      };
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('pharma_auth');
    setState({ user: null, token: null, isAuthenticated: false, loading: false });
  }, []);

  const hasRole = useCallback((...roles: UserRole[]) => {
    return !!state.user && roles.includes(state.user.role);
  }, [state.user]);

  return <AuthContext.Provider value={{ ...state, login, logout, hasRole }}>{children}</AuthContext.Provider>;
};
