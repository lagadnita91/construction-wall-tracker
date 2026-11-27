import bcrypt from 'bcryptjs';
import { pool, testDbConnection } from '../config/db';
import {
  AttendanceStatus,
  DrawingFileType,
  MilestoneLabel,
  Point2D,
  UserRole,
  WorkerType,
} from '../models/types';

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  phone?: string;
  isActive: boolean;
}

export interface SiteRecord {
  id: number;
  name: string;
  code: string;
  address: string;
  status: 'ACTIVE' | 'INACTIVE';
  dailyReminderTime: string;
  whatsappGroupPhone?: string;
}

export interface WorkerRecord {
  id: number;
  siteId: number;
  name: string;
  workerType: WorkerType;
  phone?: string;
  dailyWage: number;
  isActive: boolean;
}

export interface DrawingRecord {
  id: number;
  siteId: number;
  name: string;
  fileUrl: string;
  fileType: DrawingFileType;
  pageWidth: number;
  pageHeight: number;
  scalePxPerFt: number;
  uploadedAt: string;
}

export interface WallRecord {
  id: number;
  siteId: number;
  drawingId: number;
  wallCode: string;
  wallName: string;
  lengthFt: number;
  thicknessIn: number;
  targetHeightFt: number;
  polygon: Point2D[];
}

export interface AttendanceRecord {
  id: number;
  siteId: number;
  workerId: number;
  attendanceDate: string;
  status: AttendanceStatus;
  markedBy: number;
}

export interface ProgressEntryRecord {
  id: number;
  siteId: number;
  drawingId: number;
  wallId: number;
  mistriId: number;
  helperId: number | null;
  entryDate: string;
  milestoneLabel: MilestoneLabel;
  completedHeightFt: number;
  lengthFt: number;
  thicknessIn: number;
  areaSqft: number;
  volumeCuft: number;
  brass: number;
  estimatedBricks: number;
  notes?: string;
  createdBy: number;
  createdAt: string;
}

export interface DailyAccessTokenRecord {
  id: number;
  siteId: number;
  supervisorId: number;
  token: string;
  validDate: string;
  expiresAt: string;
}

class MemoryStore {
  users: UserRecord[] = [];
  sites: SiteRecord[] = [];
  userSites: Array<{ userId: number; siteId: number }> = [];
  workers: WorkerRecord[] = [];
  drawings: DrawingRecord[] = [];
  walls: WallRecord[] = [];
  attendance: AttendanceRecord[] = [];
  progressEntries: ProgressEntryRecord[] = [];
  dailyTokens: DailyAccessTokenRecord[] = [];

  constructor() {
    this.seed();
  }

  private seed() {
    const hash = bcrypt.hashSync('Admin@123', 10);
    this.users = [
      { id: 1, name: 'Rajesh Patil (Owner)', email: 'admin@construction.in', passwordHash: hash, role: 'ADMIN', phone: '+919876543210', isActive: true },
      { id: 2, name: 'Suresh Jadhav (Site 1)', email: 'sup1@construction.in', passwordHash: hash, role: 'SUPERVISOR', phone: '+919876543211', isActive: true },
      { id: 3, name: 'Amit Deshmukh (Site 2)', email: 'sup2@construction.in', passwordHash: hash, role: 'SUPERVISOR', phone: '+919876543212', isActive: true },
    ];

    this.sites = [
      { id: 1, name: 'Site 1 - Gokuldham Residency Wing A', code: 'SITE-01', address: 'Plot 14, Wardha Road, Nagpur', status: 'ACTIVE', dailyReminderTime: '18:30', whatsappGroupPhone: '+919876543210' },
      { id: 2, name: 'Site 2 - Metro Heights Commercial', code: 'SITE-02', address: 'IT Park Road, Nagpur', status: 'ACTIVE', dailyReminderTime: '19:00', whatsappGroupPhone: '+919876543210' },
      { id: 3, name: 'Site 3 - Sai Enclave Row Houses', code: 'SITE-03', address: 'Hingna Road, Nagpur', status: 'ACTIVE', dailyReminderTime: '18:00', whatsappGroupPhone: '+919876543210' },
    ];

    this.userSites = [
      { userId: 2, siteId: 1 },
      { userId: 3, siteId: 2 },
    ];

    this.workers = [
      { id: 1, siteId: 1, name: 'Ramesh Mistri', workerType: 'MISTRI', phone: '9822001101', dailyWage: 950, isActive: true },
      { id: 2, siteId: 1, name: 'Ganesh Mistri', workerType: 'MISTRI', phone: '9822001102', dailyWage: 950, isActive: true },
      { id: 3, siteId: 1, name: 'Sunil Bigari', workerType: 'BIGARI', phone: '9822001103', dailyWage: 550, isActive: true },
      { id: 4, siteId: 1, name: 'Kiran Bigari', workerType: 'BIGARI', phone: '9822001104', dailyWage: 550, isActive: true },
      { id: 5, siteId: 1, name: 'Sunita Bai', workerType: 'BAI', phone: '9822001105', dailyWage: 450, isActive: true },
      { id: 6, siteId: 1, name: 'Meena Bai', workerType: 'BAI', phone: '9822001106', dailyWage: 450, isActive: true },
      { id: 7, siteId: 2, name: 'Prakash Mistri', workerType: 'MISTRI', phone: '9822002201', dailyWage: 980, isActive: true },
      { id: 8, siteId: 2, name: 'Vijay Bigari', workerType: 'BIGARI', phone: '9822002202', dailyWage: 560, isActive: true },
      { id: 9, siteId: 2, name: 'Kavita Bai', workerType: 'BAI', phone: '9822002203', dailyWage: 460, isActive: true },
      { id: 10, siteId: 3, name: 'Mahesh Mistri', workerType: 'MISTRI', phone: '9822003301', dailyWage: 950, isActive: true },
    ];

    const site1Svg = `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 700" width="1000" height="700">
        <rect width="1000" height="700" fill="#f8fafc"/>
        <rect x="80" y="80" width="840" height="540" fill="none" stroke="#334155" stroke-width="4"/>
        <text x="100" y="55" font-family="sans-serif" font-size="20" font-weight="bold" fill="#0f172a">SITE 1 - WING A GROUND FLOOR PLAN (1:1 VECTOR)</text>
        <text x="260" y="250" font-family="sans-serif" font-size="18" fill="#64748b">LIVING HALL (22' x 16')</text>
        <text x="680" y="250" font-family="sans-serif" font-size="18" fill="#64748b">MASTER BEDROOM (16' x 16')</text>
      </svg>
    `)}`;

    const site2Svg = `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 700" width="1000" height="700">
        <rect width="1000" height="700" fill="#f8fafc"/>
        <rect x="100" y="100" width="800" height="500" fill="none" stroke="#1e293b" stroke-width="4"/>
        <text x="100" y="65" font-family="sans-serif" font-size="20" font-weight="bold" fill="#0f172a">SITE 2 - METRO HEIGHTS FLOOR PLAN (1:1 VECTOR)</text>
      </svg>
    `)}`;

    this.drawings = [
      { id: 1, siteId: 1, name: 'Wing A - Ground Floor Plan', fileUrl: site1Svg, fileType: 'SVG', pageWidth: 1000, pageHeight: 700, scalePxPerFt: 20, uploadedAt: new Date().toISOString() },
      { id: 2, siteId: 2, name: 'Metro Heights - Floor 1 Plan', fileUrl: site2Svg, fileType: 'SVG', pageWidth: 1000, pageHeight: 700, scalePxPerFt: 20, uploadedAt: new Date().toISOString() },
    ];

    this.walls = [
      { id: 1, siteId: 1, drawingId: 1, wallCode: 'W-101', wallName: 'North Exterior Wall (9")', lengthFt: 42.0, thicknessIn: 9, targetHeightFt: 9, polygon: [{ x: 80, y: 80 }, { x: 920, y: 80 }, { x: 920, y: 98 }, { x: 80, y: 98 }] },
      { id: 2, siteId: 1, drawingId: 1, wallCode: 'W-102', wallName: 'South Exterior Wall (9")', lengthFt: 42.0, thicknessIn: 9, targetHeightFt: 9, polygon: [{ x: 80, y: 602 }, { x: 920, y: 602 }, { x: 920, y: 620 }, { x: 80, y: 620 }] },
      { id: 3, siteId: 1, drawingId: 1, wallCode: 'W-105', wallName: 'Center Partition Wall (6")', lengthFt: 25.0, thicknessIn: 6, targetHeightFt: 9, polygon: [{ x: 520, y: 98 }, { x: 534, y: 98 }, { x: 534, y: 602 }, { x: 520, y: 602 }] },
      { id: 4, siteId: 1, drawingId: 1, wallCode: 'W-106', wallName: 'Kitchen Cross Partition (4")', lengthFt: 21.0, thicknessIn: 4, targetHeightFt: 9, polygon: [{ x: 98, y: 380 }, { x: 520, y: 380 }, { x: 520, y: 390 }, { x: 98, y: 390 }] },
      { id: 5, siteId: 2, drawingId: 2, wallCode: 'M-201', wallName: 'North Front Wall (9")', lengthFt: 40.0, thicknessIn: 9, targetHeightFt: 9, polygon: [{ x: 100, y: 100 }, { x: 900, y: 100 }, { x: 900, y: 118 }, { x: 100, y: 118 }] },
    ];

    const today = new Date().toISOString().slice(0, 10);
    this.attendance = [
      { id: 1, siteId: 1, workerId: 1, attendanceDate: today, status: 'PRESENT', markedBy: 2 },
      { id: 2, siteId: 1, workerId: 2, attendanceDate: today, status: 'PRESENT', markedBy: 2 },
      { id: 3, siteId: 1, workerId: 3, attendanceDate: today, status: 'PRESENT', markedBy: 2 },
      { id: 4, siteId: 1, workerId: 4, attendanceDate: today, status: 'ABSENT', markedBy: 2 },
      { id: 5, siteId: 1, workerId: 5, attendanceDate: today, status: 'PRESENT', markedBy: 2 },
      { id: 6, siteId: 1, workerId: 6, attendanceDate: today, status: 'PRESENT', markedBy: 2 },
    ];
  }
}

export const memoryStore = new MemoryStore();

let mysqlAvailable: boolean | null = null;
export async function isMysqlReady(): Promise<boolean> {
  if (mysqlAvailable === null) {
    mysqlAvailable = await testDbConnection();
    console.log(
      mysqlAvailable
        ? '[DB] Connected to MySQL 8 database.'
        : '[DB] MySQL unavailable — running with isolated in-memory store (all features active).'
    );
  }
  return mysqlAvailable;
}

export { pool };
