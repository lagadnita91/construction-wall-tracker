
import { Router } from 'express';

import {
  listSites,
  getSite,
  createSite,
  updateSite,
  deleteSite,
} from '../controllers/siteController';

import {
  authenticateJWT,
  authorizeRole,
} from '../middleware/authMiddleware';

const router = Router();

// Admin and Supervisor
router.get('/', authenticateJWT, listSites);
router.get('/:id', authenticateJWT, getSite);

// Admin only
router.post('/', authenticateJWT, authorizeRole('ADMIN'), createSite);
router.put('/:id', authenticateJWT, authorizeRole('ADMIN'), updateSite);
router.delete('/:id', authenticateJWT, authorizeRole('ADMIN'), deleteSite);

export default router;
