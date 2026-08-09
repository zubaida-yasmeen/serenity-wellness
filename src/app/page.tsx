'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Flower2, ShieldCheck, Heart, Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-sky-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-sky-100 selection:text-sky-900">
      {/* Navigation */}
      <nav className="max-w-7xl mx-auto px-6 py-8 flex items-center justify-between">
        <div className="flex items-center gap-2 text-2xl font-bold text-sky-600 tracking-tight">
          <Flower2 className="w-8 h-8" />
          <span>Serenity</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors">Sign In</Link>
          <Button asChild className="bg-sky-500 hover:bg-sky-600 text-white rounded-full px-6 font-bold shadow-lg shadow-sky-100">
            <Link href="/signup">Get Started</Link>
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 pt-12 pb-24 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-sky-50 rounded-full text-sky-600 text-xs font-black uppercase tracking-widest border border-sky-100">
            <Sparkles className="w-3 h-3" />
            Designed for Adolescents
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tight leading-[1.1]">
            Understand Your <span className="text-sky-500 italic">Wellness Patterns.</span>
          </h1>
          <p className="text-xl text-slate-500 leading-relaxed max-w-xl">
            Serenity helps you track your mood, habits, and social stressors using patterns derived from the Global School-based Student Health Survey (GSHS).
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button asChild size="lg" className="h-16 px-10 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-lg font-bold shadow-2xl shadow-slate-200 group">
              <Link href="/signup">
                Begin Your Journey
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <ShieldCheck className="w-3 h-3" />
            Privacy Focused • No Clinical Diagnosis
          </p>
        </div>

        <div className="relative">
          <div className="absolute inset-0 bg-sky-100 rounded-[4rem] blur-3xl opacity-30 -z-10" />
          <div className="grid grid-cols-2 gap-4">
            <FeatureCard 
              icon={Heart} 
              title="Daily Reflection" 
              desc="Log your thoughts in a private, AI-supported journal."
              color="text-rose-500 bg-rose-50"
            />
            <FeatureCard 
              icon={ShieldCheck} 
              title="Science-Based" 
              desc="Insights built on validated student health metrics."
              color="text-emerald-500 bg-emerald-50"
            />
            <FeatureCard 
              icon={Sparkles} 
              title="Personal Trends" 
              desc="See how your wellness score changes over time."
              color="text-amber-500 bg-amber-50"
            />
            <Card className="rounded-[2.5rem] border-none shadow-xl bg-slate-900 text-white p-8 flex flex-col justify-center text-center">
              <p className="text-3xl font-black italic mb-2">91%</p>
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 leading-tight">Informed by GSHS 2022 Data Patterns</p>
            </Card>
          </div>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="bg-slate-50 py-16 border-t border-slate-100">
        <div className="max-w-3xl mx-auto text-center space-y-6 px-6">
          <h3 className="text-sm font-black uppercase text-slate-400 tracking-[0.2em]">Medical Disclaimer</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Serenity is a wellness screening-pattern indication tool based on standardized student survey responses. It is <strong>NOT</strong> a clinical diagnosis, medical record, or substitute for professional mental health care. If you are experiencing distress, please reach out to a parent, teacher, or trusted professional.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, desc, color }: any) {
  return (
    <Card className="rounded-[2.5rem] border-none shadow-xl bg-white p-8 space-y-4 hover:translate-y-[-4px] transition-all duration-300">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="space-y-1">
        <h4 className="font-bold text-slate-900">{title}</h4>
        <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
      </div>
    </Card>
  );
}
