/**
 * Navigation Types
 *
 * Type definitions for the navigation system.
 */

import { ReactNode } from 'react';

/**
 * Represents a single navigation item in the navigation structure.
 */
export interface NavigationItem {
  label: string;
  href: string;
  icon?: ReactNode;
  children?: NavigationItem[];
  requiresAuth?: boolean;
  roles?: string[];
  devOnly?: boolean; // Flag for development-only items
}

/**
 * Configuration structure for the application navigation.
 */
export interface NavigationConfig {
  mainNavigation: NavigationItem[];
  footerNavigation: NavigationItem[];
}

/**
 * Props for components that need to be aware of authentication state.
 */
export interface AuthAwareNavigationProps {
  isAuthenticated?: boolean;
  userRole?: string;
}
