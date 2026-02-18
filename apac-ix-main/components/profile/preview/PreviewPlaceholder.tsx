'use client';

import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface PreviewPlaceholderProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

/**
 * PreviewPlaceholder Component
 *
 * Reusable placeholder component for sidebar sections in preview mode.
 * Displays an icon, title, and description to indicate what will appear when published.
 */
export function PreviewPlaceholder({
  icon: Icon,
  title,
  description,
}: PreviewPlaceholderProps) {
  return (
    <Card className='border border-gray-200 bg-gray-50/50'>
      <CardContent className='flex flex-col items-center justify-center space-y-3 p-8 text-center'>
        <div className='rounded-full bg-gray-100 p-4'>
          <Icon className='size-8 text-gray-400' />
        </div>
        <h3 className='text-sm font-medium text-gray-700'>{title}</h3>
        <p className='text-xs text-gray-500'>{description}</p>
      </CardContent>
    </Card>
  );
}
