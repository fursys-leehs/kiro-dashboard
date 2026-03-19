import { describe, it, expect } from 'vitest';
import { sortAgencies, toggleSort } from '../sortAgencies';
import { AgencySummary, SortState } from '../../types';

const agencies: AgencySummary[] = [
  { 대리점명: '나', 수주금액합계: 300000, 수주건수: 3, 평균수주금액: 100000 },
  { 대리점명: '가', 수주금액합계: 500000, 수주건수: 5, 평균수주금액: 100000 },
  { 대리점명: '다', 수주금액합계: 100000, 수주건수: 1, 평균수주금액: 100000 },
];

describe('sortAgencies', () => {
  it('수주금액합계 내림차순 정렬', () => {
    const result = sortAgencies(agencies, '수주금액합계', 'desc');
    expect(result[0].수주금액합계).toBe(500000);
    expect(result[2].수주금액합계).toBe(100000);
  });

  it('수주금액합계 오름차순 정렬', () => {
    const result = sortAgencies(agencies, '수주금액합계', 'asc');
    expect(result[0].수주금액합계).toBe(100000);
  });

  it('대리점명 오름차순 정렬', () => {
    const result = sortAgencies(agencies, '대리점명', 'asc');
    expect(result[0].대리점명).toBe('가');
  });

  it('원본 배열을 변경하지 않는다', () => {
    const original = [...agencies];
    sortAgencies(agencies, '수주금액합계', 'asc');
    expect(agencies).toEqual(original);
  });

  it('인접한 모든 항목에서 내림차순 조건을 만족한다', () => {
    const result = sortAgencies(agencies, '수주금액합계', 'desc');
    for (let i = 0; i < result.length - 1; i++) {
      expect(result[i].수주금액합계).toBeGreaterThanOrEqual(result[i + 1].수주금액합계);
    }
  });
});

describe('toggleSort', () => {
  it('같은 컬럼 클릭 시 방향이 토글된다', () => {
    const current: SortState = { column: '수주금액합계', direction: 'desc' };
    const next = toggleSort('수주금액합계', current);
    expect(next.direction).toBe('asc');
  });

  it('다른 컬럼 클릭 시 desc로 초기화된다', () => {
    const current: SortState = { column: '수주금액합계', direction: 'asc' };
    const next = toggleSort('대리점명', current);
    expect(next.column).toBe('대리점명');
    expect(next.direction).toBe('desc');
  });
});
