'use client';

import { useRef, useState, useEffect } from 'react';
import withAuth from '@/components/auth/withAuth';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, orderBy, limit, doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Printer, Flower2, TrendingUp, Brain, FileText, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  ResponsiveContainer 
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { MODEL_VERSION } from '@/lib/ml/inference-engine';

function WellnessReport() {
  const { user } = useUser();
  const firestore = useFirestore();
  const reportRef = useRef<HTMLDivElement>(null);
  const [documentId, setDocumentId] = useState('');

  useEffect(() => {
    // Generate document ID only on the client to avoid hydration errors
    setDocumentId(Math.random().toString(36).substring(7).toUpperCase());
  }, []);

  const userRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  const { data: profile } = useDoc(userRef);

  const assessmentQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'users', user.uid, 'assessments'), orderBy('timestamp', 'desc'), limit(14));
  }, [firestore, user]);
  const { data: assessments } = useCollection(assessmentQuery);

  const chartData = [...(assessments || [])].reverse().map(a => ({
    date: format(new Date(a.timestamp), 'MMM d'),
    score: a.prediction?.riskScore || 0,
  }));

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AppSidebar />
      <main className="flex-1 p-6 md:p-10">
        <div className="max-w-4xl mx-auto space-y-8">
          <header className="flex items-center justify-between no-print">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 italic">Official Records</h1>
              <p className="text-slate-500">Wellness screening history and pattern informatics.</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="rounded-xl border-slate-200" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-2" />
                Print View
              </Button>
            </div>
          </header>

          <Card ref={reportRef} className="print:shadow-none print:border-none shadow-xl border-none bg-white rounded-[2.5rem] overflow-hidden">
            <div className="p-12 space-y-12">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-8">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-sky-500 rounded-2xl text-white shadow-lg">
                    <Flower2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black italic text-sky-600 uppercase tracking-tighter">Serenity Systems</h2>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Wellness Pattern Informatics</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Generated On</p>
                  <p className="text-sm font-bold text-slate-800">{format(new Date(), 'MMMM d, yyyy')}</p>
                </div>
              </div>

              {/* Subject Info */}
              <div className="grid grid-cols-3 gap-8 p-8 bg-slate-50 rounded-3xl border border-slate-100">
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Subject</p>
                  <p className="text-lg font-bold text-slate-800">{profile?.displayName || 'Anonymous User'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Record ID</p>
                  <p className="text-lg font-bold text-slate-800">SER-{user?.uid.substring(0, 8).toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Profile Age</p>
                  <p className="text-3xl font-black text-sky-600 italic">{profile?.age || 'N/A'}</p>
                </div>
              </div>

              {/* Analysis Section */}
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                   <TrendingUp className="w-5 h-5 text-sky-500" />
                   <h3 className="text-sm font-black uppercase tracking-widest text-slate-800">Longitudinal Trend Analysis</h3>
                </div>
                <div className="h-[250px] w-full bg-white rounded-3xl border border-slate-50 p-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis hide />
                      <Line type="monotone" dataKey="score" stroke="#0ea5e9" strokeWidth={3} dot={true} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Prediction Section */}
              <div className="grid grid-cols-2 gap-8 pt-8 border-t border-slate-100">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Brain className="w-5 h-5 text-sky-500" />
                    <h3 className="text-sm font-black uppercase tracking-widest text-slate-800">ML Risk Indication</h3>
                  </div>
                  <div className="p-6 bg-slate-900 text-white rounded-3xl space-y-2 shadow-2xl">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Latest Pattern Classification</p>
                    <p className="text-3xl font-black italic">{assessments?.[0]?.prediction?.riskLevel || 'N/A'}</p>
                    <p className="text-xs text-slate-400 font-medium italic mt-2">
                      Model Version: {assessments?.[0]?.prediction?.modelVersion || MODEL_VERSION}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-sky-500" />
                    <h3 className="text-sm font-black uppercase tracking-widest text-slate-800">Pattern Summary</h3>
                  </div>
                  <div className="p-6 border border-slate-200 rounded-3xl bg-slate-50/50">
                    <p className="text-xs text-slate-600 leading-relaxed font-medium italic">
                      The subject's screening history reflects engagement with behavior-pattern modeling. 
                      Estimated scores are derived from deterministic patterns in the GSHS Jaipur 2022 dataset and do not represent a clinical diagnosis.
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-12 mt-12 border-t border-slate-100 flex flex-col space-y-4">
                 <div className="flex items-start gap-3 text-rose-500">
                   <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                   <p className="text-[9px] font-bold uppercase leading-relaxed">
                     Medical Disclaimer: This report is a wellness screening-pattern indication based on standardized survey responses. It is NOT a clinical diagnosis, medical record, or psychiatric assessment.
                   </p>
                 </div>
                 <div className="flex justify-between items-center opacity-50">
                    <p className="text-[8px] font-black uppercase tracking-widest">Document ID: {documentId}</p>
                    <div className="flex gap-4">
                       <Badge variant="outline" className="text-[8px] uppercase">Internal Reference</Badge>
                       <Badge variant="outline" className="text-[8px] uppercase">GSHS-v01</Badge>
                    </div>
                 </div>
              </div>
            </div>
          </Card>
        </div>
      </main>

      <style jsx global>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; padding: 0 !important; }
          main { padding: 0 !important; }
          .max-w-4xl { max-width: 100% !important; }
        }
      `}</style>
    </div>
  );
}

export default withAuth(WellnessReport);
