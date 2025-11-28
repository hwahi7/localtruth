
'use server';

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const QueryGenInputSchema = z.object({
  sourceText: z.string().describe('The text to generate a search query from.'),
});
export type QueryGenInput = z.infer<
  typeof QueryGenInputSchema
>;

const QueryGenOutputSchema = z.object({
  searchQuery: z.string().describe('The generated search query.'),
});
export type QueryGenOutput = z.infer<
  typeof QueryGenOutputSchema
>;

export async function createSearchTerm(
  input: QueryGenInput
): Promise<QueryGenOutput> {
  return queryGenerationFlow(input);
}

const queryGenerationPrompt = ai.definePrompt({
  name: 'queryGenerationPrompt',
  input: {schema: QueryGenInputSchema},
  output: {schema: QueryGenOutputSchema},
  prompt: `You are an expert at generating concise and effective search engine queries.
  
  Based on the following text, create a search query that will find the most relevant and factual information.
  
  Text: {{{sourceText}}}
  
  Return only the search query.`,
});

const queryGenerationFlow = ai.defineFlow(
  {
    name: 'queryGenerationFlow',
    inputSchema: QueryGenInputSchema,
    outputSchema: QueryGenOutputSchema,
  },
  async input => {
    const {output} = await queryGenerationPrompt(input);
    return output!;
  }
);
