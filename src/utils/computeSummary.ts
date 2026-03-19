import { OrderRecord, DashboardSummary } from '../types';

export function computeSummary(records: OrderRecord[]): DashboardSummary {
  if (records.length === 0) {
    return { 총수주건수: 0, 총수주금액: 0, 평균수주금액: 0 };
  }

  const 총수주건수 = records.length;
  const 총수주금액 = records.reduce((sum, r) => sum + r.수주금액, 0);
  const 평균수주금액 = Math.round(총수주금액 / 총수주건수);

  return { 총수주건수, 총수주금액, 평균수주금액 };
}
