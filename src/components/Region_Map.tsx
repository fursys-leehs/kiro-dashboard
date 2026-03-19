import { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { RegionSummary } from '../types';
import { REGION_COORDS } from '../data/regionCoords';

interface Props {
  regionSummaries: RegionSummary[];
}

const MIN_RADIUS = 6;
const MAX_RADIUS = 40;

function calcRadius(amount: number, maxAmount: number): number {
  if (maxAmount <= 0) return MIN_RADIUS;
  const ratio = Math.max(0, amount) / maxAmount;
  return MIN_RADIUS + (MAX_RADIUS - MIN_RADIUS) * Math.sqrt(ratio);
}

function formatAmount(value: number) {
  if (Math.abs(value) >= 100_000_000) return `${(value / 100_000_000).toFixed(1)}억원`;
  if (Math.abs(value) >= 10_000) return `${(value / 10_000).toFixed(0)}만원`;
  return value.toLocaleString() + '원';
}

export function Region_Map({ regionSummaries }: Props) {
  // leaflet 기본 마커 아이콘 경로 문제 방지
  useEffect(() => {
    // react-leaflet에서 기본 아이콘 URL 오류 방지용 no-op
  }, []);

  const maxAmount = Math.max(...regionSummaries.map(r => r.수주금액합계), 0);

  const markers = regionSummaries
    .map(r => {
      const key = `${r.시도}_${r.시군구}`;
      const coords = REGION_COORDS[key];
      if (!coords) return null;
      return { ...r, coords };
    })
    .filter((r): r is RegionSummary & { coords: [number, number] } => r !== null);

  return (
    <div className="chart-card chart-card--map">
      <h2>지역별 수주 분포 <span className="chart-subtitle">시군구 단위</span></h2>
      {regionSummaries.length === 0 ? (
        <p className="empty-message">데이터가 없습니다.</p>
      ) : (
        <div className="map-container">
          <MapContainer
            center={[36.5, 127.5]}
            zoom={7}
            style={{ height: '100%', width: '100%', borderRadius: '10px' }}
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {markers.map((r, i) => (
              <CircleMarker
                key={i}
                center={r.coords}
                radius={calcRadius(r.수주금액합계, maxAmount)}
                pathOptions={{
                  fillColor: '#2d5a2d',
                  fillOpacity: 0.65,
                  color: '#1a3a1a',
                  weight: 1,
                }}
              >
                <Tooltip>
                  <div style={{ fontSize: 13, lineHeight: 1.6 }}>
                    <strong>{r.시도} {r.시군구}</strong><br />
                    수주금액: {formatAmount(r.수주금액합계)}<br />
                    수주건수: {r.수주건수}건
                  </div>
                </Tooltip>
              </CircleMarker>
            ))}
          </MapContainer>
        </div>
      )}
    </div>
  );
}
