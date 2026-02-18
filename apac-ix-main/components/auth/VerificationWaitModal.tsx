'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Mail, ExternalLink } from 'lucide-react';

interface VerificationWaitModalProps {
  open: boolean;
  onClose: () => void;
  userEmail: string;
}

export function VerificationWaitModal({
  open,
  onClose,
  userEmail,
}: VerificationWaitModalProps) {
  const [countdown, setCountdown] = useState(10);
  const router = useRouter();

  useEffect(() => {
    if (!open) {
      setCountdown(10); // Reset countdown when modal closes
      return;
    }

    // Countdown timer
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Use setTimeout to avoid state update during render
          setTimeout(() => {
            onClose();
            router.push('/login');
          }, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [open, onClose, router]);

  const handleManualClose = () => {
    onClose();
    router.push('/login');
  };

  return (
    <Dialog open={open} onOpenChange={handleManualClose}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <Mail className='size-5' />
            Verify Your Email
          </DialogTitle>
          <DialogDescription>
            We&apos;ve sent a verification link to {userEmail}
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4 py-4'>
          <div className='flex flex-col items-center space-y-3'>
            <div className='rounded-full bg-primary/10 p-4'>
              <Mail className='size-8 text-primary' />
            </div>
            <p className='text-center text-sm text-muted-foreground'>
              Please check your inbox and click the verification link to
              activate your account. Don&apos;t forget to check your spam
              folder!
            </p>
          </div>

          <div className='text-center text-sm text-muted-foreground'>
            Redirecting to login in {countdown} seconds...
          </div>

          {/* Development mode link */}
          {process.env.NODE_ENV === 'development' && (
            <Alert className='border-amber-200 bg-amber-50'>
              <AlertDescription className='space-y-2'>
                <p className='text-sm font-medium text-amber-900'>
                  Development Mode
                </p>
                <Link
                  href='/dev/verification'
                  target='_blank'
                  className='inline-flex items-center gap-1 text-sm text-amber-700 hover:text-amber-900 hover:underline'
                >
                  Open Verification Tool
                  <ExternalLink className='size-3' />
                </Link>
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button
            variant='outline'
            onClick={handleManualClose}
            className='w-full'
          >
            Go to Login Now
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
