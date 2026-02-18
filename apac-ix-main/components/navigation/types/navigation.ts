/**
 * Navigation Type Definitions
 *
 * This file contains TypeScript interfaces for navigation items and related types.
 */

import { ReactNode } from 'react';

/**
 * Represents a single navigation item in the navigation system.
 */
export interface NavigationItem {
  /** The display text for the navigation item */
  label: string;

  /** The URL or path that this navigation item links to */
  href: string;

  /** Optional icon to display alongside the label */
  icon?: ReactNode;

  /** Optional child navigation items for dropdown/nested navigation */
  children?: NavigationItem[];

  /** Whether this item requires authentication to be displayed */
  requiresAuth?: boolean;

  /** Optional array of user roles that can access this navigation item */
  roles?: string[];

  /** Optional flag to indicate if this item should be highlighted as active */
  isActive?: boolean;

  /** Optional additional CSS classes to apply to this navigation item */
  className?: string;
}

/**
 * Props for components that render navigation based on authentication state.
 */
export interface AuthAwareNavigationProps {
  /** Array of navigation items to display */
  items: NavigationItem[];

  /** Whether the current user is authenticated */
  isAuthenticated: boolean;

  /** Optional role of the current user, used for role-based navigation filtering */
  userRole?: string;
}

/**
 * Configuration for the entire navigation system.
 */
export interface NavigationConfig {
  /** Main navigation items displayed in the header */
  mainNavigation: NavigationItem[];

  /** Footer navigation items */
  footerNavigation?: NavigationItem[];
}

/**
 * Data for a single breadcrumb item.
 */
export interface BreadcrumbItemData {
  /** The display text for the breadcrumb */
  label: string;

  /** The URL that this breadcrumb links to */
  href: string;

  /** Whether this is the current/active page (typically the last breadcrumb) */
  isCurrent?: boolean;
}

/**
 * Props for the DynamicBreadcrumb component.
 */
export interface BreadcrumbProps {
  /** Optional label for the home/root breadcrumb */
  homeLabel?: string;

  /** Optional href for the home/root breadcrumb */
  homeHref?: string;

  /** Whether to disable automatic breadcrumb generation based on the current route */
  disableAutoGeneration?: boolean;

  /** Optional manual breadcrumb items to display */
  items?: BreadcrumbItemData[];

  /** Optional additional CSS classes */
  className?: string;
}
