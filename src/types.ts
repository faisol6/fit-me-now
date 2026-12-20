export type Sex = 'male' | 'female';
export type GoalMode = 'recomp' | 'fatloss' | 'maintain';
export type EquipmentTag = 'ม้านั่ง' | 'ดัมเบล' | 'บาร์ดึงข้อ' | 'คาร์ดิโอ' | 'บอดี้เวท' | 'วันพัก';
export type CardioType = 'running' | 'cycling' | 'walking';
export type CardioIntensity = 'light' | 'moderate' | 'vigorous';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type VisualDemoKey =
  | 'bench-press'
  | 'squeeze-press'
  | 'shoulder-press'
  | 'lateral-raise'
  | 'tricep-ext'
  | 'pullup-negative'
  | 'chinup-negative'
  | 'one-arm-row'
  | 'bent-row'
  | 'rear-delt-fly'
  | 'bicep-curl'
  | 'arm-superset'
  | 'hanging-knee'
  | 'goblet-squat'
  | 'rdl'
  | 'bulgarian-split'
  | 'bench-stepup'
  | 'calf-raise'
  | 'thruster'
  | 'russian-twist'
  | 'plank'
  | 'bench-climber'
  | 'cycling'
  | 'running'
  | 'walking'
  | 'stretching'
  | 'dead-hang';

export interface UserProfile {
  name: string;
  weightKg: number;
  heightCm: number;
  age: number;
  sex: Sex;
  targetWeightKg: number;
  goal: GoalMode;
  workoutDaysPerWeek: number;
  geminiApiKey: string;
}

export interface Exercise {
  id: string;
  name: string;
  thaiName: string;
  muscleGroup: string;
  equipment: EquipmentTag[];
  sets: number;
  reps: string;
  restSeconds: number;
  recommendedWeight: string;
  /** Estimated active + rest session duration in minutes for this exercise */
  estimatedMinutes: number;
  /** Metabolic Equivalent of Task (used with user weight for calorie burn) */
  met: number;
  tips: string;
  /** Step-by-step instructions shown in the visual guide modal */
  steps: string[];
  /** Breathing & common mistakes to avoid */
  caution: string;
  visualKey: VisualDemoKey;
  /** Curated YouTube search keywords for clear Thai & English video demos */
  videoQueryTh: string;
  videoQueryEn: string;
  progressionNote?: string;
  isCardio?: boolean;
  isOptional?: boolean;
}

export interface WorkoutDay {
  id: string;
  dayNumber: number; // 1..7
  shortLabel: string;
  dayNameTh: string;
  title: string;
  subtitle: string;
  focusMuscles: string[];
  warmupTip: string;
  cardioStrategy: string;
  accentColor: string;
  isRestDay?: boolean;
  restBadgeLabel?: string;
  exercises: Exercise[];
}

export interface ExerciseProgress {
  completedSets: number;
  done: boolean;
  weightUsed?: string;
}

export interface CardioSession {
  id: string;
  type: CardioType;
  intensity: CardioIntensity;
  minutes: number;
  caloriesBurned: number;
  note?: string;
  createdAt: string;
}

export interface MealEntry {
  id: string;
  mealType: MealType;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  portion?: string;
  source: 'ai' | 'quick' | 'manual' | 'plan';
  aiTip?: string;
  createdAt: string;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  selectedWorkoutDayId: string;
  exercises: Record<string, ExerciseProgress>;
  cardioSessions: CardioSession[];
  meals: MealEntry[];
  waterMl: number;
}

export interface WeightEntry {
  date: string; // YYYY-MM-DD
  weightKg: number;
}

export interface NutritionTargets {
  bmr: number;
  tdee: number;
  targetCalories: number;
  deficit: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  waterMl: number;
  bmi: number;
  bmiLabel: string;
}

export interface FoodItemTemplate {
  id: string;
  name: string;
  category: 'อาหารจานเดียว' | 'โปรตีนสูง' | 'ของว่าง/เครื่องดื่ม' | 'คาร์บ/ผัก';
  portion: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  recommendedForRecomp?: boolean;
}

export interface FoodAnalysisResult {
  dishName: string;
  portionDescription: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: 'high' | 'medium' | 'low';
  itemsBreakdown: string[];
  coachingTip: string;
  isDemo?: boolean;
}

export interface AppData {
  profile: UserProfile;
  logs: Record<string, DailyLog>;
  weightHistory: WeightEntry[];
}
