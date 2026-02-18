'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Loader2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface LoadingState {
  isLoading: boolean;
  progress: { step: string; message: string; progress: number } | null;
  error: string | null;
  success: boolean;
}

interface OnboardingCompletionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loadingState: LoadingState;
  onRetry: () => void;
}

export function OnboardingCompletionModal({
  open,
  onOpenChange,
  loadingState,
  onRetry,
}: OnboardingCompletionModalProps) {
  const { isLoading, progress, error, success } = loadingState;

  // Prevent closing modal during loading or success states
  const handleOpenChange = (newOpen: boolean) => {
    if (!isLoading && !success) {
      onOpenChange(newOpen);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className='sm:max-w-md'
        // Prevent closing with escape or click outside during critical states
        onPointerDownOutside={(e) =>
          (isLoading || success) && e.preventDefault()
        }
        onEscapeKeyDown={(e) => (isLoading || success) && e.preventDefault()}
      >
        <AnimatePresence mode='wait'>
          {/* Loading State */}
          {isLoading && (
            <motion.div
              key='loading'
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <DialogHeader>
                <DialogTitle className='text-center'>
                  Creating Your Profile
                </DialogTitle>
                <DialogDescription className='text-center'>
                  Please wait while we set up your account
                </DialogDescription>
              </DialogHeader>

              <div className='py-6'>
                <div className='mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-purple-100'>
                  <Loader2 className='size-8 animate-spin text-purple-600' />
                </div>

                <div className='space-y-4'>
                  <div className='text-center'>
                    <h3 className='text-lg font-semibold'>
                      {progress?.message || 'Setting up your profile...'}
                    </h3>
                  </div>

                  {progress && (
                    <div className='space-y-2'>
                      <Progress value={progress.progress} className='h-2' />
                      <p className='text-center text-sm text-gray-600'>
                        {progress.progress}% complete
                      </p>
                    </div>
                  )}

                  <p className='text-center text-sm text-gray-500'>
                    Please don&apos;t close this window while we complete the
                    setup
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Success State */}
          {success && (
            <motion.div
              key='success'
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <DialogHeader>
                <DialogTitle className='text-center text-green-900'>
                  Welcome to APAC Innovation Exchange!
                </DialogTitle>
                <DialogDescription className='text-center'>
                  Your profile has been created successfully
                </DialogDescription>
              </DialogHeader>

              <div className='py-6'>
                <div className='mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-green-100'>
                  <CheckCircle className='size-8 text-green-600' />
                </div>

                <div className='space-y-4 text-center'>
                  <h3 className='text-lg font-semibold text-green-900'>
                    Profile Created Successfully!
                  </h3>

                  <p className='text-sm text-gray-600'>
                    You&apos;ll be redirected to your profile management page
                    shortly.
                  </p>

                  <div className='flex items-center justify-center gap-2 text-sm text-gray-500'>
                    <Loader2 className='size-4 animate-spin' />
                    Redirecting...
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Error State */}
          {error && (
            <motion.div
              key='error'
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <DialogHeader>
                <DialogTitle className='text-center text-red-900'>
                  Something went wrong
                </DialogTitle>
                <DialogDescription className='text-center text-red-700'>
                  We encountered an issue while creating your profile
                </DialogDescription>
              </DialogHeader>

              <div className='py-6'>
                <div className='space-y-4 text-center'>
                  <div className='mx-auto flex size-16 items-center justify-center rounded-full bg-red-100'>
                    <svg
                      className='size-8 text-red-600'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.866-.833-2.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z'
                      />
                    </svg>
                  </div>

                  <div className='space-y-2'>
                    <h3 className='text-lg font-semibold text-red-900'>
                      Setup Failed
                    </h3>
                    <p className='text-sm text-red-700'>{error}</p>
                  </div>

                  <Button
                    onClick={onRetry}
                    variant='outline'
                    className='border-red-300 text-red-700 hover:bg-red-50'
                  >
                    Try Again
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
