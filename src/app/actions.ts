'use server';

import { analyzeGithubProfile, AnalyzeGithubProfileInput, AnalyzeGithubProfileOutput } from '@/ai/flows/analyze-github-profile';
import { generateMCQ, GenerateMCQInput, GenerateMCQOutput } from '@/ai/flows/generate-mcq-flow';
import { z } from 'zod';

const AnalyzeFormSchema = z.object({
  githubProfileUrl: z.string().url(),
});

export async function analyzeGithubProfileAction(input: AnalyzeGithubProfileInput): Promise<AnalyzeGithubProfileOutput | null> {
  const validatedInput = AnalyzeFormSchema.safeParse(input);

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


const MCQFormSchema = z.object({
  username: z.string().min(1),
});

export async function generateMCQAction(input: GenerateMCQInput): Promise<GenerateMCQOutput | null> {
  const validatedInput = MCQFormSchema.safeParse(input);

  if (!validatedInput.success) {
    throw new Error('Invalid input for generating quiz.');
  }

  try {
    const output = await generateMCQ(validatedInput.data);
    return output;
  } catch (error) {
    console.error('Error generating MCQ:', error);
    if (error instanceof Error) {
        if (error.message.includes('deadline')) {
            throw new Error('The quiz generation took too long. Please try again.');
        }
        throw error;
    }
    throw new Error('Failed to generate the quiz due to an unknown error.');
  }
}
