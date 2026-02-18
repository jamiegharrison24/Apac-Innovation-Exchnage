'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from './AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2 } from 'lucide-react';
import {
  GoogleOAuthProvider,
  GoogleLogin,
  CredentialResponse,
} from '@react-oauth/google';
import { toast } from 'sonner';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const {
    login,
    getUserStatus,
    isLoading: authLoading,
    loginWithGoogle,
  } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  // Check for email verification status in URL params
  useEffect(() => {
    const verified = searchParams.get('verified');
    if (verified === 'true') {
      toast.success('Email verified successfully!', {
        description: 'You can now log in to your account.',
      });
      // Clean up URL by removing the query parameter
      router.replace('/login');
    } else if (verified === 'false') {
      toast.error('Email verification failed', {
        description: 'The verification link may be invalid or expired.',
      });
      // Clean up URL by removing the query parameter
      router.replace('/login');
    }
  }, [searchParams, router]);

  if (authLoading) {
    return (
      <div className='flex min-h-[400px] items-center justify-center'>
        <Loader2 className='size-8 animate-spin' />
      </div>
    );
  }

  // Helper function to validate internal redirect URLs
  const isInternalUrl = (url: string): boolean => {
    return url.startsWith('/') && !url.startsWith('//');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await login(email, password);

      if (result.success) {
        const status = await getUserStatus();

        if (!status) {
          router.push('/');
          return;
        }

        // Get redirect URL from query params (if present)
        const redirectUrl = searchParams.get('redirect');
        const safeRedirect =
          redirectUrl && isInternalUrl(redirectUrl)
            ? redirectUrl
            : '/content-hub';

        // Redirect based on user status
        if (!status.isEmailVerified) {
          setError(
            'Your email address is not verified. Please check your email inbox and click the verification link before logging in.',
          );
          return;
        } else if (!status.onboardingCompleted) {
          localStorage.removeItem('onboarding_data');
          router.push('/onboarding/personal-information');
        } else {
          // Fully verified and onboarded user - redirect to intended page or default
          router.push(safeRedirect);
        }
      } else {
        setError(
          result.message || 'Login failed. Please check your credentials.',
        );
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);

      if (
        errorMessage.includes('verify your email') ||
        (errorMessage.includes('403') && errorMessage.includes('Forbidden'))
      ) {
        setError(
          'Your email address is not verified. Please check your email inbox and click the verification link before logging in.',
        );
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
      console.error('Login error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async (credentialResponse: unknown) => {
    const credential =
      typeof credentialResponse === 'object' &&
      credentialResponse !== null &&
      'credential' in credentialResponse
        ? (credentialResponse as { credential?: string | null }).credential
        : undefined;

    if (typeof credential !== 'string' || credential.length === 0) {
      setError('No Google credential received');
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      const result = await loginWithGoogle(credential);
      if (result.success) {
        const status = await getUserStatus();
        if (!status) {
          router.push('/');
          return;
        }
        if (!status.isEmailVerified) {
          setError('Please verify your email before continuing.');
          return;
        } else if (!status.onboardingCompleted) {
          localStorage.removeItem('onboarding_data');
          router.push('/onboarding/personal-information');
        } else {
          router.push('/profile-management');
        }
      } else {
        setError(result.message || 'Google login failed. Please try again.');
      }
    } catch (err) {
      console.error('Google login error:', err);
      setError(
        'An unexpected error occurred with Google login. Please try again.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const onGoogleSuccess = (resp: CredentialResponse) => {
    void handleGoogleSignIn(resp);
  };

  return (
    <div className='mx-auto max-w-md space-y-6'>
      <div className='space-y-2 text-center'>
        <h1 className='text-3xl font-bold'>Login</h1>
        <p className='text-muted-foreground'>
          Enter your credentials to access your account
        </p>
      </div>

      {error && (
        <Alert variant='destructive'>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className='space-y-4'>
        <div className='space-y-2'>
          <Label htmlFor='email'>Email</Label>
          <Input
            id='email'
            type='email'
            placeholder='your.email@example.com'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={isLoading}
          />
        </div>

        <div className='space-y-2'>
          <div className='flex items-center justify-between'>
            <Label htmlFor='password'>Password</Label>
            <Link
              href='/forgot-password'
              className='text-sm text-primary hover:underline'
            >
              Forgot password?
            </Link>
          </div>
          <Input
            id='password'
            type='password'
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={isLoading}
          />
        </div>

        <Button type='submit' className='w-full' disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className='mr-2 size-4 animate-spin' />
              Logging in...
            </>
          ) : (
            'Login'
          )}
        </Button>
      </form>

      {/* Divider */}
      <div className='my-4 flex items-center justify-center'>
        <span className='h-px w-full bg-gray-200' />
        <span className='px-2 text-sm text-gray-500'>or</span>
        <span className='h-px w-full bg-gray-200' />
      </div>

      {/* Google Sign In */}
      {googleClientId ? (
        <GoogleOAuthProvider clientId={googleClientId}>
          <div
            style={{ display: 'flex', justifyContent: 'center', marginTop: 50 }}
          >
            <GoogleLogin
              onSuccess={onGoogleSuccess}
              onError={() =>
                setError('Google login failed. Please try again later.')
              }
            />
          </div>
        </GoogleOAuthProvider>
      ) : (
        <Alert variant='destructive'>
          <AlertDescription>
            Google sign-in is not configured. Please set the environment
            variable
            <code className='mx-1'>NEXT_PUBLIC_GOOGLE_CLIENT_ID</code>
            and reload the page.
          </AlertDescription>
        </Alert>
      )}

      <div className='text-center text-sm'>
        Don&apos;t have an account?{' '}
        <Link href='/register' className='text-primary hover:underline'>
          Register
        </Link>
      </div>
    </div>
  );
}
