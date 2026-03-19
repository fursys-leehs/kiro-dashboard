import { OrderRecord } from '../types';

export interface DashboardState {
  records: OrderRecord[];
  isLoading: boolean;
  error: string | null;
}

export type DashboardAction =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: OrderRecord[] }
  | { type: 'FETCH_ERROR'; payload: string };

export const initialState: DashboardState = {
  records: [],
  isLoading: false,
  error: null,
};

export function dashboardReducer(
  state: DashboardState,
  action: DashboardAction
): DashboardState {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, isLoading: true, error: null };
    case 'FETCH_SUCCESS':
      return { records: action.payload, isLoading: false, error: null };
    case 'FETCH_ERROR':
      return { ...state, isLoading: false, error: action.payload };
    default:
      return state;
  }
}
