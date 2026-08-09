
'use client';

import { useMemo, useState } from 'react';
import withAuth from '@/components/auth/withAuth';
import { useUser, useFirestore, useCollection, useMemoFirebase, addDocumentNonBlocking, useDoc } from '@/firebase';
import { collection, query, orderBy, limit, doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { 
  Smile, 
  Frown, 
  Meh, 
  Activity, 
  TrendingUp, 
  Loader2, 
  Sparkles, 
  Flame,
  Award,
  ShieldCheck,
  Brain,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Circle
} from 'lucide-react';
import { format, isSameDay } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { MODEL_VERSION } from '@/lib/ml/inference-engine';

function Dashboard() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [checkInMood, setCheckInMood] = useState('good');
  const [checkInStress, setCheckInStress] = useState([5]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const userRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: profile } = useDoc(userRef);

  // Data Queries - Strictly Scoped to UID
  const assessmentQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'assessments'), 
      orderBy('timestamp', 'desc'), 
      limit(1)
    );
  }, [firestore, user]);
  const { data: assessments } = useCollection(assessmentQuery);

  const moodLogsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'moodLogs'),
      orderBy('timestamp', 'desc'),
      limit(14)
    );
  }, [firestore, user]);
  const { data: logs } = useCollection(moodLogsQuery);

  const habitLogsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'habitLogs'),
      orderBy('timestamp', 'desc'),
      limit(7)
    );
  }, [firestore, user]);
  const { data: habitLogs } = useCollection(habitLogsQuery);

  const journalQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'journalEntries'),
      orderBy('timestamp', 'desc'),
      limit(5)
    );
  }, [firestore, user]);
  const { data: recentJournals } = useCollection(journalQuery);

  // Status Detection
  const todayStatus = useMemo(() => {
    const today = new Date();
    return {
      mood: logs?.some(l => isSameDay(new Date(l.timestamp), today)),
      habits: habitLogs?.some(l => isSameDay(new Date(l.timestamp), today)),
      journal: recentJournals?.some(l => isSameDay(new Date(l.timestamp), today)),
      assessment: assessments?.some(l => isSameDay(new Date(l.timestamp), today)),
    };
  }, [logs, habitLogs, recentJournals, assessments]);

  // Participation Index - Measures engagement, not health.
  const participationData = useMemo(() => {
    const logCount = logs?.length || 0;
    const habitCount = habitLogs?.length || 0;
    const assessmentCount = assessments?.length || 0;
    const streak = profile?.journalStreak || 0;
    
    const score = Math.min(100, 
      (logCount * 4) + 
      (habitCount * 3) + 
      (assessmentCount * 15) + 
      (streak * 2)
    );

    return {
      total: score,
      status: score > 80 ? 'Elite' : score > 50 ? 'Active' : 'Starting Out'
    };
  }, [logs, habitLogs, assessments, profile]);

  const latestAssessment = assessments?.[0];

  const handleCheckIn = async () => {
    if (!user || !firestore) return;
    setIsSubmitting(true);
    try {
      const logData = {
        mood: checkInMood,
        stressLevel: checkInStress[0],
        timestamp: new Date().toISOString()
      };
      const colRef = collection(firestore, 'users', user.uid, 'moodLogs');
      addDocumentNonBlocking(colRef, logData);
      toast({ title: "Daily Check-in Recorded", description: "Your patterns have been updated." });
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Could not save your log." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AppSidebar />
      <main className="flex-1 p-6 md:p-10">
        <div className="max-w-6xl mx-auto space-y-10">
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight italic">
                Welcome back, {profile?.displayName || 'Student'}
              </h1>
              <p className="text-slate-500 font-medium">
                Today is {format(new Date(), 'EEEE, MMMM do')}. Here's your wellness overview.
              </p>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="px-5 py-2 rounded-full border-orange-200 bg-orange-50 text-orange-600 font-bold flex gap-2">
                <Flame className="w-4 h-4" />
                {profile?.journalStreak || 0} Day Streak
              </Badge>
              <Link href="/badges">
                <Badge variant="outline" className="px-5 py-2 rounded-full border-sky-200 bg-sky-50 text-sky-600 font-bold flex gap-2 hover:bg-sky-100 transition-colors">
                  <Award className="w-4 h-4" />
                  {profile?.badges?.length || 0} Achievements
                </Badge>
              </Link>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Primary ML Result - Using Non-Clinical Language */}
            <Card className="lg:col-span-2 shadow-2xl border-none bg-white rounded-[3rem] overflow-hidden relative group">
              <CardHeader className="bg-slate-900 text-white p-10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-sky-500/20 rounded-2xl">
                      <Brain className="w-8 h-8 text-sky-400" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl font-black italic tracking-tight">Wellness Pattern Indication</CardTitle>
                      <p className="text-[10px] uppercase font-black tracking-widest text-slate-400 opacity-80 mt-1">Verified: {MODEL_VERSION}</p>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-12 flex flex-col md:flex-row items-center justify-between gap-12">
                {!latestAssessment ? (
                  <div className="flex-1 text-center py-10 space-y-6">
                    <p className="text-slate-400 font-medium text-lg">No screening history found in your records.</p>
                    <Button asChild className="bg-sky-500 hover:bg-sky-600 rounded-2xl h-14 px-10 font-black uppercase tracking-widest shadow-xl shadow-sky-100 transition-all">
                      <Link href="/assessment">Begin Wellness Check-in</Link>
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="text-center md:text-left space-y-6">
                      <div className={`inline-block px-8 py-3 rounded-full text-white font-black uppercase tracking-[0.2em] shadow-lg ${
                        latestAssessment.prediction.riskLevel === 'High' ? 'bg-rose-500 shadow-rose-100' : 'bg-emerald-500 shadow-emerald-100'
                      }`}>
                        {latestAssessment.prediction.riskLevel} Pattern Identified
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Model-Estimated Score</p>
                        <p className="text-6xl font-black text-slate-800 italic">{(latestAssessment.prediction.riskScore * 100).toFixed(1)}%</p>
                      </div>
                      <p className="text-sm text-slate-500 leading-relaxed italic max-w-sm">
                        "{latestAssessment.prediction.explanation?.summary || 'Consistent patterns identified in screening responses.'}"
                      </p>
                    </div>
                    <div className="w-full md:w-72 space-y-6">
                       <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                         <ShieldCheck className="w-4 h-4 text-sky-500" />
                         Key Model Contributors
                       </p>
                       <div className="space-y-3">
                         {latestAssessment.prediction.explanation?.contributingFactors.map((f: any, i: number) => (
                           <div key={i} className="text-xs font-bold text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-100 transition-colors hover:border-sky-200">
                             {f.factor}
                           </div>
                         ))}
                       </div>
                       <Button asChild variant="outline" className="w-full h-12 rounded-xl border-slate-200 font-bold">
                         <Link href="/insights">View Pattern Trends</Link>
                       </Button>
                    </div>
                  </>
                )}
              </CardContent>
              <div className="px-12 pb-10 flex flex-col md:flex-row justify-between items-center gap-4 pt-6 border-t border-slate-50">
                <p className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em]">Note: This is a statistical estimate based on survey patterns, not a medical diagnosis.</p>
                <Link href="/assessment" className="text-sky-600 font-black uppercase tracking-widest text-[10px] hover:underline flex items-center gap-2">
                  Retake Check-in <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </Card>

            {/* Participation Index - Labeled as Activity Engagement */}
            <Card className="shadow-2xl border-none bg-gradient-to-br from-sky-500 to-indigo-600 text-white rounded-[3rem] overflow-hidden flex flex-col items-center justify-center p-10 text-center space-y-6">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-2">
                <Activity className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <CardTitle className="text-xl font-bold">Participation Index</CardTitle>
                <p className="text-sky-100 text-xs font-medium">Weekly engagement with wellness routines.</p>
              </div>
              <div className="relative w-36 h-36 flex items-center justify-center">
                 <svg className="w-full h-full transform -rotate-90">
                   <circle cx="72" cy="72" r="64" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-white/10" />
                   <circle cx="72" cy="72" r="64" stroke="currentColor" strokeWidth="10" fill="transparent" strokeDasharray={402} strokeDashoffset={402 - (402 * participationData.total / 100)} className="text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.4)] transition-all duration-1000" />
                 </svg>
                 <span className="absolute text-4xl font-black italic">{participationData.total}%</span>
              </div>
              <Badge className="bg-white/20 text-white border-none py-1.5 px-4 rounded-full text-[10px] font-black uppercase tracking-widest">{participationData.status} Engagement</Badge>
            </Card>
          </div>

          {/* Daily Checklist Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatusCard icon={Smile} title="Mood Log" done={todayStatus.mood} href="/dashboard" />
            <StatusCard icon={BookOpen} title="Journal" done={todayStatus.journal} href="/journal" />
            <StatusCard icon={Sparkles} title="Habit Tracker" done={todayStatus.habits} href="/habits" />
            <StatusCard icon={CalendarCheck} title="Assessment" done={todayStatus.assessment} href="/assessment" />
          </div>

          {/* Daily Pulse Section */}
          <Card className="shadow-sm border-slate-200 rounded-[2.5rem] bg-white overflow-hidden">
            <CardHeader className="p-10 border-b border-slate-50 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xl font-bold flex items-center gap-3">
                  <Sparkles className="w-6 h-6 text-sky-500" />
                  Quick Daily Pulse
                </CardTitle>
                <p className="text-slate-400 text-xs mt-1">Check in on how you're feeling right now.</p>
              </div>
              {todayStatus.mood ? (
                <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 py-1.5 px-4 rounded-full text-[10px] font-black uppercase tracking-widest flex gap-2">
                  <CheckCircle2 className="w-3 h-3" /> Checked In
                </Badge>
              ) : (
                <Badge variant="secondary" className="bg-slate-50 text-slate-500 uppercase tracking-widest text-[9px] font-black">Today's Entry Pending</Badge>
              )}
            </CardHeader>
            <CardContent className="p-10">
              {todayStatus.mood ? (
                <div className="text-center py-10 space-y-4">
                  <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <p className="text-slate-600 font-bold">You've recorded your pulse for today!</p>
                  <p className="text-sm text-slate-400 italic">Consistency is key to understanding your personal trends.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                  <div className="space-y-8">
                    <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest text-center block">Current Mood</Label>
                      <div className="flex justify-between gap-3">
                        {['terrible', 'bad', 'neutral', 'good', 'great'].map((m) => (
                          <button 
                            key={m}
                            onClick={() => setCheckInMood(m)}
                            className={`flex-1 h-14 rounded-2xl border flex items-center justify-center transition-all ${
                              checkInMood === m ? "bg-sky-500 border-sky-500 text-white scale-105 shadow-xl shadow-sky-100" : "bg-slate-50 border-slate-100 text-slate-400 hover:border-slate-200"
                            }`}
                          >
                            {m === 'great' ? <Smile className="w-6 h-6" /> : m === 'bad' ? <Frown className="w-6 h-6" /> : <Meh className="w-6 h-6" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-8">
                    <div className="space-y-6">
                      <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest text-center block">Stress Intensity ({checkInStress[0]}/10)</Label>
                      <Slider value={checkInStress} onValueChange={setCheckInStress} max={10} step={1} className="py-2" />
                      <Button onClick={handleCheckIn} disabled={isSubmitting} className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-2xl h-14 font-black uppercase tracking-widest shadow-xl transition-all">
                        {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save Daily Pulse"}
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

function StatusCard({ icon: Icon, title, done, href }: any) {
  return (
    <Link href={href}>
      <Card className={`rounded-[2rem] border-none shadow-sm p-6 flex flex-col items-center text-center space-y-4 hover:translate-y-[-4px] hover:shadow-xl transition-all duration-300 group ${done ? 'bg-white' : 'bg-slate-50'}`}>
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${done ? 'bg-sky-50 text-sky-500' : 'bg-white text-slate-300'}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <h4 className={`text-xs font-bold ${done ? 'text-slate-900' : 'text-slate-400'}`}>{title}</h4>
          <div className="mt-2 flex items-center justify-center gap-1.5">
            {done ? (
              <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-600 text-[8px] font-black uppercase tracking-widest">
                <CheckCircle2 className="w-2.5 h-2.5 mr-1" /> Complete
              </Badge>
            ) : (
              <Badge variant="outline" className="border-slate-200 bg-white text-slate-400 text-[8px] font-black uppercase tracking-widest">
                <Circle className="w-2.5 h-2.5 mr-1" /> Pending
              </Badge>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}

export default withAuth(Dashboard);
