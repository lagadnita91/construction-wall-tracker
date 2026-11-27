import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import path from 'path';
import { env } from '../config/env';
import { memoryStore } from '../services/dataStore';
import { calculateWallProgress, MILESTONE_HEIGHT_MAP } from '../services/progressCalculationService';
import { dispatchWhatsAppReport, DailySummaryReportData } from '../services/whatsappService';
import { generateDailySupervisorLinks } from '../services/schedulerService';
import { AuthPayload, DrawingFileType, MilestoneLabel, WorkerType } from '../models/types';

export function buildDailyReportForSite(siteId: number, dateStr: string): DailySummaryReportData {
  const site = memoryStore.sites.find((s) => s.id === siteId);
  if (!site) throw new Error('Site not found.');

  const siteWorkers = memoryStore.workers.filter((w) => w.siteId === siteId && w.isActive);
  const siteAttendance = memoryStore.attendance.filter(
    (a) => a.siteId === siteId && a.attendanceDate === dateStr
  );

  const presentWorkerIds = new Set(
    siteAttendance.filter((a) => a.status === 'PRESENT').map((a) => a.workerId)
  );
  const absentCount = siteAttendance.filter((a) => a.status === 'ABSENT').length;

  const mistriPresent = siteWorkers.filter(
    (w) => w.workerType === 'MISTRI' && presentWorkerIds.has(w.id)
  ).length;
  const bigariPresent = siteWorkers.filter(
    (w) => w.workerType === 'BIGARI' && presentWorkerIds.has(w.id)
  ).length;
  const baiPresent = siteWorkers.filter(
    (w) => (w.workerType === 'BAI' || w.workerType === 'HELPER') && presentWorkerIds.has(w.id)
  ).length;

  const dayEntries = memoryStore.progressEntries.filter(
    (p) => p.siteId === siteId && p.entryDate === dateStr
  );

  const totalAreaSqft = dayEntries.reduce((sum, e) => sum + e.areaSqft, 0);
  const totalBrass = dayEntries.reduce((sum, e) => sum + e.brass, 0);
  const totalBricks = dayEntries.reduce((sum, e) => sum + e.estimatedBricks, 0);

  return {
    siteName: site.name,
    siteCode: site.code,
    date: dateStr,
    wallsCompletedCount: dayEntries.length,
    totalAreaSqft: Number(totalAreaSqft.toFixed(3)),
    totalBrass: Number(totalBrass.toFixed(4)),
    totalBricks,
    attendance: {
      present: presentWorkerIds.size,
      absent: absentCount,
      total: siteWorkers.length,
      mistriPresent,
      bigariPresent,
      baiPresent,
    },
    entries: dayEntries.map((e) => {
      const wall = memoryStore.walls.find((w) => w.id === e.wallId);
      const mistri = memoryStore.workers.find((w) => w.id === e.mistriId);
      const helper = e.helperId ? memoryStore.workers.find((w) => w.id === e.helperId) : null;
      return {
        wallCode: wall?.wallCode || `Wall#${e.wallId}`,
        mistriName: mistri?.name || 'Mistri',
        helperName: helper?.name || null,
        heightFt: e.completedHeightFt,
        areaSqft: e.areaSqft,
        brass: e.brass,
        bricks: e.estimatedBricks,
      };
    }),
  };
}

export function login(req: Request, res: Response): void {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }
  const user = memoryStore.users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.isActive
  );
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid credentials.' });
    return;
  }
  const assignedSiteIds =
    user.role === 'ADMIN'
      ? memoryStore.sites.map((s) => s.id)
      : memoryStore.userSites.filter((us) => us.userId === user.id).map((us) => us.siteId);

  const payload: AuthPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    assignedSiteIds,
  };
  const token = jwt.sign(payload, env.jwtSecret, { expiresIn: '24h' });
  res.json({ token, user: payload });
}

export function getAdminDashboard(req: Request, res: Response): void {
  const dateStr = (req.query.date as string) || new Date().toISOString().slice(0, 10);
  const activeSites = memoryStore.sites.filter((s) => s.status === 'ACTIVE');

  const siteBreakdown = memoryStore.sites.map((site) => {
    const workers = memoryStore.workers.filter((w) => w.siteId === site.id && w.isActive);
    const mistriList = workers.filter((w) => w.workerType === 'MISTRI');
    const bigariList = workers.filter((w) => w.workerType === 'BIGARI');
    const baiList = workers.filter((w) => w.workerType === 'BAI' || w.workerType === 'HELPER');
    const otherList = workers.filter((w) => w.workerType === 'OTHER');
    const report = buildDailyReportForSite(site.id, dateStr);
    const supervisors = memoryStore.userSites
      .filter((us) => us.siteId === site.id)
      .map((us) => memoryStore.users.find((u) => u.id === us.userId))
      .filter(Boolean)
      .map((u) => ({ id: u!.id, name: u!.name, email: u!.email }));

    return {
      site,
      supervisors,
      headcount: {
        total: workers.length,
        mistri: mistriList.length,
        bigari: bigariList.length,
        bai: baiList.length,
        other: otherList.length,
        workers,
      },
      dailySummary: report,
    };
  });

  const totals = siteBreakdown.reduce(
    (acc, item) => {
      acc.totalWorkers += item.headcount.total;
      acc.totalMistri += item.headcount.mistri;
      acc.totalBigari += item.headcount.bigari;
      acc.totalBai += item.headcount.bai;
      acc.totalAreaSqft += item.dailySummary.totalAreaSqft;
      acc.totalBrass += item.dailySummary.totalBrass;
      acc.totalBricks += item.dailySummary.totalBricks;
      acc.presentToday += item.dailySummary.attendance.present;
      return acc;
    },
    {
      totalWorkers: 0,
      totalMistri: 0,
      totalBigari: 0,
      totalBai: 0,
      totalAreaSqft: 0,
      totalBrass: 0,
      totalBricks: 0,
      presentToday: 0,
    }
  );

  res.json({
    date: dateStr,
    totalActiveSites: activeSites.length,
    totalSites: memoryStore.sites.length,
    totals: {
      ...totals,
      totalAreaSqft: Number(totals.totalAreaSqft.toFixed(2)),
      totalBrass: Number(totals.totalBrass.toFixed(4)),
    },
    sites: siteBreakdown,
  });
}

export function listSites(req: Request, res: Response): void {
  const user = req.user!;
  if (user.role === 'ADMIN') {
    res.json({ sites: memoryStore.sites });
    return;
  }
  const assignedIds = memoryStore.userSites
    .filter((us) => us.userId === user.userId)
    .map((us) => us.siteId);
  res.json({ sites: memoryStore.sites.filter((s) => assignedIds.includes(s.id)) });
}

export function createSite(req: Request, res: Response): void {
  const { name, code, address, dailyReminderTime, whatsappGroupPhone } = req.body;
  if (!name) {
    res.status(400).json({ error: 'Site name is required.' });
    return;
  }
  const newSite = {
    id: memoryStore.sites.length + 1,
    name: String(name).trim(),
    code: code ? String(code).trim() : `SITE-0${memoryStore.sites.length + 1}`,
    address: address ? String(address).trim() : '',
    status: 'ACTIVE' as const,
    dailyReminderTime: dailyReminderTime || '18:30',
    whatsappGroupPhone: whatsappGroupPhone || '',
  };
  memoryStore.sites.push(newSite);
  res.status(201).json({ site: newSite });
}

export function listSupervisors(_req: Request, res: Response): void {
  const supervisors = memoryStore.users
    .filter((u) => u.role === 'SUPERVISOR')
    .map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      assignedSiteIds: memoryStore.userSites.filter((us) => us.userId === u.id).map((us) => us.siteId),
    }));
  res.json({ supervisors });
}

export function createSupervisor(req: Request, res: Response): void {
  const { name, email, password, phone, siteIds } = req.body;
  if (!name || !email || !password) {
    res.status(400).json({ error: 'Name, email, and password are required.' });
    return;
  }
  if (memoryStore.users.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
    res.status(409).json({ error: 'Email already exists.' });
    return;
  }
  const newUser = {
    id: memoryStore.users.length + 1,
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    passwordHash: bcrypt.hashSync(String(password), 10),
    role: 'SUPERVISOR' as const,
    phone: phone ? String(phone).trim() : '',
    isActive: true,
  };
  memoryStore.users.push(newUser);
  if (Array.isArray(siteIds)) {
    for (const sid of siteIds) {
      memoryStore.userSites.push({ userId: newUser.id, siteId: Number(sid) });
    }
  }
  res.status(201).json({
    supervisor: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      assignedSiteIds: Array.isArray(siteIds) ? siteIds.map(Number) : [],
    },
  });
}

export function listWorkers(req: Request, res: Response): void {
  const siteId = Number(req.params.siteId);
  res.json({ workers: memoryStore.workers.filter((w) => w.siteId === siteId && w.isActive) });
}

export function createWorker(req: Request, res: Response): void {
  const siteId = Number(req.params.siteId);
  const { name, workerType, phone, dailyWage } = req.body;
  const validTypes: WorkerType[] = ['MISTRI', 'BIGARI', 'BAI', 'HELPER', 'OTHER'];
  if (!name || !validTypes.includes(workerType)) {
    res.status(400).json({ error: 'Valid worker name and workerType are required.' });
    return;
  }
  const worker = {
    id: memoryStore.workers.length + 1,
    siteId,
    name: String(name).trim(),
    workerType: workerType as WorkerType,
    phone: phone ? String(phone).trim() : '',
    dailyWage: Number(dailyWage || 0),
    isActive: true,
  };
  memoryStore.workers.push(worker);
  res.status(201).json({ worker });
}

export function listDrawings(req: Request, res: Response): void {
  const siteId = Number(req.params.siteId);
  res.json({ drawings: memoryStore.drawings.filter((d) => d.siteId === siteId) });
}

export function createDrawing(req: Request, res: Response): void {
  const siteId = Number(req.params.siteId);
  const { name, pageWidth, pageHeight, scalePxPerFt, fileUrl: manualUrl, fileType: manualType } = req.body;
  let finalUrl = manualUrl;
  let finalType: DrawingFileType = (manualType || 'SVG') as DrawingFileType;

  if (req.file) {
    finalUrl = `/uploads/${req.file.filename}`;
    const ext = path.extname(req.file.originalname).toLowerCase();
    if (ext === '.pdf') finalType = 'PDF';
    else if (ext === '.png') finalType = 'PNG';
    else if (ext === '.jpg' || ext === '.jpeg') finalType = 'JPG';
    else finalType = 'SVG';
  }

  if (!finalUrl) {
    res.status(400).json({ error: 'Drawing file or fileUrl is required.' });
    return;
  }

  const drawing = {
    id: memoryStore.drawings.length + 1,
    siteId,
    name: name ? String(name).trim() : req.file?.originalname || `Site ${siteId} Plan`,
    fileUrl: finalUrl,
    fileType: finalType,
    pageWidth: Number(pageWidth || 1000),
    pageHeight: Number(pageHeight || 700),
    scalePxPerFt: Number(scalePxPerFt || 20),
    uploadedAt: new Date().toISOString(),
  };
  memoryStore.drawings.push(drawing);
  res.status(201).json({ drawing });
}

export function getDrawingWalls(req: Request, res: Response): void {
  const siteId = Number(req.params.siteId);
  const drawingId = Number(req.params.drawingId);
  const drawing = memoryStore.drawings.find((d) => d.id === drawingId && d.siteId === siteId);
  if (!drawing) {
    res.status(404).json({ error: 'Drawing not found in this site.' });
    return;
  }
  const walls = memoryStore.walls.filter((w) => w.siteId === siteId && w.drawingId === drawingId);
  res.json({ drawing, walls });
}

export function createWall(req: Request, res: Response): void {
  const siteId = Number(req.params.siteId);
  const drawingId = Number(req.params.drawingId);
  const drawing = memoryStore.drawings.find((d) => d.id === drawingId && d.siteId === siteId);
  if (!drawing) {
    res.status(404).json({ error: 'Drawing not found in this site.' });
    return;
  }
  const { wallCode, wallName, lengthFt, thicknessIn, targetHeightFt, polygon } = req.body;
  if (!wallCode || !lengthFt || !thicknessIn || !Array.isArray(polygon) || polygon.length < 3) {
    res.status(400).json({ error: 'wallCode, lengthFt, thicknessIn, and polygon are required.' });
    return;
  }
  const newWall = {
    id: memoryStore.walls.length + 1,
    siteId,
    drawingId,
    wallCode: String(wallCode).trim(),
    wallName: wallName ? String(wallName).trim() : String(wallCode).trim(),
    lengthFt: Number(lengthFt),
    thicknessIn: Number(thicknessIn),
    targetHeightFt: Number(targetHeightFt || 9),
    polygon,
  };
  memoryStore.walls.push(newWall);
  res.status(201).json({ wall: newWall });
}

export function previewProgress(req: Request, res: Response): void {
  const siteId = Number(req.params.siteId);
  const { wallId, milestoneLabel, customHeightFt } = req.body;
  const wall = memoryStore.walls.find((w) => w.id === Number(wallId) && w.siteId === siteId);
  if (!wall) {
    res.status(404).json({ error: 'Wall not found in this site.' });
    return;
  }
  const heightFt =
    milestoneLabel && MILESTONE_HEIGHT_MAP[milestoneLabel as MilestoneLabel]
      ? MILESTONE_HEIGHT_MAP[milestoneLabel as MilestoneLabel]
      : Number(customHeightFt || 0);
  if (heightFt <= 0) {
    res.status(400).json({ error: 'Valid milestone height is required.' });
    return;
  }
  const calculation = calculateWallProgress({
    lengthFt: wall.lengthFt,
    completedHeightFt: heightFt,
    thicknessIn: wall.thicknessIn,
  });
  res.json({ wall, calculation });
}

export function listProgress(req: Request, res: Response): void {
  const siteId = Number(req.params.siteId);
  const dateStr = req.query.date as string | undefined;
  const entries = memoryStore.progressEntries
    .filter((p) => p.siteId === siteId && (!dateStr || p.entryDate === dateStr))
    .map((p) => {
      const wall = memoryStore.walls.find((w) => w.id === p.wallId);
      const mistri = memoryStore.workers.find((w) => w.id === p.mistriId);
      const helper = p.helperId ? memoryStore.workers.find((w) => w.id === p.helperId) : null;
      return {
        ...p,
        wallCode: wall?.wallCode,
        wallName: wall?.wallName,
        mistriName: mistri?.name,
        helperName: helper?.name || null,
      };
    });
  res.json({ entries });
}

export async function createProgress(req: Request, res: Response): Promise<void> {
  const siteId = Number(req.params.siteId);
  const { drawingId, wallId, mistriId, helperId, milestoneLabel, entryDate, notes } = req.body;

  const drawing = memoryStore.drawings.find((d) => d.id === Number(drawingId) && d.siteId === siteId);
  if (!drawing) {
    res.status(400).json({ error: 'Drawing does not belong to this site.' });
    return;
  }
  const wall = memoryStore.walls.find(
    (w) => w.id === Number(wallId) && w.drawingId === drawing.id && w.siteId === siteId
  );
  if (!wall) {
    res.status(400).json({ error: 'Wall does not belong to this site/drawing.' });
    return;
  }
  const mistri = memoryStore.workers.find(
    (w) => w.id === Number(mistriId) && w.siteId === siteId && w.workerType === 'MISTRI'
  );
  if (!mistri) {
    res.status(400).json({ error: 'Mistri does not belong to this site.' });
    return;
  }

  let validHelperId: number | null = null;
  if (helperId) {
    const helper = memoryStore.workers.find(
      (w) =>
        w.id === Number(helperId) &&
        w.siteId === siteId &&
        ['BIGARI', 'BAI', 'HELPER'].includes(w.workerType)
    );
    if (!helper) {
      res.status(400).json({ error: 'Helper/Labour does not belong to this site.' });
      return;
    }
    validHelperId = helper.id;
  }

  const validMilestones: MilestoneLabel[] = ['UP_TO_3_FT', 'UP_TO_5_FT', 'UP_TO_9_FT'];
  if (!validMilestones.includes(milestoneLabel)) {
    res.status(400).json({ error: 'Select a valid milestone: UP_TO_3_FT, UP_TO_5_FT, or UP_TO_9_FT.' });
    return;
  }

  const completedHeightFt = MILESTONE_HEIGHT_MAP[milestoneLabel as MilestoneLabel];
  const calc = calculateWallProgress({
    lengthFt: wall.lengthFt,
    completedHeightFt,
    thicknessIn: wall.thicknessIn,
  });
  const dateStr = entryDate || new Date().toISOString().slice(0, 10);

  const entry = {
    id: memoryStore.progressEntries.length + 1,
    siteId,
    drawingId: drawing.id,
    wallId: wall.id,
    mistriId: mistri.id,
    helperId: validHelperId,
    entryDate: dateStr,
    milestoneLabel: milestoneLabel as MilestoneLabel,
    completedHeightFt: calc.completedHeightFt,
    lengthFt: calc.lengthFt,
    thicknessIn: calc.thicknessIn,
    areaSqft: calc.areaSqft,
    volumeCuft: calc.volumeCuft,
    brass: calc.brass,
    estimatedBricks: calc.estimatedBricks,
    notes: notes ? String(notes).trim() : '',
    createdBy: req.user!.userId,
    createdAt: new Date().toISOString(),
  };

  memoryStore.progressEntries.push(entry);
  const site = memoryStore.sites.find((s) => s.id === siteId)!;
  const dailyReport = buildDailyReportForSite(siteId, dateStr);
  const whatsapp = await dispatchWhatsAppReport(dailyReport, site.whatsappGroupPhone);

  res.status(201).json({ entry, calculation: calc, dailyReport, whatsapp });
}

export function getAttendance(req: Request, res: Response): void {
  const siteId = Number(req.params.siteId);
  const dateStr = (req.query.date as string) || new Date().toISOString().slice(0, 10);
  const workers = memoryStore.workers.filter((w) => w.siteId === siteId && w.isActive);
  const records = memoryStore.attendance.filter(
    (a) => a.siteId === siteId && a.attendanceDate === dateStr
  );

  const roster = workers.map((w) => {
    const rec = records.find((r) => r.workerId === w.id);
    return { worker: w, status: rec ? rec.status : null };
  });

  const present = roster.filter((r) => r.status === 'PRESENT').length;
  const absent = roster.filter((r) => r.status === 'ABSENT').length;

  res.json({
    siteId,
    date: dateStr,
    summary: { totalWorkers: workers.length, present, absent },
    roster,
  });
}

export function saveAttendance(req: Request, res: Response): void {
  const siteId = Number(req.params.siteId);
  const { date, entries } = req.body as {
    date?: string;
    entries?: Array<{ workerId: number; status: 'PRESENT' | 'ABSENT' }>;
  };
  if (!Array.isArray(entries) || entries.length === 0) {
    res.status(400).json({ error: 'Attendance entries are required.' });
    return;
  }
  const dateStr = date || new Date().toISOString().slice(0, 10);
  const validWorkerIds = new Set(
    memoryStore.workers.filter((w) => w.siteId === siteId && w.isActive).map((w) => w.id)
  );

  for (const item of entries) {
    const wId = Number(item.workerId);
    if (!validWorkerIds.has(wId)) {
      res.status(400).json({ error: `Worker #${wId} does not belong to Site #${siteId}.` });
      return;
    }
    const existing = memoryStore.attendance.find(
      (a) => a.siteId === siteId && a.workerId === wId && a.attendanceDate === dateStr
    );
    if (existing) {
      existing.status = item.status;
      existing.markedBy = req.user!.userId;
    } else {
      memoryStore.attendance.push({
        id: memoryStore.attendance.length + 1,
        siteId,
        workerId: wId,
        attendanceDate: dateStr,
        status: item.status,
        markedBy: req.user!.userId,
      });
    }
  }

  const dailyReport = buildDailyReportForSite(siteId, dateStr);
  res.json({ success: true, date: dateStr, attendanceSummary: dailyReport.attendance });
}

export async function getDailyReport(req: Request, res: Response): Promise<void> {
  const siteId = Number(req.params.siteId);
  const dateStr = (req.query.date as string) || new Date().toISOString().slice(0, 10);
  const site = memoryStore.sites.find((s) => s.id === siteId)!;
  const report = buildDailyReportForSite(siteId, dateStr);
  const whatsapp = await dispatchWhatsAppReport(report, site.whatsappGroupPhone);
  res.json({ report, whatsapp });
}

export async function sendWhatsAppReport(req: Request, res: Response): Promise<void> {
  const siteId = Number(req.params.siteId);
  const { date, recipientPhone } = req.body;
  const dateStr = date || new Date().toISOString().slice(0, 10);
  const site = memoryStore.sites.find((s) => s.id === siteId)!;
  const report = buildDailyReportForSite(siteId, dateStr);
  const whatsapp = await dispatchWhatsAppReport(report, recipientPhone || site.whatsappGroupPhone);
  res.json({ report, whatsapp });
}

export function triggerDailyLinks(req: Request, res: Response): void {
  const dateStr = (req.body?.date as string) || new Date().toISOString().slice(0, 10);
  const links = generateDailySupervisorLinks(dateStr);
  res.json({ date: dateStr, links });
}
