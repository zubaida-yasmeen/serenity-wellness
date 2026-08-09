'use client';

import { useState, useMemo } from 'react';
import withAuth from '@/components/auth/withAuth';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { useUser, useFirestore, useCollection, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Droplets, Wind, Book, Monitor, Dumbbell, Sparkles, Trophy, Loader2, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format, isSameDay } from 'date-fns';

const habitTypes = [
  { id: 'waterIntake', label: 'Water Intake', icon: Droplets, type: 'number', unit: 'Glasses' },
  { id: 'exercise', label: 'Exercise', icon: Dumbbell, type: 'boolean' },
  { id: 'meditation', label: 'Meditation', icon: Wind, type: 'boolean' },
  { id: 'reading', label: 'Reading', icon: Book, type: 'boolean' },
  { id: 'screenTime', label: 'Screen Time', icon: Monitor, type: 'number', unit: 'Hours' },
];

function HabitTracker() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentLog, setCurrentLog] = useState<any>({
    waterIntake: 0,
    exercise: false,
    meditation: false,
    reading: false,
    screenTime: 0,
  });

  const habitLogsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'habitLogs'),
      orderBy('timestamp', 'desc'),
      limit(7)
    );
  }, [firestore, user]);

  const { data: logs, isLoading } = useCollection(habitLogsQuery);

  const todayLog = useMemo(() => {
    return logs?.find(log => isSameDay(new Date(log.timestamp), new Date()));
  }, [logs]);

  const stats = useMemo(() => {
    if (!logs) return { streaks: 0, completionRate: 0 };
    // Simple mock logic for streaks/rate
    const count = logs.length;
    return { streaks: count, completionRate: count * 15 };
  }, [logs]);

  const handleSaveHabit = async () => {
    if (!user || !firestore) return;
    setIsSubmitting(true);

    try {
      const colRef = collection(firestore, 'users', user.uid, 'habitLogs');
      addDocumentNonBlocking(colRef, {
        ...currentLog,
        timestamp: new Date().toISOString()
      });

      toast({
        title: "Habits Synced",
        description: "Your daily progress has been recorded.",
      });
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save habits."
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AppSidebar />
      <main className="flex-1 p-6 md:p-10">
        <div className="max-w-4xl mx-auto space-y-8">
          <header className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Habit Tracker</h1>
              <p className="text-slate-500">Consistency is the key to mental clarity.</p>
            </div>
            <div className="flex gap-2">
               <div className="bg-amber-50 text-amber-600 px-4 py-2 rounded-2xl border border-amber-100 flex items-center gap-2 shadow-sm font-bold">
                 <Trophy className="w-4 h-4" />
                 {stats.streaks} Day Streak
               </div>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="shadow-lg border-none bg-white rounded-[2.5rem]">
              <CardHeader className="pt-8 px-8">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-sky-500" />
                  Today's Habits
                </CardTitle>
              </CardHeader>
              <CardContent className="px-8 pb-8 space-y-6">
                {habitTypes.map((habit) => (
                  <div key={habit.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-sky-200 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-xl shadow-sm text-sky-500">
                        <habit.icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{habit.label}</p>
                        {habit.unit && <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest">{habit.unit}</p>}
                      </div>
                    </div>
                    {habit.type === 'boolean' ? (
                      <Checkbox 
                        checked={currentLog[habit.id]} 
                        onCheckedChange={(val) => setCurrentLog({ ...currentLog, [habit.id]: !!val })}
                        className="h-6 w-6 rounded-lg border-slate-300"
                      />
                    ) : (
                      <Input 
                        type="number"
                        value={isNaN(currentLog[habit.id]) ? '' : currentLog[habit.id]}
                        onChange={(e) => {
                          const val = e.target.value === '' ? 0 : parseFloat(e.target.value);
                          setCurrentLog({ ...currentLog, [habit.id]: val });
                        }}
                        className="w-20 bg-white border-slate-200 text-center rounded-xl font-bold"
                      />
                    )}
                  </div>
                ))}

                <Button 
                  onClick={handleSaveHabit} 
                  disabled={isSubmitting}
                  className="w-full bg-sky-500 hover:bg-sky-600 text-white rounded-xl h-12 font-bold shadow-lg shadow-sky-100 mt-4"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Log Daily Progress"}
                </Button>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="shadow-sm border-slate-200 rounded-[2rem] bg-indigo-600 text-white overflow-hidden relative">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  <Droplets className="w-32 h-32" />
                </div>
                <CardHeader>
                  <CardTitle className="text-lg font-bold">AI Consistency Insight</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 relative z-10">
                  <p className="text-indigo-100 leading-relaxed italic">
                    "Users who log hydration and meditation daily report a 40% higher average mood score. Keep it up!"
                  </p>
                  <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20 w-full rounded-xl">
                    View Habit Analytics
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>

              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                  <Trophy className="w-3 h-3 text-amber-500" />
                  Recent History
                </h3>
                {logs?.map((log, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
                    <div className="text-xs font-bold text-slate-500 uppercase">
                      {format(new Date(log.timestamp), 'EEEE, MMM d')}
                    </div>
                    <div className="flex gap-2">
                      {log.meditation && <div className="w-2 h-2 bg-emerald-400 rounded-full" title="Meditation" />}
                      {log.exercise && <div className="w-2 h-2 bg-sky-400 rounded-full" title="Exercise" />}
                      {log.reading && <div className="w-2 h-2 bg-indigo-400 rounded-full" title="Reading" />}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default withAuth(HabitTracker);