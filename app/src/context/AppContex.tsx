// src/context/AuthContext.tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useState, useEffect } from 'react';

export type Role = 'admin' | 'client' | 'trainer' | null;

interface AuthContextProps {
  role: Role;
  setRole: (role: Role) => void;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextProps>({
  role: null,
  setRole: () => {},
  login: async () => {},
  logout: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<Role>(null);

  useEffect(() => {
    const loadRole = async () => {
      const storedRole = await AsyncStorage.getItem('userRole');
      if (storedRole) {
        setRole(storedRole as Role);
      }
    };
    loadRole();
  }, []);

  const login = async (username: string, password: string) => {
    let userRole: Role = null;
    console.log(username, password);
    if (username === 'shreyash') userRole = 'admin';
    else if (username === 'client') userRole = 'client';
    else if (username === 'trainer') userRole = 'trainer';

    if (userRole) {
      await AsyncStorage.setItem('userRole', userRole);
      setRole(userRole);
    } else {
      throw new Error('Invalid credentials');
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem('userRole');
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ role, setRole, login, logout }}>{children}</AuthContext.Provider>
  );
};
