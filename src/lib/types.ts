
import type { SuggestMenuItemsOutput } from '@/ai/flows/allergy-based-suggestions';

export type MenuItem = SuggestMenuItemsOutput[0] & {
  itemType?: 'drink' | 'food' | 'merchandise' | 'unknown';
};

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
}

export interface OrderItem {
  id: string; // CartItem id
  name: string;
  quantity: number;
  priceInRupees: number;
  size?: string;
  milkType?: string;
  // No imageUrl here as we are moving away from item images mostly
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
