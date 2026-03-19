# 설계 문서: 수주 현황 대시보드

## 개요

수주 현황 대시보드는 MSSQL DB에서 수주 데이터를 조회하여 시각화하는 React + TypeScript 웹 애플리케이션이다.
Node.js Express 백엔드가 DB 조회를 담당하고, 프론트엔드는 API를 통해 데이터를 받아 렌더링한다.

주요 기능:
- 기간 필터 기반 DB 데이터 조회
- 핵심 지표 요약 (총 수주건수, 총 수주금액, 평균 수주금액)
- 대리점별 수주 랭킹 (상위 10개)
- 대리점별 수주 테이블 (전체, 정렬 가능)
- 대리점별 수주 비교 차트 (이중 축)
- 주차별 수주 트렌드 차트
- 지역별 수주 지도 (Leaflet.js)

---

## 아키텍처

### 전체 구조

```
브라우저 (React SPA)          Node.js Express 서버          MSSQL DB
├── Date_Filter         →     GET /api/orders          →    iloom.DM_ERP_...
├── 상태 관리 (Context)  ←     JSON 응답                ←    쿼리 결과
├── 집계/필터 레이어
└── UI 컴포넌트 레이어
```

### 데이터 흐름

```mermaid
flowchart LR
    A[Date_Filter\n시작일/종료일] -->|조회 요청| B[useDBLoader 훅]
    B -->|GET /api/orders| C[Express 서버]
    C -->|mssql 쿼리| D[MSSQL DB]
    D -->|결과| C
    C -->|JSON| B
    B -->|dispatch SET_RECORDS| E[Data_Store\nContext]
    E -->|records| F[집계 레이어\nuseDashboardData]
    F --> G[Summary_Panel]
    F --> H[Agency_Ranking]
    F --> I[Agency_Table]
    F --> J[Agency_Chart]
    F --> K[Trend_Chart]
    F --> L[Region_Map]
```

### 상태 관리 전략

- 전역 상태: React Context + useReducer
- `records: OrderRecord[]` — DB에서 받아온 원본 데이터
- `isLoading: boolean` — DB 조회 중 로딩 상태
- `error: string | null` — 조회 오류 메시지
- 집계 결과는 `useMemo`로 파생 계산 (필터링 없음, DB 쿼리가 기간 필터 담당)

---

## 프로젝트 구조

```
/
├── server/                  # Node.js Express 백엔드
│   ├── index.ts             # 서버 진입점, DB 연결 확인 및 종료 처리
│   ├── db.ts                # mssql 연결 풀 설정
│   └── routes/
│       └── orders.ts        # GET /api/orders 라우트
├── src/                     # React 프론트엔드
│   ├── components/
│   │   ├── Date_Filter.tsx  # 기간 입력 + 조회 버튼
│   │   ├── Loading_Bar.tsx  # 로딩 인디케이터
│   │   ├── Summary_Panel.tsx
│   │   ├── Agency_Ranking.tsx
│   │   ├── Agency_Table.tsx
│   │   ├── Agency_Chart.tsx
│   │   ├── Trend_Chart.tsx
│   │   └── Region_Map.tsx
│   ├── hooks/
│   │   ├── useDBLoader.ts   # API 호출 및 dispatch 담당
│   │   └── useDashboardData.ts
│   ├── store/
│   │   ├── DashboardContext.tsx
│   │   └── dashboardReducer.ts
│   ├── utils/               # 순수 집계 함수
│   ├── types/index.ts
│   └── App.tsx
├── .env                     # DB 연결 정보 (gitignore)
└── package.json
```

---

## 백엔드 설계

### 환경 변수 (.env)

```
DB_HOST=192.9.201.23
DB_PORT=1672
DB_NAME=fgdw
DB_USER=hyunsung_lee
DB_PASSWORD=Fursys!@3
PORT=3001
```

### DB 연결 (server/db.ts)

```typescript
import sql from 'mssql';

const config: sql.config = {
  server: process.env.DB_HOST!,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME!,
  user: process.env.DB_USER!,
  password: process.env.DB_PASSWORD!,
  options: { trustServerCertificate: true },
};

export async function getPool(): Promise<sql.ConnectionPool> { ... }
```

### 서버 시작 (server/index.ts)

- `.env` 파일 로드 (`dotenv`)
- 필수 환경 변수 누락 시 오류 메시지 출력 후 `process.exit(1)`
- DB 연결 테스트 실패 시 오류 메시지 출력 후 `process.exit(1)`
- 연결 성공 시 Express 서버 시작

### API 엔드포인트

#### `GET /api/orders`

| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|------|------|
| `startDate` | string | 필수 | 조회 시작일 (`YYYY-MM-DD`) |
| `endDate` | string | 필수 | 조회 종료일 (`YYYY-MM-DD`) |

**성공 응답 (200)**
```json
{
  "records": [
    {
      "실적대리점": "네이버",
      "수주금액": 693991,
      "주문일자": "2026-01-01T00:33:06.390Z",
      "회사": "일룸",
      "브랜드": "데스커",
      "수주번호": "I20260101003400",
      "시도": "서울특별시",
      "시군구": "성북구"
    }
  ]
}
```

**오류 응답 (400/500)**
```json
{ "error": "오류 메시지" }
```

### SQL 쿼리

```sql
SELECT [회사], [브랜드], [실적대리점], [수주번호],
       SUM([수주금액]) AS [수주금액],
       MIN([주문일자]) AS [주문일자],
       [시도], [시군구]
FROM [iloom].[DM_ERP_일룸_수주건별매출현황_OOR0050_M01]
WHERE [구분] = '수주'
  AND [수주특성] = '(일반)'
  AND [주문일자] >= @startDate
  AND [주문일자] <= @endDate
  AND [브랜드] = '데스커'
GROUP BY [회사], [브랜드], [실적대리점], [수주번호], [시도], [시군구]
```

- SQL Injection 방지를 위해 파라미터 바인딩(`@startDate`, `@endDate`) 사용

---

## 프론트엔드 설계

### 컴포넌트 트리

```
App
└── DashboardProvider (Context)
    ├── Date_Filter (조회 버튼 포함)
    ├── Loading_Bar
    ├── Summary_Panel
    ├── Agency_Chart
    ├── Trend_Chart
    ├── Region_Map
    ├── Agency_Ranking
    └── Agency_Table
```

### 상태 구조

```typescript
interface DashboardState {
  records: OrderRecord[];
  isLoading: boolean;
  error: string | null;
}

type DashboardAction =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: OrderRecord[] }
  | { type: 'FETCH_ERROR'; payload: string };
```

### useDBLoader 훅

```typescript
function useDBLoader() {
  const { dispatch } = useDashboardContext();

  const load = async (startDate: string, endDate: string) => {
    dispatch({ type: 'FETCH_START' });
    try {
      const res = await fetch(`/api/orders?startDate=${startDate}&endDate=${endDate}`);
      if (!res.ok) throw new Error(await res.text());
      const { records } = await res.json();
      dispatch({ type: 'FETCH_SUCCESS', payload: records.map(r => ({
        ...r,
        주문일자: new Date(r.주문일자),
        수주금액: Number(r.수주금액),
      }))});
    } catch (e) {
      dispatch({ type: 'FETCH_ERROR', payload: String(e) });
    }
  };

  return { load };
}
```

### Date_Filter 변경사항

- 기존: 날짜 변경 즉시 필터 적용
- 변경: 시작일/종료일 입력 후 "조회" 버튼 클릭 시 `useDBLoader.load()` 호출
- 시작일 > 종료일이면 버튼 비활성화 + 오류 메시지 표시
- 시작일 또는 종료일 미입력 시 버튼 비활성화

### Loading_Bar 컴포넌트

- `isLoading` 상태가 true일 때 상단 진행 바 표시
- CSS 애니메이션으로 구현 (외부 라이브러리 불필요)

---

## 데이터 모델

### 타입 정의

```typescript
interface OrderRecord {
  실적대리점: string;
  수주금액: number;
  주문일자: Date;
  회사: string;
  브랜드: string;
  수주번호: string;
  시도: string;
  시군구: string;
}

interface AgencySummary {
  대리점명: string;
  수주금액합계: number;
  수주건수: number;
  평균수주금액: number;
}

interface DashboardSummary {
  총수주건수: number;
  총수주금액: number;
  평균수주금액: number;
}

interface WeeklySummary {
  주차: string;
  수주금액합계: number;
  수주건수: number;
}

interface RegionSummary {
  시도: string;
  시군구: string;
  수주금액합계: number;
  수주건수: number;
}
```

### 집계 로직

DB 쿼리가 기간 필터를 담당하므로, 프론트엔드 집계는 받아온 전체 records를 대상으로 수행한다.

```
records → computeSummary()         → DashboardSummary
records → computeAgencySummaries() → AgencySummary[]
records → computeWeeklySummaries() → WeeklySummary[]
records → computeRegionSummaries() → RegionSummary[]
```

---

## 정확성 속성 (Correctness Properties)

### Property 1: 집계 정확성

*임의의* 수주 레코드 목록에 대해, 집계 함수가 반환하는 DashboardSummary는 다음을 만족해야 한다:
- 총수주건수 = 레코드 수
- 총수주금액 = 모든 수주금액의 합 (음수 포함)
- 평균수주금액 = Math.round(총수주금액 / 총수주건수)

**Validates: Requirements 2.1, 2.2, 2.3**

### Property 2: 대리점 집계 완전성

*임의의* 수주 레코드 목록에 대해, 대리점별 집계 결과의 항목 수는 레코드 내 고유한 실적대리점 값의 수와 동일해야 한다.

**Validates: Requirements 5.1**

### Property 3: 내림차순 정렬

*임의의* AgencySummary 목록에 대해, 수주금액 합계 기준 내림차순 정렬 함수를 적용하면 인접한 모든 항목 쌍에서 앞 항목의 수주금액합계가 뒤 항목보다 크거나 같아야 한다.

**Validates: Requirements 4.1, 5.2**

### Property 4: 정렬 토글 라운드트립

*임의의* AgencySummary 목록과 임의의 정렬 컬럼에 대해, 같은 컬럼으로 정렬을 두 번 적용(오름차순 → 내림차순)하면 원래 순서와 동일한 결과가 반환되어야 한다.

**Validates: Requirements 5.3**

### Property 5: 주차 집계 완전성

*임의의* 수주 레코드 목록에 대해, 주차별 집계 결과의 수주건수 합계는 전체 레코드 수와 동일해야 한다.

**Validates: Requirements 7.6**

---

## 오류 처리

### 백엔드 오류

| 상황 | 처리 방식 |
|------|-----------|
| `.env` 파일 없음 | 오류 메시지 출력 후 `process.exit(1)` |
| DB 연결 실패 | 오류 메시지 출력 후 `process.exit(1)` |
| 쿼리 실패 | HTTP 500 + 오류 메시지 반환 |
| 파라미터 누락 | HTTP 400 + 오류 메시지 반환 |

### 프론트엔드 오류

| 상황 | 처리 방식 | 사용자 피드백 |
|------|-----------|---------------|
| API 호출 실패 | `FETCH_ERROR` 디스패치 | 오류 메시지 표시 |
| 시작일 > 종료일 | 조회 버튼 비활성화 | "시작일이 종료일보다 늦을 수 없습니다." |
| 날짜 미입력 | 조회 버튼 비활성화 | — |
| 데이터 없음 | 빈 상태 표시 | 각 컴포넌트 빈 상태 메시지 |

---

## 테스트 전략

### 단위 테스트 (Vitest)

- `computeSummary`: 빈 배열, 음수 포함 케이스
- `computeAgencySummaries`: 그룹핑 정확성
- `sortAgencies`: 정렬 방향 전환
- `computeWeeklySummaries`: ISO 주차 계산 정확성

### 속성 기반 테스트 (fast-check)

각 속성 기반 테스트는 설계 문서의 속성을 참조하는 주석을 포함해야 한다:

```
// Feature: order-dashboard, Property {번호}: {속성 설명}
```

| 테스트 | 대상 함수 | 설계 속성 |
|--------|-----------|-----------|
| 집계 정확성 | `computeSummary` | Property 1 |
| 대리점 집계 완전성 | `computeAgencySummaries` | Property 2 |
| 내림차순 정렬 | `sortAgencies` | Property 3 |
| 정렬 토글 라운드트립 | `toggleSort` | Property 4 |
| 주차 집계 완전성 | `computeWeeklySummaries` | Property 5 |
