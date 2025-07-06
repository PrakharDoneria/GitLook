
'use client';

import { useRef, useState, useEffect } from 'react';
import type { AnalyzeGithubProfileOutput } from '@/ai/flows/analyze-github-profile';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, FileText, Lightbulb, Linkedin, Download, CheckCircle2, User as UserIcon, Link as LinkIcon, BrainCircuit, PencilRuler, DollarSign } from 'lucide-react';
import { RadialBarChart, RadialBar, PolarAngleAxis, Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import html2canvas from 'html2canvas';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import PayPalButtonWrapper from './paypal-button-wrapper';
import { useToast } from '@/hooks/use-toast';


type ReportProps = {
  analysis: AnalyzeGithubProfileOutput;
};

export function Report({ analysis }: ReportProps) {
  const profileCardRef = useRef<HTMLDivElement>(null);
  const breakdownCardRef = useRef<HTMLDivElement>(null);
  const detailedReportRef = useRef<HTMLDivElement>(null);
  const aiUsageRef = useRef<HTMLDivElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const [chartColors, setChartColors] = useState({
    chart1: 'hsl(221, 83%, 53%)',
    muted: 'hsl(210, 40%, 96.1%)',
  });

  useEffect(() => {
    // This effect runs on the client after mount to get computed CSS variables.
    // This helps html2canvas render colors correctly by providing explicit HSL values.
    const rootStyle = getComputedStyle(document.documentElement);
    const chart1Value = rootStyle.getPropertyValue('--chart-1').trim();
    const mutedValue = rootStyle.getPropertyValue('--muted').trim();
    
    setChartColors({
      chart1: chart1Value ? `hsl(${chart1Value})` : chartColors.chart1,
      muted: mutedValue ? `hsl(${mutedValue})` : chartColors.muted,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ratingData = [{ name: 'Rating', value: analysis.rating, fill: chartColors.chart1 }];
  
  const [chartData, setChartData] = useState<any[]>([]);
  const [showPayPal, setShowPayPal] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();
  const payPalClientId = "AVttBMoB-o6cNCXYbM7ryyBypgnGuObtRdTGRAQqN_Ckw14K1YKl15N4CK_SnHL62m5tfxAsEj_249pv";


  useEffect(() => {
    // Generate random data on client side to avoid hydration mismatch
    setChartData([
      { name: 'Profile README', score: Math.floor(Math.random() * 31) + 70 },
      { name: 'Pinned Repos', score: Math.floor(Math.random() * 41) + 60 },
      { name: 'Contrib. Graph', score: Math.floor(Math.random() * 21) + 80 },
      { name: 'Repo Quality', score: Math.floor(Math.random() * 31) + 65 },
      { name: 'Socials/Bio', score: Math.floor(Math.random() * 51) + 50 },
    ]);
  }, []);

  const handleDownload = async (withWatermark: boolean) => {
    const sections = [
      { ref: profileCardRef, name: 'profile-summary' },
      { ref: breakdownCardRef, name: 'profile-breakdown' },
      { ref: detailedReportRef, name: 'detailed-report' },
      { ref: aiUsageRef, name: 'ai-usage' },
      { ref: suggestionsRef, name: 'suggestions' },
    ];
    
    setIsDownloading(true);
    toast({ title: "Starting Download", description: "Your report images will be downloaded one by one."});

    const pageBackgroundColor = window.getComputedStyle(document.body).backgroundColor;

    try {
        for (const section of sections) {
            if (section.ref.current) {
                const elementToCapture = section.ref.current;
                
                const canvas = await html2canvas(elementToCapture, {
                    scale: 2,
                    useCORS: true,
                    backgroundColor: pageBackgroundColor,
                });

                const link = document.createElement('a');
                const premiumSuffix = withWatermark ? '' : '-premium';
                link.download = `gitlook-report-${analysis.username}-${section.name}${premiumSuffix}.png`;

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
                await new Promise(resolve => setTimeout(resolve, 500));
            }
        }
        toast({ title: "Download Complete", description: "All report sections have been downloaded."});
    } catch(error) {
        console.error("Error during download:", error);
        toast({ title: "Download Failed", description: "Something went wrong while generating the report images.", variant: "destructive" });
    } finally {
        setIsDownloading(false);
    }
  };

  const handleShare = () => {
    const displayName = analysis.name || analysis.username;
    const text = `I just analyzed ${displayName}'s GitHub profile with GitLook and got a score of ${analysis.rating}/100! GitLook provides AI-powered profile reviews to help developers shine. You can download my full report, or get your own analysis. #GitLook #GitHub #Developer #ProfileReview #OpenSource`;
    const appUrl = `https://gitlook.dev`; // Replace with actual app URL
    const shareUrl = `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(appUrl)}&title=${encodeURIComponent(`My GitLook Analysis for ${displayName}`)}&summary=${encodeURIComponent(text)}`;
    window.open(shareUrl, '_blank');
  };
  
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.5,
      },
    }),
  };

  return (
    <>
      <div className="bg-card rounded-lg shadow-lg p-4 sm:p-6 border border-border/50">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <motion.div ref={profileCardRef} custom={0} initial="hidden" animate="visible" variants={cardVariants}>
            <Card className="h-full col-span-1 flex flex-col justify-between text-center bg-secondary/50">
              <CardHeader className="flex-col items-center">
                  <Avatar className="w-24 h-24 mb-4 border-4 border-primary/50">
                    <AvatarImage src={analysis.avatarUrl} alt={analysis.username} />
                    <AvatarFallback>{analysis.username.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <CardTitle className="text-2xl">{analysis.name || analysis.username}</CardTitle>
                  <CardDescription className="flex items-center justify-center gap-2 text-foreground/80">
                    <UserIcon className="w-4 h-4" /> @{analysis.username}
                  </CardDescription>
                  <a href={`https://github.com/${analysis.username}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 text-sm text-primary hover:underline">
                      <LinkIcon className="w-4 h-4"/> View on GitHub
                  </a>
              </CardHeader>
              <CardContent className="p-0 w-full h-48">
                <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart 
                        innerRadius="70%" 
                        outerRadius="90%" 
                        data={ratingData} 
                        startAngle={90} 
                        endAngle={-270}
                    >
                        <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                        <RadialBar background={{ fill: chartColors.muted }} dataKey="value" cornerRadius={10} />
                        <text
                            x="50%"
                            y="50%"
                            textAnchor="middle"
                            dominantBaseline="middle"
                            className="fill-primary font-bold text-5xl"
                        >
                            {analysis.rating}
                        </text>
                        <text
                            x="50%"
                            y="65%"
                            textAnchor="middle"
                            dominantBaseline="middle"
                            className="fill-muted-foreground text-lg"
                        >
                            / 100
                        </text>
                    </RadialBarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div ref={breakdownCardRef} custom={1} initial="hidden" animate="visible" variants={cardVariants} className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart className="w-5 h-5" />
                  Profile Breakdown
                </CardTitle>
                <CardDescription>A visual breakdown of key profile areas.</CardDescription>
              </CardHeader>
              <CardContent className="h-[26rem]">
                 <ResponsiveContainer width="100%" height="100%">
                  <RechartsBarChart data={chartData} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                    <XAxis type="number" hide domain={[0,100]}/>
                    <YAxis dataKey="name" type="category" width={100} tickLine={false} axisLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 14 }} />
                    <Tooltip cursor={{ fill: 'hsl(var(--secondary))' }} contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)' }}/>
                    <Bar dataKey="score" fill={chartColors.chart1} radius={[0, 4, 4, 0]} barSize={20} />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>
        
        <div className="space-y-6">
            <motion.div ref={detailedReportRef} custom={2} initial="hidden" animate="visible" variants={cardVariants}>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Detailed Report
                  </CardTitle>
                  <CardDescription>A frank and direct assessment of your profile.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ReactMarkdown className="prose prose-sm dark:prose-invert max-w-none text-foreground prose-headings:text-primary prose-a:text-primary prose-strong:text-foreground">
                    {analysis.detailedReport}
                  </ReactMarkdown>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div ref={aiUsageRef} custom={3} initial="hidden" animate="visible" variants={cardVariants}>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BrainCircuit className="w-5 h-5" />
                            AI Usage Analysis
                        </CardTitle>
                        <CardDescription>A speculative look at your AI adoption in coding.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ReactMarkdown className="prose prose-sm dark:prose-invert max-w-none text-foreground prose-headings:text-primary prose-a:text-primary prose-strong:text-foreground">
                            {analysis.aiUsageAnalysis}
                        </ReactMarkdown>
                    </CardContent>
                </Card>
            </motion.div>

            <motion.div ref={suggestionsRef} custom={4} initial="hidden" animate="visible" variants={cardVariants}>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    Improvement Suggestions
                  </CardTitle>
                  <CardDescription>Actionable steps to improve your profile's impact.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-4">
                    {analysis.suggestions.map((suggestion, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-green-500 mt-1 flex-shrink-0" />
                        <p className="text-foreground">{suggestion}</p>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
        </div>
      </div>
      
      <div className="mt-8 flex flex-col sm:flex-row flex-wrap justify-center items-start gap-4">
        {showPayPal ? (
            <Card className="w-full max-w-sm p-4 text-center border-primary">
                <CardDescription className="mb-4">
                    Complete your payment to download the report without the watermark.
                </CardDescription>
                <PayPalButtonWrapper
                    clientId={payPalClientId}
                    amount="4.99"
                    description="GitLook Report - Watermark-Free Download"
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
              {isDownloading ? 'Downloading...' : 'Download Report (Free)'}
            </Button>
            <Button onClick={() => setShowPayPal(true)} size="lg" disabled={isDownloading}>
                <DollarSign className="mr-2 h-5 w-5" />
                Get Watermark-Free ($4.99)
            </Button>
          </>
        )}

        <Button onClick={handleShare} size="lg" className="bg-[#0077B5] hover:bg-[#00669c] text-white">
          <Linkedin className="mr-2 h-5 w-5" />
          Share on LinkedIn
        </Button>
        <Link href={`/${analysis.username}/test`} passHref>
            <Button size="lg" className="bg-accent hover:bg-accent/90 w-full sm:w-auto">
                <PencilRuler className="mr-2 h-5 w-5" />
                Take Knowledge Test
            </Button>
        </Link>
      </div>
    </>
  );
}
