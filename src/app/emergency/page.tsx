
'use client';

import { useState } from 'react';
import withAuth from '@/components/auth/withAuth';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Phone, 
  MapPin, 
  Search, 
  LifeBuoy, 
  AlertTriangle, 
  UserCircle, 
  Navigation,
  Loader2,
  ExternalLink,
  MessageSquare
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const helplines = [
  { name: 'Suicide & Crisis Lifeline', number: '988', region: 'USA & Canada', description: 'Available 24/7 in English and Spanish.' },
  { name: 'Crisis Text Line', number: 'Text HOME to 741741', region: 'USA', description: 'Connect with a volunteer Crisis Counselor.' },
  { name: 'Samaritans', number: '116 123', region: 'UK & Ireland', description: 'Whatever you\'re going through, a Samaritan will face it with you.' },
  { name: 'Lifeline', number: '13 11 14', region: 'Australia', description: '24-hour crisis support and suicide prevention services.' },
  { name: 'Vandrevala Foundation', number: '1860 266 2345', region: 'India', description: 'Available 24/7 for mental health support.' },
];

function EmergencyPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const userRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: profile } = useDoc(userRef);

  const handleSearchCounselors = () => {
    setIsSearching(true);
    // Simulate API delay
    setTimeout(() => setIsSearching(false), 1500);
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AppSidebar />
      <main className="flex-1 p-6 md:p-10">
        <div className="max-w-5xl mx-auto space-y-8">
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <LifeBuoy className="w-8 h-8 text-rose-500" />
                Emergency Support Hub
              </h1>
              <p className="text-slate-500">You are not alone. Professional help is just a call or click away.</p>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="bg-rose-50 text-rose-600 border-rose-100 px-4 py-1 font-bold rounded-full">
                System Active
              </Badge>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Immediate Assistance */}
            <Card className="lg:col-span-2 shadow-xl border-none bg-white rounded-[2.5rem] overflow-hidden">
              <CardHeader className="p-8 bg-rose-500 text-white">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-6 h-6" />
                  <CardTitle className="text-xl font-bold">Immediate Crisis Support</CardTitle>
                </div>
                <CardDescription className="text-rose-100">
                  Select a helpline to call directly from your device.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8 space-y-4">
                {helplines.map((line, idx) => (
                  <div key={idx} className="group flex flex-col md:flex-row md:items-center justify-between p-6 bg-slate-50 rounded-3xl border border-slate-100 hover:border-rose-200 transition-all gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-white text-slate-500 border-slate-200 text-[9px] uppercase font-black">{line.region}</Badge>
                        <h4 className="font-bold text-slate-800">{line.name}</h4>
                      </div>
                      <p className="text-xs text-slate-500 leading-snug">{line.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" className="rounded-xl border-slate-200 text-slate-600 font-bold gap-2">
                        <MessageSquare className="w-4 h-4" />
                        Chat
                      </Button>
                      <Button className="rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold gap-2 px-6">
                        <Phone className="w-4 h-4" />
                        {line.number}
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="space-y-6">
              {/* Emergency Contact */}
              <Card className="shadow-sm border-slate-200 rounded-[2rem] overflow-hidden bg-white">
                <CardHeader className="bg-slate-900 text-white">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <UserCircle className="w-4 h-4" />
                    Personal Emergency Contact
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  {profile?.emergencyContact ? (
                    <div className="space-y-4">
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Saved Contact</p>
                        <p className="text-lg font-bold text-slate-800">{profile.emergencyContact}</p>
                      </div>
                      <Button className="w-full h-12 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold gap-2">
                        <Phone className="w-4 h-4" />
                        Call Contact
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center space-y-4 py-4">
                      <p className="text-xs text-slate-400 font-medium italic">No emergency contact saved.</p>
                      <Button variant="outline" className="w-full rounded-xl" onClick={() => window.location.href='/profile'}>
                        Set in Profile
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Counselor Locator */}
              <Card className="shadow-sm border-slate-200 rounded-[2rem] bg-white overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-sky-500" />
                    Find Nearby Counselors
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input 
                      placeholder="Enter zip code or city..." 
                      className="pl-10 h-12 bg-slate-50 border-slate-100 rounded-xl"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <Button 
                    className="w-full h-12 rounded-xl bg-slate-900 text-white hover:bg-slate-800 font-bold gap-2"
                    onClick={handleSearchCounselors}
                    disabled={isSearching}
                  >
                    {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
                    Search Directory
                  </Button>

                  <div className="pt-4 space-y-3">
                    <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0">
                        <MapPin className="w-4 h-4 text-sky-500" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800">Mindful Reach Clinic</p>
                        <p className="text-[10px] text-slate-500">2.4 miles away • Accredited</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0">
                        <MapPin className="w-4 h-4 text-sky-500" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800">Serenity Therapy Center</p>
                        <p className="text-[10px] text-slate-500">4.1 miles away • Highly Rated</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <footer className="bg-slate-900 rounded-[2rem] p-8 text-center space-y-4">
            <h3 className="text-white font-bold italic">"Asking for help is the first step toward strength."</h3>
            <p className="text-slate-400 text-[10px] uppercase font-black tracking-[0.2em]">Medical Disclaimer: Serenity is an AI companion and not a clinical diagnostic tool.</p>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default withAuth(EmergencyPage);
