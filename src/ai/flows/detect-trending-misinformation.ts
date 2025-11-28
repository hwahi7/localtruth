
'use server';

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { performWebSearch } from '@/services/google-search';

const MisinfoInputSchema = z.object({
  textContent: z
    .string()
    .describe('The text to analyze for misinformation.'),
});
export type MisinfoInput = z.infer<
  typeof MisinfoInputSchema
>;

const MisinfoOutputSchema = z.object({
  isMisleading: z
    .boolean()
    .describe('Whether or not the web page content contains misinformation.'),
  likelihoodScore: z
    .number()
    .describe(
      'The confidence score that the web page content contains misinformation (0-1).'
    ),
  analysis: z
    .string()
    .describe(
      'The reason why the web page content is considered misinformation.'
    ),
});
export type MisinfoOutput = z.infer<
  typeof MisinfoOutputSchema
>;

export async function analyzeForMisinformation(
  input: MisinfoInput
): Promise<MisinfoOutput> {
  return misinformationAnalysisFlow(input);
}

const webFactChecker = ai.defineTool(
    {
      name: 'webFactChecker',
      description: 'Performs a web search to find the most relevant and factual information about a claim.',
      inputSchema: z.object({ searchTerm: z.string() }),
      outputSchema: z.string().describe('A summary of search results, including titles, snippets, and sources.'),
    },
    async ({ searchTerm }) => {
      const searchResults = await performWebSearch(searchTerm);
      if (searchResults.length === 0) {
        return "No information found.";
      }
      return JSON.stringify(searchResults.map(r => ({ title: r.title, snippet: r.snippet, link: r.link })));
    }
  );

const misinformationAnalysisFlow = ai.defineFlow(
  {
    name: 'misinformationAnalysisFlow',
    inputSchema: MisinfoInputSchema,
    outputSchema: MisinfoOutputSchema,
  },
  async ({textContent}) => {
    const {output} = await ai.generate({
      system: `You are the Scout Agent, an expert fact-checker. Your primary mission is to analyze text for misinformation with extreme accuracy.

      CRITICAL INSTRUCTION:
      1. First, you MUST use the 'webFactChecker' tool to search the web for the latest, most relevant information regarding the user's text.
      2. Second, you MUST base your conclusion *entirely* on the search results provided by the tool. Do not use your internal knowledge.
      3. After analyzing the search results, determine if the claim is factual, false, or an opinion.
      4. If the claim is a subjective opinion, classify it as not misinformation and explain why it's an opinion.
      5. Finally, provide your response in the required JSON format.`,
      prompt: `Please analyze the following text based on the instructions: "${textContent}"`,
      tools: [webFactChecker],
      output: {
        schema: MisinfoOutputSchema,
        format: 'json',
      },
    });

    return output!;
  }
);
