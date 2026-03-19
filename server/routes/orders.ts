import { Router, Request, Response } from 'express';
import sql from 'mssql';
import { getPool } from '../db';

const router = Router();

const COMPANY_TABLE: Record<string, string> = {
  fursys: '[fursys].[DM_ERP_퍼시스_수주건별매출현황_OOR0050_M01]',
  iloom:  '[iloom].[DM_ERP_일룸_수주건별매출현황_OOR0050_M01]',
  sidiz:  '[sidiz].[DM_ERP_시디즈_수주건별매출현황_OOR0050_M01]',
};

// 전체 조회 시 UNION ALL로 합산
const ALL_TABLES_UNION = Object.values(COMPANY_TABLE)
  .map(t => `SELECT [회사], [브랜드], [실적대리점], [수주번호], [수주금액], [주문일자], [시도], [시군구] FROM ${t} WHERE [구분] = '수주' AND [수주특성] = '(일반)'`)
  .join('\nUNION ALL\n');

router.get('/', async (req: Request, res: Response) => {
  const { startDate, endDate, company, brand } = req.query;

  if (!startDate || !endDate) {
    res.status(400).json({ error: 'startDate와 endDate 파라미터가 필요합니다.' });
    return;
  }

  try {
    const pool = await getPool();
    const request = pool.request()
      .input('startDate', sql.VarChar, String(startDate))
      .input('endDate', sql.VarChar, String(endDate));

    let whereExtra = '';
    if (brand) {
      request.input('brand', sql.NVarChar, String(brand));
      whereExtra += ' AND [브랜드] = @brand';
    }

    // 법인 선택 시 해당 테이블만, 전체 선택 시 UNION ALL
    const companyKey = company ? String(company) : '';
    const fromClause = companyKey && COMPANY_TABLE[companyKey]
      ? `FROM ${COMPANY_TABLE[companyKey]} WHERE [구분] = '수주' AND [수주특성] = '(일반)'`
      : `FROM (\n${ALL_TABLES_UNION}\n) AS _all WHERE 1=1`;

    const queryStr = `
      SELECT [회사], [브랜드], [실적대리점], [수주번호],
             SUM([수주금액]) AS [수주금액],
             MIN([주문일자]) AS [주문일자],
             [시도], [시군구]
      ${fromClause}
        AND [주문일자] >= @startDate
        AND [주문일자] <= @endDate
        ${whereExtra}
      GROUP BY [회사], [브랜드], [실적대리점], [수주번호], [시도], [시군구]
    `;
    console.log('[SQL]', queryStr.replace(/\s+/g, ' ').trim());

    const result = await request.query(queryStr);
    res.json({ records: result.recordset });
  } catch (err) {
    console.error('[DB 오류]', err);
    res.status(500).json({ error: 'DB 조회 중 오류가 발생했습니다.' });
  }
});

export default router;
