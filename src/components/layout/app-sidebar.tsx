'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  BookOpen, 
  MessageCircle, 
  ClipboardCheck, 
  User, 
  LogOut,
  Flower2,
  Sparkles,
  CalendarDays,
  CheckSquare,
  LifeBuoy,
  Trophy,
  FileText,
  ShieldAlert,
  BarChart3
} from 'lucide-react';

export function AppSidebar() {
  const pathname = usePathname();
  const auth = useAuth();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();

  const userRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: profile } = useDoc(userRef);

  const handleSignOut = async () => {
    await auth.signOut();
    router.push('/login');
  };

  const links = [
    { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
    { href: '/assessment', label: 'Wellness Check-in', icon: ClipboardCheck },
    { href: '/insights', label: 'Pattern Trends', icon: BarChart3 },
    { href: '/calendar', label: 'Mood Calendar', icon: CalendarDays },
    { href: '/habits', label: 'Daily Habits', icon: CheckSquare },
    { href: '/journal', label: 'Journal', icon: BookOpen },
    { href: '/chat', label: 'AI Wellness Guide', icon: MessageCircle },
    { href: '/emergency', label: 'Support Hub', icon: LifeBuoy },
    { href: '/profile', label: 'My Identity', icon: User },
  ];

  return (
    <div className="w-72 border-r border-slate-100 bg-white flex flex-col h-full sticky top-0 hidden md:flex selection:bg-sky-100">
      <div className="p-10">
        <Link href="/dashboard" className="flex items-center gap-3 font-black text-3xl text-sky-600 tracking-tighter italic">
          <Flower2 className="w-10 h-10" />
          Serenity
        </Link>
      </div>
      
      <nav className="flex-1 px-6 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-4 px-5 py-4 rounded-[1.25rem] text-sm font-bold transition-all group",
                isActive 
                  ? "bg-slate-900 text-white shadow-xl shadow-slate-200" 
                  : "text-slate-400 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", isActive ? "text-sky-400" : "group-hover:text-sky-500")} />
              {link.label}
            </Link>
          );
        })}

        {profile?.role === 'admin' && (
          <div className="pt-8 mt-8 border-t border-slate-50">
             <p className="px-5 mb-4 text-[10px] font-black uppercase text-slate-300 tracking-[0.25em]">Admin Portal</p>
             <Link
                href="/admin/dashboard"
                className={cn(
                  "flex items-center gap-4 px-5 py-4 rounded-[1.25rem] text-sm font-bold transition-all group",
                  pathname === '/admin/dashboard' 
                    ? "bg-rose-500 text-white shadow-xl shadow-rose-100" 
                    : "text-rose-400 hover:bg-rose-50"
                )}
              >
                <ShieldAlert className="w-5 h-5" />
                Control Center
              </Link>
          </div>
        )}
      </nav>

      <div className="p-6 border-t border-slate-50">
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-4 px-5 py-4 rounded-[1.25rem] text-sm font-bold text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-all group"
        >
          <LogOut className="w-5 h-5 group-hover:rotate-12 transition-transform" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
