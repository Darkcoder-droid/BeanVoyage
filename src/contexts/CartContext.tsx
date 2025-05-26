
"use client";

import type { CartItem, MenuItem } from '@/lib/types';
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: MenuItem, options?: { size?: string; milkType?: string }) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Helper to generate a unique ID for cart items based on name and options
const generateCartItemId = (name: string, options?: { size?: string; milkType?: string }): string => {
  let id = name;
  if (options?.size) id += `-${options.size}`;
  if (options?.milkType) id += `-${options.milkType.replace(/\s+/g, '-')}`; // Sanitize milkType for ID
  return id;
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const storedCart = localStorage.getItem('magicmug-cart');
    if (storedCart) {
      setCartItems(JSON.parse(storedCart));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('magicmug-cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (item: MenuItem, options?: { size?: string; milkType?: string }) => {
    setCartItems((prevItems) => {
      const cartItemId = generateCartItemId(item.name, options);
      const existingItem = prevItems.find((cartItem) => cartItem.id === cartItemId);

      if (existingItem) {
        return prevItems.map((cartItem) =>
          cartItem.id === cartItemId
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }
      return [...prevItems, { ...item, id: cartItemId, quantity: 1, size: options?.size, milkType: options?.milkType }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== itemId));
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
    } else {
      setCartItems((prevItems) =>
        prevItems.map((item) =>
          item.id === itemId ? { ...item, quantity } : item
        )
      );
    }
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('magicmug-cart');
  }

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce((sum, item) => sum + item.priceInRupees * item.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
