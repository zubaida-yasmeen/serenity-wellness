'use client';
import {
  Auth,
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  UserCredential
} from 'firebase/auth';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): Promise<UserCredential> {
  return signInAnonymously(authInstance);
}

/** 
 * Initiate email/password sign-up (non-blocking) and send verification.
 * Note: If sending verification fails, we still return the credential 
 * so the user can be directed to the verification page to try again.
 */
export async function initiateEmailSignUp(authInstance: Auth, email: string, password: string): Promise<UserCredential> {
  const credential = await createUserWithEmailAndPassword(authInstance, email, password);
  if (credential.user) {
    try {
      await sendEmailVerification(credential.user);
    } catch (e) {
      console.error("Initial email verification request failed:", e);
      // We don't re-throw here to allow the signup flow to complete.
      // The SignupPage or VerifyEmailPage will handle the "not sent" state.
    }
  }
  return credential;
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): Promise<UserCredential> {
  return signInWithEmailAndPassword(authInstance, email, password);
}

/** 
 * Helper to resend verification email.
 * This returns the promise so the caller can confirm delivery attempt.
 */
export async function resendVerification(authInstance: Auth): Promise<void> {
  if (authInstance.currentUser) {
    await sendEmailVerification(authInstance.currentUser);
  } else {
    throw new Error("No authenticated user found to verify.");
  }
}
