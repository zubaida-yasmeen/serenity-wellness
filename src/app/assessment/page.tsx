
/**
 * @fileOverview Refined Wellness Screening Page.
 * Uses question-by-question UX, neutral wording, and deterministic ML priority.
 */

'use client';

import { useState } from 'react';
import withAuth from '@/components/auth/withAuth';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { useUser, useFirestore, useMemoFirebase, addDocumentNonBlocking, useDoc } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Brain, ArrowRight, Loader2, AlertCircle, ShieldCheck, Sparkles, ChevronLeft, Info, HelpCircle } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { engineerFeatures } from '@/lib/ml/feature-engineer';
import { predictWellnessRisk, MODEL_VERSION } from '@/lib/ml/inference-engine';
import { explainWellnessRisk, type ExplainWellnessRiskOutput } from '@/ai/flows/wellness-risk-prediction';
import Link from 'next/link';

const questions = [
  { 
    id: 'mh_friends', 
    category: 'Social Connection',
    text: 'How many close friends do you have?', 
    options: ['0', '1', '2', '3 or more'],
    context: 'This helps Serenity understand how your social circle relates to your overall wellness patterns.'
  },
  { 
    id: 'mh_lonely', 
    category: 'Emotional Experience',
    text: 'During the past 12 months, how often have you felt lonely?', 
    options: ['Never', 'Rarely', 'Sometimes', 'Most of the time', 'Always'],
    context: 'Understanding how often you feel this way is one part of identifying emotional patterns.'
  },
  { 
    id: 'mh_worry', 
    category: 'Emotional Experience',
    text: 'During the past 12 months, how often have you been so worried about something that you could not sleep at night?', 
    options: ['Never', 'Rarely', 'Sometimes', 'Most of the time', 'Always'],
    context: 'Sleep and worry are often connected in the wellness data Serenity analyzes.'
  },
  { 
    id: 'in_b_bullsch', 
    category: 'Peer Experience',
    text: 'During the past 30 days, on how many days were you bullied on school property?', 
    options: ['0 days', '1 or 2 days', '3 to 5 days', '6 to 9 days', '10 to 19 days', '20 to 29 days', 'All 30 days'],
    context: 'Your safety at school is an important factor in the overall wellness screening.'
  },
  { 
    id: 'in_b_cyberbull', 
    category: 'Peer Experience',
    text: 'During the past 30 days, on how many days were you bullied through text messages or the internet?', 
    options: ['0 days', '1 or 2 days', '3 to 5 days', '6 to 9 days', '10 to 19 days', '20 to 29 days', 'All 30 days'],
    context: 'Online experiences are included because they affect your daily wellness patterns.'
  },
  { 
    id: 'ot_b_botnarpa', 
    category: 'Lifestyle / Routine',
    text: 'During the past 7 days, on how many days were you physically active for at least 60 minutes?', 
    options: ['0 days', '1 day', '2 days', '3 days', '4 days', '5 days', '6 days', '7 days'],
    context: 'This helps Serenity understand activity patterns represented in the wellness assessment.'
  },
  { 
    id: 'ot_b_mobilehours', 
    category: 'Lifestyle / Routine',
    text: 'On a typical day, how many hours do you spend on a mobile phone?', 
    options: ['Less than 1 hour', '1 hour', '2 hours', '3 hours', '4 hours', '5 or more hours'],
    context: 'Understanding your daily habits with technology helps calibrate the wellness model.'
  },
  { 
    id: 'pa_b_sedentary', 
    category: 'Lifestyle / Routine',
    text: 'How much time do you spend sitting/sedentary during a typical day?', 
    options: ['Less than 1 hour', '1 hour', '2 hours', '3 hours', '4 hours', '5 to 8 hours', 'More than 8 hours'],
    context: 'Like physical activity, time spent sitting is a common metric in student health surveys.'
  },
  { 
    id: 'pa_b_sleep', 
    category: 'Sleep',
    text: 'During the past 7 days, on how many nights did you get 8 or more hours of sleep?', 
    options: ['0 nights', '1 night', '2 nights', '3 nights', '4 nights', '5 nights', '6 nights', '7 nights'],
    context: 'Consistent sleep is a key indicator of daily wellness patterns.'
  },
  { 
    id: 'pf_b_misssch', 
    category: 'School Experience',
    text: 'During the past 30 days, on how many days did you miss classes without permission?', 
    options: ['0 days', '1 or 2 days', '3 to 5 days', '6 to 9 days', '10 or more days'],
    context: 'School attendance patterns are used as part of the overall behavioral analysis.'
  },
  { 
    id: 'pf_b_talk', 
    category: 'Social Connection',
    text: 'How often did your parents know what you were doing with your free time?', 
    options: ['Never', 'Rarely', 'Sometimes', 'Most of the time', 'Always'],
    context: 'Communication with family is one of the social factors in the wellness model.'
  },
  { 
    id: 'pf_b_parunderstood', 
    category: 'Social Connection',
    text: 'How often did your parents understand your problems and worries?', 
    options: ['Never', 'Rarely', 'Sometimes', 'Most of the time', 'Always'],
    context: 'Feeling understood by those around you is a significant part of wellness patterns.'
  }
];

function AssessmentPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const userRef = useMemoFirebase(() => (firestore && user) ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(userRef);

  const [currentStep, setCurrentStep] = useState(0);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [prediction, setPrediction] = useState<any>(null);
  const [explanation, setExplanation] = useState<ExplainWellnessRiskOutput | null>(null);

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      runFullAnalysis();
    }
  };

  const runFullAnalysis = async () => {
    if (!user || !firestore || !profile) return;
    setIsProcessing(true);
    
    try {
      const rawFeatures = engineerFeatures(profile, responses);
      const mlResult = predictWellnessRisk(rawFeatures);
      setPrediction(mlResult);

      let aiExplanation: ExplainWellnessRiskOutput | null = null;
      try {
        aiExplanation = await explainWellnessRisk({
          riskLevel: mlResult.riskLevel,
          riskScore: mlResult.riskScore,
          threshold: mlResult.threshold,
          topContributingFactors: mlResult.topContributingFeatures.map(f => ({
            label: f.label,
            direction: f.direction,
            contribution: f.contribution
          }))
        });
      } catch (aiError) {
        console.warn('AI explanation fallback triggered.');
        aiExplanation = {
          summary: "Your screening patterns reflect your responses regarding school environment and daily habits.",
          contributingFactors: mlResult.topContributingFeatures.slice(0, 3).map(f => ({
            factor: f.label,
            explanation: `This input contributed ${Math.abs(f.contribution).toFixed(2)} units to the pattern calculation.`,
            direction: f.direction
          })),
          practicalSuggestions: ["Maintain consistency in your favorite physical activities.", "Reach out to peers you feel safe talking with.", "Notice how your sleep affects your daily mood."],
          disclaimer: "This result is a wellness pattern indication based on student screening data and is NOT a medical diagnosis."
        };
      }
      setExplanation(aiExplanation);

      const colRef = collection(firestore, 'users', user.uid, 'assessments');
      addDocumentNonBlocking(colRef, {
        responses,
        prediction: {
          ...mlResult,
          explanation: aiExplanation
        },
        timestamp: new Date().toISOString()
      });

      toast({ title: "Check-in Complete", description: "Your wellness patterns have been analyzed." });
    } catch (error) {
      toast({ variant: "destructive", title: "Process Failed", description: "Could not complete the analysis." });
    } finally {
      setIsProcessing(false);
    }
  };

  if (prediction && explanation) {
    return (
      <div className="flex min-h-screen bg-slate-50">
        <AppSidebar />
        <main className="flex-1 p-6 md:p-10 flex items-center justify-center">
          <Card className="max-w-4xl w-full p-10 md:p-16 space-y-12 rounded-[3.5rem] shadow-2xl border-none bg-white animate-in zoom-in-95 duration-700">
            <div className="text-center space-y-6">
              <div className="w-24 h-24 bg-sky-50 rounded-[2.5rem] flex items-center justify-center text-sky-500 mx-auto shadow-inner">
                <Brain className="w-12 h-12" />
              </div>
              <div>
                <h2 className="text-4xl font-black text-slate-900 tracking-tight italic">Check-in Result</h2>
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-2">Patterns identified via {MODEL_VERSION}</p>
              </div>
              <div className={`inline-block px-12 py-4 rounded-full text-white font-black uppercase tracking-[0.25em] shadow-2xl ${
                prediction.riskLevel === 'High' ? 'bg-rose-500 shadow-rose-100' : 'bg-emerald-500 shadow-emerald-100'
              }`}>
                {prediction.riskLevel} Pattern Indication
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-8">
                <div className="flex items-center gap-3 text-xs font-black uppercase text-slate-400 tracking-widest border-b border-slate-50 pb-4">
                  <ShieldCheck className="w-5 h-5 text-sky-500" />
                  Primary Model Contributors
                </div>
                <div className="space-y-4">
                  {explanation.contributingFactors.map((f, i) => (
                    <div key={i} className="p-5 bg-slate-50 rounded-[2rem] border border-slate-100 transition-all hover:bg-white hover:shadow-xl hover:border-sky-100 group">
                      <div className="flex justify-between items-center mb-2">
                        <p className="text-sm font-black text-slate-800 tracking-tight">{f.factor}</p>
                        <Badge variant="outline" className={`text-[9px] uppercase tracking-tighter ${f.direction === 'increases' ? 'text-rose-500 border-rose-100 bg-rose-50' : 'text-emerald-600 border-emerald-100 bg-emerald-50'}`}>
                          {f.direction === 'increases' ? '+ Score Contribution' : '- Score Contribution'}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed italic group-hover:text-slate-700">{f.explanation}</p>
                    </div>
                  ))}
                  <p className="text-[9px] text-slate-400 italic px-2">"Model contribution describes how this input affected the calculation. It does not mean the factor caused the result."</p>
                </div>
              </div>

              <div className="space-y-8">
                <div className="flex items-center gap-3 text-xs font-black uppercase text-sky-600 tracking-widest border-b border-sky-50 pb-4">
                  <Sparkles className="w-5 h-5" />
                  Supportive Suggestions
                </div>
                <div className="space-y-4">
                  {explanation.practicalSuggestions.map((s, i) => (
                    <div key={i} className="flex gap-4 items-start p-6 bg-sky-50/50 rounded-[2rem] border border-sky-100 group hover:bg-white hover:shadow-xl transition-all">
                      <div className="w-7 h-7 rounded-2xl bg-white flex items-center justify-center shadow-md shrink-0 mt-0.5 group-hover:bg-sky-500 group-hover:text-white transition-colors">
                        <span className="text-xs font-black italic">{i + 1}</span>
                      </div>
                      <p className="text-[13px] font-bold text-slate-700 leading-snug italic">{s}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <Card className="bg-slate-900 text-white rounded-[2.5rem] p-10 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-10">
                 <AlertCircle className="w-32 h-32" />
               </div>
               <div className="relative z-10 flex flex-col md:flex-row gap-6 items-center md:items-start text-center md:text-left">
                 <div className="p-3 bg-rose-500/20 rounded-2xl">
                    <AlertCircle className="w-8 h-8 text-rose-400" />
                 </div>
                 <div className="space-y-4">
                    <p className="text-sm font-bold text-slate-100 leading-relaxed">
                      {explanation.disclaimer}
                    </p>
                    <p className="text-[11px] text-slate-400 leading-relaxed max-w-2xl font-medium">
                      If you are feeling overwhelmed, please consider speaking to a parent, teacher, or trusted adult. You can also reach out to counselor support services for someone to talk to.
                    </p>
                    <div className="flex flex-wrap gap-3 pt-2 justify-center md:justify-start">
                       <Button asChild variant="outline" className="rounded-xl border-white/10 hover:bg-white/10 text-white font-bold h-10">
                         <Link href="/emergency">Find Support Pathways</Link>
                       </Button>
                    </div>
                 </div>
               </div>
            </Card>

            <Button onClick={() => window.location.href='/dashboard'} className="w-full h-16 bg-slate-900 hover:bg-slate-800 text-white rounded-[1.5rem] font-black uppercase tracking-[0.2em] shadow-2xl transition-all">
              Return to Dashboard
            </Button>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AppSidebar />
      <main className="flex-1 p-6 md:p-10">
        <div className="max-w-3xl mx-auto space-y-10">
          <header className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-sky-50 rounded-full text-sky-600 text-[10px] font-black uppercase tracking-widest border border-sky-100 mb-2">
              <ShieldCheck className="w-3 h-3" />
              Verified Screening Engine
            </div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight italic">Wellness Check-in</h1>
            <p className="text-slate-500 font-medium">Monitoring wellness patterns informed by standard school health metrics.</p>
          </header>

          <Card className="shadow-2xl border-none bg-white rounded-[3rem] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="h-3 bg-slate-100">
              <div className="h-full bg-sky-500 transition-all duration-700" style={{ width: `${((currentStep + 1) / questions.length) * 100}%` }} />
            </div>
            <CardHeader className="pt-12 px-12 pb-8">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <CardDescription className="text-sky-600 font-black uppercase tracking-[0.2em] text-[10px]">
                    Question {currentStep + 1} of {questions.length}
                  </CardDescription>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">
                    {questions[currentStep].category}
                  </p>
                </div>
                <Popover>
                  <PopoverTrigger asChild>
                    <button className="flex items-center gap-2 text-[10px] font-bold text-slate-300 hover:text-sky-500 transition-colors uppercase tracking-widest">
                      <HelpCircle className="w-3 h-3" />
                      About this question
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80 rounded-2xl shadow-2xl border-none p-6">
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-slate-800 uppercase tracking-widest">How Serenity uses this</p>
                      <p className="text-[11px] text-slate-500 leading-relaxed italic">
                        This question comes from the survey data used to develop Serenity's wellness-pattern model. Your answer is used as one part of the overall pattern analysis.
                      </p>
                      <div className="pt-2 border-t border-slate-50">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Context</p>
                        <p className="text-[11px] text-slate-600 italic mt-1">{questions[currentStep].context}</p>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
              <CardTitle className="text-2xl font-black text-slate-800 mt-4 leading-tight italic">
                {questions[currentStep].text}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-12 pb-12 space-y-10">
              <RadioGroup value={responses[questions[currentStep].id]} onValueChange={(val) => setResponses({ ...responses, [questions[currentStep].id]: val })} className="space-y-3">
                {questions[currentStep].options.map((option) => (
                  <div key={option} className="flex items-center">
                    <RadioGroupItem value={option} id={option} className="sr-only" />
                    <Label htmlFor={option} className={`flex-1 p-5 rounded-2xl border-2 transition-all cursor-pointer font-bold text-sm ${
                        responses[questions[currentStep].id] === option 
                          ? "border-sky-500 bg-sky-50 text-sky-800 shadow-lg shadow-sky-50/50" 
                          : "border-slate-50 bg-slate-50/50 text-slate-400 hover:border-slate-200"
                      }`}>
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>

              <div className="flex justify-between items-center pt-6">
                <Button variant="ghost" onClick={() => setCurrentStep(Math.max(0, currentStep - 1))} disabled={currentStep === 0} className="text-slate-400 font-black uppercase tracking-widest hover:bg-transparent px-0 flex items-center gap-2 group">
                  <ChevronLeft className="w-4 h-4 group-hover:translate-x-[-2px] transition-transform" />
                  Previous
                </Button>
                <div className="hidden md:block text-[9px] font-black uppercase text-slate-300 tracking-[0.2em] text-center">
                  Answer honestly — there are no right or wrong answers.
                </div>
                <Button disabled={!responses[questions[currentStep].id] || isProcessing} onClick={handleNext} className="bg-slate-900 hover:bg-slate-800 text-white rounded-2xl h-14 px-12 font-black uppercase tracking-widest shadow-xl transition-all">
                  {isProcessing ? <Loader2 className="animate-spin w-5 h-5 mr-2" /> : (currentStep === questions.length - 1 ? "Complete Check-in" : "Continue")}
                  {!isProcessing && <ArrowRight className="ml-2 w-5 h-5" />}
                </Button>
              </div>
            </CardContent>
          </Card>
          
          <div className="space-y-2 text-center">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">
              "Your responses are saved securely to your Serenity account and are only associated with your account."
            </p>
            <p className="text-[9px] text-slate-300 font-bold uppercase tracking-widest">
              GSHS JAIPUR 2022 • V2 MODEL ANALYSIS
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default withAuth(AssessmentPage);
