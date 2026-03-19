import { AgencySummary } from '../types';

interface Props {
  agencies: AgencySummary[];
}

export function Agency_Ranking({ agencies }: Props): JSX.Element {
  if (agencies.length === 0) {
    return (
      <div className="agency-ranking">
        <h2>대리점별 수주 랭킹 (상위 10)</h2>
        <p className="empty-message">데이터가 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="agency-ranking">
      <h2>대리점별 수주 랭킹 (상위 10)</h2>
      <ol className="ranking-list">
        {agencies.map((agency, index) => (
          <li key={agency.대리점명} className="ranking-item">
            <span className="rank">{index + 1}</span>
            <span className="agency-name">{agency.대리점명}</span>
            <span className="amount">{agency.수주금액합계.toLocaleString('ko-KR')}원</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
