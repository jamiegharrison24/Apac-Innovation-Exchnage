/**
 * SubNavigation Component
 *
 * Section-specific navigation that appears within specific sections of the application.
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NavigationItem } from './types';
import { useNavigation } from './NavigationContext';
import { cn } from '@/lib/utils/ui';

export interface SubNavigationProps {
  /** Array of navigation items to display */
  items: NavigationItem[];

  /** The parent section identifier */
  parentSection: string;

  /** Optional CSS class name */
  className?: string;
}

export function SubNavigation({
  items,
  parentSection,
  className,
}: SubNavigationProps) {
  const pathname = usePathname();
  const { setActiveItem } = useNavigation();

  // Function to check if a navigation item is active
  const isActive = (href: string) => {
    return pathname === href;
  };

  // Handle navigation item click
  const handleItemClick = (href: string) => {
    setActiveItem(href);
  };

  if (!items || items.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label={`${parentSection} Navigation`}
      className={cn('mb-6', className)}
    >
      <div className='scrollbar-hide flex space-x-1 overflow-x-auto pb-2'>
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => handleItemClick(item.href)}
            className={cn(
              'inline-flex min-w-fit items-center rounded-md px-3 py-2 text-sm font-medium transition-colors',
              isActive(item.href)
                ? 'bg-primary text-primary-foreground'
                : 'bg-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground',
            )}
            aria-current={isActive(item.href) ? 'page' : undefined}
          >
            {item.icon && <span className='mr-2'>{item.icon}</span>}
            {item.label}
          </Link>
        ))}
      </div>
      <div className='mt-2 border-b' />
    </nav>
  );
}
