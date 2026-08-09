'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Flower2, LogOut, User as UserIcon, Shield } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '../ui/avatar';

export default function Header() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    if (auth) {
      await auth.signOut();
      router.push('/login');
    }
  };

  return (
    <header className="flex items-center justify-between gap-4 p-4 border-b bg-card">
      <Link href="/" className="flex items-center gap-2">
        <Flower2 className="w-8 h-8 text-sky-600" />
        <h1 className="text-xl font-bold tracking-tight text-sky-600 italic">SERENITY</h1>
      </Link>

      <div className="flex items-center gap-4">
        {user && (
           <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-muted rounded-full text-xs font-mono uppercase text-muted-foreground">
            <Shield className="w-3 h-3 text-sky-500" />
            Security Active
          </div>
        )}
        
        {isUserLoading ? (
          <div className="w-10 h-10 rounded-full bg-muted animate-pulse" />
        ) : user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                <Avatar className="h-10 w-10 border-2 border-sky-500/20">
                  <AvatarFallback className="bg-sky-500/10 text-sky-600">{user.email?.substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">Student</p>
                  <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                 <Link href="/profile">
                    <UserIcon className="mr-2 h-4 w-4" />
                    <span>Identity Settings</span>
                 </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>End Session</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button asChild className="bg-sky-600 hover:bg-sky-700">
            <Link href="/login">Access Portal</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
