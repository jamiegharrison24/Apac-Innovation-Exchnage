/**
 * Footer Component
 *
 * Bottom site footer that renders links from navigation config
 * and respects authentication/role filters via NavigationContext.
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils/ui';
import { useNavigation } from './NavigationContext';
import { navigationConfig, filterNavigationByAuth } from './config/navigation';

export interface FooterProps {
  className?: string;
}

export function Footer({ className }: FooterProps) {
  const { isAuthenticated, userRole } = useNavigation();

  const items = filterNavigationByAuth(
    navigationConfig.footerNavigation,
    isAuthenticated,
    userRole,
  );

  return (
    <footer className={cn('border-t bg-background', className)}>
      <div className='container flex flex-col gap-4 py-6 md:flex-row md:items-center md:justify-between'>
        <div className='text-sm text-muted-foreground'>
          © {new Date().getFullYear()} APAC Innovation Exchange
        </div>

        <nav aria-label='Footer Navigation'>
          <ul className='flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground'>
            {items.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className='hover:text-foreground'>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
