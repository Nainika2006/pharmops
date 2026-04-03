import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { User, UserRole, AuthState, LoginCredentials } from '@/types';
import { mockUsers, mockPasswords } from '@/data/mockData';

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

function generateMockJWT(user: User): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({ sub: user.id, role: user.role, name: user.full_name, exp: Date.now() + 3600000 }));
  return `${header}.${payload}.mock-signature`;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    loading: true,
  });

  useEffect(() => {
    const stored = localStorage.getItem('pharma_auth');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setState({ ...parsed, loading: false });
      } catch {
        setState(s => ({ ...s, loading: false }));
      }
    } else {
      setState(s => ({ ...s, loading: false }));
    }
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const user = mockUsers.find(u => u.username === credentials.username);
    if (!user || mockPasswords[credentials.username] !== credentials.password) {
      return { success: false, error: 'Invalid username or password' };
    }
    const token = generateMockJWT(user);
    const newState: AuthState = { user, token, isAuthenticated: true, loading: false };
    setState(newState);
    localStorage.setItem('pharma_auth', JSON.stringify(newState));
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    setState({ user: null, token: null, isAuthenticated: false, loading: false });
    localStorage.removeItem('pharma_auth');
  }, []);

  const hasRole = useCallback((...roles: UserRole[]) => {
    return !!state.user && roles.includes(state.user.role);
  }, [state.user]);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
};
