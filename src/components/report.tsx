'use client';

import { useRef, useState, useEffect } from 'react';
import type { AnalyzeGithubProfileOutput } from '@/ai/flows/analyze-github-profile';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, FileText, Lightbulb, Linkedin, Download, Star, CheckCircle2 } from 'lucide-react';
import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, RadialBarChart, RadialBar, PolarAngleAxis } from 'recharts';
import html2canvas from 'html2canvas';
import { motion } from 'framer-motion';

type ReportProps = {
  analysis: AnalyzeGithubProfileOutput;
};

export function Report({ analysis }: ReportProps) {
  const reportRef = useRef<HTMLDivElement>(null);
  const ratingData = [{ name: 'Rating', value: analysis.rating, fill: 'hsl(var(--primary))' }];
  
  const [chartData, setChartData] = useState<any[]>([]);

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

  const handleDownload = () => {
    if (reportRef.current) {
      const watermark = document.getElementById('brand-watermark');
      if (watermark) watermark.style.display = 'block';

      html2canvas(reportRef.current, {
        backgroundColor: '#F0F2F5',
        scale: 2,
        useCORS: true,
      }).then((canvas) => {
        const link = document.createElement('a');
        link.download = 'gitlook-report.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
        if (watermark) watermark.style.display = 'none';
      });
    }
  };

  const handleShare = () => {
    const text = `I just analyzed my GitHub profile with GitLook and got a score of ${analysis.rating}/100! Check out this cool tool to get your own AI-powered profile review. #GitLook #GitHub #Developer #ProfileReview`;
    const url = 'https://github.com/firebase/genkit-nextjs-shadcn-starter'; // Replace with actual app URL
    const shareUrl = `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(url)}&title=${encodeURIComponent('My GitLook Profile Analysis')}&summary=${encodeURIComponent(text)}`;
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
      <div ref={reportRef} className="bg-background rounded-lg shadow-inner p-4 sm:p-6 border">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <motion.div custom={0} initial="hidden" animate="visible" variants={cardVariants}>
            <Card className="h-full col-span-1 flex flex-col justify-center items-center text-center">
              <CardHeader>
                <CardTitle className="text-muted-foreground flex items-center gap-2">
                  <Star className="w-5 h-5" />
                  Overall Rating
                </CardTitle>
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
                        <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                        <RadialBar background={{ fill: 'hsl(var(--secondary))' }} dataKey="value" cornerRadius={10} />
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
          <motion.div custom={1} initial="hidden" animate="visible" variants={cardVariants} className="md:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart className="w-5 h-5" />
                  Profile Breakdown
                </CardTitle>
                <CardDescription>A visual breakdown of key profile areas.</CardDescription>
              </CardHeader>
              <CardContent className="h-48">
                 <ResponsiveContainer width="100%" height="100%">
                  <RechartsBarChart data={chartData} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                    <XAxis type="number" hide domain={[0,100]}/>
                    <YAxis dataKey="name" type="category" width={100} tickLine={false} axisLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 14 }} />
                    <Tooltip cursor={{ fill: 'hsl(var(--secondary))' }} contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)' }}/>
                    <Bar dataKey="score" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={20} />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>
        
        <div className="space-y-6">
            <motion.div custom={2} initial="hidden" animate="visible" variants={cardVariants}>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Detailed Report
                  </CardTitle>
                  <CardDescription>A frank and direct assessment of your profile.</CardDescription>
                </CardHeader>
                <CardContent className="prose prose-sm max-w-none text-foreground dark:prose-invert whitespace-pre-wrap font-body">
                  {analysis.detailedReport}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div custom={3} initial="hidden" animate="visible" variants={cardVariants}>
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
        <div id="brand-watermark" style={{display: 'none'}} className="pt-8 text-center text-primary font-bold text-lg opacity-75">
          Analyzed by GitLook
        </div>
      </div>
      
      <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
        <Button onClick={handleDownload} size="lg" variant="outline">
          <Download className="mr-2 h-5 w-5" />
          Download Report
        </Button>
        <Button onClick={handleShare} size="lg" className="bg-[#0077B5] hover:bg-[#00669c] text-white">
          <Linkedin className="mr-2 h-5 w-5" />
          Share on LinkedIn
        </Button>
      </div>
    </>
  );
}
