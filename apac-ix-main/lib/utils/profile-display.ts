/**
 * Utility functions for displaying user profile information
 * with consistent fallback logic across the application.
 */

/**
 * Formats the user's primary name from firstName and lastName.
 * This is the preferred method for displaying names in most UI contexts.
 *
 * @param firstName - User's first name
 * @param lastName - User's last name
 * @returns Trimmed full name or 'User' if no names provided
 *
 * @example
 * ```ts
 * formatPrimaryName('John', 'Doe') // Returns: 'John Doe'
 * formatPrimaryName('John', '') // Returns: 'John'
 * formatPrimaryName('', '') // Returns: 'User'
 * ```
 */
export function formatPrimaryName(
  firstName?: string | null,
  lastName?: string | null,
): string {
  const fullName = `${firstName || ''} ${lastName || ''}`.trim();
  return fullName || 'User';
}

/**
 * Formats the display name as a subtitle with quotes.
 * Used when showing displayName alongside the primary name.
 *
 * @param displayName - User's display name/username
 * @returns Formatted display name with quotes or null if empty
 *
 * @example
 * ```ts
 * formatDisplayNameSubtitle('JohnDoe') // Returns: '"JohnDoe"'
 * formatDisplayNameSubtitle('') // Returns: null
 * ```
 */
export function formatDisplayNameSubtitle(
  displayName?: string | null,
): string | null {
  const trimmed = displayName?.trim();
  return trimmed ? `"${trimmed}"` : null;
}

/**
 * Gets the display name for a user profile with consistent fallback logic.
 * Use this when you need a guaranteed non-empty display name with fallbacks.
 *
 * Priority order:
 * 1. displayName (if provided and not just whitespace)
 * 2. firstName + lastName (if at least one is provided)
 * 3. email prefix (if email is provided)
 * 4. "Anonymous User" as final fallback
 *
 * @param profile - User profile object with optional display name fields
 * @returns The display name to show in the UI
 *
 * @example
 * ```ts
 * // With display name
 * getDisplayName({ displayName: 'JohnDoe', firstName: 'John', lastName: 'Doe' })
 * // Returns: 'JohnDoe'
 *
 * // Without display name
 * getDisplayName({ firstName: 'John', lastName: 'Doe' })
 * // Returns: 'John Doe'
 *
 * // With only email
 * getDisplayName({ email: 'john.doe@example.com' })
 * // Returns: 'john.doe'
 *
 * // No information provided
 * getDisplayName({})
 * // Returns: 'Anonymous User'
 * ```
 */
export function getDisplayName(profile: {
  displayName?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string;
}): string {
  // Priority 1: displayName (if provided and not just whitespace)
  if (profile.displayName?.trim()) {
    return profile.displayName;
  }

  // Priority 2: firstName + lastName (if at least one is provided)
  const fullName =
    `${profile.firstName || ''} ${profile.lastName || ''}`.trim();
  if (fullName) {
    return fullName;
  }

  // Priority 3: email prefix (if email is provided)
  if (profile.email) {
    return profile.email.split('@')[0];
  }

  // Priority 4: Final fallback
  return 'Anonymous User';
}

/**
 * Gets initials from a user profile for avatar fallbacks.
 *
 * Extracts up to 2 uppercase initials from the display name.
 *
 * @param profile - User profile object with optional display name fields
 * @returns 1-2 uppercase initials
 *
 * @example
 * ```ts
 * getInitials({ firstName: 'John', lastName: 'Doe' })
 * // Returns: 'JD'
 *
 * getInitials({ displayName: 'Anonymous User' })
 * // Returns: 'AU'
 * ```
 */
export function getInitials(profile: {
  displayName?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string;
}): string {
  const name = getDisplayName(profile);
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}
