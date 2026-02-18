// components/content/page/ContentHubNavbar.tsx
import React from 'react';
import Link from 'next/link'; // Keep Link for Next.js benefits, but handle click for state change
import { cn } from '@/lib/utils/ui';

export type NavItemType = 'home' | 'news' | 'reports' | 'events' | 'medias';

export interface NavItemProps {
  icon: React.ElementType;
  label: string;
  navType: NavItemType;
  isActive?: boolean;
  href?: string;
  className?: string;
  onClick?: (navType: NavItemType) => void;
}

export const NavItem: React.FC<NavItemProps> = ({
  icon: Icon,
  label,
  navType,
  isActive,
  href = '#',
  className,
  onClick,
}) => {
  const activeColorClasses: Record<NavItemType, string> = {
    home: 'bg-purple-100 text-purple-700 dark:bg-purple-600/20 dark:text-purple-400',
    news: 'bg-red-100 text-red-700 dark:bg-red-600/20 dark:text-red-400',
    reports: 'bg-blue-100 text-blue-700 dark:bg-blue-600/20 dark:text-blue-400',
    events:
      'bg-green-100 text-green-700 dark:bg-green-600/20 dark:text-green-400',
    medias:
      'bg-orange-100 text-orange-600 dark:bg-orange-600/20 dark:text-orange-400',
  };

  const baseLinkClasses =
    'flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer';
  const inactiveHoverBgClasses =
    'hover:bg-muted/50 dark:hover:bg-neutral-800/60';
  const inactiveTextAndIconColor = 'text-black dark:text-white';

  let linkSpecificClasses = '';
  let iconColorClass = '';

  if (isActive) {
    linkSpecificClasses = activeColorClasses[navType];
    iconColorClass = '';
  } else {
    linkSpecificClasses = cn(inactiveTextAndIconColor, inactiveHoverBgClasses);
    iconColorClass = inactiveTextAndIconColor;
  }

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (href === '#') {
      // Prevent default only if it's a placeholder href
      e.preventDefault();
    }
    if (onClick) {
      onClick(navType);
    }
  };

  return (
    <Link
      href={href} // Keep href for accessibility and potential deep linking
      onClick={handleClick}
      className={cn(baseLinkClasses, linkSpecificClasses, className)}
      aria-current={isActive ? 'page' : undefined}
    >
      <Icon className={cn('size-4 sm:size-5', iconColorClass)} />
      <span className={cn('hidden sm:inline', isActive ? 'font-semibold' : '')}>
        {label}
      </span>
    </Link>
  );
};

export const NavbarContainer: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => {
  return (
    <nav
      className={cn(
        'container grid grid-cols-5 gap-4 rounded-md bg-card p-2',
        className,
      )}
    >
      {children}
    </nav>
  );
};
