
'use server';

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const FactCheckInputSchema = z.object({
  claimToVerify: z.string().describe('The claim to be verified.'),
});
export type FactCheckInput = z.infer<
  typeof FactCheckInputSchema
>;

const FactCheckOutputSchema = z.object({
  isConfirmed: z
    .boolean()
    .describe(
      'Whether the claim is considered true or false based on available information.'
    ),
  certaintyScore: z
    .number()
    .describe(
      'Confidence score (0-1) indicating the reliability of the verification.'
    ),
  detailedReasoning: z
    .string()
    .describe(
      'A detailed explanation of the verification result, citing the reasoning and information used.'
    ),
});
export type FactCheckOutput = z.infer<
  typeof FactCheckOutputSchema
>;

export async function executeFactCheck(
  input: FactCheckInput
): Promise<FactCheckOutput> {
  return factCheckFlow(input);
}

const factCheckFlow = ai.defineFlow(
  {
    name: 'factCheckFlow',
    inputSchema: FactCheckInputSchema,
    outputSchema: FactCheckOutputSchema,
  },
  async ({claimToVerify}) => {
    const {output} = await ai.generate({
      system: `You are an expert fact-checking agent. Your task is to verify the provided claim with the highest degree of accuracy.

      CRITICAL INSTRUCTION: You MUST use your own internal knowledge to determine if the claim is factual. You MUST NOT use any external tools. Provide a confidence score and a detailed explanation for your reasoning.
      The explanation should be comprehensive and act as a neutral, authoritative source.`,
      prompt: `Please verify the following claim: "${claimToVerify}"`,
      output: {
        schema: FactCheckOutputSchema,
        format: 'json',
      },
    });

    return output!;
  }
);
