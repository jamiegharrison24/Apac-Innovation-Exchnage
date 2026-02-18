'use client';

import {
  AlertCircle,
  Calendar,
  Mail,
  Phone,
  UserPlus,
  Linkedin,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { PublicProfile } from '@/lib/types/profile';

interface PreviewContactModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  profile: PublicProfile;
}

/**
 * PreviewContactModal Component
 *
 * Displays a disabled version of the ContactModal for preview mode.
 * Shows the same layout and information but with all interactive elements disabled.
 * Includes a banner message explaining that contact functionality is not available in preview mode.
 */
export function PreviewContactModal({
  isOpen,
  onOpenChange,
  profile,
}: PreviewContactModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-md'>
        <DialogHeader>
          <DialogTitle className='text-xl font-semibold text-gray-900'>
            Contact{' '}
            {`${profile.firstName || ''} ${profile.lastName || ''}`.trim() ||
              'User'}
          </DialogTitle>
          <DialogDescription className='text-gray-600'>
            View contact information and connect
          </DialogDescription>
        </DialogHeader>

        {/* Preview Mode Banner */}
        <div className='flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800'>
          <AlertCircle className='mt-0.5 size-4 shrink-0' />
          <p>Preview Mode - Contact functionality is not available</p>
        </div>

        <div className='space-y-6'>
          {/* Contact Information - Disabled State */}
          <div className='space-y-3 rounded-lg bg-gray-50 p-4 opacity-60'>
            <h4 className='font-medium text-gray-900'>Contact Information</h4>
            <div className='space-y-3 text-sm'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center gap-2'>
                  <Mail className='size-4 text-gray-500' />
                  <span className='text-gray-600'>Email:</span>
                  <span className='font-medium text-gray-700'>
                    {profile.email}
                  </span>
                </div>
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  disabled
                  className='h-8 cursor-not-allowed px-2 text-xs opacity-50'
                >
                  Copy
                </Button>
              </div>
              {profile.mobile && (
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-2'>
                    <Phone className='size-4 text-gray-500' />
                    <span className='text-gray-600'>Phone:</span>
                    <span className='font-medium text-gray-700'>
                      {profile.mobile}
                    </span>
                  </div>
                  <Button
                    type='button'
                    variant='ghost'
                    size='sm'
                    disabled
                    className='h-8 cursor-not-allowed px-2 text-xs opacity-50'
                  >
                    Copy
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions - Disabled State */}
          <div className='space-y-3 opacity-60'>
            <h4 className='font-medium text-gray-900'>Quick Actions</h4>
            <div className='grid gap-2'>
              <Button
                type='button'
                variant='outline'
                disabled
                className='cursor-not-allowed justify-start opacity-50'
              >
                <UserPlus className='mr-2 size-4' />
                Add to Contacts
              </Button>

              {profile.socialLinks?.linkedinUrl && (
                <Button
                  type='button'
                  variant='outline'
                  disabled
                  className='cursor-not-allowed justify-start opacity-50'
                >
                  <Linkedin className='mr-2 size-4' />
                  View LinkedIn Profile
                </Button>
              )}

              <Button
                type='button'
                variant='outline'
                disabled
                className='cursor-not-allowed justify-start opacity-50'
              >
                <Calendar className='mr-2 size-4' />
                Schedule Meeting
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
