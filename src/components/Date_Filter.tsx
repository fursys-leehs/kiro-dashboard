import { useState } from 'react';
import { useDBLoader } from '../hooks/useDBLoader';
import { useDashboardContext } from '../store/DashboardContext';

// key: DB 스키마명, value: 브랜드 목록
const COMPANY_BRANDS: Record<string, { label: string; brands: string[] }> = {
  fursys: { label: '퍼시스', brands: ['퍼시스'] },
  iloom:  { label: '일룸',   brands: ['일룸', '데스커', '슬로우베드'] },
  sidiz:  { label: '시디즈', brands: ['시디즈', '알로소'] },
};

export function Date_Filter() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [company, setCompany] = useState('');
  const [brand, setBrand] = useState('');

  const { load } = useDBLoader();
  const { state } = useDashboardContext();

  const companies = Object.entries(COMPANY_BRANDS);
  const brands = company ? COMPANY_BRANDS[company]?.brands ?? [] : Object.values(COMPANY_BRANDS).flatMap(v => v.brands);

  const handleCompanyChange = (val: string) => {
    setCompany(val);
    setBrand('');
  };

  const isInvalid = !!startDate && !!endDate && startDate > endDate;
  const isDisabled = !startDate || !endDate || isInvalid || state.isLoading;

  const handleQuery = () => {
    if (!isDisabled) load({ startDate, endDate, company: company || undefined, brand: brand || undefined });
  };

  return (
    <div className="date-filter">
      <label>
        시작일
        <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
      </label>
      <span className="date-sep">—</span>
      <label>
        종료일
        <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
      </label>
      <label>
        법인
        <select value={company} onChange={e => handleCompanyChange(e.target.value)}>
          <option value="">전체</option>
          {companies.map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <label>
        브랜드
        <select value={brand} onChange={e => setBrand(e.target.value)}>
          <option value="">전체</option>
          {brands.map(b => <option key={b} value={b}>{b}</option>)}
        </select>
      </label>
      <button onClick={handleQuery} disabled={isDisabled}>
        {state.isLoading ? '조회 중...' : '조회'}
      </button>
      {isInvalid && (
        <p className="error-message">시작일이 종료일보다 늦을 수 없습니다.</p>
      )}
    </div>
  );
}
