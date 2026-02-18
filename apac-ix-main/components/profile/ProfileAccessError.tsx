'use client';

import { Lock, CircleAlert, AlertCircle, ArrowLeft, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

interface ProfileAccessErrorProps {
  error: string;
  currentPath?: string;
}

interface ErrorInfo {
  type: '401' | '403' | 'other';
  greeting: string;
  title: string;
  message: string;
  icon: React.ReactNode;
  iconBgColor: string;
  iconColor: string;
  primaryAction: {
    label: string;
    variant: 'default' | 'outline' | 'secondary';
    onClick: () => void;
  };
  secondaryActions: Array<{
    label: string;
    variant: 'default' | 'outline' | 'secondary';
    onClick: () => void;
  }>;
}

export function ProfileAccessError({
  error,
  currentPath,
}: ProfileAccessErrorProps) {
  const router = useRouter();

  // Build redirect URLs with current path
  const loginUrl = currentPath
    ? `/login?redirect=${encodeURIComponent(currentPath)}`
    : '/login';

  // Parse error to determine type
  const getErrorInfo = (): ErrorInfo => {
    // Check if error contains status code
    const is401 =
      error.includes('401') || error.toLowerCase().includes('unauthorized');
    const is403 =
      error.includes('403') || error.toLowerCase().includes('forbidden');

    if (is401) {
      return {
        type: '401',
        greeting: 'Oops!',
        title: 'This profile is members-only',
        message:
          "You'll need to log in or create an account to view this profile and connect with other members.",
        icon: <CircleAlert className='size-12' strokeWidth={1.5} />,
        iconBgColor:
          'bg-gradient-to-br from-primary/10 via-primary/5 to-transparent',
        iconColor: 'text-primary',
        primaryAction: {
          label: 'Login',
          variant: 'default',
          onClick: () => router.push(loginUrl),
        },
        secondaryActions: [
          {
            label: 'Register',
            variant: 'secondary',
            onClick: () => router.push('/register'),
          },
          {
            label: 'Browse All Profiles',
            variant: 'outline',
            onClick: () => router.push('/profile/discover'),
          },
        ],
      };
    }

    if (is403) {
      return {
        type: '403',
        greeting: 'Oops!',
        title: 'This profile is private',
        message:
          "This user has restricted their profile to connections only. You'll need to connect with them first to view their full profile.",
        icon: <Lock className='size-12' strokeWidth={1.5} />,
        iconBgColor:
          'bg-gradient-to-br from-muted-foreground/10 via-muted-foreground/5 to-transparent',
        iconColor: 'text-muted-foreground',
        primaryAction: {
          label: 'Browse All Profiles',
          variant: 'default',
          onClick: () => router.push('/profile/discover'),
        },
        secondaryActions: [
          {
            label: 'Go Back',
            variant: 'outline',
            onClick: () => router.back(),
          },
        ],
      };
    }

    // Default error case
    return {
      type: 'other',
      greeting: 'Oops!',
      title: 'Something went wrong',
      message:
        "We couldn't load this profile. This might be a temporary issue.",
      icon: <AlertCircle className='size-12' strokeWidth={1.5} />,
      iconBgColor:
        'bg-gradient-to-br from-destructive/10 via-destructive/5 to-transparent',
      iconColor: 'text-destructive',
      primaryAction: {
        label: 'Try Again',
        variant: 'default',
        onClick: () => window.location.reload(),
      },
      secondaryActions: [
        {
          label: 'Browse All Profiles',
          variant: 'secondary',
          onClick: () => router.push('/profile/discover'),
        },
      ],
    };
  };

  const errorInfo = getErrorInfo();

  return (
    <div className='flex min-h-[calc(100vh-120px)] items-center justify-center px-4 py-12'>
      <div className='w-full max-w-md text-center'>
        {/* Icon */}
        <div className='mb-6 flex justify-center'>
          <div className={`rounded-full p-4 ${errorInfo.iconBgColor}`}>
            <div className={errorInfo.iconColor}>{errorInfo.icon}</div>
          </div>
        </div>

        {/* Text Content */}
        <div className='mb-8 space-y-3'>
          {/* Greeting */}
          <p className='text-lg font-semibold text-primary'>
            {errorInfo.greeting}
          </p>

          {/* Title */}
          <h1 className='text-2xl font-bold text-foreground sm:text-3xl'>
            {errorInfo.title}
          </h1>

          {/* Message */}
          <p className='text-sm text-muted-foreground sm:text-base'>
            {errorInfo.message}
          </p>
        </div>

        {/* Action Buttons */}
        <div className='flex flex-col gap-3'>
          {/* Primary Action */}
          <Button
            onClick={errorInfo.primaryAction.onClick}
            variant={errorInfo.primaryAction.variant}
            size='lg'
            className='w-full'
          >
            {errorInfo.primaryAction.label}
          </Button>

          {/* Secondary Actions */}
          <div className='flex gap-3'>
            {errorInfo.secondaryActions.map((action, index) => (
              <Button
                key={index}
                onClick={action.onClick}
                variant={action.variant}
                size='default'
                className='flex-1'
              >
                {action.label === 'Go Back' && (
                  <ArrowLeft className='mr-2 size-4' />
                )}
                {action.label === 'Browse All Profiles' && (
                  <Users className='mr-2 size-4' />
                )}
                {action.label}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
