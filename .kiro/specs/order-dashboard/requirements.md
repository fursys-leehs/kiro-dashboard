# 요구사항 문서

## 소개

수주 현황 대시보드는 MSSQL DB에서 수주 데이터를 조회하여 시각화하는 React + TypeScript 웹 애플리케이션이다.
사용자는 총 수주건수·금액 등 핵심 지표를 한눈에 확인하고, 대리점별 분석 및 기간 필터를 통해 수주 현황을 파악할 수 있다.

## 용어 정의

- **Dashboard**: 수주 현황을 시각화하는 메인 웹 페이지
- **DB_Loader**: 기간 필터 조건을 받아 MSSQL DB에서 수주 데이터를 조회하고 Dashboard에 전달하는 레이어
- **Data_Store**: 조회된 수주 데이터를 메모리에 보관하는 상태 관리 레이어
- **Date_Filter**: 주문일자 기준으로 DB 조회 기간을 설정하는 필터 컴포넌트
- **Summary_Panel**: 핵심 지표(총 수주건수, 총 수주금액, 평균 수주금액)를 표시하는 컴포넌트
- **Agency_Ranking**: 수주금액 기준 상위 10개 대리점을 표시하는 컴포넌트
- **Agency_Table**: 전체 대리점별 수주금액·건수·평균금액을 표시하는 테이블 컴포넌트
- **수주 레코드**: DB 조회 결과 1행에 해당하는 단일 수주 데이터. 수주금액이 음수인 경우 취소/반품을 의미한다.

---

## 아키텍처 개요

브라우저(React SPA)는 직접 MSSQL에 접속할 수 없으므로, Node.js Express 백엔드 서버를 통해 DB를 조회한다.

```
브라우저 (React SPA)
    ↕ HTTP API
Node.js Express 서버 (백엔드)
    ↕ mssql 드라이버
MSSQL DB (192.9.201.23:1672)
```

- 백엔드 서버는 `.env` 파일에서 DB 연결 정보를 읽는다.
- `.env` 파일이 없거나 DB 연결에 실패하면 오류 메시지를 출력하고 서버를 종료한다.
- 프론트엔드는 백엔드 API를 호출하여 수주 데이터를 받아 렌더링한다.

---

## 데이터 구조

### DB 조회 컬럼 정의

| 컬럼명 | 타입 | 설명 |
|--------|------|------|
| 실적대리점 | string | 대리점 분석의 기준 키 |
| 수주금액 | number | 양수: 수주, 음수: 취소/반품 |
| 주문일자 | datetime | 형식: `YYYY-MM-DD HH:mm:ss.SSS` |
| 회사 | string | 현재 UI에서 미사용 |
| 브랜드 | string | 현재 UI에서 미사용 |
| 수주번호 | string | 현재 UI에서 미사용 |
| 시도 | string | 지역 지도 표시에 사용 |
| 시군구 | string | 지역 지도 표시에 사용. 빈 문자열 허용 |

### DB 조회 쿼리

```sql
SELECT [회사], [브랜드], [실적대리점], [수주번호],
       SUM([수주금액]) AS [수주금액],
       MIN([주문일자]) AS [주문일자],
       [시도], [시군구]
FROM [iloom].[DM_ERP_일룸_수주건별매출현황_OOR0050_M01]
WHERE [구분] = '수주'
  AND [수주특성] = '(일반)'
  AND [주문일자] >= '{{조회 시작 일자}}'
  AND [주문일자] <= '{{조회 종료 일자}}'
  AND [브랜드] = '데스커'
GROUP BY [회사], [브랜드], [실적대리점], [수주번호], [시도], [시군구]
```

- `{{조회 시작 일자}}`와 `{{조회 종료 일자}}`는 Date_Filter에서 설정한 기간으로 대체된다.

### 타입 정의

```typescript
// 수주 레코드 (DB 조회 결과 1행)
interface OrderRecord {
  실적대리점: string;
  수주금액: number;      // 음수 허용 (취소/반품)
  주문일자: Date;
  회사: string;
  브랜드: string;
  수주번호: string;
  시도: string;
  시군구: string;
}

// 대리점별 집계 결과
interface AgencySummary {
  대리점명: string;        // 실적대리점 값
  수주금액합계: number;    // 음수 포함 합산 (취소/반품 차감 반영)
  수주건수: number;        // 취소/반품 포함 전체 레코드 수
  평균수주금액: number;    // 수주금액합계 ÷ 수주건수, 소수점 이하 반올림
}

// 대시보드 전체 요약 지표
interface DashboardSummary {
  총수주건수: number;      // 취소/반품 포함 전체 건수
  총수주금액: number;      // 음수 포함 합산
  평균수주금액: number;    // 총수주금액 ÷ 총수주건수, 소수점 이하 반올림
}

// 기간 필터 상태
interface DateFilter {
  시작일: Date | null;
  종료일: Date | null;
}
```

### 음수(취소/반품) 처리 규칙

- 수주금액이 음수인 레코드는 취소 또는 반품으로 간주한다.
- 취소/반품 레코드는 건수 집계에 포함한다.
- 취소/반품 레코드는 금액 합산 시 차감(음수 그대로 합산)한다.

---

## 요구사항

### 요구사항 1: DB 연동 데이터 조회

**사용자 스토리:** 사용자로서, 기간을 설정하면 DB에서 해당 기간의 수주 데이터를 자동으로 조회하고 싶다. 그래야 최신 수주 현황을 별도 파일 없이 바로 확인할 수 있다.

#### 인수 기준

1. WHEN 사용자가 시작일과 종료일을 설정하고 조회를 요청하면, THE DB_Loader SHALL 백엔드 API를 통해 해당 기간의 수주 데이터를 MSSQL DB에서 조회한다.
2. WHEN DB 조회가 완료되면, THE Data_Store SHALL 기존 데이터를 새 데이터로 완전히 대체한다.
3. WHEN DB 조회가 완료되면, THE Dashboard SHALL 모든 지표와 분석을 새 데이터 기준으로 즉시 갱신한다.
4. WHILE DB 데이터를 로딩 중인 상태에서, THE Dashboard SHALL 로딩 인디케이터를 표시한다.
5. IF DB 연결에 실패하거나 조회 오류가 발생하면, THEN THE Dashboard SHALL 사용자에게 오류 메시지를 표시한다.
6. THE 백엔드 서버 SHALL `.env` 파일에서 DB 연결 정보(호스트, 포트, DB명, 계정, 비밀번호)를 읽는다.
7. IF `.env` 파일이 없거나 DB 연결에 실패하면, THEN THE 백엔드 서버 SHALL 오류 메시지를 출력하고 종료한다.

#### 기술 사항
- 백엔드: Node.js + Express
- DB 드라이버: `mssql` 패키지
- DB 연결 정보 관리: `.env` 파일 (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`)
- DB 주소: `192.9.201.23:1672`
- DB 이름: `fgdw`
- API 엔드포인트: `GET /api/orders?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD`

---

### 요구사항 2: 핵심 지표 요약

**사용자 스토리:** 사용자로서, 총 수주건수·총 수주금액·평균 수주금액을 한눈에 보고 싶다. 그래야 전체 수주 현황을 빠르게 파악할 수 있다.

#### 인수 기준

1. WHILE 데이터가 로드된 상태에서, THE Summary_Panel SHALL 총 수주건수를 표시한다.
2. WHILE 데이터가 로드된 상태에서, THE Summary_Panel SHALL 총 수주금액을 표시한다.
3. WHILE 데이터가 로드된 상태에서, THE Summary_Panel SHALL 평균 수주금액을 표시한다 (총 수주금액 ÷ 총 수주건수, 소수점 이하 반올림).
4. WHEN Date_Filter 조건이 변경되면, THE Summary_Panel SHALL 새로 조회된 데이터 기준으로 모든 지표를 재계산하여 표시한다.
5. WHILE 데이터가 없는 상태에서, THE Summary_Panel SHALL 각 지표를 0으로 표시한다.

---

### 요구사항 3: 기간 필터 및 조회

**사용자 스토리:** 사용자로서, 주문일자 기준으로 조회 기간을 설정하고 싶다. 그래야 특정 기간의 수주 현황만 분석할 수 있다.

#### 인수 기준

1. THE Date_Filter SHALL 시작일과 종료일을 입력할 수 있는 UI를 제공한다.
2. THE Date_Filter SHALL 조회 버튼을 제공하며, 버튼 클릭 시 설정된 기간으로 DB 조회를 실행한다.
3. WHEN 조회가 완료되면, THE Dashboard SHALL Summary_Panel, Agency_Ranking, Agency_Table, Agency_Chart, Trend_Chart, Region_Map 모두를 새 데이터 기준으로 갱신한다.
4. IF 시작일이 종료일보다 늦은 경우, THEN THE Date_Filter SHALL 사용자에게 유효하지 않은 기간임을 알리고 조회를 실행하지 않는다.
5. WHILE 기간이 설정되지 않은 상태에서, THE Date_Filter SHALL 조회 버튼을 비활성화한다.

---

### 요구사항 4: 대리점별 수주 랭킹

**사용자 스토리:** 사용자로서, 수주금액 기준 상위 10개 대리점을 보고 싶다. 그래야 주요 거래처를 빠르게 파악할 수 있다.

#### 인수 기준

1. WHILE 데이터가 로드된 상태에서, THE Agency_Ranking SHALL 수주금액 합계 기준으로 내림차순 정렬된 상위 10개 대리점을 표시한다.
2. THE Agency_Ranking SHALL 각 대리점의 순위, 대리점명, 수주금액 합계를 표시한다.
3. WHEN 새 데이터가 조회되면, THE Agency_Ranking SHALL 새 데이터 기준으로 랭킹을 재계산한다.
4. IF 전체 대리점 수가 10개 미만인 경우, THEN THE Agency_Ranking SHALL 존재하는 대리점 수만큼만 표시한다.
5. WHILE 데이터가 없는 상태에서, THE Agency_Ranking SHALL 빈 상태 메시지를 표시한다.

---

### 요구사항 5: 대리점별 수주 테이블

**사용자 스토리:** 사용자로서, 전체 대리점의 수주금액·건수·평균금액을 테이블로 보고 싶다. 그래야 모든 거래처의 상세 현황을 비교할 수 있다.

#### 인수 기준

1. WHILE 데이터가 로드된 상태에서, THE Agency_Table SHALL 전체 대리점별 수주금액 합계, 수주건수, 평균 수주금액을 행으로 표시한다.
2. THE Agency_Table SHALL 기본적으로 수주금액 합계 기준 내림차순으로 정렬된다.
3. WHEN 사용자가 컬럼 헤더를 클릭하면, THE Agency_Table SHALL 해당 컬럼 기준으로 오름차순/내림차순 정렬을 전환한다.
4. WHEN 새 데이터가 조회되면, THE Agency_Table SHALL 새 데이터 기준으로 테이블을 재계산한다.
5. WHILE 데이터가 없는 상태에서, THE Agency_Table SHALL 빈 상태 메시지를 표시한다.

---

### 요구사항 6: 대리점별 수주 비교 차트

**사용자 스토리:** 사용자로서, 대리점별 수주 건수와 금액을 차트로 비교하고 싶다. 그래야 대리점 간 실적 차이를 시각적으로 파악할 수 있다.

#### 인수 기준

1. WHILE 데이터가 로드된 상태에서, THE Agency_Chart SHALL 대리점별 수주금액합계와 수주건수를 이중 축(dual-axis) 막대 차트로 표시한다.
2. THE Agency_Chart SHALL 수주금액합계 기준 상위 10개 대리점만 표시한다.
3. THE Agency_Chart SHALL 수주금액합계는 왼쪽 Y축(막대), 수주건수는 오른쪽 Y축(선 또는 보조 막대)으로 표시한다.
4. WHEN 새 데이터가 조회되면, THE Agency_Chart SHALL 새 데이터 기준으로 차트를 재계산한다.
5. WHILE 데이터가 없는 상태에서, THE Agency_Chart SHALL 빈 상태 메시지를 표시한다.

---

### 요구사항 7: 주차별 수주 트렌드 차트

**사용자 스토리:** 사용자로서, 주차별 수주금액과 건수의 추이를 차트로 보고 싶다. 그래야 수주 트렌드와 주기적 패턴을 파악할 수 있다.

#### 인수 기준

1. WHILE 데이터가 로드된 상태에서, THE Trend_Chart SHALL 주문일자를 ISO 주차(월요일 기준) 단위로 집계하여 꺾은선 차트로 표시한다.
2. THE Trend_Chart SHALL 주차별 수주금액합계와 수주건수를 이중 축으로 표시한다.
3. THE Trend_Chart SHALL X축에 주차 레이블(예: `2026-W01`)을 표시한다.
4. WHEN 새 데이터가 조회되면, THE Trend_Chart SHALL 새 데이터 기준으로 트렌드를 재계산한다.
5. WHILE 데이터가 없는 상태에서, THE Trend_Chart SHALL 빈 상태 메시지를 표시한다.
6. FOR ALL 유효한 레코드 목록에 대해, 주차별 집계 결과의 수주건수 합계는 전체 레코드 수와 동일해야 한다 (집계 완전성).

---

### 요구사항 8: 지역별 수주 지도

**사용자 스토리:** 사용자로서, 배송 지역별 수주금액을 지도에서 확인하고 싶다. 그래야 지역별 수주 분포를 직관적으로 파악할 수 있다.

#### 인수 기준

1. WHILE 데이터가 로드된 상태에서, THE Region_Map SHALL Leaflet.js를 사용하여 대한민국 지도를 표시한다.
2. THE Region_Map SHALL 시군구 단위로 수주금액합계와 수주건수를 집계하여 원형 마커(CircleMarker)로 지도에 표시한다.
3. THE Region_Map SHALL 원형 마커의 반지름을 해당 시군구의 수주금액합계에 비례하여 설정한다 (최소 6px, 최대 40px).
4. WHEN 사용자가 마커를 클릭하거나 호버하면, THE Region_Map SHALL 해당 시군구명, 수주금액합계, 수주건수를 툴팁으로 표시한다.
5. WHEN 새 데이터가 조회되면, THE Region_Map SHALL 새 데이터 기준으로 마커를 재계산한다.
6. IF 시군구 값이 비어 있는 레코드는 지도 집계에서 제외한다.
7. WHILE 데이터가 없는 상태에서, THE Region_Map SHALL 빈 상태 메시지를 표시한다.

#### 기술 사항
- 라이브러리: `leaflet` + `react-leaflet`
- 기본 지도 중심: 대한민국 중심 좌표 (위도 36.5, 경도 127.5), 줌 레벨 7
- 시군구 좌표 매핑: 정적 좌표 데이터 사용
- 타일 레이어: OpenStreetMap
