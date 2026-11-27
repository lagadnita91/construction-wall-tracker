import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AuthPayload, UserRole } from '../models/types';
import { memoryStore } from '../services/dataStore';

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export function authenticateJWT(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication token required.' });
    return;
  }
  try {
    const decoded = jwt.verify(authHeader.slice(7), env.jwtSecret) as AuthPayload;
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

export function authorizeRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient role permissions.' });
      return;
    }
    next();
  };
}

export function verifySiteAccess(req: Request, res: Response, next: NextFunction): void {
  const user = req.user;
  if (!user) {
    res.status(401).json({ error: 'Unauthorized.' });
    return;
  }
  const siteId = Number(req.params.siteId);
  if (!siteId || Number.isNaN(siteId)) {
    res.status(400).json({ error: 'Valid siteId parameter is required.' });
    return;
  }
  if (user.role === 'ADMIN') {
    next();
    return;
  }
  const assignedIds = memoryStore.userSites
    .filter((us) => us.userId === user.userId)
    .map((us) => us.siteId);

  if (!assignedIds.includes(siteId)) {
    res.status(403).json({
      error: `Site Isolation Violation: You are not assigned to Site #${siteId}.`,
    });
    return;
  }
  next();
}
