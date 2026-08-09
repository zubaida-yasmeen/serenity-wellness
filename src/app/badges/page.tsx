
'use client';

import withAuth from '@/components/auth/withAuth';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Star, Shield, Zap, BookOpen, Flame, Sparkles, Award } from 'lucide-react';
import { cn } from '@/lib/utils';

const BADGE_DEFINITIONS = [
  { 
    id: 'journal_streak_7', 
    title: '7-Day Reflection', 
    desc: 'Maintained a journaling streak for 7 days.', 
    icon: Flame, 
    color: 'text-orange-500 bg-orange-50 border-orange-100',
    requirement: 'journalStreak >= 7'
  },
  { 
    id: 'meditation_master', 
    title: 'Meditation Master', 
    desc: 'Completed 10+ meditation sessions.', 
    icon: Sparkles, 
    color: 'text-indigo-500 bg-indigo-50 border-indigo-100',
    requirement: 'meditationCount >= 10'
  },
  { 
    id: 'wellness_champion', 
    title: 'Wellness Champion', 
    desc: 'Achieved a wellness score of 85+.', 
    icon: Trophy, 
    color: 'text-amber-500 bg-amber-50 border-amber-100',
    requirement: 'wellnessScore >= 85'
  },
  { 
    id: 'early_bird', 
    title: 'Early Bird', 
    desc: 'Logged a check-in before 8 AM for 5 days.', 
    icon: Zap, 
    color: 'text-yellow-500 bg-yellow-50 border-yellow-100',
    requirement: 'earlyLogCount >= 5'
  },
  { 
    id: 'mindful_guardian', 
    title: 'Mindful Guardian', 
    desc: 'Completed all monthly assessments.', 
    icon: Shield, 
    color: 'text-emerald-500 bg-emerald-50 border-emerald-100',
    requirement: 'assessmentCount >= 4'
  },
];

function BadgesPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const userRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: profile } = useDoc(userRef);

  const earnedBadges = profile?.badges || [];

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AppSidebar />
      <main className="flex-1 p-6 md:p-10">
        <div className="max-w-4xl mx-auto space-y-8">
          <header className="text-center space-y-4">
            <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center text-amber-500 mx-auto shadow-sm border border-amber-100">
              <Award className="w-10 h-10" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Achievements</h1>
              <p className="text-slate-500">Celebrate your commitment to mental wellness.</p>
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {BADGE_DEFINITIONS.map((badge) => {
              const isEarned = earnedBadges.includes(badge.id);
              const Icon = badge.icon;

              return (
                <Card 
                  key={badge.id} 
                  className={cn(
                    "relative overflow-hidden border-none shadow-sm transition-all duration-500 rounded-[2.5rem]",
                    isEarned ? "bg-white" : "bg-slate-100/50 opacity-60 grayscale"
                  )}
                >
                  <CardContent className="p-8 text-center space-y-4">
                    <div className={cn(
                      "w-16 h-16 rounded-3xl mx-auto flex items-center justify-center border-2",
                      isEarned ? badge.color : "bg-slate-50 border-slate-100 text-slate-300"
                    )}>
                      <Icon className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-bold text-slate-800">{badge.title}</h3>
                      <p className="text-xs text-slate-500 leading-tight">{badge.desc}</p>
                    </div>
                    
                    {!isEarned && (
                      <div className="pt-2">
                        <div className="h-1 w-full bg-slate-200 rounded-full overflow-hidden">
                          <div className="h-full bg-slate-300 w-1/3" />
                        </div>
                        <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase">In Progress</p>
                      </div>
                    )}

                    {isEarned && (
                      <div className="absolute top-2 right-2">
                        <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card className="shadow-lg border-none bg-indigo-600 text-white rounded-[2.5rem] p-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Zap className="w-48 h-48" />
            </div>
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="space-y-2 text-center md:text-left">
                <p className="text-indigo-200 text-sm font-black uppercase tracking-widest">Global Ranking</p>
                <h2 className="text-4xl font-black italic">TOP 5% IN COMMUNITY</h2>
                <p className="text-indigo-100 opacity-80 max-w-sm">
                  Your consistency is inspiring others. Continue your daily reflections to reach Diamond Tier.
                </p>
              </div>
              <div className="bg-white/20 p-6 rounded-3xl backdrop-blur-md border border-white/20 text-center min-w-[150px]">
                <p className="text-xs font-bold uppercase tracking-widest opacity-70">Total Earned</p>
                <p className="text-5xl font-black">{earnedBadges.length}</p>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}

export default withAuth(BadgesPage);
