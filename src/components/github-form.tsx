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
import { useToast } from '@/hooks/use-toast';

const FormSchema = z.object({
  githubProfileUrl: z.string().url({ message: 'Please enter a valid GitHub profile URL.' }),
});

type GithubFormProps = {
  onSubmit: (username: string) => void;
  onLoading: (loading: boolean) => void;
  onError: (error: string) => void;
  isLoading: boolean;
};

export function GithubForm({ onSubmit, onLoading, onError, isLoading }: GithubFormProps) {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      githubProfileUrl: '',
    },
  });

  function getUsernameFromUrl(url: string): string | null {
    try {
      const urlObject = new URL(url);
      if (urlObject.hostname !== 'github.com') {
        return null;
      }
      const pathParts = urlObject.pathname.split('/').filter(p => p.length > 0);
      return pathParts.length > 0 ? pathParts[0] : null;
    } catch (error) {
      return null;
    }
  }

  async function handleSubmit(data: z.infer<typeof FormSchema>) {
    onLoading(true);
    const username = getUsernameFromUrl(data.githubProfileUrl);
    
    if (username) {
      onSubmit(username);
    } else {
      const errorMessage = 'Could not extract a username. Please use a valid GitHub profile URL (e.g., https://github.com/username).';
      onError(errorMessage);
      form.setError('githubProfileUrl', { type: 'manual', message: errorMessage });
      toast({
        title: 'Invalid URL',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="w-full space-y-4">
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
