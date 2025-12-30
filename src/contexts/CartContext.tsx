"use client";

import type { CartItem, CafeMenuItem } from '@/lib/types';
import { generateCartItemId } from '@/lib/utils'; // Import from utils
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: Pick<CafeMenuItem, 'name'|'category'|'id'> & { price: number }, options?: { size?: string; milkType?: string }) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const storedCart = localStorage.getItem('magicmug-cart');
    if (storedCart) {
      try {
        const parsedCart = JSON.parse(storedCart);
        if (Array.isArray(parsedCart)) {
          setCartItems(parsedCart);
        } else {
          console.warn("Invalid cart data in localStorage, resetting cart.");
          setCartItems([]);
          localStorage.setItem('magicmug-cart', JSON.stringify([]));
        }
      } catch (error) {
        console.error("Error parsing cart from localStorage:", error);
        setCartItems([]);
        localStorage.setItem('magicmug-cart', JSON.stringify([]));
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('magicmug-cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (item: Pick<CafeMenuItem, 'name'|'category'|'id'> & { price: number }, options?: { size?: string; milkType?: string }) => {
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
      return [...prevItems, { 
        id: cartItemId, 
        name: item.name,
        price: item.price,
        category: item.category,
        quantity: 1, 
        size: options?.size, 
        milkType: options?.milkType 
      }];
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
  const totalPrice = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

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
