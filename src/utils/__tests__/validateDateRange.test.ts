import { describe, it, expect } from 'vitest';
import { validateDateRange } from '../validateDateRange';

describe('validateDateRange', () => {
  it('둘 다 null이면 true를 반환한다', () => {
    expect(validateDateRange(null, null)).toBe(true);
  });

  it('시작일만 있으면 true를 반환한다', () => {
    expect(validateDateRange(new Date('2026-01-01'), null)).toBe(true);
  });

  it('종료일만 있으면 true를 반환한다', () => {
    expect(validateDateRange(null, new Date('2026-01-31'))).toBe(true);
  });

  it('시작일 <= 종료일이면 true를 반환한다', () => {
    expect(validateDateRange(new Date('2026-01-01'), new Date('2026-01-31'))).toBe(true);
  });

  it('시작일 > 종료일이면 false를 반환한다', () => {
    expect(validateDateRange(new Date('2026-02-01'), new Date('2026-01-01'))).toBe(false);
  });

  it('시작일 = 종료일이면 true를 반환한다', () => {
    const d = new Date('2026-01-15');
    expect(validateDateRange(d, d)).toBe(true);
  });
});
