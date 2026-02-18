'use client';

import { Eye } from 'lucide-react';

/**
 * PreviewBanner Component
 *
 * Displays a sticky banner at the top of the preview to indicate preview mode.
 * Uses amber/yellow styling to draw attention without being intrusive.
 */
export function PreviewBanner() {
  return (
    <div className='sticky top-0 z-20 border-b border-amber-200 bg-amber-50 px-4 py-2 shadow-sm'>
      <p className='text-center text-sm text-amber-800'>
        <Eye className='mr-1 inline-block size-4' />
        Preview Mode - This is how your profile will appear to others
      </p>
    </div>
  );
}
