import { Router, Request, Response } from 'express';
import { getPool } from '../db';

const router = Router();

// 회사 목록
router.get('/companies', async (_req: Request, res: Response) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT DISTINCT TOP 100 [회사]
      FROM [iloom].[DM_ERP_일룸_수주건별매출현황_OOR0050_M01]
      WHERE [구분] = '수주' AND [수주특성] = '(일반)' AND [회사] IS NOT NULL
      ORDER BY [회사]
    `);
    res.json({ companies: result.recordset.map((r: { 회사: string }) => r['회사']) });
  } catch (err) {
    console.error('[DB 오류]', err);
    res.status(500).json({ error: '회사 목록 조회 실패' });
  }
});

// 브랜드 목록 (회사 선택 시 해당 회사의 브랜드만)
router.get('/brands', async (req: Request, res: Response) => {
  const { company } = req.query;
  try {
    const pool = await getPool();
    const request = pool.request();
    let query = `
      SELECT DISTINCT TOP 100 [브랜드]
      FROM [iloom].[DM_ERP_일룸_수주건별매출현황_OOR0050_M01]
      WHERE [구분] = '수주' AND [수주특성] = '(일반)' AND [브랜드] IS NOT NULL
    `;
    if (company) {
      request.input('company', company as string);
      query += ` AND [회사] = @company`;
    }
    query += ` ORDER BY [브랜드]`;
    const result = await request.query(query);
    res.json({ brands: result.recordset.map((r: { 브랜드: string }) => r['브랜드']) });
  } catch (err) {
    console.error('[DB 오류]', err);
    res.status(500).json({ error: '브랜드 목록 조회 실패' });
  }
});

export default router;
