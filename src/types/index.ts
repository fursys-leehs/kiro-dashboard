export interface OrderRecord {
  실적대리점: string;
  수주금액: number;
  주문일자: Date;
  회사: string;
  브랜드: string;
  수주번호: string;
  시도: string;
  시군구: string;
}

export interface AgencySummary {
  대리점명: string;
  수주금액합계: number;
  수주건수: number;
  평균수주금액: number;
}

export interface DashboardSummary {
  총수주건수: number;
  총수주금액: number;
  평균수주금액: number;
}

export interface DateFilter {
  시작일: Date | null;
  종료일: Date | null;
}

export type SortDirection = 'asc' | 'desc';

export interface SortState {
  column: keyof AgencySummary;
  direction: SortDirection;
}

export interface WeeklySummary {
  주차: string;          // 예: "2026-W03"
  수주금액합계: number;
  수주건수: number;
}

export interface RegionSummary {
  시도: string;
  시군구: string;
  수주금액합계: number;
  수주건수: number;
}
