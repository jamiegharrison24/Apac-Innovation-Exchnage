import {
  formatDate,
  formatDateAU,
  isFutureDate,
  isPastDate,
  formatDateForICS,
  formatTimeRange,
  formatMonthYear,
  type DateFormatType,
} from '@/lib/utils/date';

describe('Date Utilities', () => {
  // Mock console.error to avoid cluttering test output
  const originalConsoleError = console.error;
  beforeEach(() => {
    console.error = jest.fn();
  });

  afterEach(() => {
    console.error = originalConsoleError;
  });

  describe('formatDate', () => {
    const testDate = '2025-07-15T12:00:00Z';
    const testDateObj = new Date(testDate);

    it('should format date in long format by default', () => {
      const result = formatDate(testDate);
      expect(result).toBe('July 15, 2025');
    });

    it('should format date in short format', () => {
      const result = formatDate(testDate, 'short');
      expect(result).toBe('Jul 15, 2025');
    });

    it('should format date in numeric format', () => {
      const result = formatDate(testDate, 'numeric');
      expect(result).toMatch(/07\/15\/2025/);
    });

    it('should format date in Australian format', () => {
      const result = formatDate(testDate, 'au');
      expect(result).toMatch(/15\/07\/2025/);
    });

    it('should format date in ISO format', () => {
      const result = formatDate(testDate, 'iso');
      expect(result).toBe('2025-07-15');
    });

    it('should format date in month-year format', () => {
      const result = formatDate(testDate, 'month-year');
      expect(result).toBe('Jul 2025');
    });

    it('should accept Date object', () => {
      const result = formatDate(testDateObj);
      expect(result).toBe('July 15, 2025');
    });

    it('should handle invalid date string', () => {
      const result = formatDate('invalid-date');
      expect(result).toBe('invalid-date');
      expect(console.error).toHaveBeenCalledWith(
        'Invalid date:',
        'invalid-date',
      );
    });

    it('should handle errors gracefully', () => {
      const result = formatDate(null as any);
      expect(result).toBe('null');
      expect(console.error).toHaveBeenCalled();
    });

    it('should handle default case for unknown format type', () => {
      const result = formatDate(testDate, 'unknown' as DateFormatType);
      expect(result).toBe('July 15, 2025');
    });
  });

  describe('formatDateAU', () => {
    it('should format date in Australian format', () => {
      const result = formatDateAU('2025-07-15');
      expect(result).toMatch(/15\/07\/2025/);
    });

    it('should accept Date object', () => {
      const result = formatDateAU(new Date('2025-07-15'));
      expect(result).toMatch(/15\/07\/2025/);
    });
  });

  describe('isFutureDate', () => {
    beforeEach(() => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2025-01-15T12:00:00Z'));
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should return true for future dates', () => {
      const result = isFutureDate('2025-12-31');
      expect(result).toBe(true);
    });

    it('should return false for past dates', () => {
      const result = isFutureDate('2020-01-01');
      expect(result).toBe(false);
    });

    it('should accept Date object', () => {
      const result = isFutureDate(new Date('2025-12-31'));
      expect(result).toBe(true);
    });

    it('should return false for invalid date string', () => {
      const result = isFutureDate('invalid-date');
      expect(result).toBe(false);
      expect(console.error).toHaveBeenCalledWith(
        'Invalid date:',
        'invalid-date',
      );
    });

    it('should handle errors gracefully', () => {
      const result = isFutureDate(null as any);
      expect(result).toBe(false);
      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('isPastDate', () => {
    beforeEach(() => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2025-01-15T12:00:00Z'));
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should return true for past dates', () => {
      const result = isPastDate('2020-01-01');
      expect(result).toBe(true);
    });

    it('should return false for future dates', () => {
      const result = isPastDate('2025-12-31');
      expect(result).toBe(false);
    });

    it('should accept Date object', () => {
      const result = isPastDate(new Date('2020-01-01'));
      expect(result).toBe(true);
    });

    it('should return false for invalid date string', () => {
      const result = isPastDate('invalid-date');
      expect(result).toBe(false);
      expect(console.error).toHaveBeenCalledWith(
        'Invalid date:',
        'invalid-date',
      );
    });

    it('should handle errors gracefully', () => {
      const result = isPastDate(null as any);
      expect(result).toBe(false);
      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('formatDateForICS', () => {
    it('should format date for ICS files', () => {
      const result = formatDateForICS('2025-07-15T12:30:45Z');
      expect(result).toBe('20250715T123045Z');
    });

    it('should accept Date object', () => {
      const result = formatDateForICS(new Date('2025-07-15T12:30:45Z'));
      expect(result).toBe('20250715T123045Z');
    });

    it('should return empty string for invalid date', () => {
      const result = formatDateForICS('invalid-date');
      expect(result).toBe('');
      expect(console.error).toHaveBeenCalledWith(
        'Invalid date:',
        'invalid-date',
      );
    });

    it('should handle errors gracefully', () => {
      const result = formatDateForICS(null as any);
      expect(result).toBe('');
      expect(console.error).toHaveBeenCalled();
    });

    it('should pad single digits correctly', () => {
      const result = formatDateForICS('2025-01-05T08:05:09Z');
      expect(result).toBe('20250105T080509Z');
    });
  });

  describe('formatTimeRange', () => {
    const startDate = '2025-07-15T14:00:00Z';
    const endDate = '2025-07-15T16:30:00Z';

    it('should format time range without date', () => {
      const result = formatTimeRange(startDate, endDate);
      expect(result).toMatch(/\d{1,2}:\d{2}\s[AP]M\s-\s\d{1,2}:\d{2}\s[AP]M/);
    });

    it('should format time range with date', () => {
      const result = formatTimeRange(startDate, endDate, true);
      // Accept Jul 15 or Jul 16 due to timezone differences
      expect(result).toMatch(
        /Jul\s1[56],\s2025,\s\d{1,2}:\d{2}\s[AP]M\s-\s\d{1,2}:\d{2}\s[AP]M/,
      );
    });

    it('should accept Date objects', () => {
      const result = formatTimeRange(new Date(startDate), new Date(endDate));
      expect(result).toMatch(/\d{1,2}:\d{2}\s[AP]M\s-\s\d{1,2}:\d{2}\s[AP]M/);
    });

    it('should return empty string for invalid start date', () => {
      const result = formatTimeRange('invalid-date', endDate);
      expect(result).toBe('');
      expect(console.error).toHaveBeenCalled();
    });

    it('should return empty string for invalid end date', () => {
      const result = formatTimeRange(startDate, 'invalid-date');
      expect(result).toBe('');
      expect(console.error).toHaveBeenCalled();
    });

    it('should handle errors gracefully', () => {
      const result = formatTimeRange(null as any, endDate);
      expect(result).toBe('');
      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('formatMonthYear', () => {
    it('should format date as month and year', () => {
      const result = formatMonthYear('2025-07-15');
      expect(result).toBe('Jul 2025');
    });

    it('should return empty string for null', () => {
      const result = formatMonthYear(null);
      expect(result).toBe('');
    });

    it('should return empty string for undefined', () => {
      const result = formatMonthYear(undefined);
      expect(result).toBe('');
    });

    it('should return empty string for empty string', () => {
      const result = formatMonthYear('');
      expect(result).toBe('');
    });
  });
});
