# 구현 계획: 수주 현황 대시보드 (DB 연동)

## 개요

기존 CSV 업로드 방식을 제거하고, Node.js Express 백엔드를 통해 MSSQL DB에서 직접 데이터를 조회하는 방식으로 전환한다.

## 태스크

- [ ] 1. 백엔드 서버 설정
  - [ ] 1.1 `server/` 디렉토리 생성 및 패키지 설정
    - `mssql`, `express`, `dotenv`, `cors` 패키지 설치
    - `tsx` (TypeScript 실행) 또는 `ts-node` 설치
    - `package.json`에 `"server": "tsx server/index.ts"` 스크립트 추가
    - _Requirements: 1.6_

  - [ ] 1.2 `.env` 파일 생성
    - `DB_HOST=192.9.201.23`, `DB_PORT=1672`, `DB_NAME=fgdw`
    - `DB_USER=hyunsung_lee`, `DB_PASSWORD=Fursys!@3`
    - `PORT=3001`
    - `.gitignore`에 `.env` 추가
    - _Requirements: 1.6_

  - [ ] 1.3 `server/db.ts` 구현
    - `mssql` ConnectionPool 설정 및 export
    - `trustServerCertificate: true` 옵션 포함
    - _Requirements: 1.6_

  - [ ] 1.4 `server/index.ts` 구현
    - `dotenv` 로드, 필수 환경 변수 검증
    - DB 연결 테스트 — 실패 시 오류 메시지 출력 후 `process.exit(1)`
    - Express 앱 생성, CORS 설정, 라우트 등록
    - _Requirements: 1.6, 1.7_

  - [ ] 1.5 `server/routes/orders.ts` 구현
    - `GET /api/orders?startDate=&endDate=` 엔드포인트
    - 파라미터 유효성 검사 (누락 시 400 반환)
    - 파라미터 바인딩으로 SQL Injection 방지
    - 쿼리 실행 후 JSON 응답 반환
    - _Requirements: 1.1, 1.5_

- [ ] 2. 프론트엔드 상태 관리 변경
  - [ ] 2.1 `src/store/dashboardReducer.ts` 수정
    - 기존 `SET_RECORDS` / `SET_FILTER` 액션 제거
    - `FETCH_START`, `FETCH_SUCCESS`, `FETCH_ERROR` 액션으로 교체
    - `isLoading: boolean`, `error: string | null` 상태 추가
    - `filter` 상태 제거 (DB 쿼리가 기간 필터 담당)
    - _Requirements: 1.2, 1.3, 1.4_

  - [ ] 2.2 `src/store/DashboardContext.tsx` 수정
    - 변경된 상태 구조 반영
    - _Requirements: 1.2, 1.3_

- [ ] 3. useDBLoader 훅 구현
  - `src/hooks/useDBLoader.ts` 생성
  - `load(startDate: string, endDate: string)` 함수 구현
  - `FETCH_START` → API 호출 → `FETCH_SUCCESS` 또는 `FETCH_ERROR` 디스패치
  - API 응답의 `주문일자`를 `new Date()`로 변환, `수주금액`을 `Number()`로 변환
  - _Requirements: 1.1, 1.4, 1.5_

- [ ] 4. CSV 업로드 관련 코드 제거
  - `src/components/CSV_Uploader.tsx` 삭제
  - `src/hooks/useCSVParser.ts` 삭제
  - `src/utils/parseCSV.ts` 삭제
  - `src/utils/__tests__/parseCSV.test.ts` 삭제
  - `src/App.tsx`에서 CSV_Uploader import 및 사용 제거
  - `papaparse`, `@types/papaparse` 패키지 제거
  - _Requirements: (CSV 업로드 요구사항 제거)_

- [ ] 5. Date_Filter 컴포넌트 수정
  - 날짜 변경 즉시 필터 적용 로직 제거
  - "조회" 버튼 추가
  - 버튼 클릭 시 `useDBLoader.load()` 호출
  - 시작일 또는 종료일 미입력 시 버튼 비활성화
  - 시작일 > 종료일 시 버튼 비활성화 + 오류 메시지 표시
  - _Requirements: 3.1, 3.2, 3.4, 3.5_

- [ ] 6. Loading_Bar 컴포넌트 구현
  - `src/components/Loading_Bar.tsx` 생성
  - `isLoading` 상태가 true일 때 상단 진행 바 표시
  - CSS 애니메이션으로 구현
  - _Requirements: 1.4_

- [ ] 7. App.tsx 및 useDashboardData 수정
  - [ ] 7.1 `src/hooks/useDashboardData.ts` 수정
    - `filterByDate` 호출 제거 (DB 쿼리가 기간 필터 담당)
    - `records` 전체를 집계 대상으로 사용
    - `weeklySummaries`, `regionSummaries` 유지
    - _Requirements: 2.1, 2.2, 2.3_

  - [ ] 7.2 `src/App.tsx` 수정
    - `CSV_Uploader` 제거
    - `Loading_Bar` 추가
    - `error` 상태 표시 영역 추가
    - _Requirements: 1.4, 1.5_

- [ ] 8. Vite 프록시 설정
  - `vite.config.ts`에 `/api` → `http://localhost:3001` 프록시 추가
  - 개발 환경에서 CORS 없이 API 호출 가능하도록 설정
  - _Requirements: 1.1_

- [ ] 9. 체크포인트 - 전체 동작 확인
  - 백엔드 서버 실행 후 DB 연결 확인
  - 프론트엔드에서 기간 설정 후 조회 버튼 클릭 시 데이터 로드 확인
  - 로딩 바 표시 확인
  - 오류 메시지 표시 확인

## 참고

- 백엔드와 프론트엔드를 동시에 실행해야 한다: `npm run server` + `npm run dev`
- `.env` 파일은 절대 git에 커밋하지 않는다.
- 기존 집계 유틸 함수(`computeSummary`, `computeAgencySummaries` 등)는 변경 없이 유지한다.
- 기존 차트/지도 컴포넌트(`Agency_Chart`, `Trend_Chart`, `Region_Map`)는 변경 없이 유지한다.
