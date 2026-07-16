import { describe, it, expect } from 'vitest';
import { cn } from './utils';

describe('Utils', () => {
  it('should merge classes correctly', () => {
    expect(cn('bg-red-500', 'bg-blue-500')).toBe('bg-blue-500');
    expect(cn('p-4', false && 'p-2', 'm-2')).toBe('p-4 m-2');
  });
});
