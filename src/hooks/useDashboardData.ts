import { useMemo } from 'react';
import { useDashboardContext } from '../store/DashboardContext';
import { computeSummary } from '../utils/computeSummary';
import { computeAgencySummaries } from '../utils/computeAgencySummaries';
import { computeWeeklySummaries } from '../utils/computeWeeklySummaries';
import { computeRegionSummaries } from '../utils/computeRegionSummaries';
import { sortAgencies } from '../utils/sortAgencies';
import { DashboardSummary, AgencySummary, WeeklySummary, RegionSummary, SortState } from '../types';

interface UseDashboardDataReturn {
  summary: DashboardSummary;
  agencySummaries: AgencySummary[];
  topAgencies: AgencySummary[];
  weeklySummaries: WeeklySummary[];
  regionSummaries: RegionSummary[];
}

export function useDashboardData(sortState: SortState): UseDashboardDataReturn {
  const { state } = useDashboardContext();
  const { records } = state;

  const summary = useMemo(() => computeSummary(records), [records]);

  const agencySummaries = useMemo(
    () => sortAgencies(computeAgencySummaries(records), sortState.column, sortState.direction),
    [records, sortState.column, sortState.direction]
  );

  const topAgencies = useMemo(
    () => sortAgencies(computeAgencySummaries(records), '수주금액합계', 'desc').slice(0, 10),
    [records]
  );

  const weeklySummaries = useMemo(() => computeWeeklySummaries(records), [records]);
  const regionSummaries = useMemo(() => computeRegionSummaries(records), [records]);

  return { summary, agencySummaries, topAgencies, weeklySummaries, regionSummaries };
}
