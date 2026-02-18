'use client';

import { Calendar, Mail, Phone, UserPlus, Linkedin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { PublicProfile } from '@/lib/types/profile';

interface ContactModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  profile: PublicProfile;
}

export function ContactModal({
  isOpen,
  onOpenChange,
  profile,
}: ContactModalProps) {
  const handleCopyEmail = () => {
    void navigator.clipboard.writeText(profile.email);
    // You could add a toast notification here
  };

  const handleCopyPhone = () => {
    void navigator.clipboard.writeText(profile.mobile || '');
    // You could add a toast notification here
  };

  const handleDownloadVCard = () => {
    const fullName =
      `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || 'User';
    // Create vCard content
    const vCard = `BEGIN:VCARD
VERSION:3.0
FN:${fullName}
N:${profile.lastName || ''};${profile.firstName || ''};;;
EMAIL:${profile.email}
TEL:${profile.mobile || ''}
ORG:${profile.currentEmployment?.company || ''}
TITLE:${profile.currentEmployment?.jobTitle || ''}
URL:${profile.socialLinks?.websiteUrl || ''}
END:VCARD`;

    // Create blob and download
    const blob = new Blob([vCard], { type: 'text/vcard' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile.firstName || 'contact'}_${profile.lastName || 'profile'}.vcf`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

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

        <div className='space-y-6'>
          {/* Contact Information */}
          <div className='space-y-3 rounded-lg bg-gray-50 p-4'>
            <h4 className='font-medium text-gray-900'>Contact Information</h4>
            <div className='space-y-3 text-sm'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center gap-2'>
                  <Mail className='size-4 text-gray-500' />
                  <span className='text-gray-600'>Email:</span>
                  <span className='font-medium text-purple-600'>
                    {profile.email}
                  </span>
                </div>
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  onClick={handleCopyEmail}
                  className='h-8 px-2 text-xs hover:bg-purple-50 hover:text-purple-600'
                >
                  Copy
                </Button>
              </div>
              {profile.mobile && (
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-2'>
                    <Phone className='size-4 text-gray-500' />
                    <span className='text-gray-600'>Phone:</span>
                    <span className='font-medium text-purple-600'>
                      {profile.mobile}
                    </span>
                  </div>
                  <Button
                    type='button'
                    variant='ghost'
                    size='sm'
                    onClick={handleCopyPhone}
                    className='h-8 px-2 text-xs hover:bg-purple-50 hover:text-purple-600'
                  >
                    Copy
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className='space-y-3'>
            <h4 className='font-medium text-gray-900'>Quick Actions</h4>
            <div className='grid gap-2'>
              <Button
                type='button'
                variant='outline'
                className='justify-start hover:border-purple-200 hover:bg-purple-50 hover:text-purple-600'
                onClick={handleDownloadVCard}
              >
                <UserPlus className='mr-2 size-4' />
                Add to Contacts
              </Button>

              {profile.socialLinks?.linkedinUrl && (
                <Button
                  type='button'
                  variant='outline'
                  className='justify-start hover:border-purple-200 hover:bg-purple-50 hover:text-purple-600'
                  asChild
                >
                  <a
                    href={profile.socialLinks.linkedinUrl}
                    target='_blank'
                    rel='noopener noreferrer'
                  >
                    <Linkedin className='mr-2 size-4' />
                    View LinkedIn Profile
                  </a>
                </Button>
              )}

              <Button
                type='button'
                variant='outline'
                className='justify-start hover:border-purple-200 hover:bg-purple-50 hover:text-purple-600'
                asChild
              >
                <a
                  href={`mailto:${profile.email}?subject=Meeting Request - ${`${profile.firstName || ''} ${profile.lastName || ''}`.trim() || 'User'}`}
                >
                  <Calendar className='mr-2 size-4' />
                  Schedule Meeting
                </a>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
