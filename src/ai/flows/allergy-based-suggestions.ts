
'use server';
/**
 * @fileOverview An AI agent that suggests Starbucks India menu items.
 * Python script will further enhance these suggestions.
 *
 * - suggestMenuItems - A function that suggests menu items based on allergies and dietary preferences.
 * - SuggestMenuItemsInput - The input type for the suggestMenuItems function.
 * - SuggestMenuItemsOutput - The return type for the suggestMenuItems function (base type before Python enhancement).
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { enhanceMenuItemsWithPython } from '@/app/actions/pythonActions';
import type { MenuItem as EnhancedMenuItem } from '@/lib/types'; // Final type after Python processing
import { googleAI } from '@genkit-ai/google-genai';

const SuggestMenuItemsInputSchema = z.object({
  allergies: z
    .string()
    .describe('A comma-separated list of allergies the user has. Can be empty if no allergies.'),
  dietaryPreference: z.enum(['personalized', 'vegan', 'normal'])
    .optional()
    .describe('The dietary preference for menu suggestions. "personalized" uses allergies, "vegan" for vegan-only, "normal" for general items.'),
});
export type SuggestMenuItemsInput = z.infer<typeof SuggestMenuItemsInputSchema>;

// This schema defines what the AI model (LLM) should return.
// Python will add more fields later.
const BaseMenuItemSchema = z.object({
  name: z.string().describe('The name of the menu item.'),
  description: z.string().describe('A short description of the menu item.'),
  imageUrl: z.string().optional().describe("A URL for a generic, representative image of the menu item. The URL must be publicly accessible and directly embeddable (e.g., from a general image CDN or a stock photo site that allows direct embedding). Try to avoid URLs from specific brand websites if a suitable generic alternative is readily available. If a reliable, directly embeddable image URL is not found, this can be omitted."),
  priceInRupees: z.number().describe('The price of the menu item in Indian Rupees.'),
  itemType: z.enum(['drink', 'food', 'merchandise', 'unknown']).optional().describe('The type of the item, e.g., drink, food, merchandise. Defaults to unknown if not clear. This is important for UI display and Python processing.')
});
export type BaseMenuItem = z.infer<typeof BaseMenuItemSchema>;

// This is the output of the AI model (LLM part of the flow).
const AISuggestMenuItemsOutputSchema = z.array(BaseMenuItemSchema);
export type SuggestMenuItemsOutput = z.infer<typeof AISuggestMenuItemsOutputSchema>; // Exporting the base AI output type


// The final function signature returns the Python-enhanced items.
export async function suggestMenuItems(input: SuggestMenuItemsInput): Promise<EnhancedMenuItem[]> {
  return suggestMenuItemsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestMenuItemsBasePrompt', // Renamed to reflect it's for base suggestions
  input: {schema: SuggestMenuItemsInputSchema},
  output: {schema: AISuggestMenuItemsOutputSchema}, // AI outputs the base schema
  config: {
    generationConfig: {
        responseMimeType: 'application/json',
    },
  },
  prompt: `You are an assistant that suggests Starbucks India menu items (food, drinks, merchandise).
The user has allergies: {{#if allergies}}{{allergies}}{{else}}None specified{{/if}}.
Dietary preference: {{#if dietaryPreference}}{{dietaryPreference}}{{else}}personalized{{/if}}.

Instructions for dietary preference:
- 'vegan': Only strictly vegan items, compatible with allergies.
- 'normal': Popular items, compatible with allergies.
- 'personalized' or not specified: Filter strictly by allergies.

Suggest 5 to 7 varied menu items from Starbucks India. For each item, include:
- name: string
- description: string
- imageUrl: string (A URL for a generic, representative image of the menu item. The URL must be publicly accessible and directly embeddable e.g. from a general image CDN or a stock photo site that allows direct embedding. Try to avoid URLs from specific brand websites if a suitable generic alternative is readily available. If a reliable, directly embeddable image URL is not found, this can be omitted.)
- priceInRupees: number
- itemType: string ('drink', 'food', 'merchandise', or 'unknown' - CRUCIAL for later processing. This is important for UI display and Python processing.)

Output as a JSON array of objects adhering to the defined schema.
This list will be further processed by another system to add details like popularity or special offers.
Ensure priceInRupees is a number.
Focus on providing a good variety of base items and accurate itemType classification.
`,
});

const suggestMenuItemsFlow = ai.defineFlow(
  {
    name: 'suggestMenuItemsFlow',
    inputSchema: SuggestMenuItemsInputSchema,
    outputSchema: z.array(z.custom<EnhancedMenuItem>()), // Output schema reflects the final, Python-enhanced MenuItem type
  },
  async input => {
    // 1. Get base suggestions from the LLM
    const aiResult = await prompt(input);
    const baseItems = aiResult.output;

    if (!baseItems || baseItems.length === 0) {
      console.error('AI model failed to generate base menu suggestions or output was empty. Raw AI result:', aiResult);
      // Check if this was due to a specific error, e.g. API error, and propagate if needed.
      if (aiResult.usage?.promptTokens === undefined && aiResult.usage?.completionTokens === undefined) { // Heuristic for a more serious error
        throw new Error('AI model failed to generate suggestions or returned empty/invalid output.');
      }
      return [];
    }

    // 2. Enhance suggestions with Python script
    try {
      const enhancedItems = await enhanceMenuItemsWithPython(baseItems);
      return enhancedItems;
    } catch (pythonError) {
      console.warn('Python enhancement step failed. Returning base items from AI. Error:', pythonError);
      // Return base items without the "Python Enhancement Failed" tag.
      // These items will naturally lack Python-specific enhancements.
      return baseItems.map(item => ({ ...item })) as EnhancedMenuItem[];
    }
  }
);
