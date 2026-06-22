'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CartItem } from './api/types';

interface CartContextType {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  updateItemQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('bella-pizza-cart');
    if (saved) {
      try {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setItems(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse cart');
      }
    }
    setIsLoaded(true);
  }, []);

  // Save to local storage on change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('bella-pizza-cart', JSON.stringify(items));
    }
  }, [items, isLoaded]);

  const generateCartItemId = (item: CartItem) => {
    if (item.type !== 'pizza') return item.productId;
    const parts = [item.productId];
    if (item.sizeId) parts.push(item.sizeId);
    if (item.crustId) parts.push(item.crustId);
    if (item.notes) parts.push(item.notes.trim().toLowerCase());
    if (item.isHalfAndHalf && item.halves) {
      parts.push(item.halves.map(h => h.productId).sort().join('_'));
    }
    return parts.join('|');
  };

  const addItem = (item: CartItem) => {
    setItems((prev) => {
      const generatedId = generateCartItemId(item);
      const existing = prev.find((i) => i.id === generatedId);
      if (existing) {
        return prev.map((i) =>
          i.id === generatedId ? { ...i, quantity: i.quantity + item.quantity } : i
        );
      }
      return [...prev, { ...item, id: generatedId }];
    });
  };

  const updateItemQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id);
      return;
    }
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity } : i)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const clearCart = () => setItems([]);

  const subtotal = items.reduce((acc, item) => acc + item.totalPrice * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, updateItemQuantity, removeItem, clearCart, subtotal }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
