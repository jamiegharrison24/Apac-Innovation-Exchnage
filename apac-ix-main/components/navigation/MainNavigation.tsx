/**
 * MainNavigation Component
 *
 * Primary navigation bar that appears across the application.
 * Handles responsive behavior and authentication-based navigation.
 * Implements keyboard navigation and accessibility features.
 */

'use client';
import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import aiLogo from '@/public/static/apac-ix-logo.png';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, User } from 'lucide-react';
import { AuthAwareNavigationProps } from './types';
import { navigationConfig, filterNavigationByAuth } from './config/navigation';
import { useNavigation } from './NavigationContext';
import { MobileNavigation } from './MobileNavigation';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils/ui';
import { LogInPromoBanner } from './LogInPromoBanner';

export type MainNavigationProps = Partial<AuthAwareNavigationProps>;

export function MainNavigation() {
  const { isAuthenticated, userRole, isMobileMenuOpen, setIsMobileMenuOpen } =
    useNavigation();
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);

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

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only handle keyboard navigation when the nav element is focused or contains focus
      if (!navRef.current?.contains(document.activeElement)) {
        return;
      }

      // Handle arrow key navigation
      if (e.key === 'Escape') {
        // Close any open dropdowns
        const activeDropdownTrigger = document.activeElement?.closest(
          '[data-state="open"]',
        );
        if (activeDropdownTrigger) {
          const closeButton = activeDropdownTrigger.querySelector(
            '[data-radix-collection-item]',
          );
          if (closeButton instanceof HTMLElement) {
            closeButton.click();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Sheet handles outside clicks; no manual outside-click needed here.

  return (
    <>
      <header className='sticky top-0 z-40 w-full border-b bg-background'>
        <div className='container flex h-16 items-center justify-between'>
          {/* Logo */}
          <div className='flex items-center'>
            <Link
              href='/'
              className='flex items-center space-x-2'
              aria-label='Home'
            >
              {/* <span className='text-xl font-bold'>App Logo</span> */}
              <Image
                src={aiLogo}
                alt='App Logo'
                width={40}
                height={40}
                sizes='40px'
                placeholder='blur'
                priority
              />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav
            ref={navRef}
            aria-label='Main Navigation'
            className='hidden items-center space-x-1 md:flex'
            role='navigation'
          >
            {filteredNavItems.map((item) => {
              // If the item has children, render a dropdown
              if (item.children && item.children.length > 0) {
                return (
                  <DropdownMenu key={item.href}>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant='ghost'
                        className={cn(
                          'flex items-center gap-1 focus-visible:ring-2 focus-visible:ring-ring',
                          isActive(item.href) &&
                            'bg-accent text-accent-foreground',
                        )}
                        aria-expanded='false'
                        aria-haspopup='true'
                      >
                        {item.label}
                        <ChevronDown className='size-4' aria-hidden='true' />
                        <span className='sr-only'>
                          Toggle {item.label} menu
                        </span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align='center'>
                      {item.children.map((child) => (
                        <DropdownMenuItem key={child.href} asChild>
                          <Link
                            href={child.href}
                            className={cn(
                              'w-full focus:bg-accent focus:text-accent-foreground',
                              isActive(child.href) &&
                                'bg-accent text-accent-foreground',
                            )}
                            aria-current={
                              isActive(child.href) ? 'page' : undefined
                            }
                          >
                            {child.label}
                          </Link>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                );
              }

              // Otherwise render a simple button link
              return (
                <Button
                  key={item.href}
                  variant='ghost'
                  className={cn(
                    'focus-visible:ring-2 focus-visible:ring-ring',
                    isActive(item.href) && 'bg-accent text-accent-foreground',
                  )}
                  asChild
                >
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                  >
                    {item.label}
                  </Link>
                </Button>
              );
            })}
          </nav>

          {/* Authentication Section */}
          <div className='hidden items-center space-x-2 md:flex'>
            {!isAuthenticated ? (
              <>
                <Button
                  variant='ghost'
                  asChild
                  className='focus-visible:ring-2 focus-visible:ring-ring'
                >
                  <Link href='/login'>Login</Link>
                </Button>
                <Button
                  asChild
                  className='focus-visible:ring-2 focus-visible:ring-ring'
                >
                  <Link href='/register'>Register</Link>
                </Button>
              </>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant='ghost'
                    className='relative size-9 rounded-full focus-visible:ring-2 focus-visible:ring-ring'
                    aria-label='User menu'
                  >
                    <Avatar>
                      <AvatarImage
                        src='/avatar-placeholder.png'
                        alt='User avatar'
                      />
                      <AvatarFallback>
                        <User className='size-5' />
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align='end'>
                  <DropdownMenuItem asChild>
                    <Link href='/profile-management'>Profile</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href='/settings'>Settings</Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {isAuthenticated && (
              <Button
                variant='ghost'
                className='focus-visible:ring-2 focus-visible:ring-ring'
                onClick={() => {
                  // Replace this with your real logout logic
                  console.log('Logging out...');
                  window.location.href = '/logout';
                }}
              >
                Logout
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant='ghost'
            size='icon'
            className='focus-visible:ring-2 focus-visible:ring-ring md:hidden'
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label='Toggle mobile menu'
            aria-expanded={isMobileMenuOpen}
            aria-controls='mobile-menu'
          >
            <Menu className='size-6' aria-hidden='true' />
          </Button>

          {/* Mobile Navigation - Integrated with MobileNavigation component */}
          <div className='md:hidden'>
            <MobileNavigation />
          </div>
        </div>
      </header>

      {/* Log In Promo Banner - Sticky bar below navigation */}
      <div className='sticky top-16 z-30 w-full'>
        <LogInPromoBanner />
      </div>
    </>
  );
}
