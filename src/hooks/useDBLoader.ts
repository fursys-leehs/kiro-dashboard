import { useDashboardContext } from '../store/DashboardContext';
import { OrderRecord } from '../types';

interface LoadParams {
  startDate: string;
  endDate: string;
  company?: string;
  brand?: string;
}

export function useDBLoader() {
  const { dispatch } = useDashboardContext();

  const load = async ({ startDate, endDate, company, brand }: LoadParams) => {
    dispatch({ type: 'FETCH_START' });
    try {
      const params = new URLSearchParams({ startDate, endDate });
      if (company) params.set('company', company);
      if (brand) params.set('brand', brand);

      const res = await fetch(`/api/orders?${params}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(body.error ?? res.statusText);
      }
      const { records } = await res.json();
      const parsed: OrderRecord[] = records.map((r: Record<string, unknown>) => ({
        실적대리점: String(r['실적대리점'] ?? ''),
        수주금액: Number(r['수주금액'] ?? 0),
        주문일자: new Date(String(r['주문일자'])),
        회사: String(r['회사'] ?? ''),
        브랜드: String(r['브랜드'] ?? ''),
        수주번호: String(r['수주번호'] ?? ''),
        시도: String(r['시도'] ?? ''),
        시군구: String(r['시군구'] ?? ''),
      }));
      dispatch({ type: 'FETCH_SUCCESS', payload: parsed });
    } catch (err) {
      dispatch({ type: 'FETCH_ERROR', payload: String(err) });
    }
  };

  return { load };
}
