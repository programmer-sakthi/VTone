import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { signInWithEmailAndPassword, signOut, sendPasswordResetEmail, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../Firebase/FirebaseConfig'; // Import Firebase auth and Firestore instances

export type Role = 'admin' | 'client' | 'trainer' | null;

interface AuthContextProps {
  role: Role;
  setRole: (role: Role) => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

export const AuthContext = createContext<AuthContextProps>({
  role: null,
  setRole: () => {},
  login: async () => {},
  logout: async () => {},
  resetPassword: async () => {},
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

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const storedRole = await AsyncStorage.getItem('userRole');
        if (storedRole) {
          setRole(storedRole as Role);
        }
      } else {
        setRole(null);
      }
    });

    loadRole();
    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Check if the user's email is verified
      // if (!user.emailVerified) {
      //   throw new Error('Email not verified. Please verify your email before logging in.');
      // }

      const userId = user.uid;

      const userDoc = doc(db, 'users', userId);
      const userSnapshot = await getDoc(userDoc);

      if (userSnapshot.exists()) {
        const userRole = userSnapshot.data().role as Role;
        if (userRole) {
          await AsyncStorage.setItem('userRole', userRole);
          await AsyncStorage.setItem('userEmail', email); // Store email
          await AsyncStorage.setItem('userId', userId); // Store UUID
          setRole(userRole);
        } else {
          throw new Error('User role not found');
        }
      } else {
        throw new Error('User not found');
      }
    } catch (error: any) {
      Alert.alert('Login Failed', error.message);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth); // Sign out the user from Firebase Authentication
      setRole(null); // Reset the role state to null
      await AsyncStorage.clear(); // Clear all AsyncStorage values
      console.log('User logged out successfully');
    } catch (error: any) {
      console.error('Error during logout:', error.message);
      throw new Error(error.message || 'Failed to log out');
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
      Alert.alert('Success', 'Password reset link sent to your email');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to send password reset email');
    }
  };

  return (
    <AuthContext.Provider value={{ role, setRole, login, logout, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
};
