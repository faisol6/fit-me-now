import React from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronRight,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  Sparkles,
  Target,
  Utensils,
} from 'lucide-react';
import { WORKOUT_DAYS } from '../data/workouts';
import { calculateWorkoutDayBurn } from '../lib/nutrition';
import { DailyLog, NutritionTargets, UserProfile } from '../types';

interface DashboardTabProps {
  profile: UserProfile;
  log: DailyLog;
  targets: NutritionTargets;
  onAddWater: (ml: number) => void;
  onResetWater: () => void;
  onNavigate: (tab: 'dashboard' | 'workout' | 'scanner' | 'nutrition' | 'profile') => void;
  onSelectWorkoutDay: (dayId: string) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  profile,
  log,
  targets,
  onAddWater,
  onResetWater,
  onNavigate,
  onSelectWorkoutDay,
}) => {
  const activeDay =
    WORKOUT_DAYS.find((d) => d.id === log.selectedWorkoutDayId) ?? WORKOUT_DAYS[0];
  const burnStats = calculateWorkoutDayBurn(activeDay, log, profile.weightKg);

  const consumed = log.meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      protein: acc.protein + m.protein,
      carbs: acc.carbs + m.carbs,
      fat: acc.fat + m.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );

  const remainingCalories = targets.targetCalories - consumed.calories;
  const calPct = Math.min(100, Math.round((consumed.calories / targets.targetCalories) * 100));
  const proteinPct = Math.min(100, Math.round((consumed.protein / targets.proteinG) * 100));
  const carbsPct = Math.min(100, Math.round((consumed.carbs / targets.carbsG) * 100));
  const fatPct = Math.min(100, Math.round((consumed.fat / targets.fatG) * 100));
  const waterPct = Math.min(100, Math.round((log.waterMl / targets.waterMl) * 100));

  // Ring geometry
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (calPct / 100) * circumference;

  const weightToLose = Math.max(0, Number((profile.weightKg - profile.targetWeightKg).toFixed(1)));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Hero Energy & Calorie Ring Card */}
      <div className="card card-hero">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 12,
          }}
        >
          <div>
            <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>เป้าหมายวันนี้ (ลดไขมัน + สร้างกล้าม)</div>
            <div style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: 2 }}>
              น้ำหนัก <span className="num text-emerald">{profile.weightKg}</span> กก. · สูง{' '}
              <span className="num">{profile.heightCm}</span> ซม.
            </div>
          </div>
          <span className="badge badge-emerald">
            <Target size={13} />
            อีก {weightToLose} กก.
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* SVG Calorie Ring */}
          <div style={{ position: 'relative', width: 120, height: 120, flexShrink: 0 }}>
            <svg width="120" height="120" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="10"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={remainingCalories < 0 ? '#f43f5e' : '#10b981'}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 0.45s ease' }}
              />
            </svg>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
              }}
            >
              <span
                className="num"
                style={{
                  fontSize: '1.35rem',
                  fontWeight: 800,
                  lineHeight: 1.1,
                  color: remainingCalories < 0 ? '#fb7185' : '#f8fafc',
                }}
              >
                {Math.abs(remainingCalories).toLocaleString()}
              </span>
              <span style={{ fontSize: '0.68rem', color: '#94a3b8' }}>
                {remainingCalories < 0 ? 'เกินเป้า kcal' : 'เหลืออีก kcal'}
              </span>
            </div>
          </div>

          {/* Energy breakdown */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
              <span className="text-muted">เป้าหมายอาหาร</span>
              <strong className="num">{targets.targetCalories.toLocaleString()} kcal</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
              <span className="text-muted">กินไปแล้ว</span>
              <strong className="num text-cyan">{consumed.calories.toLocaleString()} kcal</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
              <span className="text-muted">เผาผลาญจากเวท/คาร์ดิโอ</span>
              <strong className="num text-amber">+{burnStats.totalBurnedToday.toLocaleString()} kcal</strong>
            </div>
            <div
              style={{
                fontSize: '0.72rem',
                color: '#94a3b8',
                background: 'rgba(9,13,22,0.5)',
                padding: '6px 9px',
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              BMR <strong className="num">{targets.bmr}</strong> · TDEE{' '}
              <strong className="num">{targets.tdee}</strong> · ติดลบ{' '}
              <strong className="num text-emerald">-{targets.deficit}</strong> kcal/วัน
            </div>
          </div>
        </div>

        {/* Macros */}
        <div className="grid-3" style={{ marginTop: 14 }}>
          <div className="stat-mini">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem' }}>
              <span className="text-emerald" style={{ fontWeight: 700 }}>
                โปรตีน
              </span>
              <span className="num text-muted">
                {consumed.protein}/{targets.proteinG}g
              </span>
            </div>
            <div className="progress-track" style={{ marginTop: 6 }}>
              <div
                className="progress-fill"
                style={{ width: `${proteinPct}%`, background: '#10b981' }}
              />
            </div>
          </div>

          <div className="stat-mini">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem' }}>
              <span className="text-cyan" style={{ fontWeight: 700 }}>
                คาร์บ
              </span>
              <span className="num text-muted">
                {consumed.carbs}/{targets.carbsG}g
              </span>
            </div>
            <div className="progress-track" style={{ marginTop: 6 }}>
              <div
                className="progress-fill"
                style={{ width: `${carbsPct}%`, background: '#38bdf8' }}
              />
            </div>
          </div>

          <div className="stat-mini">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem' }}>
              <span className="text-amber" style={{ fontWeight: 700 }}>
                ไขมัน
              </span>
              <span className="num text-muted">
                {consumed.fat}/{targets.fatG}g
              </span>
            </div>
            <div className="progress-track" style={{ marginTop: 6 }}>
              <div
                className="progress-fill"
                style={{ width: `${fatPct}%`, background: '#f59e0b' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid-2">
        <button
          className="btn btn-primary"
          style={{ padding: '13px 12px', justifyContent: 'flex-start' }}
          onClick={() => onNavigate('scanner')}
        >
          <Camera size={20} />
          <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
            <div style={{ fontSize: '0.86rem', fontWeight: 800 }}>ถ่ายรูปอาหาร AI</div>
            <div style={{ fontSize: '0.7rem', opacity: 0.85 }}>คำนวณแคลอรี่อัตโนมัติ</div>
          </div>
        </button>

        <button
          className="btn btn-secondary"
          style={{ padding: '13px 12px', justifyContent: 'flex-start' }}
          onClick={() => onNavigate('nutrition')}
        >
          <Utensils size={20} className="text-cyan" />
          <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
            <div style={{ fontSize: '0.86rem', fontWeight: 700 }}>เพิ่มมื้ออาหาร</div>
            <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>เมนูไทย + แผนอาหาร</div>
          </div>
        </button>
      </div>

      {/* Today's Workout Checklist Summary */}
      <div className="card">
        <div className="section-title">
          <span className="section-title-left">
            <Dumbbell size={18} className="text-emerald" />
            โปรแกรมเวท & คาร์ดิโอวันนี้
          </span>
          <span className={`badge ${burnStats.isAllComplete ? 'badge-emerald' : 'badge-amber'}`}>
            {burnStats.isAllComplete ? (
              <>
                <CheckCircle2 size={13} /> ครบแล้ว 100%
              </>
            ) : (
              `${burnStats.completedExercises}/${burnStats.totalExercises} ท่า (${burnStats.completionPercent}%)`
            )}
          </span>
        </div>

        <div
          style={{
            background: 'rgba(9,13,22,0.52)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 14,
            padding: 13,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
            <div>
              <span className="badge badge-slate" style={{ marginBottom: 6 }}>
                {activeDay.shortLabel} ({activeDay.dayNameTh})
              </span>
              <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{activeDay.title}</div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: 2 }}>
                {activeDay.subtitle}
              </div>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>เผาผลาญแล้ว</div>
              <div className="num text-amber" style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                {burnStats.totalBurnedToday} kcal
              </div>
              <div style={{ fontSize: '0.68rem', color: '#64748b' }}>
                ครบทั้งวัน ~{burnStats.totalDayExerciseCalories} kcal
              </div>
            </div>
          </div>

          <div className="progress-track" style={{ marginTop: 12, height: 9 }}>
            <div
              className="progress-fill"
              style={{
                width: `${burnStats.completionPercent}%`,
                background: 'linear-gradient(90deg, #10b981, #34d399)',
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button
              className="btn btn-primary btn-sm"
              style={{ flex: 1 }}
              onClick={() => onNavigate('workout')}
            >
              เปิดเช็คลิสต์ท่าเล่น
              <ChevronRight size={15} />
            </button>
          </div>
        </div>

        {/* 7-day quick switch strip */}
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginBottom: 6 }}>
            สลับวันโปรแกรมครบ 7 วัน (เวท 5 วัน + วันพักฟื้น 2 วัน):
          </div>
          <div className="scroll-pills">
            {WORKOUT_DAYS.map((day) => (
              <button
                key={day.id}
                className={`pill-btn ${day.id === activeDay.id ? 'active' : ''}`}
                onClick={() => {
                  onSelectWorkoutDay(day.id);
                }}
              >
                <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>{day.dayNameTh}</span>
                <span>{day.isRestDay ? 'วันพัก' : day.shortLabel}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Water & Cardio Strip */}
      <div className="card">
        <div className="section-title">
          <span className="section-title-left">
            <Droplets size={18} className="text-cyan" />
            ดื่มน้ำวันนี้
          </span>
          <span className="num" style={{ fontSize: '0.84rem', color: '#7dd3fc', fontWeight: 700 }}>
            {(log.waterMl / 1000).toFixed(2)} / {(targets.waterMl / 1000).toFixed(1)} ลิตร ({waterPct}%)
          </span>
        </div>

        <div className="progress-track" style={{ marginBottom: 10 }}>
          <div
            className="progress-fill"
            style={{ width: `${waterPct}%`, background: 'linear-gradient(90deg, #0ea5e9, #38bdf8)' }}
          />
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => onAddWater(250)}>
            +250 ml (1 แก้ว)
          </button>
          <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => onAddWater(500)}>
            +500 ml (1 ขวด)
          </button>
          {log.waterMl > 0 && (
            <button className="btn btn-danger btn-sm" onClick={onResetWater}>
              รีเซ็ต
            </button>
          )}
        </div>
      </div>

      {/* Personal Coaching Tip Card */}
      <div
        className="card"
        style={{
          borderColor: 'rgba(56, 189, 248, 0.25)',
          background: 'linear-gradient(155deg, rgba(16, 33, 54, 0.9), rgba(14, 21, 36, 0.96))',
        }}
      >
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <Sparkles size={19} className="text-cyan" style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1', lineHeight: 1.55 }}>
            <strong style={{ color: '#f8fafc', display: 'block', marginBottom: 3 }}>
              สูตรลับลดไขมัน + สร้างกล้ามสำหรับ {profile.weightKg} กก. / {profile.heightCm} ซม.
            </strong>
            1) คุมอาหารที่ <strong className="text-emerald num">~{targets.targetCalories} kcal</strong> และดันโปรตีนให้ถึง{' '}
            <strong className="text-emerald num">{targets.proteinG}g/วัน</strong>
            <br />
            2) เวทให้หนักพอด้วยดัมเบล 40 กก. + ฝึกดึงข้อแบบผ่อนลงช้า (Negative)
            <br />
            3) เน้นปั่นจักรยาน Zone 2 และวิ่งสลับเดิน เพื่อเผาไขมันสูงสุดโดยถนอมหัวเข่า
          </div>
        </div>
      </div>

      {log.cardioSessions.length > 0 && (
        <div className="card">
          <div className="section-title">
            <span className="section-title-left">
              <Footprints size={17} className="text-rose" />
              คาร์ดิโอเสริมที่บันทึกวันนี้
            </span>
            <span className="badge badge-rose">
              <Flame size={12} /> +{burnStats.burnedFromExtraCardio} kcal
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {log.cardioSessions.map((s) => (
              <div
                key={s.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.82rem',
                  padding: '7px 10px',
                  borderRadius: 10,
                  background: 'rgba(9,13,22,0.5)',
                }}
              >
                <span>
                  {s.type === 'cycling' ? '🚴 ปั่นจักรยาน' : s.type === 'running' ? '🏃 วิ่ง' : '🚶 เดินเร็ว'}{' '}
                  · {s.minutes} นาที
                </span>
                <strong className="num text-amber">-{s.caloriesBurned} kcal</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
