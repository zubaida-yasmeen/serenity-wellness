'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, resendVerification } from '@/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, Loader2, RefreshCw, LogOut } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function VerifyEmailPage() {
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isSending, setIsSending] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  const checkVerification = async () => {
    if (!auth.currentUser) return;
    setIsChecking(true);
    try {
      await auth.currentUser.reload();
      if (auth.currentUser.emailVerified) {
        toast({ title: "Account Verified", description: "Welcome to Serenity." });
        router.push('/onboarding');
      } else {
        toast({ title: "Not verified yet", description: "Please click the link in your email inbox." });
      }
    } finally {
      setIsChecking(false);
    }
  };

  const handleResend = async () => {
    setIsSending(true);
    try {
      await resendVerification(auth);
      toast({ title: "Email Sent", description: "Verification link resent." });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: error.message });
    } finally {
      setIsSending(false);
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    router.push('/login');
  };

  useEffect(() => {
    if (auth.currentUser?.emailVerified) {
      router.push('/dashboard');
    }
  }, [auth.currentUser, router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 p-4">
      <Card className="w-full max-w-md bg-white shadow-xl border-none rounded-[2rem] text-center p-6">
        <CardHeader className="space-y-4">
          <div className="flex justify-center">
            <div className="p-4 bg-sky-50 rounded-full text-sky-500">
              <Mail className="w-12 h-12" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Verify your email</CardTitle>
          <CardDescription>
            We've sent a verification link to <strong>{auth.currentUser?.email}</strong>.
            Please verify your account to continue.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={checkVerification} 
            disabled={isChecking}
            className="w-full h-12 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-semibold"
          >
            {isChecking ? <Loader2 className="animate-spin mr-2" /> : <RefreshCw className="mr-2 h-4 w-4" />}
            I've verified my email
          </Button>
          
          <Button 
            variant="outline" 
            onClick={handleResend} 
            disabled={isSending}
            className="w-full h-12 border-slate-200 rounded-xl"
          >
            {isSending ? <Loader2 className="animate-spin mr-2" /> : "Resend Verification Link"}
          </Button>

          <Button 
            variant="ghost" 
            onClick={handleLogout}
            className="w-full h-10 text-slate-500 hover:text-rose-500"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out & Try Another Account
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
