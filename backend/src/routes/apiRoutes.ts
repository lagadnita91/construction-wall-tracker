import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { env } from '../config/env';
import { authenticateJWT, authorizeRole, verifySiteAccess } from '../middleware/authMiddleware';
import {
  createDrawing,
  createProgress,
  createSite,
  createSupervisor,
  createWall,
  createWorker,
  getAdminDashboard,
  getAttendance,
  getDailyReport,
  getDrawingWalls,
  listDrawings,
  listProgress,
  listSites,
  listSupervisors,
  listWorkers,
  login,
  previewProgress,
  saveAttendance,
  sendWhatsAppReport,
  triggerDailyLinks,
} from '../controllers/apiController';

const router = Router();

if (!fs.existsSync(env.uploadDir)) {
  fs.mkdirSync(env.uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.uploadDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({ storage, limits: { fileSize: 25 * 1024 * 1024 } });

router.post('/auth/login', login);
router.get('/dashboard/admin', authenticateJWT, authorizeRole('ADMIN'), getAdminDashboard);

router.get('/sites', authenticateJWT, listSites);
router.post('/sites', authenticateJWT, authorizeRole('ADMIN'), createSite);

router.get('/users/supervisors', authenticateJWT, authorizeRole('ADMIN'), listSupervisors);
router.post('/users/supervisors', authenticateJWT, authorizeRole('ADMIN'), createSupervisor);

router.get('/sites/:siteId/workers', authenticateJWT, verifySiteAccess, listWorkers);
router.post('/sites/:siteId/workers', authenticateJWT, verifySiteAccess, createWorker);

router.get('/sites/:siteId/drawings', authenticateJWT, verifySiteAccess, listDrawings);
router.post('/sites/:siteId/drawings', authenticateJWT, authorizeRole('ADMIN'), verifySiteAccess, upload.single('file'), createDrawing);

router.get('/sites/:siteId/drawings/:drawingId/walls', authenticateJWT, verifySiteAccess, getDrawingWalls);
router.post('/sites/:siteId/drawings/:drawingId/walls', authenticateJWT, authorizeRole('ADMIN'), verifySiteAccess, createWall);

router.post('/sites/:siteId/progress/preview', authenticateJWT, verifySiteAccess, previewProgress);
router.get('/sites/:siteId/progress', authenticateJWT, verifySiteAccess, listProgress);
router.post('/sites/:siteId/progress', authenticateJWT, verifySiteAccess, createProgress);

router.get('/sites/:siteId/attendance', authenticateJWT, verifySiteAccess, getAttendance);
router.post('/sites/:siteId/attendance', authenticateJWT, verifySiteAccess, saveAttendance);

router.get('/sites/:siteId/reports/daily', authenticateJWT, verifySiteAccess, getDailyReport);
router.post('/sites/:siteId/reports/whatsapp', authenticateJWT, verifySiteAccess, sendWhatsAppReport);

router.post('/scheduler/trigger-daily-links', authenticateJWT, authorizeRole('ADMIN'), triggerDailyLinks);

export default router;
