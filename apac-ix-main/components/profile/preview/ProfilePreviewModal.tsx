'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { PreviewProfilePage } from '@/components/profile/preview/PreviewProfilePage';
import { ProfilePreviewSkeleton } from './ProfilePreviewSkeleton';
import { PreviewBanner } from '@/components/profile/preview/PreviewBanner';
import { ApiUserProfile } from '@/lib/types';

interface ProfilePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: ApiUserProfile;
}

/**
 * ProfilePreviewModal Component
 *
 * Displays a preview of the user's public profile in a modal dialog.
 * Shows a skeleton loading state for 800ms before rendering the actual profile.
 * Modal is 50% width of screen and can be closed by clicking backdrop or close button.
 *
 * @param isOpen - Controls modal visibility
 * @param onClose - Callback when modal is closed
 * @param profile - The user's profile data from Zustand store
 */
export function ProfilePreviewModal({
  isOpen,
  onClose,
  profile,
}: ProfilePreviewModalProps) {
  const [showSkeleton, setShowSkeleton] = useState(true);

  // Reset skeleton state when modal opens
  useEffect(() => {
    if (isOpen) {
      setShowSkeleton(true);
      const timer = setTimeout(() => {
        setShowSkeleton(false);
      }, 800);

      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        className='flex max-h-[90vh] w-[90vw] max-w-[80vw] flex-col overflow-hidden'
        aria-describedby='profile-preview-description'
      >
        <DialogHeader>
          <DialogTitle>Public Profile Preview</DialogTitle>
          <p id='profile-preview-description' className='sr-only'>
            This is how your profile appears to other members of the platform
          </p>
        </DialogHeader>

        {/* Preview Banner - Fixed at top, doesn't scroll */}
        <PreviewBanner />

        {/* Scrollable content area */}
        <div className='flex-1 overflow-y-auto'>
          {/* Show skeleton for 800ms, then show actual profile */}
          {showSkeleton ? (
            <ProfilePreviewSkeleton />
          ) : (
            <PreviewProfilePage profile={profile} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
