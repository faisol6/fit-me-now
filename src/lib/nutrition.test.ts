import { describe, expect, it } from 'vitest';
import { WORKOUT_DAYS } from '../data/workouts';
import {
  calculateNutritionTargets,
  calculateWorkoutDayBurn,
  estimateCardioCalories,
  estimateExerciseCalories,
} from './nutrition';
import { createEmptyDailyLog, DEFAULT_PROFILE } from './storage';

describe('nutrition & workout calculations', () => {
  it('calculates realistic BMR, TDEE, deficit and high protein for 93kg 170cm male recomp', () => {
    const targets = calculateNutritionTargets(DEFAULT_PROFILE);
    expect(targets.bmr).toBeGreaterThan(1750);
    expect(targets.bmr).toBeLessThan(1950);
    expect(targets.tdee).toBeGreaterThan(2600);
    expect(targets.targetCalories).toBe(targets.tdee - 500);
    expect(targets.proteinG).toBeGreaterThanOrEqual(150);
    expect(targets.proteinG).toBeLessThanOrEqual(200);
    expect(targets.bmi).toBeCloseTo(32.2, 1);
  });

  it('calculates full-day vs partial workout calorie burn accurately', () => {
    const day1 = WORKOUT_DAYS[0];
    const log = createEmptyDailyLog('2026-12-20');

    const emptyStats = calculateWorkoutDayBurn(day1, log, 93);
    expect(emptyStats.burnedFromExercises).toBe(0);
    expect(emptyStats.totalDayExerciseCalories).toBeGreaterThan(400);
    expect(emptyStats.isAllComplete).toBe(false);

    // Complete half the sets of first exercise
    const ex0 = day1.exercises[0];
    const fullEx0 = estimateExerciseCalories(ex0, 93);
    log.exercises[ex0.id] = { completedSets: 2, done: false };
    const partialStats = calculateWorkoutDayBurn(day1, log, 93);
    expect(partialStats.burnedFromExercises).toBe(Math.round(fullEx0 * 0.5));

    // Complete all exercises
    for (const ex of day1.exercises) {
      log.exercises[ex.id] = { completedSets: ex.sets, done: true };
    }
    const fullStats = calculateWorkoutDayBurn(day1, log, 93);
    expect(fullStats.isAllComplete).toBe(true);
    expect(fullStats.completionPercent).toBe(100);
    expect(fullStats.burnedFromExercises).toBe(fullStats.totalDayExerciseCalories);
  });

  it('estimates cycling and running calories proportional to duration and weight', () => {
    const bike30 = estimateCardioCalories('cycling', 'moderate', 30, 93);
    const run30 = estimateCardioCalories('running', 'moderate', 30, 93);
    expect(bike30).toBeGreaterThan(300);
    expect(run30).toBeGreaterThan(bike30);
  });

  it('includes a complete 7-day schedule with optional rest days and teaching guides on every exercise', () => {
    expect(WORKOUT_DAYS).toHaveLength(7);
    expect(WORKOUT_DAYS[5].isRestDay).toBe(true);
    expect(WORKOUT_DAYS[6].isRestDay).toBe(true);
    for (const day of WORKOUT_DAYS) {
      for (const ex of day.exercises) {
        expect(ex.steps.length).toBeGreaterThanOrEqual(2);
        expect(ex.videoQueryTh.length).toBeGreaterThan(3);
        expect(ex.videoQueryEn.length).toBeGreaterThan(3);
        expect(ex.caution.length).toBeGreaterThan(3);
      }
    }
  });
});
