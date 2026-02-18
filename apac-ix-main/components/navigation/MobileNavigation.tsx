/**
 * MobileNavigation Component
 *
 * Mobile-specific navigation with hamburger menu.
 * Appears on smaller viewport sizes.
 */

'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import aiLogo from '@/public/static/apac-ix-logo.png';
import { usePathname } from 'next/navigation';
import { ChevronDown, ChevronRight, User } from 'lucide-react';
import { AuthAwareNavigationProps } from './types';
import { navigationConfig, filterNavigationByAuth } from './config/navigation';
import { useNavigation } from './NavigationContext';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { cn } from '@/lib/utils/ui';

export type MobileNavigationProps = Partial<AuthAwareNavigationProps>;

export function MobileNavigation() {
  const { isAuthenticated, userRole } = useNavigation();
  const pathname = usePathname();
  const { isMobileMenuOpen, setIsMobileMenuOpen } = useNavigation();
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  // Filter navigation items based on authentication state
  const filteredNavItems = filterNavigationByAuth(
    navigationConfig.mainNavigation,
    isAuthenticated,
    userRole,
  );

  // Function to check if a navigation item is active
  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        isMobileMenuOpen &&
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(e.target as Node)
      ) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMobileMenuOpen, setIsMobileMenuOpen]);

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname, setIsMobileMenuOpen]);

  return (
    <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
      <SheetContent
        side='left'
        className='w-4/5 max-w-sm p-0'
        id='mobile-menu'
        aria-label='Mobile Menu Drawer'
      >
        {/* Radix accessibility: provide a Title for the dialog */}
        <SheetHeader>
          <SheetTitle className='sr-only'>Mobile Navigation</SheetTitle>
        </SheetHeader>
        <div
          ref={mobileMenuRef}
          className='flex h-full flex-col'
          aria-label='Mobile Navigation'
        >
          {/* Mobile Menu Header */}
          <div className='border-b p-4'>
            <Link
              href='/'
              className='flex items-center space-x-2'
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {/* <span className='text-xl font-bold'>App Logo</span> */}
              <Image
                src={aiLogo}
                alt='App Logo'
                width={40}
                height={40}
                className='size-10'
                sizes='40px'
                placeholder='blur'
                priority
                unoptimized
              />
            </Link>
          </div>

          {/* Mobile Menu Items */}
          <div className='flex-1 overflow-y-auto p-4'>
            <nav className='space-y-1'>
              {filteredNavItems.map((item) => {
                // If the item has children, render a collapsible section
                if (item.children && item.children.length > 0) {
                  return (
                    <Collapsible key={item.href} className='w-full'>
                      <CollapsibleTrigger asChild>
                        <Button
                          variant='ghost'
                          className={cn(
                            'flex w-full items-center justify-between',
                            isActive(item.href) &&
                              'bg-accent text-accent-foreground',
                          )}
                        >
                          <span>{item.label}</span>
                          <ChevronDown className='size-4' />
                        </Button>
                      </CollapsibleTrigger>
                      <CollapsibleContent className='ml-4 space-y-1 pt-1'>
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={cn(
                              'flex w-full items-center justify-start rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground',
                              isActive(child.href) &&
                                'bg-accent text-accent-foreground',
                            )}
                          >
                            <ChevronRight className='mr-2 size-4' />
                            {child.label}
                          </Link>
                        ))}
                      </CollapsibleContent>
                    </Collapsible>
                  );
                }

                // Otherwise render a simple button link
                return (
                  <Button
                    key={item.href}
                    variant='ghost'
                    className={cn(
                      'w-full justify-start',
                      isActive(item.href) && 'bg-accent text-accent-foreground',
                    )}
                    asChild
                  >
                    <Link
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                  </Button>
                );
              })}
            </nav>
          </div>

          {/* Mobile Menu Footer */}
          <div className='border-t p-4'>
            {!isAuthenticated ? (
              <div className='flex flex-col space-y-2'>
                <Button variant='outline' className='w-full' asChild>
                  <Link
                    href='/login'
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Login
                  </Link>
                </Button>
                <Button className='w-full' asChild>
                  <Link
                    href='/register'
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Register
                  </Link>
                </Button>
              </div>
            ) : (
              <div className='space-y-2'>
                <div className='flex items-center space-x-3 pb-2'>
                  <Avatar>
                    <AvatarImage
                      src='/avatar-placeholder.png'
                      alt='User avatar'
                    />
                    <AvatarFallback>
                      <User className='size-5' />
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className='text-sm font-medium'>User Name</p>
                    <p className='text-xs text-muted-foreground'>
                      {userRole || 'User'}
                    </p>
                  </div>
                </div>
                <Button
                  variant='ghost'
                  className='w-full justify-start'
                  asChild
                >
                  <Link
                    href='/profile'
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Profile
                  </Link>
                </Button>
                <Button
                  variant='ghost'
                  className='w-full justify-start'
                  asChild
                >
                  <Link
                    href='/settings'
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Settings
                  </Link>
                </Button>
                <Button
                  variant='ghost'
                  className='w-full justify-start'
                  asChild
                >
                  <Link
                    href='/logout'
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Logout
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
