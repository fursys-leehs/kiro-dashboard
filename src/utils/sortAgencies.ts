import { AgencySummary, SortState, SortDirection } from '../types';

export function sortAgencies(
  summaries: AgencySummary[],
  column: keyof AgencySummary,
  direction: SortDirection
): AgencySummary[] {
  return summaries.slice().sort((a, b) => {
    const aVal = a[column];
    const bVal = b[column];

    let cmp: number;
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      cmp = aVal.localeCompare(bVal);
    } else {
      cmp = (aVal as number) - (bVal as number);
    }

    return direction === 'asc' ? cmp : -cmp;
  });
}

export function toggleSort(
  column: keyof AgencySummary,
  current: SortState
): SortState {
  if (column === current.column) {
    return { column, direction: current.direction === 'asc' ? 'desc' : 'asc' };
  }
  return { column, direction: 'desc' };
}
