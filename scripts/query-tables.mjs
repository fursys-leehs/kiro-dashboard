import sql from 'mssql';

const pool = await sql.connect({
  server: '192.9.201.23',
  port: 1672,
  database: 'fgdw',
  user: 'hyunsung_lee',
  password: 'Fursys!@3',
  options: { trustServerCertificate: true, enableArithAbort: true },
  requestTimeout: 60000,
});

const result = await pool.request().query(`
  SELECT TABLE_SCHEMA, TABLE_NAME
  FROM INFORMATION_SCHEMA.TABLES
  WHERE TABLE_TYPE = 'BASE TABLE'
    AND (TABLE_NAME LIKE '%수주%' OR TABLE_NAME LIKE '%OOR%')
  ORDER BY TABLE_SCHEMA, TABLE_NAME
`);

console.log(JSON.stringify(result.recordset, null, 2));
await pool.close();
