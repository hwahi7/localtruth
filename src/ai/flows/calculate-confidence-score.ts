
'use server';

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const ScoreCalculationInputSchema = z.object({
  claimText: z.string().describe('The claim to be evaluated.'),
  evidenceFor: z.array(z.string()).describe('Evidence supporting the claim.'),
  evidenceAgainst: z.array(z.string()).describe('Evidence refuting the claim.'),
});
export type ScoreCalculationInput = z.infer<
  typeof ScoreCalculationInputSchema
>;

const ScoreCalculationOutputSchema = z.object({
  calculatedScore: z.number().describe('The confidence score for the claim (0-1).'),
  justification: z.string().describe('The reasoning behind the confidence score.'),
});
export type ScoreCalculationOutput = z.infer<
  typeof ScoreCalculationOutputSchema
>;

export async function processScoreCalculation(
  input: ScoreCalculationInput
): Promise<ScoreCalculationOutput> {
  return scoreCalculationFlow(input);
}

const scoreCalculationPrompt = ai.definePrompt({
  name: 'scoreCalculationPrompt',
  input: {schema: ScoreCalculationInputSchema},
  output: {schema: ScoreCalculationOutputSchema},
  prompt: `You are an AI agent that assesses the validity of claims based on supporting and refuting evidence.

  Evaluate the following claim:
  Claim: {{{claimText}}}

  Supporting Evidence:
  {{#if evidenceFor}}
    {{#each evidenceFor}}
      - {{{this}}}
    {{/each}}
  {{else}}
    None
  {{/if}}

  Refuting Evidence:
  {{#if evidenceAgainst}}
    {{#each evidenceAgainst}}
      - {{{this}}}
    {{/each}}
  {{else}}
    None
  {{/if}}

  Based on the evidence, determine a confidence score (0-1) for the claim and provide a brief reasoning.
  Consider the quality and relevance of the evidence.

  Confidence Score: {{calculatedScore}}
  Reasoning: {{justification}}`,
});

const scoreCalculationFlow = ai.defineFlow(
  {
    name: 'scoreCalculationFlow',
    inputSchema: ScoreCalculationInputSchema,
    outputSchema: ScoreCalculationOutputSchema,
  },
  async input => {
    const {output} = await scoreCalculationPrompt(input);
    return output!;
  }
);
