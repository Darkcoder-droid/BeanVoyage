'use server';
/**
 * @fileOverview An AI agent that suggests Starbucks India menu items based on user allergies.
 *
 * - suggestMenuItems - A function that suggests menu items based on allergies.
 * - SuggestMenuItemsInput - The input type for the suggestMenuItems function.
 * - SuggestMenuItemsOutput - The return type for the suggestMenuItems function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestMenuItemsInputSchema = z.object({
  allergies: z
    .string()
    .describe('A comma-separated list of allergies the user has.'),
});
export type SuggestMenuItemsInput = z.infer<typeof SuggestMenuItemsInputSchema>;

const MenuItemSchema = z.object({
  name: z.string().describe('The name of the menu item.'),
  description: z.string().describe('A short description of the menu item.'),
  imageUrl: z.string().describe('A URL of an image of the menu item.'),
  priceInRupees: z.number().describe('The price of the menu item in Indian Rupees.'),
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
  prompt: `You are a helpful assistant that suggests Starbucks India menu items based on user allergies.

The user has the following allergies: {{{allergies}}}

Suggest 5 menu items from Starbucks India that are safe for the user to consume. For each item, include the name, description, image URL, and price in Indian Rupees.  Format the output as a JSON array of MenuItem objects.

Each MenuItem object MUST have these fields:
- name: string, the name of the menu item
- description: string, a short description of the menu item
- imageUrl: string, a URL of an image of the menu item
- priceInRupees: number, the price of the menu item in Indian Rupees

Example:
[
  {
    "name": "Caffe Latte",
    "description": "Our dark, rich espresso balanced with steamed milk and a light layer of foam. A perfect milk-forward warm-up.",
    "imageUrl": "https://globalassets.starbucks.com/assets/5c51533649bc419cb25965561198a96c.jpg",
    "priceInRupees": 290
  },
  {
    "name": "Caramel Macchiato",
    "description": "Freshly steamed milk with vanilla-flavored syrup marked with espresso and topped with a caramel drizzle for an oh-so-sweet finish.",
    "imageUrl": "https://globalassets.starbucks.com/assets/67694adc564e42efb438a91299755795.jpg",
    "priceInRupees": 370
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
