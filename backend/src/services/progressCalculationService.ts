import { MilestoneLabel, WallCalculationInput, WallCalculationResult } from '../models/types';

export const MILESTONE_HEIGHT_MAP: Record<MilestoneLabel, number> = {
  UP_TO_3_FT: 3,
  UP_TO_5_FT: 5,
  UP_TO_9_FT: 9,
};

export function calculateWallProgress(input: WallCalculationInput): WallCalculationResult {
  const {
    lengthFt,
    completedHeightFt,
    thicknessIn,
    bricksPerBrass = 1350,
    wastagePercent = 5,
  } = input;

  if (lengthFt <= 0 || completedHeightFt <= 0 || thicknessIn <= 0) {
    throw new Error('Wall dimensions (length, height, thickness) must be positive numbers.');
  }

  const thicknessFt = Number((thicknessIn / 12).toFixed(4));
  const areaSqft = Number((lengthFt * completedHeightFt).toFixed(3));
  const volumeCuft = Number((areaSqft * thicknessFt).toFixed(3));
  const brass = Number((volumeCuft / 100).toFixed(4));
  const estimatedBricks = Math.ceil(brass * bricksPerBrass * (1 + wastagePercent / 100));

  return {
    lengthFt: Number(lengthFt.toFixed(3)),
    completedHeightFt: Number(completedHeightFt.toFixed(3)),
    thicknessIn: Number(thicknessIn.toFixed(2)),
    thicknessFt,
    areaSqft,
    volumeCuft,
    brass,
    estimatedBricks,
    formulaNotes: `Area=${areaSqft} sq.ft | Vol=${volumeCuft} cu.ft (${thicknessIn}" wall) | 1 Brass=100 cu.ft | ${bricksPerBrass} bricks/brass + ${wastagePercent}% wastage`,
  };
}
