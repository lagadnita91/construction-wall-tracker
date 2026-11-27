export type UserRole = 'ADMIN' | 'SUPERVISOR';
export type WorkerType = 'MISTRI' | 'BIGARI' | 'BAI' | 'HELPER' | 'OTHER';
export type MilestoneLabel = 'UP_TO_3_FT' | 'UP_TO_5_FT' | 'UP_TO_9_FT';
export type DrawingFileType = 'PDF' | 'PNG' | 'JPG' | 'SVG';
export type AttendanceStatus = 'PRESENT' | 'ABSENT';

export interface AuthPayload {
  userId: number;
  email: string;
  role: UserRole;
  name: string;
  assignedSiteIds: number[];
}

export interface Point2D {
  x: number;
  y: number;
}

export interface WallCalculationInput {
  lengthFt: number;
  completedHeightFt: number;
  thicknessIn: number;
  bricksPerBrass?: number;
  wastagePercent?: number;
}

export interface WallCalculationResult {
  lengthFt: number;
  completedHeightFt: number;
  thicknessIn: number;
  thicknessFt: number;
  areaSqft: number;
  volumeCuft: number;
  brass: number;
  estimatedBricks: number;
  formulaNotes: string;
}
