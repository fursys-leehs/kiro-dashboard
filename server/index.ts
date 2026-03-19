import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { getPool } from './db';
import ordersRouter from './routes/orders';

const __dirname = path.dirname(fileURLToPath(import.meta.url));


const REQUIRED_ENV = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];

// 필수 환경 변수 검증
const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`[오류] .env 파일에 다음 항목이 없습니다: ${missing.join(', ')}`);
  console.error('프로젝트 루트에 .env 파일을 생성하고 DB 연결 정보를 입력하세요.');
  process.exit(1);
}

const PORT = Number(process.env.PORT) || 3001;

async function start() {
  // DB 연결 테스트
  try {
    console.log('[서버] DB 연결 중...');
    await getPool();
    console.log('[서버] DB 연결 성공');
  } catch (err) {
    console.error('[오류] DB 연결에 실패했습니다:', err);
    console.error('DB 연결 정보를 확인하세요. (호스트, 포트, 계정, 비밀번호)');
    process.exit(1);
  }

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api/orders', ordersRouter);

  // 프로덕션: 빌드된 정적 파일 서빙
  const distPath = path.join(__dirname, '../dist');
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });

  app.listen(PORT, () => {
    console.log(`[서버] http://localhost:${PORT} 에서 실행 중`);
  });
}

start();
