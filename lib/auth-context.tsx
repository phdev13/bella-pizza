'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Address, UserRole } from './api/types';
import { auth, db } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (user: User) => void;
  logout: () => Promise<void>;
  savedAddress: Address | null;
  setSavedAddress: (addr: Address) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [savedAddress, setSavedAddressState] = useState<Address | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setUser({
              id: firebaseUser.uid,
              name: data.name || firebaseUser.displayName || 'Usuário',
              email: data.email || firebaseUser.email || '',
              phone: data.phone || '',
              role: (data.role as UserRole) || 'customer',
            });
            if (data.address) {
              setSavedAddressState(data.address);
            }
          } else {
            // User doc doesn't exist yet (rare case)
            setUser({
              id: firebaseUser.uid,
              name: firebaseUser.displayName || 'Usuário',
              email: firebaseUser.email || '',
              phone: '',
              role: 'customer',
            });
          }
        } catch (e) {
          console.error('Auth context error:', e);
          setUser(null);
        }
      } else {
        setUser(null);
        setSavedAddressState(null);
      }
      setIsLoading(false);
    });

    return () => unsub();
  }, []);

  const login = (u: User) => {
    setUser(u);
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setSavedAddressState(null);
  };

  const updateAddress = async (addr: Address) => {
    setSavedAddressState(addr);
    if (user) {
      try {
        await setDoc(doc(db, 'users', user.id), { address: addr }, { merge: true });
      } catch (e) {
        console.error('Failed to save address:', e);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        savedAddress,
        setSavedAddress: updateAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
