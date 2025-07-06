'use client';

import { useState } from 'react';
import type { AnalyzeGithubProfileOutput } from '@/ai/flows/analyze-github-profile';
import { Github } from 'lucide-react';
import { GithubForm } from '@/components/github-form';
import { Report } from '@/components/report';
import { ReportSkeleton } from '@/components/report-skeleton';

export default function Home() {
  const [analysis, setAnalysis] = useState<AnalyzeGithubProfileOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalysis = async (data: AnalyzeGithubProfileOutput) => {
    setAnalysis(data);
    setIsLoading(false);
    setError(null);
  };

  const handleLoading = (loading: boolean) => {
    setIsLoading(loading);
    if (loading) {
      setAnalysis(null);
      setError(null);
    }
  };

  const handleError = (err: string) => {
    setError(err);
    setIsLoading(false);
    setAnalysis(null);
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center bg-background p-4 md:p-8">
      <div className="w-full max-w-4xl">
        <header className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex items-center gap-3">
            <svg role="img" viewBox="0 0 24 24" className="h-10 w-10 text-primary" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><title>GitLook</title><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.91 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
            <h1 className="text-4xl md:text-5xl font-bold text-primary tracking-tight font-headline">
              GitLook
            </h1>
          </div>
          <p className="max-w-2xl text-lg text-muted-foreground">
            Get an instant, AI-powered analysis of your GitHub profile. Receive frank feedback and actionable tips to make your profile shine.
          </p>
        </header>

        <GithubForm
          onAnalysisComplete={handleAnalysis}
          onLoading={handleLoading}
          onError={handleError}
          isLoading={isLoading}
        />

        <div className="mt-8">
          {isLoading && <ReportSkeleton />}
          {error && (
            <div className="flex justify-center items-center h-40 rounded-lg border border-destructive/50 bg-destructive/10 text-destructive-foreground p-4">
              <p className="text-center font-medium text-red-600">{error}</p>
            </div>
          )}
          {analysis && !isLoading && <Report analysis={analysis} />}
        </div>

        <footer className="mt-12 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} GitLook. All Rights Reserved.</p>
        </footer>
      </div>
    </main>
  );
}
