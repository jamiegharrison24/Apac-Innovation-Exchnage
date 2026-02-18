/**
 * Navigation Configuration
 *
 * This file defines the main navigation structure and route labels for breadcrumbs.
 */

import { NavigationConfig, NavigationItem } from '../types';

/**
 * Main navigation structure for the application.
 * This defines all possible navigation items, which will be filtered based on authentication state.
 */
export const navigationConfig: NavigationConfig = {
  mainNavigation: [
    {
      label: 'Home',
      href: '/',
      requiresAuth: false,
    },
    {
      label: 'Content Hub',
      href: '/content-hub',
      requiresAuth: false,
      children: [
        {
          label: 'Home',
          href: '/content-hub',
          requiresAuth: false,
        },
        {
          label: 'News',
          href: '/content-hub/news',
          requiresAuth: false,
        },
        {
          label: 'Reports',
          href: '/content-hub/reports',
          requiresAuth: false,
        },
        {
          label: 'Events',
          href: '/content-hub/events',
          requiresAuth: false,
        },
        {
          label: 'Media',
          href: '/content-hub/medias',
          requiresAuth: false,
        },
      ],
    },
    {
      label: 'Profiles Discovery',
      href: '/profile/discover',
      requiresAuth: false,
    },
    {
      label: 'AI Assistant',
      href: '/chatbot',
      requiresAuth: false,
    },
  ],
  footerNavigation: [
    {
      label: 'Privacy Policy',
      href: '/privacy',
      requiresAuth: false,
    },
    {
      label: 'Terms of Service',
      href: '/terms',
      requiresAuth: false,
    },
    {
      label: 'Contact Us',
      href: '/contact',
      requiresAuth: false,
    },
  ],
};

/**
 * Route labels for breadcrumb generation.
 * Maps route paths to human-readable labels.
 */
export const routeLabels: Record<string, string> = {
  '/': 'Home',
  '/content-hub': 'Content Hub',
  '/content-hub/news': 'News',
  '/content-hub/reports': 'Reports',
  '/content-hub/events': 'Events',
  '/content-hub/medias': 'Media',
  '/chatbot': 'AI Assistant',
  '/login': 'Login',
  '/register': 'Register',
  '/privacy': 'Privacy Policy',
  '/terms': 'Terms of Service',
  '/contact': 'Contact Us',
  '/profile-management': 'Profile Management',
  '/dev/verification': 'Email Verification Dev Tools',
};

/**
 * Helper function to filter navigation items based on authentication state.
 *
 * @param items Navigation items to filter
 * @param isAuthenticated Whether the user is authenticated
 * @param userRole Optional user role for role-based filtering
 * @returns Filtered navigation items
 */
export function filterNavigationByAuth(
  items: NavigationItem[],
  isAuthenticated: boolean,
  userRole?: string,
): NavigationItem[] {
  // First, recursively filter children and create new item objects
  const withFilteredChildren = items.map((item) => {
    const children = item.children
      ? filterNavigationByAuth(item.children, isAuthenticated, userRole)
      : undefined;
    return { ...item, children } as NavigationItem;
  });

  // Then, filter items by auth/role/dev flags
  return withFilteredChildren.filter((item) => {
    if (item.requiresAuth && !isAuthenticated) return false;
    if (
      item.roles &&
      item.roles.length > 0 &&
      (!userRole || !item.roles.includes(userRole))
    )
      return false;
    if (
      item.devOnly &&
      (typeof window === 'undefined' || process.env.NODE_ENV !== 'development')
    )
      return false;
    return true;
  });
}
