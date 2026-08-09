
'use client';

import { useState, useMemo } from 'react';
import withAuth from '@/components/auth/withAuth';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, where, Timestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  format, 
  isSameDay, 
  isToday, 
  addMonths, 
  subMonths 
} from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, BookOpen, Smile, Meh, Frown, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

function CalendarPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDayData, setSelectedDayData] = useState<any | null>(null);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const moodLogsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'moodLogs'),
      where('timestamp', '>=', monthStart.toISOString()),
      where('timestamp', '<=', monthEnd.toISOString()),
      orderBy('timestamp', 'desc')
    );
  }, [firestore, user, currentDate]);

  const journalQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'journalEntries'),
      where('timestamp', '>=', monthStart.toISOString()),
      where('timestamp', '<=', monthEnd.toISOString()),
      orderBy('timestamp', 'desc')
    );
  }, [firestore, user, currentDate]);

  const { data: moodLogs } = useCollection(moodLogsQuery);
  const { data: journals } = useCollection(journalQuery);

  const getDayMood = (day: Date) => {
    return moodLogs?.find(log => isSameDay(new Date(log.timestamp), day));
  };

  const getDayJournal = (day: Date) => {
    return journals?.find(entry => isSameDay(new Date(entry.timestamp), day));
  };

  const moodEmoji = (mood: string) => {
    switch (mood) {
      case 'great': return '😄';
      case 'good': return '😊';
      case 'neutral': return '😐';
      case 'bad': return '😟';
      case 'terrible': return '😢';
      default: return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AppSidebar />
      <main className="flex-1 p-6 md:p-10">
        <div className="max-w-5xl mx-auto space-y-8">
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Mood Calendar</h1>
              <p className="text-slate-500">Visualize your monthly emotional journey.</p>
            </div>
            <div className="flex items-center gap-4 bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
              <Button variant="ghost" size="icon" onClick={() => setCurrentDate(subMonths(currentDate, 1))}>
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <span className="font-bold text-slate-700 min-w-[120px] text-center">
                {format(currentDate, 'MMMM yyyy')}
              </span>
              <Button variant="ghost" size="icon" onClick={() => setCurrentDate(addMonths(currentDate, 1))}>
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </header>

          <Card className="shadow-lg border-none bg-white rounded-[2.5rem] overflow-hidden">
            <CardContent className="p-8">
              <div className="grid grid-cols-7 gap-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-[10px] font-black uppercase text-slate-400 tracking-widest pb-4">
                    {day}
                  </div>
                ))}
                
                {Array.from({ length: monthStart.getDay() }).map((_, i) => (
                  <div key={`empty-${i}`} className="aspect-square" />
                ))}

                {daysInMonth.map(day => {
                  const mood = getDayMood(day);
                  const journal = getDayJournal(day);
                  return (
                    <Dialog key={day.toISOString()}>
                      <DialogTrigger asChild>
                        <button
                          className={cn(
                            "aspect-square rounded-2xl border flex flex-col items-center justify-center transition-all group relative",
                            isToday(day) ? "border-sky-500 bg-sky-50 shadow-sm" : "border-slate-50 bg-slate-50/50 hover:border-slate-200",
                            mood ? "hover:scale-105" : ""
                          )}
                        >
                          <span className={cn(
                            "text-[10px] font-bold",
                            isToday(day) ? "text-sky-600" : "text-slate-400"
                          )}>
                            {format(day, 'd')}
                          </span>
                          {mood && (
                            <span className="text-2xl mt-1 animate-in zoom-in-50 duration-300">
                              {moodEmoji(mood.mood)}
                            </span>
                          )}
                          {journal && (
                            <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-sky-400 rounded-full" />
                          )}
                        </button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md rounded-[2rem]">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2 text-xl font-bold">
                            <CalendarIcon className="w-5 h-5 text-sky-500" />
                            {format(day, 'MMMM d, yyyy')}
                          </DialogTitle>
                        </DialogHeader>
                        <div className="space-y-6 pt-4">
                          {mood ? (
                            <div className="bg-sky-50 p-6 rounded-3xl border border-sky-100 flex items-center justify-between">
                              <div className="space-y-1">
                                <p className="text-[10px] font-black uppercase text-sky-600 tracking-widest">Logged Mood</p>
                                <p className="text-xl font-bold text-slate-800 capitalize">{mood.mood}</p>
                              </div>
                              <span className="text-5xl">{moodEmoji(mood.mood)}</span>
                            </div>
                          ) : (
                            <div className="p-6 text-center border-2 border-dashed border-slate-100 rounded-3xl">
                              <p className="text-slate-400 italic text-sm">No mood logged for this day.</p>
                            </div>
                          )}

                          {journal ? (
                            <div className="space-y-3">
                              <div className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                                <BookOpen className="w-3 h-3" />
                                Journal Reflection
                              </div>
                              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 relative overflow-hidden">
                                <p className="text-slate-700 leading-relaxed text-sm italic relative z-10">
                                  "{journal.content}"
                                </p>
                                <Sparkles className="absolute -bottom-2 -right-2 w-12 h-12 text-sky-100 opacity-50" />
                              </div>
                            </div>
                          ) : (
                            <div className="p-6 text-center border-2 border-dashed border-slate-100 rounded-3xl">
                              <p className="text-slate-400 italic text-sm">No journal entry for this day.</p>
                            </div>
                          )}

                          {mood && (
                            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                              <div className="text-center">
                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Stress</p>
                                <p className="text-lg font-bold">{mood.stressLevel}/10</p>
                              </div>
                              <div className="text-center">
                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Sleep</p>
                                <p className="text-lg font-bold">{mood.sleepHours}h</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <footer className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <LegendItem emoji="😄" label="Great" color="bg-emerald-50 text-emerald-600" />
             <LegendItem emoji="😊" label="Good" color="bg-sky-50 text-sky-600" />
             <LegendItem emoji="😐" label="Neutral" color="bg-slate-50 text-slate-600" />
             <LegendItem emoji="😟" label="Bad" color="bg-rose-50 text-rose-600" />
             <LegendItem emoji="😢" label="Terrible" color="bg-slate-900 text-white" />
             <div className="flex items-center gap-2 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
               <div className="w-2 h-2 bg-sky-400 rounded-full" />
               <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Has Journal</span>
             </div>
          </footer>
        </div>
      </main>
    </div>
  );
}

function LegendItem({ emoji, label, color }: any) {
  return (
    <div className={cn("flex items-center gap-3 p-4 rounded-2xl border border-slate-100 shadow-sm bg-white")}>
      <span className="text-xl">{emoji}</span>
      <span className="text-xs font-bold uppercase tracking-widest">{label}</span>
    </div>
  );
}

export default withAuth(CalendarPage);
