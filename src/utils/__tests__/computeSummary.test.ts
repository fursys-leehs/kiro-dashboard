import { describe, it, expect } from 'vitest';
import { computeSummary } from '../computeSummary';
import { computeAgencySummaries } from '../computeAgencySummaries';
import { OrderRecord } from '../../types';

function makeRecord(agency: string, amount: number): OrderRecord {
  return {
    실적대리점: agency,
    수주금액: amount,
    주문일자: new Date('2026-01-01'),
    회사: '',
    브랜드: '',
    수주번호: '',
    시도: '',
    시군구: '',
  };
}

describe('computeSummary', () => {
  it('빈 배열이면 모든 지표가 0이다', () => {
    const result = computeSummary([]);
    expect(result).toEqual({ 총수주건수: 0, 총수주금액: 0, 평균수주금액: 0 });
  });

  it('총수주건수는 레코드 수와 같다', () => {
    const records = [makeRecord('A', 100), makeRecord('B', 200)];
    expect(computeSummary(records).총수주건수).toBe(2);
  });

  it('총수주금액은 음수 포함 합산이다', () => {
    const records = [makeRecord('A', 500000), makeRecord('B', -100000)];
    expect(computeSummary(records).총수주금액).toBe(400000);
  });

  it('평균수주금액은 반올림된다', () => {
    const records = [makeRecord('A', 100), makeRecord('B', 200), makeRecord('C', 300)];
    expect(computeSummary(records).평균수주금액).toBe(200);
  });
});

describe('computeAgencySummaries', () => {
  it('빈 배열이면 빈 배열을 반환한다', () => {
    expect(computeAgencySummaries([])).toHaveLength(0);
  });

  it('대리점 수만큼 집계 결과를 반환한다', () => {
    const records = [
      makeRecord('A', 100),
      makeRecord('B', 200),
      makeRecord('A', 300),
    ];
    const result = computeAgencySummaries(records);
    expect(result).toHaveLength(2);
  });

  it('같은 대리점의 수주금액을 합산한다', () => {
    const records = [makeRecord('A', 100), makeRecord('A', 200)];
    const result = computeAgencySummaries(records);
    const a = result.find(r => r.대리점명 === 'A');
    expect(a?.수주금액합계).toBe(300);
    expect(a?.수주건수).toBe(2);
  });

  it('10개 미만 대리점이면 존재하는 수만큼만 반환한다', () => {
    const records = [makeRecord('A', 100), makeRecord('B', 200)];
    const result = computeAgencySummaries(records);
    expect(result.length).toBeLessThanOrEqual(10);
    expect(result).toHaveLength(2);
  });
});
