'use client';

import { useRef } from 'react';
import type { GenerateMCQOutput } from '@/ai/flows/generate-mcq-flow';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { CheckCircle2, XCircle, Award, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import html2canvas from 'html2canvas';

type QuizResultsProps = {
  username: string;
  questions: GenerateMCQOutput['questions'];
  answers: string[];
};

export function QuizResults({ username, questions, answers }: QuizResultsProps) {
  const reportCardRef = useRef<HTMLDivElement>(null);
  
  const correctAnswers = answers.filter(
    (answer, index) => answer === questions[index].correctAnswer
  ).length;
  const score = Math.round((correctAnswers / questions.length) * 100);

  let scoreComment = '';
  if (score >= 90) scoreComment = "Excellent! A true master of your craft.";
  else if (score >= 75) scoreComment = "Great job! You clearly know your stuff.";
  else if (score >= 50) scoreComment = "Solid performance! A little review will make you unstoppable.";
  else scoreComment = "Good effort! Keep learning and building.";

  const handleDownload = () => {
    if (reportCardRef.current) {
        const element = reportCardRef.current;
        const backgroundColor = window.getComputedStyle(element).backgroundColor;

        html2canvas(element, {
            backgroundColor: backgroundColor,
            scale: 2,
            useCORS: true,
        }).then((canvas) => {
            const link = document.createElement('a');
            link.download = `gitlook-quiz-report-${username}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        });
    }
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center bg-background p-4 md:p-8">
        <div className="absolute top-0 left-0 w-full h-full bg-grid-slate-100/50 dark:bg-grid-slate-900/50 [mask-image:linear-gradient(to_bottom,white,transparent)]"></div>
        <div className="w-full max-w-4xl z-10">
            <header className="mb-8 flex flex-col items-center text-center">
                <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 260, damping: 20 } }}>
                    <Award className="w-20 h-20 text-yellow-400" />
                </motion.div>
                <h1 className="text-4xl md:text-5xl font-bold text-primary tracking-tight font-headline mt-4">
                    Test Results for @{username}
                </h1>
                <p className="max-w-2xl text-lg text-muted-foreground mt-2">
                    {scoreComment}
                </p>
            </header>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.2 } }}>
                <Card className="mb-8" ref={reportCardRef}>
                    <CardHeader className="text-center items-center p-8 bg-secondary/50 rounded-t-lg">
                        <CardTitle className="text-3xl">Your Score</CardTitle>
                        <div className="text-8xl font-bold text-primary py-4">{score}%</div>
                        <CardDescription className="text-xl">{correctAnswers} out of {questions.length} correct</CardDescription>
                    </CardHeader>
                    <CardContent className="p-6">
                       <h3 className="text-xl font-semibold mb-4 text-center">Question Breakdown</h3>
                        <Accordion type="single" collapsible className="w-full">
                            {questions.map((q, index) => {
                                const userAnswer = answers[index];
                                const isCorrect = userAnswer === q.correctAnswer;
                                return (
                                    <AccordionItem value={`item-${index}`} key={index}>
                                        <AccordionTrigger>
                                            <div className="flex items-center gap-3">
                                                {isCorrect ? (
                                                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                                                ) : (
                                                    <XCircle className="h-5 w-5 text-red-500" />
                                                )}
                                                <span className="text-left">Question {index + 1}: {q.question}</span>
                                            </div>
                                        </AccordionTrigger>
                                        <AccordionContent className="pl-10">
                                            <p><strong>Your Answer:</strong> <span className={!isCorrect ? 'text-red-500' : 'text-green-500'}>{userAnswer || 'Not answered'}</span></p>
                                            {!isCorrect && <p><strong>Correct Answer:</strong> <span className="text-green-500">{q.correctAnswer}</span></p>}
                                        </AccordionContent>
                                    </AccordionItem>
                                );
                            })}
                        </Accordion>
                    </CardContent>
                </Card>
            </motion.div>

            <div className="flex justify-center">
                <Button onClick={handleDownload} size="lg">
                    <Download className="mr-2 h-5 w-5" />
                    Download Report Card
                </Button>
            </div>
        </div>
    </main>
  );
}
