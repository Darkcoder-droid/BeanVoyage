import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [googleAI({ apiVersion: 'v1' })],
  // Set a default model that is known to be compatible.
  model: googleAI.model('gemini-1.0-pro'), 
});
