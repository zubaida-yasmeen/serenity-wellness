
'use client';

import { useState, useEffect, useCallback } from 'react';
import withAuth from '@/components/auth/withAuth';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { useUser, useFirestore, useCollection, useMemoFirebase, addDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { format } from 'date-fns';
import { BookOpen, Plus, Loader2, Calendar, Brain, Sparkles, Activity, Smile, Mic, MicOff, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { analyzeJournal, type AnalyzeJournalOutput } from '@/ai/flows/analyze-journal';
import { EmotionChart } from '@/components/journal/emotion-chart';
import { Badge } from '@/components/ui/badge';

function JournalPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [analysis, setAnalysis] = useState<AnalyzeJournalOutput | null>(null);
  
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const reco = new SpeechRecognition();
        reco.continuous = true;
        reco.interimResults = true;
        reco.lang = 'en-US';

        reco.onresult = (event: any) => {
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              setContent((prev) => prev + event.results[i][0].transcript + ' ');
            }
          }
        };

        reco.onerror = (event: any) => {
          console.error('Speech recognition error', event.error);
          setIsRecording(false);
        };

        reco.onend = () => {
          setIsRecording(false);
        };

        setRecognition(reco);
      }
    }
  }, []);

  const toggleRecording = useCallback(() => {
    if (!recognition) {
      toast({
        variant: "destructive",
        title: "Not Supported",
        description: "Your browser does not support voice recognition.",
      });
      return;
    }

    if (isRecording) {
      recognition.stop();
    } else {
      recognition.start();
      setIsRecording(true);
      toast({
        title: "Voice Mode Active",
        description: "I'm listening. Start speaking your thoughts.",
      });
    }
  }, [isRecording, recognition, toast]);

  const userRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const journalQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'journalEntries'),
      orderBy('timestamp', 'desc')
    );
  }, [firestore, user]);

  const { data: entries, isLoading } = useCollection(journalQuery);

  const handleSave = async () => {
    if (!content.trim() || !user || !firestore || !userRef) return;
    
    setIsSaving(true);
    setAnalysis(null);

    try {
      // 1. Perform AI Analysis first to save it
      const result = await analyzeJournal({ content });
      setAnalysis(result);

      // 2. Save to Firestore with Analysis
      const colRef = collection(firestore, 'users', user.uid, 'journalEntries');
      addDocumentNonBlocking(colRef, {
        content,
        timestamp: new Date().toISOString(),
        analysis: result
      });

      // 3. Update Activity safely using setDocumentNonBlocking with merge: true
      setDocumentNonBlocking(userRef, { 
        lastActivity: new Date().toISOString(),
        journalStreak: (entries?.length || 0) + 1
      }, { merge: true });

      setContent('');
      if (isRecording) recognition.stop();
      
      toast({
        title: "Entry saved",
        description: "Your thoughts have been safely stored and analyzed.",
      });
    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        variant: "destructive",
        title: "Analysis Error",
        description: "We saved your entry, but couldn't perform the AI analysis right now.",
      });
      
      // Fallback: Save without analysis
      const colRef = collection(firestore, 'users', user.uid, 'journalEntries');
      addDocumentNonBlocking(colRef, {
        content,
        timestamp: new Date().toISOString()
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectPastEntry = (entry: any) => {
    if (entry.analysis) {
      setAnalysis(entry.analysis);
      toast({ title: "Restoring Analysis", description: `Viewing reflection from ${format(new Date(entry.timestamp), 'MMM d')}` });
    } else {
      setAnalysis(null);
      toast({ title: "No Analysis", description: "This reflection doesn't have a saved analysis." });
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AppSidebar />
      <main className="flex-1 p-6 md:p-10">
        <div className="max-w-5xl mx-auto space-y-8">
          <header className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 italic">Personal Journal</h1>
              <p className="text-slate-500">Safe space for your thoughts and reflections.</p>
            </div>
            <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100">
              <BookOpen className="w-8 h-8 text-sky-500" />
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card className="shadow-sm border-slate-200 overflow-hidden rounded-[2rem] bg-white">
                <CardHeader className="bg-white border-b border-slate-100 flex flex-row items-center justify-between">
                  <CardTitle className="text-lg font-bold flex items-center gap-2">
                    <Plus className="w-5 h-5 text-sky-500" />
                    New Reflection
                  </CardTitle>
                  <Button
                    variant={isRecording ? "destructive" : "outline"}
                    size="sm"
                    onClick={toggleRecording}
                    className="rounded-full gap-2 px-4 h-9"
                  >
                    {isRecording ? <MicOff className="w-4 h-4 animate-pulse" /> : <Mic className="w-4 h-4" />}
                    {isRecording ? "Stop Listening" : "Voice Journal"}
                  </Button>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="relative">
                    <Textarea 
                      placeholder={isRecording ? "Listening..." : "Write or speak whatever comes to mind..."}
                      className={`min-h-[250px] rounded-2xl bg-white border-slate-200 focus:ring-sky-500 focus:border-sky-500 transition-all ${isRecording ? 'border-sky-500 ring-1 ring-sky-100' : ''}`}
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      disabled={isSaving}
                    />
                    {isRecording && (
                      <div className="absolute top-4 right-4 flex items-center gap-2">
                        <span className="flex h-3 w-3 relative">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-sky-50"></span>
                        </span>
                        <span className="text-[10px] font-black uppercase text-sky-500 tracking-widest">Live Transcribing</span>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end gap-3">
                    <Button 
                      onClick={handleSave} 
                      disabled={!content.trim() || isSaving}
                      className="bg-sky-500 hover:bg-sky-600 text-white rounded-xl px-8 h-12 transition-all shadow-md font-bold"
                    >
                      {isSaving ? (
                        <>
                          <Loader2 className="animate-spin mr-2 w-4 h-4" />
                          Analyzing Mindset...
                        </>
                      ) : (
                        "Save & Analyze"
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-6">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-sky-500" />
                  Past Reflections
                </h2>
                {isLoading ? (
                  <div className="flex justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-sky-400" />
                  </div>
                ) : entries?.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-[2rem] border border-dashed border-slate-300">
                    <p className="text-slate-400 font-medium italic">Your journal is a blank canvas. Begin your first entry above.</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {entries?.map((entry) => (
                      <Card 
                        key={entry.id} 
                        className="shadow-sm border-slate-200 hover:border-sky-200 cursor-pointer transition-all group rounded-2xl bg-white"
                        onClick={() => handleSelectPastEntry(entry)}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className="flex items-center gap-2 text-xs font-black text-sky-600 uppercase tracking-[0.15em]">
                                <Calendar className="w-3 h-3" />
                                {format(new Date(entry.timestamp), 'MMMM d, yyyy')}
                              </div>
                              {entry.analysis?.mood && (
                                <Badge variant="outline" className="bg-sky-50 text-sky-600 border-sky-100 text-[9px] font-black uppercase tracking-widest">
                                  {entry.analysis.mood}
                                </Badge>
                              )}
                            </div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase">
                              {format(new Date(entry.timestamp), 'h:mm a')}
                            </span>
                          </div>
                          <p className="text-slate-700 leading-relaxed whitespace-pre-wrap text-sm italic line-clamp-3">
                            "{entry.content}"
                          </p>
                          {entry.analysis && (
                            <div className="mt-4 pt-4 border-t border-slate-50 flex items-center gap-2">
                              <Sparkles className="w-3 h-3 text-sky-400" />
                              <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Click to view deep analysis</span>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-1 space-y-6">
              <Card className="shadow-lg border-none bg-white rounded-[2rem] overflow-hidden sticky top-6">
                <CardHeader className="bg-sky-500 text-white pt-8 px-8">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="w-5 h-5" />
                    <CardTitle className="text-lg font-bold italic">AI Analysis</CardTitle>
                  </div>
                  <p className="text-xs text-sky-100 opacity-80 uppercase tracking-widest font-bold">Historical & Real-time Trends</p>
                </CardHeader>
                <CardContent className="p-8 space-y-8">
                  {!analysis ? (
                    <div className="text-center py-12 space-y-4">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
                        <Sparkles className="w-8 h-8" />
                      </div>
                      <p className="text-sm text-slate-400 font-medium px-4">
                        Select a past reflection or save a new one to see detailed emotional insights.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-700">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-1">Detected Mood</p>
                          <p className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <Smile className="w-4 h-4 text-sky-500" />
                            {analysis.mood}
                          </p>
                        </div>
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-1">Stress Intensity</p>
                          <p className="text-lg font-bold text-slate-800">{analysis.stressLevel}</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] flex items-center gap-2">
                          <Activity className="w-3 h-3 text-sky-500" />
                          Emotion Distribution
                        </h4>
                        <EmotionChart scores={analysis.emotionScores} />
                      </div>

                      <div className="space-y-4 pt-4 border-t border-slate-50">
                        <h4 className="text-xs font-black uppercase text-sky-600 tracking-widest flex items-center gap-2">
                          <Sparkles className="w-3 h-3" />
                          Supportive Guidance
                        </h4>
                        <div className="space-y-3">
                          {analysis.suggestions.map((suggestion, idx) => (
                            <div key={idx} className="flex gap-3 items-start p-3 bg-sky-50/50 rounded-xl border border-sky-100">
                              <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0 mt-0.5">
                                <span className="text-[10px] font-bold text-sky-500">{idx + 1}</span>
                              </div>
                              <p className="text-xs font-medium text-slate-600 leading-relaxed italic">
                                {suggestion}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-slate-900 text-white rounded-[2rem] p-8 space-y-4">
                <div className="flex items-center gap-2 text-rose-400">
                  <AlertCircle className="w-4 h-4" />
                  <h4 className="text-[10px] font-black uppercase tracking-widest">Medical Disclaimer</h4>
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                  Serenity AI analysis is based on language patterns and is for informational purposes only. It is not a clinical diagnosis. If you are experiencing severe distress, please contact emergency services or a mental health professional.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default withAuth(JournalPage);
