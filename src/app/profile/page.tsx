'use client';

import { useState, useEffect, useRef } from 'react';
import withAuth from '@/components/auth/withAuth';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { 
  useUser, 
  useFirestore, 
  useDoc, 
  useStorage, 
  useMemoFirebase,
  setDocumentNonBlocking 
} from '@/firebase';
import { doc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { 
  User as UserIcon, 
  Camera, 
  ShieldCheck, 
  Loader2, 
  Save, 
  AlertCircle,
  LifeBuoy
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

function ProfilePage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const storage = useStorage();
  const { toast } = useToast();
  
  const userRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: profile, isLoading, error: loadError } = useDoc(userRef);
  
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    fullName: '',
    age: '',
    gender: '',
    grade: '',
    emergencyContact: ''
  });

  useEffect(() => {
    if (!isLoading && profile) {
      setFormData({
        fullName: profile.fullName || profile.displayName || '',
        age: profile.age?.toString() || '',
        gender: profile.gender || profile.biologicalSex || '',
        grade: profile.grade?.toString() || '',
        emergencyContact: profile.emergencyContact || ''
      });
    }
  }, [profile, isLoading]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !userRef) return;

    setIsSaving(true);
    try {
      setDocumentNonBlocking(userRef, {
        fullName: formData.fullName,
        displayName: formData.fullName,
        age: parseInt(formData.age) || 0,
        gender: formData.gender,
        biologicalSex: formData.gender,
        grade: parseInt(formData.grade) || 0,
        emergencyContact: formData.emergencyContact,
        updatedAt: serverTimestamp()
      }, { merge: true });
      
      toast({ title: "Profile Updated", description: "Your changes have been saved." });
    } catch (err) {
      toast({ variant: "destructive", title: "Update Failed", description: "Could not save changes." });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !storage || !userRef) return;

    setIsUploading(true);
    try {
      const storageRef = ref(storage, `profiles/${user.uid}/avatar`);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);
      setDocumentNonBlocking(userRef, { photoURL: downloadURL }, { merge: true });
      toast({ title: "Photo Updated", description: "Your avatar has been synced." });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed", description: "Could not upload photo." });
    } finally {
      setIsUploading(false);
    }
  };

  if (loadError) {
    return <div className="flex items-center justify-center min-h-screen bg-slate-50"><AlertCircle className="text-rose-500" /></div>;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AppSidebar />
      <main className="flex-1 p-6 md:p-10">
        <div className="max-w-4xl mx-auto space-y-8">
          <header className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight italic">Identity Settings</h1>
            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-sky-50 rounded-full text-[10px] font-black uppercase text-sky-600 tracking-widest border border-sky-100">
              <ShieldCheck className="w-3 h-3" /> Secure Account
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
              <CardContent className="p-10 flex flex-col items-center text-center space-y-6">
                <div className="relative">
                  <Avatar className="w-32 h-32 border-4 border-white shadow-2xl">
                    <AvatarImage src={profile?.photoURL} />
                    <AvatarFallback className="bg-sky-50 text-sky-500 text-3xl font-bold">
                      {user?.email?.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="absolute bottom-0 right-0 p-3 bg-sky-500 text-white rounded-full shadow-lg hover:bg-sky-600 disabled:opacity-50"
                  >
                    {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                  </button>
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-slate-900">{profile?.fullName || 'Wellness User'}</h3>
                  <p className="text-sm text-slate-400 font-medium">{user?.email}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2 border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
              <CardHeader className="border-b border-slate-50 pt-8 px-10">
                <div className="flex items-center gap-2 mb-1">
                  <UserIcon className="w-4 h-4 text-sky-500" />
                  <CardTitle className="text-lg font-bold">Adolescent Data Profile</CardTitle>
                </div>
                <CardDescription>Basic details help calibrate your wellness patterns.</CardDescription>
              </CardHeader>
              <CardContent className="p-10">
                <form onSubmit={handleSave} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-widest text-slate-400">Full Name</Label>
                      <Input 
                        value={formData.fullName} 
                        onChange={(e) => setFormData({...formData, fullName: e.target.value})} 
                        className="h-12 bg-slate-50 border-slate-100 rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-widest text-slate-400">Current Grade</Label>
                      <Select value={formData.grade} onValueChange={(val) => setFormData({...formData, grade: val})}>
                        <SelectTrigger className="h-12 bg-slate-50 border-slate-100 rounded-xl">
                          <SelectValue placeholder="Select Grade" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="8">8th Grade</SelectItem>
                          <SelectItem value="9">9th Grade</SelectItem>
                          <SelectItem value="10">10th Grade</SelectItem>
                          <SelectItem value="11">11th Grade</SelectItem>
                          <SelectItem value="12">12th Grade</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-widest text-slate-400">Age</Label>
                      <Input 
                        type="number"
                        value={formData.age} 
                        onChange={(e) => setFormData({...formData, age: e.target.value})} 
                        className="h-12 bg-slate-50 border-slate-100 rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-widest text-slate-400">Biological Sex</Label>
                      <Select value={formData.gender} onValueChange={(val) => setFormData({...formData, gender: val})}>
                        <SelectTrigger className="h-12 bg-slate-50 border-slate-100 rounded-xl">
                          <SelectValue placeholder="Select Sex" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other / Prefer not to say</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-4 pt-6 border-t border-slate-50">
                    <div className="flex items-center gap-2">
                      <LifeBuoy className="w-4 h-4 text-rose-500" />
                      <h4 className="text-sm font-bold text-slate-800 italic">Emergency Support Info</h4>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-widest text-slate-400">Personal Emergency Contact</Label>
                      <Input 
                        placeholder="Ex: Mom (9876543210)"
                        value={formData.emergencyContact} 
                        onChange={(e) => setFormData({...formData, emergencyContact: e.target.value})} 
                        className="h-12 bg-slate-50 border-slate-100 rounded-xl"
                      />
                      <p className="text-[10px] text-slate-400 font-medium italic">
                        This contact will be easily accessible from your Support Hub in case of urgent need.
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <Button 
                      type="submit" 
                      disabled={isSaving || isLoading}
                      className="bg-sky-500 hover:bg-sky-600 text-white rounded-xl px-10 h-12 shadow-lg shadow-sky-100 font-bold"
                    >
                      {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                      Update Records
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

export default withAuth(ProfilePage);
