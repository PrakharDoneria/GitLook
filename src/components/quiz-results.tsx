'use client';

import { useRef, useState } from 'react';
import type { GenerateMCQOutput } from '@/ai/flows/generate-mcq-flow';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { CheckCircle2, XCircle, Award, Download, DollarSign } from 'lucide-react';
import { motion } from 'framer-motion';
import html2canvas from 'html2canvas';
import { useToast } from '@/hooks/use-toast';
import PayPalButtonWrapper from './paypal-button-wrapper';


type QuizResultsProps = {
  username: string;
  questions: GenerateMCQOutput['questions'];
  answers: string[];
};

export function QuizResults({ username, questions, answers }: QuizResultsProps) {
  const reportCardRef = useRef<HTMLDivElement>(null);
  const [showPayPal, setShowPayPal] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();
  const payPalClientId = "AVttBMoB-o6cNCXYbM7ryyBypgnGuObtRdTGRAQqN_Ckw14K1YKl15N4CK_SnHL62m5tfxAsEj_249pv";

  
  const correctAnswers = answers.filter(
    (answer, index) => answer === questions[index].correctAnswer
  ).length;
  const score = Math.round((correctAnswers / questions.length) * 100);

  let scoreComment = '';
  if (score >= 90) scoreComment = "Excellent! A true master of your craft.";
  else if (score >= 75) scoreComment = "Great job! You clearly know your stuff.";
  else if (score >= 50) scoreComment = "Solid performance! A little review will make you unstoppable.";
  else scoreComment = "Good effort! Keep learning and building.";

  const handleDownload = async (withWatermark: boolean) => {
    if (reportCardRef.current) {
        setIsDownloading(true);
        toast({ title: "Preparing Download", description: "Your report card is being generated." });

        try {
            const element = reportCardRef.current;
            const canvas = await html2canvas(element, {
                scale: 2,
                useCORS: true,
                backgroundColor: null,
            });
            
            const link = document.createElement('a');
            const premiumSuffix = withWatermark ? '' : '-premium';
            link.download = `gitlook-quiz-report-${username}${premiumSuffix}.png`;

            if (withWatermark) {
                 const newCanvas = document.createElement('canvas');
                 newCanvas.width = canvas.width;
                 newCanvas.height = canvas.height;
                 const ctx = newCanvas.getContext('2d');

                 if (ctx) {
                    ctx.drawImage(canvas, 0, 0);

                    const isDarkMode = document.documentElement.classList.contains('dark');
                    ctx.fillStyle = isDarkMode ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.6)';
                    ctx.textAlign = 'right';
                    ctx.textBaseline = 'bottom';
                    const scale = 2;

                    const padding = 20 * scale;
                    const lineSpacing = 8 * scale;
                    const urlFontSize = 14 * scale;
                    const mainTextFontSize = 16 * scale;
                    
                    ctx.font = `normal ${urlFontSize}px sans-serif`;
                    ctx.fillText('https://www.linkedin.com/company/79439971/', newCanvas.width - padding, newCanvas.height - padding);
                    
                    ctx.font = `bold ${mainTextFontSize}px sans-serif`;
                    ctx.fillText('Make Your Free GitHub Report on GitLook by ProTec Games', newCanvas.width - padding, newCanvas.height - padding - urlFontSize - lineSpacing);

                    link.href = newCanvas.toDataURL('image/png');
                 } else {
                    link.href = canvas.toDataURL('image/png');
                 }
            } else {
                 link.href = canvas.toDataURL('image/png');
            }
            
            link.click();
            toast({ title: "Download Started", description: "Your report card has been downloaded." });

        } catch(error) {
            console.error("Error during download:", error);
            toast({ title: "Download Failed", description: "Something went wrong while generating the image.", variant: "destructive" });
        } finally {
            setIsDownloading(false);
        }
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

            <div className="flex flex-col sm:flex-row flex-wrap justify-center items-start gap-4">
                {showPayPal ? (
                    <Card className="w-full max-w-sm p-4 text-center border-primary">
                        <CardDescription className="mb-4">
                            Complete your payment to download the report card without the watermark.
                        </CardDescription>
                        <PayPalButtonWrapper
                            clientId={payPalClientId}
                            amount="2.99"
                            description="GitLook Quiz Report - Watermark-Free Download"
                            onSuccess={() => {
                                toast({ title: "Payment Successful!", description: "Your download is starting." });
                                handleDownload(false);
                                setShowPayPal(false);
                            }}
                            onError={(errorMsg) => {
                                toast({ title: "Payment Error", description: errorMsg, variant: "destructive" });
                                setShowPayPal(false);
                            }}
                        />
                        <Button variant="link" size="sm" onClick={() => setShowPayPal(false)} className="mt-2">
                            Cancel Payment
                        </Button>
                    </Card>
                ) : (
                <>
                    <Button onClick={() => handleDownload(true)} size="lg" variant="outline" disabled={isDownloading}>
                    <Download className="mr-2 h-5 w-5" />
                    {isDownloading ? 'Downloading...' : 'Download Report Card (Free)'}
                    </Button>
                    <Button onClick={() => setShowPayPal(true)} size="lg" disabled={isDownloading}>
                        <DollarSign className="mr-2 h-5 w-5" />
                        Get Watermark-Free ($2.99)
                    </Button>
                </>
                )}
            </div>
        </div>
    </main>
  );
}
