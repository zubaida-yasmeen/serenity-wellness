'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Flower2, Loader2, Sparkles, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function OnboardingPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    grade: ''
  });

  const handleOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !firestore) return;

    const ageNum = parseInt(formData.age);
    if (ageNum < 12 || ageNum > 20) {
      toast({ variant: "destructive", title: "Wait a moment", description: "This platform is designed for students aged 12-20." });
      return;
    }

    setIsLoading(true);
    try {
      const userRef = doc(firestore, 'users', user.uid);
      setDocumentNonBlocking(userRef, {
        age: ageNum,
        gender: formData.gender,
        grade: parseInt(formData.grade),
        onboardingComplete: true,
        wellnessScore: 0,
        journalStreak: 0,
        role: 'user',
        email: user.email,
        displayName: user.displayName || 'Student',
        lastOnboarded: new Date().toISOString()
      }, { merge: true });

      toast({
        title: "Profile Ready",
        description: "Welcome to Serenity. Let's begin your first check-in.",
      });
      
      setTimeout(() => {
        router.push('/dashboard');
      }, 1000);
      
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Setup Failed",
        description: error.message,
      });
      setIsLoading(false);
    }
  };

  if (isUserLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-sky-500" />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-sky-50/50 p-4">
      <Card className="w-full max-w-md bg-white shadow-2xl border-none rounded-[2.5rem] relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="h-2 bg-sky-500" />
        <CardHeader className="text-center pt-12">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-sky-50 rounded-3xl text-sky-500 shadow-inner">
              <Flower2 className="w-10 h-10" />
            </div>
          </div>
          <CardTitle className="text-3xl font-black text-slate-900 tracking-tight italic">Personalize Experience</CardTitle>
          <CardDescription className="text-slate-500 pt-2 font-medium">
            Basic details help us calibrate your wellness patterns.
          </CardDescription>
        </CardHeader>
        <CardContent className="pb-12 px-10 space-y-8">
          <form onSubmit={handleOnboarding} className="space-y-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Current Age</Label>
              <Input
                type="number"
                min="12"
                max="20"
                placeholder="Ex: 15"
                value={formData.age}
                onChange={(e) => setFormData({...formData, age: e.target.value})}
                required
                className="h-14 bg-slate-50 border-slate-100 rounded-2xl font-bold focus:ring-sky-500 text-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Gender Identity</Label>
                <Select onValueChange={(val) => setFormData({...formData, gender: val})} required>
                  <SelectTrigger className="h-14 bg-slate-50 border-slate-100 rounded-2xl font-bold">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other / Private</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">School Grade</Label>
                <Select onValueChange={(val) => setFormData({...formData, grade: val})} required>
                  <SelectTrigger className="h-14 bg-slate-50 border-slate-100 rounded-2xl font-bold">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="8">8th Grade</SelectItem>
                    <SelectItem value="9">9th Grade</SelectItem>
                    <SelectItem value="10">10th Grade</SelectItem>
                    <SelectItem value="11">11th Grade</SelectItem>
                    <SelectItem value="12">12th Grade</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex gap-3">
              <ShieldCheck className="w-5 h-5 text-sky-500 shrink-0" />
              <p className="text-[10px] text-slate-400 leading-relaxed font-bold uppercase tracking-tight">
                Your data is encrypted and isolated. It is only used to provide wellness insights.
              </p>
            </div>

            <Button className="w-full h-14 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-slate-100 transition-all" disabled={isLoading}>
              {isLoading ? <Loader2 className="animate-spin" /> : (
                <>
                  Complete Setup
                  <Sparkles className="ml-2 w-4 h-4" />
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
