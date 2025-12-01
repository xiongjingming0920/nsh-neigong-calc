import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types/neigong';

interface AuthContextType {
  user: User | null;
  login: (email: string) => void;
  logout: () => void;
  register: (username: string, email: string) => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('nsh_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (email: string) => {
    // Mock login - in real app, verify with backend
    // For now, we just check if a user with this email exists in "local DB" (localStorage)
    const usersStr = localStorage.getItem('nsh_users_db');
    const users: User[] = usersStr ? JSON.parse(usersStr) : [];
    const foundUser = users.find(u => u.email === email);
    
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('nsh_user', JSON.stringify(foundUser));
    } else {
      alert('User not found. Please register.');
    }
  };

  const register = (username: string, email: string) => {
    const newUser: User = { id: Date.now().toString(), username, email };
    
    const usersStr = localStorage.getItem('nsh_users_db');
    const users: User[] = usersStr ? JSON.parse(usersStr) : [];
    
    if (users.find(u => u.email === email)) {
      alert('Email already registered');
      return;
    }

    users.push(newUser);
    localStorage.setItem('nsh_users_db', JSON.stringify(users));
    
    // Auto login
    setUser(newUser);
    localStorage.setItem('nsh_user', JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('nsh_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
