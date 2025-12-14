'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth, useUser } from '@/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
  AuthError,
} from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

// Helper to get a user-friendly error message
function getFirebaseAuthErrorMessage(error: AuthError): string {
  switch (error.code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Invalid email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'The password is too weak. Please use at least 6 characters.';
    default:
      return 'An unknown error occurred. Please try again.';
  }
}

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const auth = useAuth();
  const { user } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push('/');
    }
  }, [user, router]);

  const handleAuthAction = async (action: 'signIn' | 'signUp' | 'anonymous') => {
    setError(null);
    if ((action === 'signIn' || action === 'signUp') && (!email || !password)) {
      setError('Email and password cannot be empty.');
      return;
    }

    try {
      if (action === 'signIn') {
        await signInWithEmailAndPassword(auth, email, password);
      } else if (action === 'signUp') {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInAnonymously(auth);
      }
      router.push('/');
    } catch (e: any) {
      if (e.name === 'FirebaseError') {
        setError(getFirebaseAuthErrorMessage(e));
      } else {
        setError('An unexpected error occurred.');
      }
    }
  };

  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="m@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="grid gap-2">
        <div className="flex items-center">
          <Label htmlFor="password">Password</Label>
        </div>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="grid grid-cols-2 gap-2">
        <Button onClick={() => handleAuthAction('signIn')}>Sign In</Button>
        <Button onClick={() => handleAuthAction('signUp')} variant="outline">Sign Up</Button>
      </div>
      <Button onClick={() => handleAuthAction('anonymous')} variant="secondary" className="w-full">
        Sign In Anonymously
      </Button>
    </div>
  );
}
