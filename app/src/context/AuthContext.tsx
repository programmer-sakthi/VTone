import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import React, { createContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { auth, db } from '../firebase/firebaseConfig';

export type Role = 'admin' | 'client' | 'trainer' | null;

interface AuthContextProps {
  role: Role;
  setRole: (role: Role) => void;
  login: (id: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  adminLogin: (password: string) => {};
}

export const AuthContext = createContext<AuthContextProps>({
  role: null,
  setRole: () => {},
  login: async () => {},
  logout: async () => {},
  resetPassword: async () => {},
  adminLogin: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<Role>(null);

  useEffect(() => {
    let isMounted = true;

    const loadRole = async () => {
      try {
        const storedRole = await AsyncStorage.getItem('userRole');
        if (storedRole && isMounted) {
          if (['admin', 'client', 'trainer'].includes(storedRole)) {
            setRole(storedRole as Role);
          }
        }
      } catch (e) {
        console.error('Failed to load role:', e);
      }
    };

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const storedRole = await AsyncStorage.getItem('userRole');
        if (storedRole && ['admin', 'client', 'trainer'].includes(storedRole)) {
          setRole(storedRole as Role);
        }
      } else {
        setRole(null);
      }
    });

    loadRole();

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const login = async (id: string, password: string) => {
    const firstChar = id.charAt(0).toUpperCase();
    let collectionName = '';

    if (firstChar === 'T') {
      collectionName = 'Trainers';
    } else if (firstChar === 'C') {
      collectionName = 'Clients';
    } else {
      throw new Error('Invalid ID prefix. Must start with T (Trainer) or C (Client).');
    }

    const userDocRef = doc(db, collectionName, id);
    const userDocSnap = await getDoc(userDocRef);

    if (!userDocSnap.exists()) {
      throw new Error('User not found in the specified collection.');
    }

    const userData = userDocSnap.data();
    const email = userData.email;

    if (!email) {
      throw new Error('Email not found in user document.');
    }

    await signInWithEmailAndPassword(auth, email, password);

    const userRole: Role = collectionName === 'Trainers' ? 'trainer' : 'client';

    await AsyncStorage.setItem('userId', id);
    await AsyncStorage.setItem('userRole', userRole);
    await AsyncStorage.setItem('userEmail', email);

    setRole(userRole);
  };

  const logout = async () => {
    try {
      await signOut(auth);
      await AsyncStorage.clear();
      setRole(null);
      console.log('User logged out successfully');
    } catch (error: any) {
      console.error('Error during logout:', error?.message);
      Alert.alert('Logout Failed', error?.message || 'An error occurred during logout.');
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
      Alert.alert('Success', 'Password reset link sent to your email');
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'Failed to send password reset email');
    }
  };

  const adminLogin = async (password: string) => {
    const adminEmail = 'admin@gmail.com';

    await signInWithEmailAndPassword(auth, adminEmail, password);

    await AsyncStorage.setItem('userRole', 'admin');
    setRole('admin');
    await AsyncStorage.setItem('userEmail', adminEmail);
  };

  return (
    <AuthContext.Provider value={{ role, setRole, login, logout, resetPassword, adminLogin }}>
      {children}
    </AuthContext.Provider>
  );
};
