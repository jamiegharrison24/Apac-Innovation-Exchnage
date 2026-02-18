'use client';

import React from 'react';
import { cn } from '@/lib/utils/ui';

interface DividerWithTextProps {
  children: React.ReactNode;
  className?: string;
}

export function DividerWithText({ children, className }: DividerWithTextProps) {
  return (
    <div className={cn('relative flex items-center py-4', className)}>
      <div className='grow border-t border-border'></div>
      <span className='mx-4 shrink text-sm text-muted-foreground'>
        {children}
      </span>
      <div className='grow border-t border-border'></div>
    </div>
  );
}

export default DividerWithText;
