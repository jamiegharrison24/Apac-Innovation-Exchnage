import { cn } from '@/lib/utils/ui';
import { formatDate, isFutureDate } from '@/lib/utils/date';

describe('utils', () => {
  test('cn merges class names and dedupes', () => {
    const result = cn('px-4', 'py-2', 'bg-white');
    expect(result).toContain('px-4');
    expect(result).toContain('py-2');
    expect(result).toContain('bg-white');
  });

  test('formatDate returns human readable date', () => {
    const formatted = formatDate('2025-07-15T00:00:00.000Z');
    expect(formatted).toMatch(/2025/);
    expect(formatted).toMatch(/July|Jul/);
  });

  test('isFutureDate returns true for future dates and false for past', () => {
    const future = new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString();
    const past = new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString();

    expect(isFutureDate(future)).toBe(true);
    expect(isFutureDate(past)).toBe(false);
  });
});
