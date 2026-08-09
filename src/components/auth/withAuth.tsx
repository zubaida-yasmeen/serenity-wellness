'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useUser, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';

const withAuth = <P extends object>(WrappedComponent: React.ComponentType<P>) => {
  const WithAuthComponent = (props: P) => {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const router = useRouter();
    const pathname = usePathname();

    const userRef = useMemoFirebase(() => {
      if (!firestore || !user) return null;
      return doc(firestore, 'users', user.uid);
    }, [firestore, user]);

    const { data: profile, isLoading: isProfileLoading } = useDoc(userRef);

    useEffect(() => {
      if (!isUserLoading && !user) {
        router.replace('/login');
        return;
      }

      if (user && !user.emailVerified && pathname !== '/verify-email') {
        router.replace('/verify-email');
        return;
      }

      // If verified but onboarding not done, send to onboarding
      if (user?.emailVerified && !isProfileLoading && profile && !profile.onboardingComplete && pathname !== '/onboarding') {
        router.replace('/onboarding');
        return;
      }
    }, [user, isUserLoading, isProfileLoading, profile, router, pathname]);

    if (isUserLoading || (user && isProfileLoading)) {
      return (
        <div className="flex items-center justify-center h-screen bg-slate-50">
          <div className="text-center space-y-4">
            <Loader2 className="w-12 h-12 animate-spin text-sky-500 mx-auto" />
            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Authenticating Session</p>
          </div>
        </div>
      );
    }

    // Prevent component flicker if state logic is still evaluating redirects
    const isUnverified = user && !user.emailVerified && pathname !== '/verify-email';
    const isIncomplete = user?.emailVerified && profile && !profile.onboardingComplete && pathname !== '/onboarding';
    
    if (!user || isUnverified || isIncomplete) {
      return null;
    }

    return <WrappedComponent {...props} />;
  };

  WithAuthComponent.displayName = `withAuth(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;

  return WithAuthComponent;
};

export default withAuth;
