
'use server';

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const SummarizeTextInputSchema = z.object({
  textToSummarize: z.string().describe('The text to be summarized.'),
});
export type SummarizeTextInput = z.infer<
  typeof SummarizeTextInputSchema
>;

const SummarizeTextOutputSchema = z.object({
  summary: z.string().describe('The one-sentence summary.'),
});
export type SummarizeTextOutput = z.infer<
  typeof SummarizeTextOutputSchema
>;

export async function summarizeText(
  input: SummarizeTextInput
): Promise<SummarizeTextOutput> {
  return summarizationFlow(input);
}

const summarizationPrompt = ai.definePrompt({
  name: 'summarizationPrompt',
  input: {schema: SummarizeTextInputSchema},
  output: {schema: SummarizeTextOutputSchema},
  prompt: `You are an expert at creating ultra-concise, one-line summaries.
  
  Your task is to summarize the following text into a single, impactful sentence that fits on one line.
  
  Text: {{{textToSummarize}}}
  
  Return only the single summary sentence.`,
});

const summarizationFlow = ai.defineFlow(
  {
    name: 'summarizationFlow',
    inputSchema: SummarizeTextInputSchema,
    outputSchema: SummarizeTextOutputSchema,
  },
  async input => {
    const {output} = await summarizationPrompt(input);
    return output!;
  }
);
