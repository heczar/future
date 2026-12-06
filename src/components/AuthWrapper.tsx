/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, createContext, useContext } from 'react';
import { auth, signIn as firebaseSignIn, signInWithEmailAndPassword, createUserWithEmailAndPassword } from '../lib/firebase';
import { onAuthStateChanged, User, GoogleAuthProvider, sendEmailVerification } from 'firebase/auth';
import { Shield, Lock, Loader2 } from 'lucide-react';

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  signIn: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string) => Promise<{ verificationSent: boolean }>;
  resendVerificationEmail: () => Promise<void>;
  refreshEmailVerification: () => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default function AuthWrapper({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    // Safety timeout: Never keep the user stuck on the loading spinner forever (max 750ms)
    const safetyTimer = setTimeout(() => {
      if (mounted) {
        setLoading(false);
      }
    }, 750);

    const unsubscribe = onAuthStateChanged(
      auth, 
      (u) => {
        if (!mounted) return;
        clearTimeout(safetyTimer);
        setUser(u);
        if (!u) {
          setAccessToken(null);
        }
        setLoading(false);
      },
      (err) => {
        console.warn('[AuthWrapper] Auth state error, falling back to guest mode:', err);
        if (!mounted) return;
        clearTimeout(safetyTimer);
        setLoading(false);
      }
    );

    return () => {
      mounted = false;
      clearTimeout(safetyTimer);
      unsubscribe();
    };
  }, []);

  const signIn = async () => {
    try {
      const result = await firebaseSignIn();
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setAccessToken(credential.accessToken);
      }
    } catch (error: any) {
      if (error && (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request' || error.message?.includes('popup-closed-by-user'))) {
        console.warn('Google Sign-In was cancelled or closed by user.');
      } else {
        console.error('Sign-in error:', error);
      }
      throw error;
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (error) {
      console.error('Sign-in email error:', error);
      throw error;
    }
  };

  const signUpWithEmail = async (email: string, pass: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      let verificationSent = false;
      try {
        await sendEmailVerification(cred.user, {
          url: typeof window !== 'undefined' ? `${window.location.origin}/` : 'https://futura.com.ve/',
        });
        verificationSent = true;
      } catch (verifyErr) {
        console.warn('No se pudo enviar correo de verificación automático:', verifyErr);
      }
      return { verificationSent };
    } catch (error) {
      console.error('Sign-up email error:', error);
      throw error;
    }
  };

  const resendVerificationEmail = async () => {
    if (!auth.currentUser) {
      throw new Error('No hay una sesión activa para reenviar la verificación.');
    }
    await sendEmailVerification(auth.currentUser, {
      url: typeof window !== 'undefined' ? `${window.location.origin}/` : 'https://futura.com.ve/',
    });
  };

  const refreshEmailVerification = async () => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    setUser(auth.currentUser);
    return Boolean(auth.currentUser.emailVerified);
  };

  const logout = () => {
    setAccessToken(null);
    auth.signOut();
  };

  if (loading) {
    return (
      <div className="h-screen w-full bg-surface-900 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-brand-primary animate-spin" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, accessToken, signIn, signInWithEmail, signUpWithEmail, resendVerificationEmail, refreshEmailVerification, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
