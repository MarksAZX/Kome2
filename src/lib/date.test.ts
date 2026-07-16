import { describe, it, expect } from 'vitest';
import { getTodayStr } from './date';

describe('Date Utilities', () => {
  it('should format date correctly', () => {
    const d = new Date(2023, 10, 5); // Month is 0-indexed, so 10 is November
    expect(getTodayStr(d)).toBe('2023-11-05');
  });

  it('should handle end of year', () => {
    const d = new Date(2023, 11, 31); // December 31
    expect(getTodayStr(d)).toBe('2023-12-31');
  });
});
