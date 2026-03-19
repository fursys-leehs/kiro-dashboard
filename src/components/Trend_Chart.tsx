import {
  ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { WeeklySummary } from '../types';

interface Props {
  weeklySummaries: WeeklySummary[];
}

function formatAmount(value: number) {
  if (Math.abs(value) >= 100_000_000) return `${(value / 100_000_000).toFixed(1)}억`;
  if (Math.abs(value) >= 10_000) return `${(value / 10_000).toFixed(0)}만`;
  return value.toLocaleString();
}

export function Trend_Chart({ weeklySummaries }: Props) {
  if (weeklySummaries.length === 0) {
    return (
      <div className="chart-card">
        <h2>주차별 수주 트렌드</h2>
        <p className="empty-message">데이터가 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="chart-card">
      <h2>주차별 수주 트렌드</h2>
      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart data={weeklySummaries} margin={{ top: 8, right: 24, left: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f2f8" />
          <XAxis dataKey="주차" tick={{ fontSize: 11, fill: '#8a8fa8' }} />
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
          />
          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
          <Bar yAxisId="left" dataKey="수주금액합계" fill="#e8f0e8" stroke="#2d5a2d" strokeWidth={1} radius={[3, 3, 0, 0]} maxBarSize={40} />
          <Line yAxisId="left" type="monotone" dataKey="수주금액합계" stroke="#2d5a2d" strokeWidth={2} dot={{ r: 4 }} />
          <Line yAxisId="right" type="monotone" dataKey="수주건수" stroke="#5b9bd5" strokeWidth={2} dot={{ r: 4 }} strokeDasharray="5 3" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
