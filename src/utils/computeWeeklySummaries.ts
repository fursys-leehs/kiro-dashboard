import { OrderRecord, WeeklySummary } from '../types';

/** ISO 8601 주차 레이블 반환 (예: "2026-W03") */
function getISOWeekLabel(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  // ISO 주차: 목요일이 속한 연도 기준
  const dayOfWeek = d.getUTCDay() || 7; // 일요일=7
  d.setUTCDate(d.getUTCDate() + 4 - dayOfWeek);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function computeWeeklySummaries(records: OrderRecord[]): WeeklySummary[] {
  if (records.length === 0) return [];

  const groups = new Map<string, { 수주금액합계: number; 수주건수: number }>();

  for (const record of records) {
    const key = getISOWeekLabel(record.주문일자);
    const existing = groups.get(key);
    if (existing) {
      existing.수주금액합계 += record.수주금액;
      existing.수주건수 += 1;
    } else {
      groups.set(key, { 수주금액합계: record.수주금액, 수주건수: 1 });
    }
  }

  return Array.from(groups.entries())
    .map(([주차, data]) => ({ 주차, ...data }))
    .sort((a, b) => a.주차.localeCompare(b.주차));
}
