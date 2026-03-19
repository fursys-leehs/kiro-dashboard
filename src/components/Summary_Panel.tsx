import { DashboardSummary } from '../types';

interface Props {
  summary: DashboardSummary;
}

function formatAmount(value: number): string {
  return value.toLocaleString('ko-KR') + '원';
}

export function Summary_Panel({ summary }: Props): JSX.Element {
  return (
    <div className="summary-panel">
      <div className="summary-card">
        <span className="summary-label">총 수주건수</span>
        <span className="summary-value">{summary.총수주건수.toLocaleString('ko-KR')}건</span>
      </div>
      <div className="summary-card">
        <span className="summary-label">총 수주금액</span>
        <span className="summary-value">{formatAmount(summary.총수주금액)}</span>
      </div>
      <div className="summary-card">
        <span className="summary-label">평균 수주금액</span>
        <span className="summary-value">{formatAmount(summary.평균수주금액)}</span>
      </div>
    </div>
  );
}
