'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { generateMCQAction } from '@/app/actions';
import type { GenerateMCQOutput } from '@/ai/flows/generate-mcq-flow';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import { QuizResults } from '@/components/quiz-results';

type Question = GenerateMCQOutput['questions'][0];

function QuizSkeleton() {
  return (
    <Card className="w-full max-w-2xl animate-pulse">
      <CardHeader>
        <div className="h-4 bg-muted rounded w-1/4 mb-2"></div>
        <div className="h-8 bg-muted rounded w-3/4"></div>
        <div className="h-4 bg-muted rounded w-full mt-1"></div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-10 bg-muted rounded w-full"></div>
        <div className="h-10 bg-muted rounded w-full"></div>
        <div className="h-10 bg-muted rounded w-full"></div>
        <div className="h-10 bg-muted rounded w-full"></div>
      </CardContent>
      <CardFooter>
        <div className="h-10 bg-muted rounded w-24"></div>
      </CardFooter>
    </Card>
  );
}

export default function TestPage() {
  const params = useParams();
  const router = useRouter();
  const username = typeof params.username === 'string' ? params.username : '';

  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (!username) return;

    const fetchQuestions = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await generateMCQAction({ username });
        if (result && result.questions) {
          setQuestions(result.questions);
        } else {
          throw new Error('Failed to generate quiz questions.');
        }
      } catch (e) {
        if (e instanceof Error) {
          setError(e.message);
        } else {
          setError('An unknown error occurred while generating the quiz.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuestions();
  }, [username]);

  const handleNextQuestion = () => {
    if (selectedAnswer) {
      const newAnswers = [...answers];
      newAnswers[currentQuestionIndex] = selectedAnswer;
      setAnswers(newAnswers);
      setSelectedAnswer(null);

      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      } else {
        setShowResults(true);
      }
    }
  };

  if (isLoading) {
    return (
      <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 md:p-8">
        <div className="flex flex-col items-center text-center">
            <LoaderCircle className="h-12 w-12 animate-spin text-primary mb-4" />
            <h1 className="text-2xl font-bold">Generating Your Quiz...</h1>
            <p className="text-muted-foreground">The AI is crafting questions based on @{username}'s profile. Please wait.</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
        <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 md:p-8">
            <div className="w-full max-w-md text-center">
                <h1 className="text-2xl font-bold text-destructive mb-4">Quiz Generation Failed</h1>
                <p className="text-destructive-foreground bg-destructive/20 p-4 rounded-md mb-6">{error}</p>
                <Button onClick={() => router.push(`/${username}`)}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Report
                </Button>
            </div>
        </main>
    );
  }

  if (showResults) {
    return <QuizResults username={username} questions={questions} answers={answers} />;
  }
  
  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <main className="flex min-h-screen w-full flex-col items-center bg-background p-4 md:p-8">
        <div className="absolute top-0 left-0 w-full h-full bg-grid-slate-100/50 dark:bg-grid-slate-900/50 [mask-image:linear-gradient(to_bottom,white,transparent)]"></div>
        <div className="w-full max-w-3xl z-10">
            <header className="mb-8 flex flex-col items-center text-center relative">
                <Link href={`/${username}`} className="absolute left-0 top-2">
                    <Button variant="ghost">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Report
                    </Button>
                </Link>
                <h1 className="text-3xl md:text-4xl font-bold text-primary tracking-tight font-headline">
                    Knowledge Test: @{username}
                </h1>
                <p className="max-w-2xl text-md text-muted-foreground mt-2">
                    Answer the questions based on the user's public repositories.
                </p>
            </header>

            <Card className="w-full">
                <CardHeader>
                    <Progress value={progress} className="w-full mb-4" />
                    <CardDescription>Question {currentQuestionIndex + 1} of {questions.length}</CardDescription>
                    <CardTitle className="text-xl">{currentQuestion.question}</CardTitle>
                </CardHeader>
                <CardContent>
                    <RadioGroup onValueChange={setSelectedAnswer} value={selectedAnswer ?? ''} className="space-y-3">
                        {currentQuestion.options.map((option, index) => (
                            <Label key={index} htmlFor={`option-${index}`} className="flex items-center gap-4 p-4 rounded-lg border border-border has-[input:checked]:border-primary has-[input:checked]:bg-primary/10 transition-colors cursor-pointer">
                                <RadioGroupItem value={option} id={`option-${index}`} />
                                <span className="text-base">{option}</span>
                            </Label>
                        ))}
                    </RadioGroup>
                </CardContent>
                <CardFooter>
                    <Button onClick={handleNextQuestion} disabled={!selectedAnswer} size="lg" className="w-full sm:w-auto ml-auto">
                        {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish Test'}
                    </Button>
                </CardFooter>
            </Card>

            <footer className="mt-12 text-center text-sm text-muted-foreground">
                <p>&copy; {new Date().getFullYear()} GitLook. All Rights Reserved.</p>
            </footer>
        </div>
    </main>
  );
}
