import {
  CardioIntensity,
  CardioType,
  DailyLog,
  Exercise,
  NutritionTargets,
  UserProfile,
  WorkoutDay,
} from '../types';

/**
 * คำนวณความต้องการแคลอรี่และสารอาหารต่อวันด้วยสมการ Mifflin-St Jeor
 * ปรับสัดส่วนโปรตีนให้สูงพอสำหรับการลดไขมันพร้อมสร้างกล้ามเนื้อ (Body Recomposition)
 */
export function calculateNutritionTargets(profile: UserProfile): NutritionTargets {
  const { weightKg, heightCm, age, sex, goal, workoutDaysPerWeek } = profile;

  // 1) BMR (Mifflin-St Jeor)
  const bmrRaw =
    sex === 'male'
      ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
  const bmr = Math.round(bmrRaw);

  // 2) Activity multiplier based on workout days/week
  let activityFactor = 1.375;
  if (workoutDaysPerWeek >= 6) activityFactor = 1.65;
  else if (workoutDaysPerWeek >= 5) activityFactor = 1.55;
  else if (workoutDaysPerWeek >= 3) activityFactor = 1.45;

  const tdee = Math.round(bmr * activityFactor);

  // 3) Calorie deficit / target based on goal
  let deficit = 0;
  if (goal === 'recomp') {
    // 450-500 kcal deficit: sweet spot to lose ~0.45-0.5 kg fat/week while building muscle
    deficit = 500;
  } else if (goal === 'fatloss') {
    deficit = 650;
  } else {
    deficit = 0;
  }

  // Never drop below safe floor (BMR * 0.95 or 1500 kcal)
  const floor = sex === 'male' ? 1600 : 1300;
  const targetCalories = Math.max(floor, tdee - deficit);
  const actualDeficit = Math.max(0, tdee - targetCalories);

  // 4) Protein target:
  // For higher BMI individuals (e.g., 93kg @ 170cm), basing protein on height/lean-mass proxy
  // prevents over-prescribing unreachable protein while keeping it optimal for hypertrophy (~1.8-2.2g/kg lean mass or ~1.0g/cm height).
  const idealRefWeight = Math.max(55, (heightCm - 100) * (sex === 'male' ? 1.0 : 0.9));
  const proteinBaseWeight = Math.min(weightKg, Math.max(idealRefWeight * 1.15, profile.targetWeightKg));
  const proteinPerKg = goal === 'maintain' ? 1.8 : 2.1;
  const proteinG = Math.round(Math.max(120, Math.min(220, proteinBaseWeight * proteinPerKg)));

  // 5) Fat target: ~25% of target calories (minimum 50g for hormone health)
  const fatG = Math.max(50, Math.round((targetCalories * 0.25) / 9));

  // 6) Carbs: remaining calories to fuel 5-day strength + cardio sessions
  const remainingKcal = Math.max(200, targetCalories - proteinG * 4 - fatG * 9);
  const carbsG = Math.round(remainingKcal / 4);

  // 7) Water target: ~35 ml per kg + extra for workouts
  const waterMl = Math.round((weightKg * 35 + 300) / 100) * 100;

  // 8) BMI (Asian / WHO reference)
  const heightM = heightCm / 100;
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));
  let bmiLabel = 'สมส่วน';
  if (bmi < 18.5) bmiLabel = 'น้ำหนักน้อย';
  else if (bmi < 23) bmiLabel = 'สมส่วน';
  else if (bmi < 25) bmiLabel = 'ท้วม / เริ่มเกินเกณฑ์';
  else if (bmi < 30) bmiLabel = 'อ้วนระดับ 1';
  else bmiLabel = 'อ้วนระดับ 2 (เป้าหมายลดไขมัน)';

  return {
    bmr,
    tdee,
    targetCalories,
    deficit: actualDeficit,
    proteinG,
    carbsG,
    fatG,
    waterMl,
    bmi,
    bmiLabel,
  };
}

/**
 * คำนวณแคลอรี่ที่เผาผลาญต่อท่าออกกำลังกาย โดยอิงน้ำหนักตัวปัจจุบัน (MET × kg × hours)
 */
export function estimateExerciseCalories(exercise: Exercise, weightKg: number): number {
  const hours = exercise.estimatedMinutes / 60;
  return Math.round(exercise.met * weightKg * hours);
}

/**
 * คำนวณแคลอรี่ที่เผาผลาญแล้ว vs แคลอรี่เป้าหมายถ้าทำครบทั้งวัน
 */
export function calculateWorkoutDayBurn(
  day: WorkoutDay,
  log: DailyLog,
  weightKg: number,
): {
  burnedFromExercises: number;
  totalDayExerciseCalories: number;
  burnedFromExtraCardio: number;
  totalBurnedToday: number;
  completedExercises: number;
  totalExercises: number;
  completionPercent: number;
  isAllComplete: boolean;
} {
  let burnedFromExercises = 0;
  let totalDayExerciseCalories = 0;
  let completedExercises = 0;

  for (const ex of day.exercises) {
    const fullKcal = estimateExerciseCalories(ex, weightKg);
    totalDayExerciseCalories += fullKcal;

    const progress = log.exercises[ex.id];
    if (progress) {
      if (progress.done || progress.completedSets >= ex.sets) {
        burnedFromExercises += fullKcal;
        completedExercises += 1;
      } else if (progress.completedSets > 0 && ex.sets > 0) {
        const ratio = Math.min(1, progress.completedSets / ex.sets);
        burnedFromExercises += Math.round(fullKcal * ratio);
      }
    }
  }

  const burnedFromExtraCardio = log.cardioSessions.reduce((sum, s) => sum + s.caloriesBurned, 0);
  const totalExercises = day.exercises.length;
  const completionPercent =
    totalExercises > 0 ? Math.round((completedExercises / totalExercises) * 100) : 0;

  return {
    burnedFromExercises,
    totalDayExerciseCalories,
    burnedFromExtraCardio,
    totalBurnedToday: burnedFromExercises + burnedFromExtraCardio,
    completedExercises,
    totalExercises,
    completionPercent,
    isAllComplete: totalExercises > 0 && completedExercises === totalExercises,
  };
}

const CARDIO_METS: Record<CardioType, Record<CardioIntensity, number>> = {
  running: {
    light: 7.0, // วิ่งสลับเดิน / จ็อกกิ้งเบา 6.5 กม./ชม.
    moderate: 9.0, // วิ่ง 8-9 กม./ชม.
    vigorous: 11.2, // วิ่งเร็ว / HIIT 10+ กม./ชม.
  },
  cycling: {
    light: 5.5, // ปั่นชิลๆ 14-16 กม./ชม.
    moderate: 7.5, // ปั่น Zone 2-3 (18-22 กม./ชม.)
    vigorous: 10.0, // ปั่นเร็ว / ขึ้นเนิน / HIIT
  },
  walking: {
    light: 3.3, // เดินสบายๆ
    moderate: 4.3, // เดินเร็ว (Brisk Walk)
    vigorous: 5.5, // เดินชัน / เดินเร็วมาก
  },
};

export function estimateCardioCalories(
  type: CardioType,
  intensity: CardioIntensity,
  minutes: number,
  weightKg: number,
): number {
  const met = CARDIO_METS[type][intensity];
  return Math.round(met * weightKg * (minutes / 60));
}

export function getCardioLabels(): {
  types: Record<CardioType, string>;
  intensities: Record<CardioIntensity, { label: string; desc: string }>;
} {
  return {
    types: {
      cycling: 'ปั่นจักรยาน',
      running: 'วิ่ง / วิ่งสลับเดิน',
      walking: 'เดินเร็ว',
    },
    intensities: {
      light: { label: 'เบา (Zone 1-2)', desc: 'คุยได้สบาย ถนอมข้อต่อ' },
      moderate: { label: 'ปานกลาง (Zone 2-3)', desc: 'เหงื่อซึม เผาไขมันดีมาก' },
      vigorous: { label: 'หนัก (HIIT / Zone 4)', desc: 'เหนื่อยหอบ เร่งเบิร์นสูงสุด' },
    },
  };
}
