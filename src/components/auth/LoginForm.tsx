'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth, useUser } from '@/firebase';
import {
  initiateEmailSignIn,
  initiateEmailSignUp,
  initiateAnonymousSignIn,
} from '@/firebase/non-blocking-login';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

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

  const handleSignIn = async () => {
    setError(null);
    if (!email || !password) {
      setError("Email and password cannot be empty.");
      return;
    }
    try {
      initiateEmailSignIn(auth, email, password);
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleSignUp = async () => {
    setError(null);
    if (!email || !password) {
      setError("Email and password cannot be empty.");
      return;
    }
    try {
      initiateEmailSignUp(auth, email, password);
    } catch (e: any) {
      setError(e.message);
    }
  };
  
  const handleAnonymousSignIn = async () => {
    setError(null);
    try {
      initiateAnonymousSignIn(auth);
    } catch (e: any) {
      setError(e.message);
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
        <Button onClick={handleSignIn}>Sign In</Button>
        <Button onClick={handleSignUp} variant="outline">Sign Up</Button>
      </div>
      <Button onClick={handleAnonymousSignIn} variant="secondary" className="w-full">
        Sign In Anonymously
      </Button>
    </div>
  );
}
