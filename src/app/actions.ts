'use server';

import { analyzeGithubProfile, AnalyzeGithubProfileInput, AnalyzeGithubProfileOutput } from '@/ai/flows/analyze-github-profile';
import { z } from 'zod';

const FormSchema = z.object({
  githubProfileUrl: z.string().url(),
});

export async function analyzeGithubProfileAction(input: AnalyzeGithubProfileInput): Promise<AnalyzeGithubProfileOutput | null> {
  const validatedInput = FormSchema.safeParse(input);

  if (!validatedInput.success) {
    throw new Error('Invalid input.');
  }

  try {
    const output = await analyzeGithubProfile(validatedInput.data);
    return output;
  } catch (error) {
    console.error('Error analyzing GitHub profile:', error);
    if (error instanceof Error) {
        if (error.message.includes('deadline')) {
            throw new Error('The analysis took too long to complete. Please try again.');
        }
        // Rethrow the specific error from the flow/service.
        throw error;
    }
    throw new Error('Failed to analyze the GitHub profile due to an unknown error.');
  }
}
