
import express from 'express';
import cors from 'cors';

import { env } from './config/env';
import apiRoutes from './routes/apiRoutes';
import authRoutes from './routes/authRoutes';
import siteRoutes from './routes/siteRoutes';

import { isMysqlReady } from './services/dataStore';
import { startDailyScheduler } from './services/schedulerService';

const app = express();

// =====================================
// BASIC MIDDLEWARE
// =====================================

app.use(cors({ origin: env.clientOrigin || true }));

app.use(express.json({ limit: '15mb' }));

app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(env.uploadDir));

// =====================================
// API REQUEST LOGGER
// =====================================

app.use((req, res, next) => {
  const startTime = Date.now();

  console.log('\n====================================');
  console.log(`[REQUEST] ${req.method} ${req.originalUrl}`);
  console.log(`[TIME] ${new Date().toLocaleString()}`);

  res.on('finish', () => {
    const duration = Date.now() - startTime;

    console.log(
      `[RESPONSE] ${req.method} ${req.originalUrl}`
    );

    console.log(`[STATUS] ${res.statusCode}`);
    console.log(`[DURATION] ${duration} ms`);
    console.log('====================================\n');
  });

  next();
});

// =====================================
// HEALTH CHECK
// =====================================

app.get('/api/health', async (_req, res) => {
  try {
    const mysqlConnected = await isMysqlReady();

    res.status(200).json({
      success: true,
      status: 'ok',
      platform: 'construction-wall-tracker-mobile-backend',
      storageMode: mysqlConnected
        ? 'MYSQL_8'
        : 'ISOLATED_MEMORY_STORE',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[HEALTH CHECK ERROR]', error);

    res.status(500).json({
      success: false,
      status: 'error',
      message: 'Health check failed.',
    });
  }
});

// =====================================
// AUTHENTICATION ROUTES
// =====================================

app.use('/api/auth', authRoutes);

// =====================================
// SITE MANAGEMENT ROUTES
// =====================================

app.use('/api/sites', siteRoutes);

// =====================================
// OTHER API ROUTES
// =====================================

app.use('/api', apiRoutes);

// =====================================
// 404 HANDLER
// =====================================

app.use((req, res) => {
  console.error(
    `[404 NOT FOUND] ${req.method} ${req.originalUrl}`
  );

  res.status(404).json({
    success: false,
    error: 'API endpoint not found.',
    path: req.originalUrl,
  });
});

// =====================================
// GLOBAL ERROR HANDLER
// =====================================

app.use((
  err: any,
  req: express.Request,
  res: express.Response,
  _next: express.NextFunction
) => {
  console.error('\n========== BACKEND ERROR ==========');
  console.error('Method:', req.method);
  console.error('URL:', req.originalUrl);
  console.error('Message:', err.message);
  console.error('Stack:', err.stack);
  console.error('===================================\n');

  if (res.headersSent) {
    return;
  }

  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error.',
  });
});

// =====================================
// START SERVER
// =====================================

async function startServer() {
  try {
    const mysqlConnected = await isMysqlReady();

    if (!mysqlConnected) {
      console.error('[DATABASE ERROR] MySQL connection failed.');
    } else {
      console.log('[DB] Connected to MySQL 8 database.');
    }

    app.listen(env.port, () => {
      console.log('\n====================================');
      console.log('CONSTRUCTION TRACKER BACKEND STARTED');
      console.log(`Server: http://localhost:${env.port}`);
      console.log(`Health: http://localhost:${env.port}/api/health`);
      console.log('====================================\n');
    });

    startDailyScheduler();

  } catch (error) {
    console.error('[SERVER START ERROR]', error);
    process.exit(1);
  }
}

startServer();
