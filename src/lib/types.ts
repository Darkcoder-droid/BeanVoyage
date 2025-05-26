
import type { SuggestMenuItemsOutput } from '@/ai/flows/allergy-based-suggestions';

export type MenuItem = SuggestMenuItemsOutput[0] & {
  // Add optional fields that might come from AI or be used for UI logic
  itemType?: 'drink' | 'food' | 'merchandise'; // Example, AI might populate this
};

export interface CartItem extends MenuItem {
  id: string; // Unique identifier for the cart item, can include options
  quantity: number;
  size?: string;
  milkType?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  allergies: string[];
}
