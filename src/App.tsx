import { useState } from 'react';
import { DashboardProvider } from './store/DashboardContext';
import { useDashboardContext } from './store/DashboardContext';
import { Date_Filter } from './components/Date_Filter';
import { Loading_Bar } from './components/Loading_Bar';
import { Summary_Panel } from './components/Summary_Panel';
import { Agency_Ranking } from './components/Agency_Ranking';
import { Agency_Table } from './components/Agency_Table';
import { Agency_Chart } from './components/Agency_Chart';
import { Trend_Chart } from './components/Trend_Chart';
import { Region_Map } from './components/Region_Map';
import { useDashboardData } from './hooks/useDashboardData';
import { SortState } from './types';

const DEFAULT_SORT: SortState = { column: '수주금액합계', direction: 'desc' };

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="sidebar-logo-icon">✦</span>
        <span className="sidebar-logo-text">수주 대시보드</span>
      </div>
      <nav className="sidebar-nav">
        <p className="sidebar-section-label">메뉴</p>
        <a className="sidebar-link active" href="#">
          <span className="sidebar-link-icon">▦</span> 개요
        </a>
        <a className="sidebar-link" href="#">
          <span className="sidebar-link-icon">↑↓</span> 대리점 분석
        </a>
        <a className="sidebar-link" href="#">
          <span className="sidebar-link-icon">☰</span> 수주 목록
        </a>
      </nav>
      <div className="sidebar-bottom">
        <p className="sidebar-section-label">설정</p>
        <a className="sidebar-link" href="#">
          <span className="sidebar-link-icon">⚙</span> 환경설정
        </a>
      </div>
    </aside>
  );
}

function Dashboard() {
  const [sortState, setSortState] = useState<SortState>(DEFAULT_SORT);
  const { state } = useDashboardContext();
  const { summary, agencySummaries, topAgencies, weeklySummaries, regionSummaries } = useDashboardData(sortState);

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Loading_Bar isLoading={state.isLoading} />
        <header className="topbar">
          <div className="topbar-title">
            <h1>대시보드</h1>
            <p className="topbar-subtitle">수주 현황을 한눈에 확인하세요.</p>
          </div>
          <div className="topbar-actions">
            <Date_Filter />
          </div>
        </header>
        {state.error && (
          <div className="error-banner" role="alert">{state.error}</div>
        )}
        <Summary_Panel summary={summary} />
        <section className="charts-row">
          <Agency_Chart agencies={agencySummaries} />
          <Trend_Chart weeklySummaries={weeklySummaries} />
        </section>
        <section className="map-row">
          <Region_Map regionSummaries={regionSummaries} />
        </section>
        <section className="analysis">
          <Agency_Ranking agencies={topAgencies} />
          <Agency_Table
            agencies={agencySummaries}
            sortState={sortState}
            onSortChange={setSortState}
          />
        </section>
      </div>
    </div>
  );
}

export function App() {
  return (
    <DashboardProvider>
      <Dashboard />
    </DashboardProvider>
  );
}
