import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Helper to generate a unique ID for cart items based on name and options
export const generateCartItemId = (name: string, options?: { size?: string; milkType?: string }): string => {
  let id = name.toLowerCase().replace(/\s+/g, '-'); // Sanitize name for ID
  if (options?.size) id += `-${options.size.toLowerCase()}`;
  if (options?.milkType) id += `-${options.milkType.toLowerCase().replace(/\s+/g, '-')}`;
  return id;
};
