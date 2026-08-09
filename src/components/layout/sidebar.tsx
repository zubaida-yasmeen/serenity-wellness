
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  CalendarCheck, 
  Dumbbell, 
  Settings, 
  LogOut,
  TrendingUp,
  Package,
  Activity
} from 'lucide-react';
import { useAuth } from '@/firebase';

const adminLinks = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/members', label: 'Members', icon: Users },
  { href: '/admin/plans', label: 'Plans', icon: Package },
  { href: '/admin/payments', label: 'Payments', icon: CreditCard },
  { href: '/admin/attendance', label: 'Attendance', icon: CalendarCheck },
  { href: '/admin/workouts', label: 'Workout Hub', icon: Dumbbell },
  { href: '/admin/analytics', label: 'Analytics', icon: TrendingUp },
];

export function Sidebar({ role }: { role: 'admin' | 'member' }) {
  const pathname = usePathname();
  const auth = useAuth();
  const router = useRouter();
  const links = role === 'admin' ? adminLinks : [];

  const handleSignOut = async () => {
    await auth.signOut();
    router.push('/login');
  };

  return (
    <div className="w-64 border-r border-white/5 bg-card flex flex-col h-full hidden md:flex">
      <div className="p-8">
        <div className="flex items-center gap-3 font-black text-2xl tracking-tighter text-primary italic uppercase">
          <Activity className="w-8 h-8" />
          FitTenant
        </div>
      </div>
      
      <nav className="flex-1 px-4 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all group uppercase tracking-tight",
                isActive 
                  ? "bg-primary text-black" 
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              )}
            >
              <Icon className={cn("w-5 h-5", isActive ? "text-black" : "group-hover:text-primary")} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto border-t border-white/5">
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-destructive hover:bg-destructive/10 transition-colors uppercase"
        >
          <LogOut className="w-5 h-5" />
          Terminate Session
        </button>
      </div>
    </div>
  );
}
