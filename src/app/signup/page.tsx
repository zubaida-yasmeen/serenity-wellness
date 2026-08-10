'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { initiateEmailSignUp, useAuth, useFirestore, setDocumentNonBlocking } from '@/firebase';
import { doc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Flower2, Loader2, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setPasswordConfirm] = useState('');
  const [fullName, setFullName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast({ variant: "destructive", title: "Passwords mismatch", description: "Please ensure both passwords are the same." });
      return;
    }

    if (password.length < 8) {
      toast({ variant: "destructive", title: "Weak password", description: "Password must be at least 8 characters long." });
      return;
    }

    setIsLoading(true);
    try {
      const credential = await initiateEmailSignUp(auth, email, password);
      
      // Initialize basic Firestore profile
      if (credential.user && firestore) {
        const userRef = doc(firestore, 'users', credential.user.uid);
        setDocumentNonBlocking(userRef, {
          fullName,
          displayName: fullName,
          email,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          onboardingComplete: false,
          role: 'user'
        }, { merge: true });
      }

      toast({
        title: "Account Created",
        description: "Please check your email inbox and spam folder for a verification link.",
      });
      router.push('/verify-email');
    } catch (error: any) {
      let message = "An error occurred during signup.";
      if (error.code === 'auth/email-already-in-use') message = "This email is already registered. Try logging in instead.";
      if (error.code === 'auth/invalid-email') message = "Please enter a valid email address.";
      if (error.code === 'auth/weak-password') message = "The password is too weak. Try adding more numbers or symbols.";

      toast({
        variant: "destructive",
        title: "Sign up failed",
        description: message,
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-sky-50/50 p-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-100/30 via-white to-white" />
      
      <Card className="w-full max-w-md bg-white shadow-2xl border-none rounded-[2rem] relative z-10 overflow-hidden">
        <div className="h-2 bg-emerald-400" />
        <CardHeader className="text-center space-y-4 pt-10">
          <div className="flex justify-center">
            <div className="p-4 bg-emerald-50 rounded-3xl text-emerald-500 shadow-inner">
              <Flower2 className="w-10 h-10" />
            </div>
          </div>
          <div className="space-y-1">
            <CardTitle className="text-3xl font-bold text-slate-900 tracking-tight">Begin Journey</CardTitle>
            <CardDescription className="text-slate-500">
              Create your account to start wellness patterns.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="pb-10 px-8">
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="h-12 bg-slate-50 border-slate-100 focus:ring-emerald-500 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 bg-slate-50 border-slate-100 focus:ring-emerald-500 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12 bg-slate-50 border-slate-100 focus:ring-emerald-500 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Repeat password"
                value={confirmPassword}
                onChange={(e) => setPasswordConfirm(e.target.value)}
                required
                className="h-12 bg-slate-50 border-slate-100 focus:ring-emerald-500 rounded-xl"
              />
            </div>
            <Button className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold shadow-lg shadow-emerald-200 transition-all mt-4" disabled={isLoading}>
              {isLoading ? <Loader2 className="animate-spin" /> : (
                <>
                  Create Account
                  <Sparkles className="ml-2 w-4 h-4" />
                </>
              )}
            </Button>
          </form>
          <div className="mt-8 text-center">
            <p className="text-sm text-slate-500">
              Already have an account?{" "}
              <Link href="/login" className="text-emerald-600 font-bold hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
