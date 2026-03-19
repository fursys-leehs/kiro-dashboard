import { describe, it, expect } from 'vitest';
import { filterByDate } from '../filterByDate';
import { OrderRecord, DateFilter } from '../../types';

function makeRecord(dateStr: string, amount = 100000): OrderRecord {
  return {
    실적대리점: '테스트',
    수주금액: amount,
    주문일자: new Date(dateStr),
    회사: '',
    브랜드: '',
    수주번호: '',
    시도: '',
    시군구: '',
  };
}

const records: OrderRecord[] = [
  makeRecord('2026-01-01'),
  makeRecord('2026-01-15'),
  makeRecord('2026-01-31'),
  makeRecord('2026-02-15'),
];

describe('filterByDate', () => {
  it('필터가 null이면 전체 레코드를 반환한다', () => {
    const filter: DateFilter = { 시작일: null, 종료일: null };
    expect(filterByDate(records, filter)).toHaveLength(4);
  });

  it('시작일만 설정하면 시작일 이후 레코드만 반환한다', () => {
    const filter: DateFilter = { 시작일: new Date('2026-01-15'), 종료일: null };
    const result = filterByDate(records, filter);
    expect(result).toHaveLength(3);
  });

  it('종료일만 설정하면 종료일 이전 레코드만 반환한다', () => {
    const filter: DateFilter = { 시작일: null, 종료일: new Date('2026-01-15') };
    const result = filterByDate(records, filter);
    expect(result).toHaveLength(2);
  });

  it('시작일과 종료일 범위 내 레코드만 반환한다', () => {
    const filter: DateFilter = {
      시작일: new Date('2026-01-10'),
      종료일: new Date('2026-01-20'),
    };
    const result = filterByDate(records, filter);
    expect(result).toHaveLength(1);
    expect(result[0].주문일자.toISOString().startsWith('2026-01-15')).toBe(true);
  });

  it('범위 밖 레코드는 포함되지 않는다', () => {
    const filter: DateFilter = {
      시작일: new Date('2026-02-01'),
      종료일: new Date('2026-02-28'),
    };
    const result = filterByDate(records, filter);
    expect(result).toHaveLength(1);
  });
});
