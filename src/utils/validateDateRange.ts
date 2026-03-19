export function validateDateRange(시작일: Date | null, 종료일: Date | null): boolean {
  if (시작일 === null || 종료일 === null) {
    return true;
  }
  return 시작일.getTime() <= 종료일.getTime();
}
