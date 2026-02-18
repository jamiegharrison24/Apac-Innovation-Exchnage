/**
 * MobileTabBar
 *
 * Fixed bottom navigation for small screens.
 * Shows a compact set of primary routes with icons.
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutGrid, Bot, Users } from 'lucide-react';
import { useNavigation } from './NavigationContext';
import { filterNavigationByAuth } from './config/navigation';
import { navigationConfig } from './config/navigation';
import { cn } from '@/lib/utils/ui';

export function MobileTabBar() {
  const pathname = usePathname();
  const { isAuthenticated, userRole } = useNavigation();

  // Filter main nav items by auth/role and pick a compact subset for tabs
  const mainItems = filterNavigationByAuth(
    navigationConfig.mainNavigation,
    isAuthenticated,
    userRole,
  );

  // Choose up to three primary routes: Home, Content Hub, AI Assistant
  const tabHrefs = ['/', '/content-hub', '/profile/discover', '/chatbot'];
  const tabs = mainItems
    .filter((it) => tabHrefs.includes(it.href))
    .map((it) => {
      let Icon = Home;
      if (it.href === '/content-hub') Icon = LayoutGrid;
      if (it.href === '/chatbot') Icon = Bot;
      if (it.href === '/profile/discover') Icon = Users;
      return { ...it, Icon } as {
        href: string;
        label: string;
        Icon: React.ElementType;
      };
    });

  if (tabs.length === 0) return null;

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <nav
      aria-label='Mobile Tab Bar'
      className={cn(
        'fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:hidden',
      )}
    >
      <ul className='mx-auto flex h-16 max-w-2xl items-stretch justify-around px-2'>
        {tabs.map((tab) => (
          <li key={tab.href} className='flex-1'>
            <Link
              href={tab.href}
              className={cn(
                'flex h-full flex-col items-center justify-center gap-1 text-xs text-muted-foreground transition-colors',
                isActive(tab.href) && 'text-foreground',
              )}
            >
              <tab.Icon className='size-5' />
              <span className='leading-none'>{tab.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      {/* Safe-area inset for iOS */}
      <div className='h-[env(safe-area-inset-bottom)]' />
    </nav>
  );
}
