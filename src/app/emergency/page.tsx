'use client';

import { useState } from 'react';
import Link from 'next/link';
import withAuth from '@/components/auth/withAuth';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Phone, 
  MapPin, 
  LifeBuoy, 
  AlertTriangle, 
  UserCircle, 
  MessageSquare,
  Users,
  ShieldCheck,
  ChevronRight,
  Heart
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const indiaHelplines = [
  { name: 'Vandrevala Foundation', number: '1860 266 2345', description: 'Available 24/7 across India for mental health support.', website: 'https://www.vandrevalafoundation.com' },
  { name: 'iCall (TISS)', number: '022-25521111', description: 'Available Mon-Sat, 8 AM to 10 PM. Run by TISS.', website: 'https://icallhelpline.org' },
  { name: 'Kiran Helpline', number: '1800-599-0019', description: 'Government of India national 24/7 mental health helpline.' },
];

const internationalHelplines = [
  { name: 'Crisis Text Line', number: 'Text HOME to 741741', description: 'Connect with a volunteer Crisis Counselor (primarily USA/Canada/UK/Ireland).' },
];

function SupportHubPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const userRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: profile } = useDoc(userRef);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AppSidebar />
      <main className="flex-1 p-6 md:p-10">
        <div className="max-w-5xl mx-auto space-y-12">
          <header className="space-y-2">
            <h1 className="text-4xl font-black text-slate-900 tracking-tight italic">Support Hub</h1>
            <p className="text-slate-500 font-medium text-lg">You don't have to handle everything alone.</p>
          </header>

          {/* Section 1: Someone I Trust */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-sky-100 rounded-xl text-sky-600">
                <Users className="w-6 h-6" />
              </div>
              <div className="space-y-0.5">
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Someone I Trust</h2>
                <p className="text-slate-500 text-sm">Talking to someone you already trust can make a difficult day feel easier.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <SupportOptionCard 
                title="Parent / Guardian"
                description="Someone at home who knows you and can support you."
                icon={Heart}
              />
              <SupportOptionCard 
                title="Close Friend"
                description="Someone your own age you feel comfortable talking to."
                icon={MessageSquare}
              />
              <SupportOptionCard 
                title="Teacher / Trusted Adult"
                description="Someone at school or in your community you respect."
                icon={ShieldCheck}
              />
              <SupportOptionCard 
                title="School Counselor"
                description="A trained person at school who is there to listen."
                icon={UserCircle}
              />
            </div>
          </section>

          {/* Section 2: Professional Support */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 rounded-xl text-indigo-600">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="space-y-0.5">
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Professional Support</h2>
                <p className="text-slate-500 text-sm">Consider talking with a trained professional if difficult feelings continue.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="rounded-[2rem] border-none shadow-sm p-6 bg-white hover:shadow-md transition-all group">
                <div className="space-y-4">
                  <h4 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">Talk with a Counselor</h4>
                  <p className="text-sm text-slate-500 leading-relaxed italic">
                    Counselors provide a safe space to navigate friendship, family, or academic stress.
                  </p>
                  <Button variant="outline" className="w-full rounded-xl group-hover:bg-indigo-50 transition-colors border-slate-200">
                    Learn about counseling
                  </Button>
                </div>
              </Card>
              <Card className="rounded-[2rem] border-none shadow-sm p-6 bg-white hover:shadow-md transition-all group">
                <div className="space-y-4">
                  <h4 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">Specialist Support</h4>
                  <p className="text-sm text-slate-500 leading-relaxed italic">
                    Psychologists or doctors can help if emotional patterns are affecting your daily life.
                  </p>
                  <Button variant="outline" className="w-full rounded-xl group-hover:bg-indigo-50 transition-colors border-slate-200">
                    Find specialist info
                  </Button>
                </div>
              </Card>
            </div>
          </section>

          {/* Section 3: Personal Emergency Contact */}
          <section className="space-y-6">
            <Card className="shadow-sm border-slate-200 rounded-[2.5rem] overflow-hidden bg-white">
              <CardHeader className="bg-slate-900 text-white p-8">
                <div className="flex items-center gap-2 mb-1">
                  <UserCircle className="w-5 h-5 text-sky-400" />
                  <CardTitle className="text-lg font-bold">Personal Emergency Contact</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-8">
                {profile?.emergencyContact ? (
                  <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Saved Contact</p>
                      <p className="text-2xl font-bold text-slate-800 italic">{profile.emergencyContact}</p>
                    </div>
                    <Button className="w-full md:w-auto h-14 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-bold gap-3 px-10 shadow-lg shadow-sky-100">
                      <Phone className="w-5 h-5" />
                      Call Contact
                    </Button>
                  </div>
                ) : (
                  <div className="text-center space-y-6 py-4">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
                      <UserCircle className="w-8 h-8" />
                    </div>
                    <div className="space-y-2">
                      <p className="text-slate-500 font-medium">No emergency contact saved yet.</p>
                      <p className="text-xs text-slate-400">Adding a parent or trusted adult's number ensures they are easy to reach when you need them.</p>
                    </div>
                    <Button asChild variant="outline" className="rounded-xl border-slate-200 h-11 px-8">
                      <Link href="/profile">Add in Profile</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>

          {/* Section 4: Immediate Help (Urgent) */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-rose-100 rounded-xl text-rose-600">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-0.5">
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Need Immediate Help?</h2>
                <p className="text-slate-500 text-sm italic">If you feel unsafe or think you may hurt yourself or someone else, please get immediate human support.</p>
              </div>
            </div>

            <Card className="shadow-2xl border-none bg-white rounded-[3rem] overflow-hidden">
              <div className="p-8 bg-rose-500 text-white flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold italic">Urgent Support Services</h3>
                  <p className="text-rose-100 text-sm">Verified helplines available in India.</p>
                </div>
                <Badge className="bg-white/20 text-white border-white/40 uppercase tracking-widest text-[10px] py-1 px-3">Priority Pathway</Badge>
              </div>
              <CardContent className="p-8 space-y-4">
                {indiaHelplines.map((line, idx) => (
                  <div key={idx} className="group flex flex-col md:flex-row md:items-center justify-between p-6 bg-slate-50 rounded-[2rem] border border-slate-100 hover:border-rose-200 transition-all gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-white text-rose-500 border-rose-100 text-[9px] uppercase font-black tracking-tight">India Verified</Badge>
                        <h4 className="font-bold text-slate-800 group-hover:text-rose-600 transition-colors">{line.name}</h4>
                      </div>
                      <p className="text-xs text-slate-500 leading-snug">{line.description}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button className="rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black uppercase tracking-widest gap-2 px-8 h-12 shadow-lg shadow-rose-100">
                        <Phone className="w-4 h-4" />
                        {line.number}
                      </Button>
                    </div>
                  </div>
                ))}
                
                <div className="pt-8 mt-4 border-t border-slate-100">
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4">International Reference</p>
                  {internationalHelplines.map((line, idx) => (
                    <div key={idx} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-white rounded-2xl border border-slate-50 gap-4">
                      <div>
                        <h5 className="text-xs font-bold text-slate-700">{line.name}</h5>
                        <p className="text-[10px] text-slate-400 italic">{line.description}</p>
                      </div>
                      <Badge variant="outline" className="text-[10px] h-8 px-4 rounded-xl border-slate-200 text-slate-500 font-bold uppercase tracking-tight">
                        {line.number}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>

          <footer className="bg-slate-900 rounded-[3rem] p-12 text-center space-y-6">
            <h3 className="text-white text-2xl font-black italic tracking-tight italic">"Strength is asking for help when things feel heavy."</h3>
            <div className="space-y-4">
              <p className="text-slate-400 text-[10px] uppercase font-black tracking-[0.2em] max-w-2xl mx-auto leading-relaxed">
                Medical Disclaimer: Serenity is an adolescent wellness guide based on survey patterns. It is NOT a clinical diagnosis, medical service, or replacement for human care.
              </p>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}

function SupportOptionCard({ title, description, icon: Icon }: any) {
  return (
    <Card className="rounded-[2.5rem] border-none shadow-sm p-8 bg-white hover:scale-[1.02] transition-all group">
      <div className="space-y-6">
        <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-sky-50 group-hover:text-sky-500 transition-all">
          <Icon className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <h4 className="font-bold text-slate-900 text-lg">{title}</h4>
          <p className="text-xs text-slate-500 leading-relaxed italic">{description}</p>
        </div>
        <div className="pt-2">
          <Badge variant="outline" className="border-slate-100 text-[9px] font-black uppercase tracking-widest text-slate-300 group-hover:text-sky-600 group-hover:border-sky-100 transition-colors">
            Personal Support
          </Badge>
        </div>
      </div>
    </Card>
  );
}

export default withAuth(SupportHubPage);