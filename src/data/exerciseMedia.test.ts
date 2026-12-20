import { describe, expect, it } from 'vitest';
import { WORKOUT_DAYS } from './workouts';
import { EXERCISE_MEDIA } from './exerciseMedia';

describe('EXERCISE_MEDIA coverage', () => {
  it('provides verified video, muscles, and form cues for every workout exercise', () => {
    const allExercises = WORKOUT_DAYS.flatMap((d) => d.exercises);
    expect(allExercises.length).toBeGreaterThanOrEqual(34);

    for (const ex of allExercises) {
      const media = EXERCISE_MEDIA[ex.visualKey];
      expect(media, `Missing media for ${ex.visualKey}`).toBeDefined();
      expect(media.primaryMuscles.length, `No primary muscles for ${ex.visualKey}`).toBeGreaterThan(0);
      expect(media.videos.length, `No videos for ${ex.visualKey}`).toBeGreaterThan(0);
      expect(media.rightCue.length).toBeGreaterThan(10);
      expect(media.wrongCue.length).toBeGreaterThan(10);
      for (const v of media.videos) {
        expect(v.id).toMatch(/^[A-Za-z0-9_-]{11}$/);
      }
    }
  });
});
