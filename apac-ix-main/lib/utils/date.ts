/**
 * Date formatting and validation utilities
 * Provides functions for formatting dates in various formats and validating date states
 */

/**
 * Format options for the formatDate function
 */
export type DateFormatType =
  | 'long'
  | 'short'
  | 'numeric'
  | 'au'
  | 'iso'
  | 'month-year';

/**
 * Format a date string to a human-readable format with support for multiple format types
 *
 * @param dateString - ISO date string or Date object
 * @param formatType - The format type to use (default: 'long')
 *   - 'long': Full month name (e.g., "July 15, 2025")
 *   - 'short': Abbreviated month (e.g., "Jul 15, 2025")
 *   - 'numeric': Numeric format (e.g., "07/15/2025")
 *   - 'au': Australian format (e.g., "15/07/2025")
 *   - 'iso': ISO 8601 format (e.g., "2025-07-15")
 *   - 'month-year': Month and year only (e.g., "Jul 2025")
 * @returns Formatted date string
 *
 * @example
 * ```tsx
 * formatDate('2025-07-15') // "July 15, 2025"
 * formatDate('2025-07-15', 'short') // "Jul 15, 2025"
 * formatDate('2025-07-15', 'au') // "15/07/2025"
 * ```
 */
export function formatDate(
  dateString: string | Date,
  formatType: DateFormatType = 'long',
): string {
  try {
    const date =
      typeof dateString === 'string' ? new Date(dateString) : dateString;

    // Check for invalid date
    if (isNaN(date.getTime())) {
      console.error('Invalid date:', dateString);
      return String(dateString);
    }

    switch (formatType) {
      case 'long':
        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });

      case 'short':
        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        });

      case 'numeric':
        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        });

      case 'au':
        return date.toLocaleDateString('en-AU', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        });

      case 'iso':
        return date.toISOString().split('T')[0];

      case 'month-year':
        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
        });

      default:
        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });
    }
  } catch (error) {
    console.error('Error formatting date:', error);
    return String(dateString);
  }
}

/**
 * Format a date string specifically for Australian locale (DD/MM/YYYY)
 *
 * @param dateString - ISO date string or Date object
 * @returns Formatted date string in Australian format (e.g., "15/07/2025")
 *
 * @example
 * ```tsx
 * formatDateAU('2025-07-15') // "15/07/2025"
 * ```
 */
export function formatDateAU(dateString: string | Date): string {
  return formatDate(dateString, 'au');
}

/**
 * Check if a date is in the future relative to the current time
 *
 * @param dateString - ISO date string or Date object
 * @returns Boolean indicating if the date is in the future
 *
 * @example
 * ```tsx
 * isFutureDate('2025-12-31') // true (if current date is before 2025-12-31)
 * isFutureDate('2020-01-01') // false
 * ```
 */
export function isFutureDate(dateString: string | Date): boolean {
  try {
    const date =
      typeof dateString === 'string' ? new Date(dateString) : dateString;

    // Check for invalid date
    if (isNaN(date.getTime())) {
      console.error('Invalid date:', dateString);
      return false;
    }

    return date > new Date();
  } catch (error) {
    console.error('Error checking future date:', error);
    return false;
  }
}

/**
 * Check if a date is in the past relative to the current time
 *
 * @param dateString - ISO date string or Date object
 * @returns Boolean indicating if the date is in the past
 *
 * @example
 * ```tsx
 * isPastDate('2020-01-01') // true
 * isPastDate('2025-12-31') // false (if current date is before 2025-12-31)
 * ```
 */
export function isPastDate(dateString: string | Date): boolean {
  try {
    const date =
      typeof dateString === 'string' ? new Date(dateString) : dateString;

    // Check for invalid date
    if (isNaN(date.getTime())) {
      console.error('Invalid date:', dateString);
      return false;
    }

    return date < new Date();
  } catch (error) {
    console.error('Error checking past date:', error);
    return false;
  }
}

/**
 * Format a date string for ICS (iCalendar) files
 * Converts to UTC format required for calendar events (YYYYMMDDTHHMMSSZ)
 *
 * @param dateString - ISO date string or Date object
 * @returns Formatted date string for ICS format (e.g., "20250715T120000Z")
 *
 * @example
 * ```tsx
 * formatDateForICS('2025-07-15T12:00:00') // "20250715T120000Z"
 * ```
 */
export function formatDateForICS(dateString: string | Date): string {
  try {
    const date =
      typeof dateString === 'string' ? new Date(dateString) : dateString;

    // Check for invalid date
    if (isNaN(date.getTime())) {
      console.error('Invalid date:', dateString);
      return '';
    }

    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    const hours = String(date.getUTCHours()).padStart(2, '0');
    const minutes = String(date.getUTCMinutes()).padStart(2, '0');
    const seconds = String(date.getUTCSeconds()).padStart(2, '0');

    return `${year}${month}${day}T${hours}${minutes}${seconds}Z`;
  } catch (error) {
    console.error('Error formatting date for ICS:', error);
    return '';
  }
}

/**
 * Format a time range between two dates
 * Displays start and end times in a readable format
 *
 * @param startDate - ISO date string or Date object for start time
 * @param endDate - ISO date string or Date object for end time
 * @param includeDate - Whether to include the date in the output (default: false)
 * @returns Formatted time range string (e.g., "2:00 PM - 4:00 PM" or "Jul 15, 2:00 PM - 4:00 PM")
 *
 * @example
 * ```tsx
 * formatTimeRange('2025-07-15T14:00:00', '2025-07-15T16:00:00')
 * // "2:00 PM - 4:00 PM"
 *
 * formatTimeRange('2025-07-15T14:00:00', '2025-07-15T16:00:00', true)
 * // "Jul 15, 2025, 2:00 PM - 4:00 PM"
 * ```
 */
export function formatTimeRange(
  startDate: string | Date,
  endDate: string | Date,
  includeDate: boolean = false,
): string {
  try {
    const start =
      typeof startDate === 'string' ? new Date(startDate) : startDate;
    const end = typeof endDate === 'string' ? new Date(endDate) : endDate;

    // Check for invalid dates
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      console.error('Invalid date range:', { startDate, endDate });
      return '';
    }

    const timeFormat: Intl.DateTimeFormatOptions = {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    };

    const startTime = start.toLocaleTimeString('en-US', timeFormat);
    const endTime = end.toLocaleTimeString('en-US', timeFormat);

    if (includeDate) {
      const dateStr = start.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      return `${dateStr}, ${startTime} - ${endTime}`;
    }

    return `${startTime} - ${endTime}`;
  } catch (error) {
    console.error('Error formatting time range:', error);
    return '';
  }
}

/**
 * Format a date string to "MMM yyyy" format, handling null/undefined values
 * Commonly used for education, employment, and certification dates
 *
 * @param dateString - ISO date string, null, or undefined
 * @returns Formatted date string in "MMM yyyy" format, or empty string if null/undefined
 *
 * @example
 * ```tsx
 * formatMonthYear('2025-07-15') // "Jul 2025"
 * formatMonthYear(null) // ""
 * formatMonthYear(undefined) // ""
 * ```
 */
export function formatMonthYear(dateString: string | null | undefined): string {
  if (!dateString) return '';
  return formatDate(dateString, 'month-year');
}
