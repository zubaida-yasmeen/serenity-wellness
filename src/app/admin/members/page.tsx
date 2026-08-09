'use client';

import { useState } from 'react';
import { 
  useUser, 
  useFirestore, 
  useCollection, 
  useMemoFirebase,
  addDocumentNonBlocking,
  useDoc
} from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, MoreHorizontal, Loader2, UserPlus, Shield } from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

export default function MemberManagement() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const userRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: profile } = useDoc(userRef);

  // Administrative view of all users (simulated for demo purposes)
  const usersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'users');
  }, [firestore]);

  const { data: members, isLoading } = useCollection(usersQuery);

  const handleAddMember = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!firestore) return;
    
    const formData = new FormData(e.currentTarget);
    const memberData = {
      displayName: formData.get('fullName'),
      email: formData.get('email'),
      role: 'user',
      onboardingComplete: true,
      joinDate: new Date().toISOString(),
    };

    const colRef = collection(firestore, 'users');
    addDocumentNonBlocking(colRef, memberData);
    setIsAddOpen(false);
    toast({ title: "User Enrolled", description: `${memberData.displayName} added to system.` });
  };

  const filteredMembers = members?.filter(m => 
    m.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase italic text-slate-900">Student Directory</h1>
          <p className="text-muted-foreground font-medium">Managing system-wide adolescent wellness accounts.</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="font-black gap-2 uppercase tracking-widest h-12 px-6 bg-sky-600 hover:bg-sky-700">
              <UserPlus className="w-5 h-5" /> Add Student
            </Button>
          </DialogTrigger>
          <DialogContent className="glass border-white/10 max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl font-black uppercase tracking-tight italic flex items-center gap-2">
                <Shield className="w-5 h-5 text-sky-600" />
                New Student Record
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddMember} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Full Name</Label>
                <Input name="fullName" required placeholder="John Doe" className="bg-slate-50 border-slate-200 h-12" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Email Address</Label>
                <Input name="email" type="email" required placeholder="student@school.edu" className="bg-slate-50 border-slate-200 h-12" />
              </div>
              <Button type="submit" className="w-full h-12 font-black uppercase tracking-[0.2em] bg-sky-600">Enroll Student</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-slate-200 shadow-sm overflow-hidden bg-white rounded-[2rem]">
        <CardHeader className="flex flex-row items-center justify-between border-b border-slate-50 pb-6">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search students..." 
              className="pl-10 bg-slate-50 border-slate-100 h-10 italic"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon" className="border-slate-200 hover:bg-slate-50">
            <Filter className="w-4 h-4" />
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center py-24"><Loader2 className="animate-spin text-sky-500 w-12 h-12" /></div>
          ) : (
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow className="border-slate-100 hover:bg-transparent">
                  <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Student</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Status</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Identity Info</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest h-14 text-right pr-8">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMembers?.map((member: any) => (
                  <TableRow key={member.id} className="border-slate-50 hover:bg-slate-50 transition-colors group">
                    <TableCell className="py-4 pl-8">
                      <div className="font-bold tracking-tight text-sm group-hover:text-sky-600 transition-colors">{member.displayName || 'Anonymous'}</div>
                      <div className="text-[10px] text-muted-foreground uppercase font-black">{member.email}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-emerald-200 text-emerald-600 text-[10px] font-black uppercase tracking-widest bg-emerald-50">
                        Active
                      </Badge>
                    </TableCell>
                    <TableCell className="text-[10px] font-bold text-muted-foreground uppercase">
                      Age: {member.age || 'N/A'} • Grade: {member.grade || 'N/A'}
                    </TableCell>
                    <TableCell className="text-right pr-8">
                      <Button variant="ghost" size="icon" className="hover:bg-sky-50 hover:text-sky-600"><MoreHorizontal className="w-4 h-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredMembers?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="h-32 text-center text-muted-foreground uppercase font-black text-xs">
                      No matching records found in wellness database
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
