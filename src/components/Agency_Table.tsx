import { AgencySummary, SortState } from '../types';
import { toggleSort } from '../utils/sortAgencies';

interface Props {
  agencies: AgencySummary[];
  sortState: SortState;
  onSortChange: (newSort: SortState) => void;
}

const COLUMNS: { key: keyof AgencySummary; label: string }[] = [
  { key: '대리점명', label: '대리점명' },
  { key: '수주금액합계', label: '수주금액합계' },
  { key: '수주건수', label: '수주건수' },
  { key: '평균수주금액', label: '평균수주금액' },
];

export function Agency_Table({ agencies, sortState, onSortChange }: Props): JSX.Element {
  const handleHeaderClick = (col: keyof AgencySummary) => {
    onSortChange(toggleSort(col, sortState));
  };

  const getSortIndicator = (col: keyof AgencySummary) => {
    if (sortState.column !== col) return '';
    return sortState.direction === 'asc' ? ' ▲' : ' ▼';
  };

  if (agencies.length === 0) {
    return (
      <div className="agency-table">
        <h2>대리점별 수주 현황</h2>
        <p className="empty-message">데이터가 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="agency-table">
      <h2>대리점별 수주 현황</h2>
      <table>
        <thead>
          <tr>
            {COLUMNS.map(({ key, label }) => (
              <th
                key={key}
                onClick={() => handleHeaderClick(key)}
                style={{ cursor: 'pointer' }}
              >
                {label}{getSortIndicator(key)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {agencies.map((agency) => (
            <tr key={agency.대리점명}>
              <td>{agency.대리점명}</td>
              <td>{agency.수주금액합계.toLocaleString('ko-KR')}원</td>
              <td>{agency.수주건수.toLocaleString('ko-KR')}건</td>
              <td>{agency.평균수주금액.toLocaleString('ko-KR')}원</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
