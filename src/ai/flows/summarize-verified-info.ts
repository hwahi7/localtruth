
'use server';

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const SummaryInputSchema = z.object({
  claimText: z.string().describe('The claim to be verified.'),
  verificationStatus: z.string().describe('The verification result (e.g., "False", "Verified", "Inconclusive").'),
  verificationConfidence: z.number().describe('The confidence score of the verification.'),
  targetLanguage: z.string().describe('The language in which the summary should be generated (e.g., "English", "Español").'),
  communityConsensus: z.string().describe('A summary of community feedback (votes).')
});
export type SummaryInput = z.infer<typeof SummaryInputSchema>;

const SummaryOutputSchema = z.string().describe('The generated summary in the requested language.');
export type SummaryOutput = z.infer<typeof SummaryOutputSchema>;

export async function generateExplanation(input: SummaryInput): Promise<SummaryOutput> {
  return explanationGeneratorFlow(input);
}

const explanationGeneratorPrompt = ai.definePrompt({
  name: 'explanationGeneratorPrompt',
  input: {schema: SummaryInputSchema},
  prompt: `You are an Explainer Agent. Your task is to provide a clear, neutral, and easy-to-understand explanation for why a claim has been classified in a certain way.

  Analyze the following information:
  - The Claim: "{{{claimText}}}"
  - AI Verification Status: "{{{verificationStatus}}}"
  - AI Confidence Score: {{{verificationConfidence}}}
  - Community Feedback: "{{{communityConsensus}}}"

  Based on all of this information, generate a concise summary (2-3 sentences) that explains the outcome. Write the entire summary in the following language: {{{targetLanguage}}}.
  
  You MUST provide a coherent explanation. Synthesize the provided information into a clear summary. Do not just repeat the inputs.
`,
});

const explanationGeneratorFlow = ai.defineFlow(
  {
    name: 'explanationGeneratorFlow',
    inputSchema: SummaryInputSchema,
    outputSchema: SummaryOutputSchema,
  },
  async input => {
    try {
      const {output} = await explanationGeneratorPrompt(input);
      
      if (!output) {
        return "An explanation could not be generated at this time.";
      }
      
      return output;
    } catch (error) {
      console.error("Error in explanationGeneratorFlow:", error);
      return "An explanation could not be generated due to a temporary issue. Please try again later.";
    }
  }
);
