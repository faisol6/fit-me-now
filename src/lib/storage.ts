import { AppData, DailyLog, UserProfile } from '../types';

const STORAGE_KEY = 'fitpro_th_app_data_v1';

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDefaultWorkoutDayForDate(date: Date = new Date()): string {
  const day = date.getDay(); // 0 Sun, 1 Mon .. 5 Fri, 6 Sat
  if (day >= 1 && day <= 5) return `day${day}`;
  return 'day1';
}

export const DEFAULT_PROFILE: UserProfile = {
  name: 'นักปั้นหุ่น FitPro',
  weightKg: 93,
  heightCm: 170,
  age: 28,
  sex: 'male',
  targetWeightKg: 75,
  goal: 'recomp',
  workoutDaysPerWeek: 5,
  geminiApiKey: '',
};

export function createEmptyDailyLog(date: string): DailyLog {
  const parsed = new Date(`${date}T12:00:00`);
  return {
    date,
    selectedWorkoutDayId: getDefaultWorkoutDayForDate(Number.isNaN(parsed.getTime()) ? new Date() : parsed),
    exercises: {},
    cardioSessions: [],
    meals: [],
    waterMl: 0,
  };
}

export function loadAppData(): AppData {
  const today = getLocalDateKey();
  const fallback: AppData = {
    profile: { ...DEFAULT_PROFILE },
    logs: { [today]: createEmptyDailyLog(today) },
    weightHistory: [{ date: today, weightKg: DEFAULT_PROFILE.weightKg }],
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppData>;
    const profile: UserProfile = { ...DEFAULT_PROFILE, ...(parsed.profile ?? {}) };
    const logs: Record<string, DailyLog> = parsed.logs ? { ...parsed.logs } : {};
    if (!logs[today]) {
      logs[today] = createEmptyDailyLog(today);
    }
    const weightHistory =
      Array.isArray(parsed.weightHistory) && parsed.weightHistory.length > 0
        ? parsed.weightHistory
        : [{ date: today, weightKg: profile.weightKg }];

    return { profile, logs, weightHistory };
  } catch {
    return fallback;
  }
}

export function saveAppData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function formatThaiDate(dateKey: string): string {
  const dt = new Date(`${dateKey}T12:00:00`);
  if (Number.isNaN(dt.getTime())) return dateKey;
  return dt.toLocaleDateString('th-TH', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: '2-digit',
  });
}

export function getLastNDaysKeys(n: number): string[] {
  const result: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    result.push(getLocalDateKey(d));
  }
  return result;
}
