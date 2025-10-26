import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiJson } from '../utils/api';

export interface User {
  id: string;
  email?: string;
  name: string;
  role: 'customer' | 'receptionist' | 'chef' | 'admin' | 'event coordinator';
  staffId?: string;
  phone?: string;
  profileImage?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  loginWithStaffId: (staffId: string, password: string) => Promise<boolean>;
  // register may return 'true' on success or a string customerId when created
  register: (userData: Partial<User> & { email: string; password: string }) => Promise<boolean | string>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check for stored session
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }
  }, []);


  // Customer login uses username (email) and password
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const userData = await apiJson('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: email, password })
      });
      setUser(userData);
      setIsAuthenticated(true);
      localStorage.setItem('user', JSON.stringify(userData));
      return true;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  };

  // Staff login uses staffId as username and password
  const loginWithStaffId = async (staffId: string, password: string): Promise<boolean> => {
    try {
      const userData = await apiJson('/api/auth/staff-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: staffId, password })
      });
      setUser(userData);
      setIsAuthenticated(true);
      localStorage.setItem('user', JSON.stringify(userData));
      return true;
    } catch (error) {
      console.error('Staff login failed:', error);
      return false;
    }
  };

  const register = async (userData: Partial<User> & { email: string; password: string }): Promise<boolean | string> => {
    try {
      // Prepare payload for backend
      const payload: any = {
        username: userData.email,
        password: userData.password,
        role: userData.role || 'customer',
        email: userData.email,
        name: userData.name,
        phone: userData.phone,
        staffId: userData.staffId,
        profileImage: userData.profileImage
      };
      const result = await apiJson('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      let newUser = result;
      let customerId: string | undefined = undefined;
      if (result && result.user && result.customerId) {
        newUser = result.user;
        customerId = result.customerId;
      }
      setUser(newUser);
      setIsAuthenticated(true);
      localStorage.setItem('user', JSON.stringify(newUser));
      // Return customerId for customer role, else true
      if (customerId) return customerId;
      return true;
    } catch (error) {
      console.error('Registration failed:', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      loginWithStaffId,
      register,
      logout,
      isAuthenticated
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};