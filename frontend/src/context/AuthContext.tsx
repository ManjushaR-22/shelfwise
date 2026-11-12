/**
 * AuthContext.tsx
 * Manages authentication, active user profile, and instant demo account switcher.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  demoAccounts: User[];
  login: (email: string, pass: string) => Promise<void>;
  register: (name: string, email: string, pass: string) => Promise<void>;
  logout: () => void;
  switchDemoUser: (targetUser: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [demoAccounts, setDemoAccounts] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load cached session or default to Admin
    const savedUser = localStorage.getItem('shelfwise_user');
    const savedToken = localStorage.getItem('shelfwise_token');

    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
    }

    // Load available demo accounts
    api.getDemoAccounts()
      .then((accs) => {
        setDemoAccounts(accs);
        // If no user was saved, default to the Chief Librarian Admin for immediate presentation
        if (!savedUser && accs.length > 0) {
          const adminUser = accs.find((a) => a.role === 'admin') || accs[0];
          setUser(adminUser);
          setToken(`token-${adminUser.id}-default`);
          localStorage.setItem('shelfwise_user', JSON.stringify(adminUser));
          localStorage.setItem('shelfwise_token', `token-${adminUser.id}-default`);
        }
      })
      .catch((err) => console.error('Failed to load demo accounts', err))
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (email: string, pass: string) => {
    const res = await api.login(email, pass);
    setUser(res.user);
    setToken(res.token);
    localStorage.setItem('shelfwise_user', JSON.stringify(res.user));
    localStorage.setItem('shelfwise_token', res.token);
  };

  const register = async (name: string, email: string, pass: string) => {
    const res = await api.register(name, email, pass);
    setUser(res.user);
    setToken(res.token);
    localStorage.setItem('shelfwise_user', JSON.stringify(res.user));
    localStorage.setItem('shelfwise_token', res.token);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('shelfwise_user');
    localStorage.removeItem('shelfwise_token');
  };

  const switchDemoUser = (targetUser: User) => {
    setUser(targetUser);
    const mockToken = `token-${targetUser.id}-switched`;
    setToken(mockToken);
    localStorage.setItem('shelfwise_user', JSON.stringify(targetUser));
    localStorage.setItem('shelfwise_token', mockToken);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        demoAccounts,
        login,
        register,
        logout,
        switchDemoUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
