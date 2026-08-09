
'use client';

import { useState, useEffect } from 'react';
import withAuth from '@/components/auth/withAuth';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, orderBy, limit, doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Sparkles, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Brain, 
  Loader2, 
  Zap, 
  Calendar,
  AlertCircle,
  Lightbulb,
  Info
} from 'lucide-react';
import { generateWellnessInsights, type WellnessInsightsOutput } from '@/ai/flows/wellness-insights';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

function InsightsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  
  const [insights, setInsights] = useState<WellnessInsightsOutput | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Data Hooks
  const userRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  const { data: profile } = useDoc(userRef);

  const moodLogsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'moodLogs'),
      orderBy('timestamp', 'desc'),
      limit(14)
    );
  }, [firestore, user]);
  const { data: moodLogs } = useCollection(moodLogsQuery);

  const assessmentQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'assessments'),
      orderBy('timestamp', 'desc'),
      limit(14)
    );
  }, [firestore, user]);
  const { data: assessments } = useCollection(assessmentQuery);

  const runAnalysis = async () => {
    if (!moodLogs || moodLogs.length < 3) return;
    
    setIsGenerating(true);
    try {
      const result = await generateWellnessInsights({
        moodHistory: moodLogs.map(l => ({
          mood: l.mood,
          stressLevel: l.stressLevel,
          sleepHours: l.sleepHours || 0,
          timestamp: l.timestamp,
        })),
        assessmentSummary: assessments?.[0]?.prediction?.riskLevel,
        userName: profile?.displayName,
      });
      setInsights(result);
    } catch (error) {
      console.error('Failed to generate insights:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (moodLogs && moodLogs.length >= 3 && !insights && !isGenerating) {
      runAnalysis();
    }
  }, [moodLogs]);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AppSidebar />
      <main className="flex-1 p-6 md:p-10">
        <div className="max-w-6xl mx-auto space-y-10">
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight italic">Longitudinal Trends</h1>
              <p className="text-slate-500 font-medium">Visualizing changes in model-estimated scores over time.</p>
            </div>
            <Button 
              onClick={runAnalysis} 
              disabled={isGenerating || (moodLogs?.length || 0) < 3}
              className="bg-slate-900 hover:bg-slate-800 text-white rounded-[1.25rem] h-14 px-8 shadow-2xl transition-all font-black uppercase tracking-widest"
            >
              {isGenerating ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Sparkles className="w-5 h-5 mr-2 text-sky-400" />}
              Refresh Analysis
            </Button>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Assessment History Detail */}
            <Card className="rounded-[3rem] border-none shadow-sm bg-white overflow-hidden">
               <CardHeader className="p-10 border-b border-slate-50">
                 <CardTitle className="text-xl font-bold flex items-center gap-3">
                   <Calendar className="w-6 h-6 text-sky-500" />
                   Assessment History
                 </CardTitle>
                 <p className="text-slate-400 text-xs mt-1">Previous wellness check-ins analyzed by GSHS model.</p>
               </CardHeader>
               <CardContent className="p-0">
                  {assessments?.length === 0 ? (
                    <div className="p-20 text-center space-y-4">
                       <AlertCircle className="w-12 h-12 text-slate-100 mx-auto" />
                       <p className="text-slate-400 font-medium italic">No previous check-ins found.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-50">
                       {assessments?.map((a, i) => (
                         <div key={i} className="p-8 flex items-center justify-between hover:bg-slate-50 transition-colors">
                            <div className="space-y-1">
                               <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{format(new Date(a.timestamp), 'MMM d, yyyy • h:mm a')}</p>
                               <p className="text-sm font-bold text-slate-800">Indication: <span className={a.prediction?.riskLevel === 'High' ? 'text-rose-500' : 'text-emerald-500'}>{a.prediction?.riskLevel} Pattern</span></p>
                            </div>
                            <div className="text-right">
                               <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Model Score</p>
                               <p className="text-2xl font-black italic text-slate-900">{(a.prediction?.riskScore * 100).toFixed(1)}%</p>
                            </div>
                         </div>
                       ))}
                    </div>
                  )}
               </CardContent>
            </Card>

            <div className="space-y-8">
               <Card className="rounded-[3rem] border-none shadow-xl bg-slate-900 text-white p-10 space-y-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-10 opacity-10">
                    <Info className="w-32 h-32" />
                  </div>
                  <div className="relative z-10">
                    <Badge variant="outline" className="border-white/10 text-white text-[9px] uppercase tracking-widest mb-4">Metric Context</Badge>
                    <h3 className="text-2xl font-black italic mb-4">Change in Model-Estimated Risk Score</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      This system tracks how your responses align with GSHS Jaipur 2022 patterns. 
                      An increase or decrease in the score reflects changes in self-reported stressors and habits, 
                      <strong> not a medical improvement or clinical deterioration.</strong>
                    </p>
                  </div>
               </Card>

               <Card className="rounded-[3rem] border-none shadow-sm bg-emerald-50 border-emerald-100 p-10">
                  <CardTitle className="text-lg font-bold flex items-center gap-2 text-emerald-800 mb-6">
                    <Lightbulb className="w-5 h-5 text-emerald-600" />
                    Trend Insight
                  </CardTitle>
                  <p className="text-emerald-900 font-bold leading-relaxed italic text-lg">
                    {insights?.summary || "Log more data to see how your habits correlate with your wellness indications."}
                  </p>
               </Card>
            </div>
          </div>

          {insights && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
               {insights.keyStats.map((stat, i) => (
                  <Card key={i} className="border-none shadow-sm rounded-[2.5rem] overflow-hidden bg-white p-8 group">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{stat.label}</span>
                      {stat.trend === 'up' ? <TrendingUp className="w-5 h-5 text-rose-500" /> : stat.trend === 'down' ? <TrendingDown className="w-5 h-5 text-emerald-500" /> : <Minus className="w-5 h-5 text-slate-300" />}
                    </div>
                    <div className="text-4xl font-black text-slate-900 mb-2 italic group-hover:translate-x-2 transition-transform">{stat.value}</div>
                    <p className="text-[11px] text-slate-500 leading-tight font-medium">{stat.description}</p>
                  </Card>
                ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default withAuth(InsightsPage);
