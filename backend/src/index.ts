import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import apiRoutes from './routes/apiRoutes';
import { isMysqlReady } from './services/dataStore';
import { startDailyScheduler } from './services/schedulerService';

const app = express();
app.use(cors({ origin: env.clientOrigin || true }));
app.use(express.json({ limit: '15mb' }));
app.use('/uploads', express.static(env.uploadDir));

app.get('/api/health', async (_req, res) => {
  const mysqlConnected = await isMysqlReady();
  res.json({
    status: 'ok',
    platform: 'construction-wall-tracker-mobile-backend',
    storageMode: mysqlConnected ? 'MYSQL_8' : 'ISOLATED_MEMORY_STORE',
  });
});

app.use('/api', apiRoutes);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(400).json({ error: err.message || 'Unexpected server error.' });
});

app.listen(env.port, async () => {
  await isMysqlReady();
  startDailyScheduler();
  console.log(`Construction Mobile Backend running on http://localhost:${env.port}`);
});
