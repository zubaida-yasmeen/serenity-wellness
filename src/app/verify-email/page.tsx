'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, resendVerification, useUser } from '@/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, Loader2, RefreshCw, LogOut, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function VerifyEmailPage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isSending, setIsSending] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  // If user is already verified, redirect immediately
  useEffect(() => {
    if (!isUserLoading && user?.emailVerified) {
      router.replace('/dashboard');
    }
  }, [user, isUserLoading, router]);

  const checkVerification = async () => {
    if (!auth.currentUser) return;
    setIsChecking(true);
    try {
      // Force reload the user object from Firebase server
      await auth.currentUser.reload();
      if (auth.currentUser.emailVerified) {
        toast({ title: "Account Verified", description: "Welcome to Serenity." });
        router.push('/onboarding');
      } else {
        toast({ 
          variant: "destructive",
          title: "Not verified yet", 
          description: "We haven't received confirmation yet. Please click the link in your email." 
        });
      }
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: "Could not refresh status. Please try again." });
    } finally {
      setIsChecking(false);
    }
  };

  const handleResend = async () => {
    setIsSending(true);
    try {
      await resendVerification(auth);
      toast({ 
        title: "Email Sent", 
        description: "A new verification link has been sent to your inbox." 
      });
    } catch (error: any) {
      let message = "We couldn't send the email right now.";
      if (error.code === 'auth/too-many-requests') message = "Too many requests. Please wait a few minutes before trying again.";
      
      toast({ variant: "destructive", title: "Delivery Failed", description: message });
    } finally {
      setIsSending(false);
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    router.push('/login');
  };

  if (isUserLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-sky-500" />
      </div>
    );
  }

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
            We've sent a verification link to:<br/>
            <strong className="text-slate-900">{user?.email}</strong><br/>
            Please click the link to continue.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex gap-3 text-left">
            <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 leading-relaxed">
              Don't see the email? Check your <strong>spam or junk folder</strong>. It usually arrives within 1-2 minutes.
            </p>
          </div>

          <Button 
            onClick={checkVerification} 
            disabled={isChecking}
            className="w-full h-12 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-semibold shadow-lg shadow-sky-100"
          >
            {isChecking ? <Loader2 className="animate-spin mr-2" /> : <RefreshCw className="mr-2 h-4 w-4" />}
            I've verified my email
          </Button>
          
          <Button 
            variant="outline" 
            onClick={handleResend} 
            disabled={isSending}
            className="w-full h-12 border-slate-200 rounded-xl hover:bg-slate-50"
          >
            {isSending ? <Loader2 className="animate-spin mr-2" /> : "Resend Verification Link"}
          </Button>

          <Button 
            variant="ghost" 
            onClick={handleLogout}
            className="w-full h-10 text-slate-400 hover:text-rose-500 hover:bg-rose-50 font-bold"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out & Try Another Account
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
