
import type { SuggestMenuItemsOutput as BaseSuggestMenuItemsOutput } from '@/ai/flows/allergy-based-suggestions';

// The SuggestMenuItemsOutput will now be the enhanced version, so we need to reflect that here
// The base MenuItem from the AI flow will be augmented by Python.
export type MenuItem = BaseSuggestMenuItemsOutput[0] & {
  itemType?: 'drink' | 'food' | 'merchandise' | 'unknown';
  // Fields potentially added or modified by Python
  popularityScore?: number;
  tags?: string[]; // e.g., ["Chef Special", "Seasonal"]
  // priceInRupees can be modified by Python too
};

export interface CafeMenuItem {
  id: string; // e.g., 'hot-coffee-1'
  category: 'Coffee' | 'Tea' | 'Bakery' | 'Sandwiches' | 'Salads';
  name: string;
  price: number;
  remarks?: string;
  discount?: number; // As a percentage, e.g., 10 for 10%
}

export interface CartItem extends MenuItem {
  id: string; 
  quantity: number;
  size?: string;
  milkType?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  allergies: string[];
  address?: string; // Added for sales overview
}

export interface OrderItem {
  id: string; // CartItem id
  name: string;
  quantity: number;
  priceInRupees: number;
  size?: string;
  milkType?: string;
}

export interface Rating {
  orderId: string;
  rating: number; // e.g., 1-5
  comments?: string;
}

export interface Order {
  orderId: string; 
  userEmail: string; 
  items: OrderItem[];
  totalPrice: number;
  paymentMethod: 'card' | 'cash';
  tableNumber?: number; 
  orderDate: string; // ISO string date
}
