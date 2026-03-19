import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { AgencySummary } from '../types';

interface Props {
  agencies: AgencySummary[];
}

function formatAmount(value: number) {
  if (Math.abs(value) >= 100_000_000) return `${(value / 100_000_000).toFixed(1)}억`;
  if (Math.abs(value) >= 10_000) return `${(value / 10_000).toFixed(0)}만`;
  return value.toLocaleString();
}

export function Agency_Chart({ agencies }: Props) {
  const top10 = [...agencies]
    .sort((a, b) => b.수주금액합계 - a.수주금액합계)
    .slice(0, 10);

  if (top10.length === 0) {
    return (
      <div className="chart-card">
        <h2>대리점별 수주 비교</h2>
        <p className="empty-message">데이터가 없습니다.</p>
      </div>
    );
  }

  const data = top10.map(a => ({
    name: a.대리점명.length > 6 ? a.대리점명.slice(0, 6) + '…' : a.대리점명,
    fullName: a.대리점명,
    수주금액합계: a.수주금액합계,
    수주건수: a.수주건수,
  }));

  return (
    <div className="chart-card">
      <h2>대리점별 수주 비교 <span className="chart-subtitle">상위 10개</span></h2>
      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart data={data} margin={{ top: 8, right: 24, left: 8, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f2f8" />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: '#8a8fa8' }}
            angle={-35}
            textAnchor="end"
            interval={0}
          />
          <YAxis
            yAxisId="left"
            tickFormatter={formatAmount}
            tick={{ fontSize: 11, fill: '#8a8fa8' }}
            width={56}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 11, fill: '#8a8fa8' }}
            width={36}
          />
          <Tooltip
            formatter={(value, name) => {
              const v = Number(value);
              return name === '수주금액합계'
                ? [v.toLocaleString() + '원', '수주금액합계']
                : [v + '건', '수주건수'];
            }}
            labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName ?? ''}
          />
          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
          <Bar yAxisId="left" dataKey="수주금액합계" fill="#2d5a2d" radius={[4, 4, 0, 0]} maxBarSize={36} />
          <Line yAxisId="right" type="monotone" dataKey="수주건수" stroke="#5b9bd5" strokeWidth={2} dot={{ r: 4 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
