
'use server';
/**
 * @fileOverview An AI agent that suggests Starbucks India menu items based on user allergies and preferences.
 *
 * - suggestMenuItems - A function that suggests menu items based on allergies and dietary preferences.
 * - SuggestMenuItemsInput - The input type for the suggestMenuItems function.
 * - SuggestMenuItemsOutput - The return type for the suggestMenuItems function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestMenuItemsInputSchema = z.object({
  allergies: z
    .string()
    .describe('A comma-separated list of allergies the user has. Can be empty if no allergies.'),
  dietaryPreference: z.enum(['personalized', 'vegan', 'normal'])
    .optional()
    .describe('The dietary preference for menu suggestions. "personalized" uses allergies, "vegan" for vegan-only, "normal" for general items.'),
});
export type SuggestMenuItemsInput = z.infer<typeof SuggestMenuItemsInputSchema>;

const MenuItemSchema = z.object({
  name: z.string().describe('The name of the menu item.'),
  description: z.string().describe('A short description of the menu item.'),
  imageUrl: z.string().url().optional().describe('A publicly accessible URL of an image of the menu item. Prefer generic, representative images. If a reliable, directly embeddable image URL is not found, this can be omitted.'),
  priceInRupees: z.number().describe('The price of the menu item in Indian Rupees.'),
  itemType: z.enum(['drink', 'food', 'merchandise', 'unknown']).optional().describe('The type of the item, e.g., drink, food, merchandise. Defaults to unknown if not clear.')
});

const SuggestMenuItemsOutputSchema = z.array(MenuItemSchema);
export type SuggestMenuItemsOutput = z.infer<typeof SuggestMenuItemsOutputSchema>;

export async function suggestMenuItems(input: SuggestMenuItemsInput): Promise<SuggestMenuItemsOutput> {
  return suggestMenuItemsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestMenuItemsPrompt',
  input: {schema: SuggestMenuItemsInputSchema},
  output: {schema: SuggestMenuItemsOutputSchema},
  prompt: `You are a helpful assistant that suggests Starbucks India menu items (including food, drinks, and potentially merchandise) based on user preferences.

The user has the following allergies: {{#if allergies}}{{allergies}}{{else}}None specified{{/if}}.
The user's dietary preference is: {{#if dietaryPreference}}{{dietaryPreference}}{{else}}personalized{{/if}}.

Instructions based on dietary preference:
- If 'dietaryPreference' is 'vegan': Only suggest items that are strictly vegan. These items must also be compatible with any listed allergies.
- If 'dietaryPreference' is 'normal': Suggest popular or general items from the menu. These items should still be compatible with any listed allergies.
- If 'dietaryPreference' is 'personalized' or not specified: Strictly filter by the user's allergies. Suggest items that are safe for the user to consume.

Suggest 5 menu items from Starbucks India. For each item, include:
- name: string, the name of the menu item
- description: string, a short description of the menu item
- imageUrl: string (URL, optional), a publicly accessible URL for an image. Prefer generic images. Omit if a good one isn't found.
- priceInRupees: number, the price of the menu item in Indian Rupees
- itemType: string (optional, 'drink', 'food', 'merchandise', 'unknown'), classify the item.

Format the output as a JSON array of MenuItem objects. Ensure all fields are present as per the schema.

Example:
[
  {
    "name": "Caffe Latte",
    "description": "Our dark, rich espresso balanced with steamed milk and a light layer of foam. A perfect milk-forward warm-up.",
    "imageUrl": "https://globalassets.starbucks.com/assets/5c51533649bc419cb25965561198a96c.jpg",
    "priceInRupees": 290,
    "itemType": "drink"
  },
  {
    "name": "Vegan Chocolate Cookie",
    "description": "A delicious and rich vegan chocolate cookie.",
    "imageUrl": "https://placehold.co/300x200.png",
    "priceInRupees": 150,
    "itemType": "food"
  }
]
`,
});

const suggestMenuItemsFlow = ai.defineFlow(
  {
    name: 'suggestMenuItemsFlow',
    inputSchema: SuggestMenuItemsInputSchema,
    outputSchema: SuggestMenuItemsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
