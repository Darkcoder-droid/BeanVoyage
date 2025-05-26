
import type { SuggestMenuItemsOutput } from '@/ai/flows/allergy-based-suggestions';

export type MenuItem = SuggestMenuItemsOutput[0];

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface UserProfile {
  name: string;
  email: string;
  allergies: string[];
}
