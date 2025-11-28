
'use server';

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const TextTranslationInputSchema = z.object({
  originalText: z.string().describe('The text to translate.'),
  destinationLanguage: z.string().describe('The target language to translate to (e.g., "Spanish", "French", "Hindi").'),
});
export type TextTranslationInput = z.infer<typeof TextTranslationInputSchema>;

const TextTranslationOutputSchema = z.object({
  translatedContent: z.string().describe('The translated text.'),
});
export type TextTranslationOutput = z.infer<typeof TextTranslationOutputSchema>;

export async function performTranslation(
  input: TextTranslationInput
): Promise<TextTranslationOutput> {
  return textTranslationFlow(input);
}

const textTranslationPrompt = ai.definePrompt({
  name: 'textTranslationPrompt',
  input: {schema: TextTranslationInputSchema},
  output: {schema: TextTranslationOutputSchema},
  prompt: `Translate the following text to {{destinationLanguage}}.

Text: {{{originalText}}}

Return only the translated text.`,
});

const textTranslationFlow = ai.defineFlow(
  {
    name: 'textTranslationFlow',
    inputSchema: TextTranslationInputSchema,
    outputSchema: TextTranslationOutputSchema,
  },
  async input => {
    if (!input.originalText) {
      return { translatedContent: '' };
    }
    const {output} = await textTranslationPrompt(input);
    return output!;
  }
);
