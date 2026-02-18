'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/auth/AuthContext';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';

function VerifyEmailContent() {
  const [verificationStatus, setVerificationStatus] = useState<
    'loading' | 'success' | 'error'
  >('loading');
  const [message, setMessage] = useState('Verifying your email...');
  const searchParams = useSearchParams();
  const { verifyEmail } = useAuth();

  useEffect(() => {
    const verifyUserEmail = async () => {
      const token = searchParams.get('token');

      if (!token) {
        setVerificationStatus('error');
        setMessage(
          'Verification token is missing. Please check your email link.',
        );
        return;
      }

      try {
        const result = await verifyEmail(token);

        if (result.success) {
          setVerificationStatus('success');
          setMessage(
            result.message || 'Your email has been successfully verified!',
          );
        } else {
          setVerificationStatus('error');
          setMessage(
            result.message || 'Email verification failed. Please try again.',
          );
        }
      } catch {
        setVerificationStatus('error');
        setMessage(
          'An error occurred during verification. Please try again later.',
        );
      }
    };

    void verifyUserEmail();
  }, [searchParams, verifyEmail]);

  return (
    <div className='container flex h-[70vh] items-center justify-center py-8'>
      <Card className='mx-auto w-full max-w-md'>
        <CardHeader className='text-center'>
          <CardTitle className='text-2xl'>Email Verification</CardTitle>
          <CardDescription>Verifying your email address</CardDescription>
        </CardHeader>
        <CardContent className='flex flex-col items-center space-y-4 text-center'>
          {verificationStatus === 'loading' && (
            <Loader2 className='size-16 animate-spin text-primary' />
          )}

          {verificationStatus === 'success' && (
            <CheckCircle2 className='size-16 text-green-500' />
          )}

          {verificationStatus === 'error' && (
            <XCircle className='size-16 text-destructive' />
          )}

          <p className='text-lg'>{message}</p>
        </CardContent>
        <CardFooter className='flex justify-center'>
          {verificationStatus !== 'loading' && (
            <Button asChild>
              <Link href='/login'>
                {verificationStatus === 'success'
                  ? 'Login to Your Account'
                  : 'Return to Login'}
              </Link>
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className='container flex h-[70vh] items-center justify-center py-8'>
          <Card className='mx-auto w-full max-w-md'>
            <CardHeader className='text-center'>
              <CardTitle className='text-2xl'>Email Verification</CardTitle>
              <CardDescription>Loading...</CardDescription>
            </CardHeader>
            <CardContent className='flex flex-col items-center space-y-4 text-center'>
              <Loader2 className='size-16 animate-spin text-primary' />
              <p className='text-lg'>Loading verification...</p>
            </CardContent>
          </Card>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
