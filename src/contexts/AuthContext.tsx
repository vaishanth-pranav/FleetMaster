import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '@/lib/api';
import type { User } from '@/lib/types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string; role?: User['role'] }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    const bootstrapAuth = async () => {
      const token = api.getAuthToken();
      if (!token) {
        if (isActive) {
          setIsLoading(false);
        }
        return;
      }

      try {
        const currentUser = await api.getCurrentUser();
        if (!isActive) return;
        setUser(currentUser);
        localStorage.setItem('fleetmaster_user', JSON.stringify(currentUser));
      } catch {
        if (!isActive) return;
        api.clearAuthToken();
        localStorage.removeItem('fleetmaster_user');
        setUser(null);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    bootstrapAuth();

    return () => {
      isActive = false;
    };
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; message: string; role?: User['role'] }> => {
    try {
      const { token, user: loggedInUser } = await api.login(email, password);
      api.setAuthToken(token);
      setUser(loggedInUser);
      localStorage.setItem('fleetmaster_user', JSON.stringify(loggedInUser));
      return { success: true, message: 'Login successful!', role: loggedInUser.role };
    } catch (error) {
      if (error instanceof Error && error.message.includes('401')) {
        return { success: false, message: 'Invalid email or password' };
      }
      return { success: false, message: 'Unable to login right now. Please try again.' };
    }
  };

  const register = async (name: string, email: string, password: string): Promise<{ success: boolean; message: string }> => {
    try {
      const { token, user: registeredUser } = await api.registerAuth(name, email, password);
      api.setAuthToken(token);
      setUser(registeredUser);
      localStorage.setItem('fleetmaster_user', JSON.stringify(registeredUser));
      return { success: true, message: 'Registration successful!' };
    } catch (error) {
      if (error instanceof Error && error.message.includes('409')) {
        return { success: false, message: 'Email already registered' };
      }
      if (error instanceof Error && error.message.includes('400')) {
        return {
          success: false,
          message: 'Password must be at least 8 characters, include one uppercase letter, and one number.',
        };
      }
      return { success: false, message: 'Unable to register right now. Please try again.' };
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      // Ignore logout network errors and clear local session anyway.
    }

    api.clearAuthToken();
    setUser(null);
    localStorage.removeItem('fleetmaster_user');
  };

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
