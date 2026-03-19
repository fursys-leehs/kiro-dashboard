import { OrderRecord, DateFilter } from '../types';

export function filterByDate(records: OrderRecord[], filter: DateFilter): OrderRecord[] {
  const { 시작일, 종료일 } = filter;

  if (시작일 === null && 종료일 === null) {
    return records;
  }

  const startTime = 시작일 ? 시작일.getTime() : null;

  let endTime: number | null = null;
  if (종료일 !== null) {
    const end = new Date(종료일);
    end.setHours(23, 59, 59, 999);
    endTime = end.getTime();
  }

  return records.filter((record) => {
    const t = record.주문일자.getTime();
    if (startTime !== null && t < startTime) return false;
    if (endTime !== null && t > endTime) return false;
    return true;
  });
}
