import { OrderRecord, AgencySummary } from '../types';

export function computeAgencySummaries(records: OrderRecord[]): AgencySummary[] {
  if (records.length === 0) return [];

  const groups = new Map<string, OrderRecord[]>();

  for (const record of records) {
    const key = record.실적대리점;
    const group = groups.get(key);
    if (group) {
      group.push(record);
    } else {
      groups.set(key, [record]);
    }
  }

  return Array.from(groups.entries()).map(([대리점명, group]) => {
    const 수주건수 = group.length;
    const 수주금액합계 = group.reduce((sum, r) => sum + r.수주금액, 0);
    const 평균수주금액 = Math.round(수주금액합계 / 수주건수);
    return { 대리점명, 수주금액합계, 수주건수, 평균수주금액 };
  });
}
