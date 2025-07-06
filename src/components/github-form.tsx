'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Sparkles, LoaderCircle } from 'lucide-react';
import type { AnalyzeGithubProfileOutput } from '@/ai/flows/analyze-github-profile';
import { analyzeGithubProfileAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

const FormSchema = z.object({
  githubProfileUrl: z.string().url({ message: 'Please enter a valid GitHub profile URL.' }),
});

type GithubFormProps = {
  onAnalysisComplete: (data: AnalyzeGithubProfileOutput) => void;
  onLoading: (loading: boolean) => void;
  onError: (error: string) => void;
  isLoading: boolean;
};

export function GithubForm({ onAnalysisComplete, onLoading, onError, isLoading }: GithubFormProps) {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      githubProfileUrl: '',
    },
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    onLoading(true);
    try {
      const result = await analyzeGithubProfileAction(data);
      if (result) {
        onAnalysisComplete(result);
      } else {
        throw new Error('Analysis failed to produce a result.');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      onError(errorMessage);
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <FormField
            control={form.control}
            name="githubProfileUrl"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormControl>
                  <Input 
                    placeholder="https://github.com/your-username" 
                    {...field}
                    className="text-base h-12"
                    aria-label="GitHub Profile URL"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={isLoading} className="w-full sm:w-auto h-12 text-base px-6 bg-accent hover:bg-accent/90">
            {isLoading ? (
              <>
                <LoaderCircle className="mr-2 h-5 w-5 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                Analyze Profile
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
