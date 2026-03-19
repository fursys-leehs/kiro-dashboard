import { OrderRecord, RegionSummary } from '../types';

export function computeRegionSummaries(records: OrderRecord[]): RegionSummary[] {
  if (records.length === 0) return [];

  const groups = new Map<string, RegionSummary>();

  for (const record of records) {
    const { 시도, 시군구 } = record;
    if (!시군구) continue; // 빈 시군구 제외 (요구사항 8.6)

    const key = `${시도}__${시군구}`;
    const existing = groups.get(key);
    if (existing) {
      existing.수주금액합계 += record.수주금액;
      existing.수주건수 += 1;
    } else {
      groups.set(key, { 시도, 시군구, 수주금액합계: record.수주금액, 수주건수: 1 });
    }
  }

  return Array.from(groups.values());
}
