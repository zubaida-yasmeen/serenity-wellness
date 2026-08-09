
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
import { Plus, Search, Filter, MoreHorizontal, Loader2, UserPlus, Shield } from 'lucide-react';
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

  // 1. Get user profile to find their gymId
  const userRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: profile } = useDoc(userRef);

  // 2. Fetch members belonging to this specific tenant
  const membersQuery = useMemoFirebase(() => {
    if (!firestore || !profile?.gymId) return null;
    return collection(firestore, 'gyms', profile.gymId, 'members');
  }, [firestore, profile?.gymId]);

  const { data: members, isLoading } = useCollection(membersQuery);

  const handleAddMember = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!firestore || !profile?.gymId) return;
    
    const formData = new FormData(e.preventDefault);
    const memberData = {
      fullName: formData.get('fullName'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      status: 'active',
      joinDate: new Date().toISOString(),
      gymId: profile.gymId,
    };

    const colRef = collection(firestore, 'gyms', profile.gymId, 'members');
    addDocumentNonBlocking(colRef, memberData);
    setIsAddOpen(false);
    toast({ title: "Personnel Added", description: `${memberData.fullName} enrolled.` });
  };

  const filteredMembers = members?.filter(m => 
    m.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase italic">Personnel Directory</h1>
          <p className="text-muted-foreground font-medium">Managing {members?.length || 0} active deployments.</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="font-black gap-2 uppercase tracking-widest h-12 px-6">
              <UserPlus className="w-5 h-5" /> Enlist Member
            </Button>
          </DialogTrigger>
          <DialogContent className="glass border-white/10 max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl font-black uppercase tracking-tight italic flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                New Personnel Record
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddMember} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Full Legal Name</Label>
                <Input name="fullName" required placeholder="ARNOLD SCHWARZ" className="bg-white/5 border-white/5 h-12 uppercase" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Comm Email</Label>
                <Input name="email" type="email" required placeholder="OPERATOR@GYM.COM" className="bg-white/5 border-white/5 h-12" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Comms Link (Phone)</Label>
                <Input name="phone" placeholder="+1 234 567 890" className="bg-white/5 border-white/5 h-12" />
              </div>
              <Button type="submit" className="w-full h-12 font-black uppercase tracking-[0.2em]">Finalize Enrollment</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="glass border-white/5 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-6">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search personnel network..." 
              className="pl-10 bg-white/5 border-white/5 h-10 italic"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon" className="border-white/5 hover:bg-white/5">
            <Filter className="w-4 h-4" />
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center py-24"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>
          ) : (
            <Table>
              <TableHeader className="bg-white/5">
                <TableRow className="border-white/5 hover:bg-transparent">
                  <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Personnel</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Deployment Status</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Enlisted Date</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Contact</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest h-14 text-right pr-8">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMembers?.map((member: any) => (
                  <TableRow key={member.id} className="border-white/5 hover:bg-white/5 transition-colors group">
                    <TableCell className="py-4 pl-8">
                      <div className="font-black uppercase tracking-tight text-sm group-hover:text-primary transition-colors italic">{member.fullName}</div>
                      <div className="text-[10px] text-muted-foreground uppercase font-black">{member.email}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-primary text-primary text-[10px] font-black uppercase tracking-widest bg-primary/10">
                        Operational
                      </Badge>
                    </TableCell>
                    <TableCell className="text-[10px] font-bold text-muted-foreground uppercase">
                      {new Date(member.joinDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-[10px] font-bold text-muted-foreground">
                      {member.phone || 'N/A'}
                    </TableCell>
                    <TableCell className="text-right pr-8">
                      <Button variant="ghost" size="icon" className="hover:bg-primary/20 hover:text-primary"><MoreHorizontal className="w-4 h-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredMembers?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center text-muted-foreground uppercase font-black text-xs">
                      No matching records found in database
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
