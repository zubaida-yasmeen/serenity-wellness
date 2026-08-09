'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { initiateEmailSignIn, useAuth } from '@/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Flower2, Loader2, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const credential = await initiateEmailSignIn(auth, email, password);
      
      if (!credential.user.emailVerified) {
        router.push('/verify-email');
        return;
      }

      router.push('/dashboard');
    } catch (error: any) {
      let message = "Incorrect email or password.";
      if (error.code === 'auth/user-not-found') message = "No account found with this email.";
      if (error.code === 'auth/wrong-password') message = "Incorrect password.";
      if (error.code === 'auth/invalid-email') message = "Please enter a valid email address.";

      toast({
        variant: "destructive",
        title: "Sign in failed",
        description: message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-sky-50/50 p-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-sky-100/50 via-white to-white" />
      
      <Card className="w-full max-w-md bg-white shadow-2xl border-none rounded-[2rem] relative z-10 overflow-hidden">
        <div className="h-2 bg-sky-500" />
        <CardHeader className="text-center space-y-4 pt-10">
          <div className="flex justify-center">
            <div className="p-4 bg-sky-50 rounded-3xl text-sky-500 shadow-inner">
              <Flower2 className="w-10 h-10" />
            </div>
          </div>
          <div className="space-y-1">
            <CardTitle className="text-3xl font-bold text-slate-900 tracking-tight">Welcome Back</CardTitle>
            <CardDescription className="text-slate-500">
              Continue your journey to serenity.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="pb-10 px-8">
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 bg-slate-50 border-slate-100 focus:ring-sky-500 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="#" className="text-xs text-sky-600 font-medium hover:underline">Forgot?</Link>
              </div>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12 bg-slate-50 border-slate-100 focus:ring-sky-500 rounded-xl"
              />
            </div>
            <Button className="w-full h-12 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-semibold shadow-lg shadow-sky-200 transition-all" disabled={isLoading}>
              {isLoading ? <Loader2 className="animate-spin" /> : (
                <>
                  Sign In
                  <ArrowRight className="ml-2 w-4 h-4" />
                </>
              )}
            </Button>
          </form>
          <div className="mt-8 text-center">
            <p className="text-sm text-slate-500">
              New here?{" "}
              <Link href="/signup" className="text-sky-600 font-bold hover:underline">
                Start your journey
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
