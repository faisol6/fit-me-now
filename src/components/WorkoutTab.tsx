import React, { useState } from 'react';
import {
  Bike,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Dumbbell,
  Flame,
  Info,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { REST_DAY_TIPS, WORKOUT_DAYS } from '../data/workouts';
import {
  calculateWorkoutDayBurn,
  estimateCardioCalories,
  estimateExerciseCalories,
  getCardioLabels,
} from '../lib/nutrition';
import { CardioIntensity, CardioType, DailyLog, EquipmentTag, UserProfile } from '../types';

interface WorkoutTabProps {
  profile: UserProfile;
  log: DailyLog;
  onSelectWorkoutDay: (dayId: string) => void;
  onToggleExerciseDone: (exerciseId: string, totalSets: number) => void;
  onSetCompletedSets: (exerciseId: string, sets: number, totalSets: number) => void;
  onUpdateWeightUsed: (exerciseId: string, weightUsed: string) => void;
  onResetDayProgress: (dayId: string) => void;
  onStartRestTimer: (seconds: number, label: string) => void;
  onAddCardio: (type: CardioType, intensity: CardioIntensity, minutes: number, note: string) => void;
  onDeleteCardio: (id: string) => void;
}

function getEquipmentBadgeClass(tag: EquipmentTag): string {
  switch (tag) {
    case 'ม้านั่ง':
      return 'badge-cyan';
    case 'ดัมเบล':
      return 'badge-emerald';
    case 'บาร์ดึงข้อ':
      return 'badge-purple';
    case 'คาร์ดิโอ':
      return 'badge-rose';
    default:
      return 'badge-slate';
  }
}

export const WorkoutTab: React.FC<WorkoutTabProps> = ({
  profile,
  log,
  onSelectWorkoutDay,
  onToggleExerciseDone,
  onSetCompletedSets,
  onUpdateWeightUsed,
  onResetDayProgress,
  onStartRestTimer,
  onAddCardio,
  onDeleteCardio,
}) => {
  const activeDay =
    WORKOUT_DAYS.find((d) => d.id === log.selectedWorkoutDayId) ?? WORKOUT_DAYS[0];
  const burnStats = calculateWorkoutDayBurn(activeDay, log, profile.weightKg);

  const [expandedTips, setExpandedTips] = useState<Record<string, boolean>>({});
  const [showWarmup, setShowWarmup] = useState(false);

  // Cardio Logger state
  const [cardioType, setCardioType] = useState<CardioType>('cycling');
  const [cardioIntensity, setCardioIntensity] = useState<CardioIntensity>('moderate');
  const [cardioMinutes, setCardioMinutes] = useState<number>(30);
  const [cardioNote, setCardioNote] = useState('');

  const cardioLabels = getCardioLabels();
  const previewCardioKcal = estimateCardioCalories(
    cardioType,
    cardioIntensity,
    cardioMinutes,
    profile.weightKg,
  );

  const toggleTip = (id: string) => {
    setExpandedTips((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLogCardio = (e: React.FormEvent) => {
    e.preventDefault();
    if (cardioMinutes <= 0) return;
    onAddCardio(cardioType, cardioIntensity, cardioMinutes, cardioNote);
    setCardioNote('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* 5-Day Selector */}
      <div className="scroll-pills">
        {WORKOUT_DAYS.map((day) => {
          const dayStats = calculateWorkoutDayBurn(day, log, profile.weightKg);
          const isActive = day.id === activeDay.id;
          return (
            <button
              key={day.id}
              className={`pill-btn ${isActive ? 'active' : ''}`}
              style={{
                minWidth: 108,
                borderColor: isActive ? day.accentColor : undefined,
              }}
              onClick={() => onSelectWorkoutDay(day.id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, width: '100%', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.72rem', color: isActive ? '#e2e8f0' : '#94a3b8' }}>
                  {day.dayNameTh}
                </span>
                {dayStats.isAllComplete && <CheckCircle2 size={13} className="text-emerald" />}
              </div>
              <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>{day.shortLabel}</span>
              <span style={{ fontSize: '0.68rem', color: '#94a3b8' }}>
                {day.focusMuscles.slice(0, 2).join(' + ')}
              </span>
            </button>
          );
        })}
      </div>

      {/* Live Day Progress & Calorie Burn Summary */}
      <div
        className="card"
        style={{
          borderColor: burnStats.isAllComplete
            ? 'rgba(16, 185, 129, 0.5)'
            : 'rgba(255, 255, 255, 0.1)',
          background: burnStats.isAllComplete
            ? 'linear-gradient(155deg, rgba(16, 185, 129, 0.18), rgba(16, 24, 40, 0.96))'
            : undefined,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span className="badge badge-emerald">{activeDay.shortLabel} · {activeDay.dayNameTh}</span>
              <span className="badge badge-slate">
                อุปกรณ์: ม้านั่ง · ดัมเบล 40 กก. · บาร์ดึงข้อ
              </span>
            </div>
            <h2 style={{ margin: '8px 0 3px', fontSize: '1.1rem', fontWeight: 800 }}>
              {activeDay.title}
            </h2>
            <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>{activeDay.subtitle}</p>
          </div>
          {burnStats.burnedFromExercises > 0 && (
            <button
              className="btn btn-secondary btn-sm"
              title="รีเซ็ตเช็คลิสต์วันนี้"
              onClick={() => onResetDayProgress(activeDay.id)}
            >
              <RotateCcw size={14} />
            </button>
          )}
        </div>

        {/* Burn Meter Grid */}
        <div className="grid-3" style={{ marginTop: 14 }}>
          <div className="stat-mini">
            <div className="stat-mini-label">เช็คลิสต์</div>
            <div className="stat-mini-val num text-emerald">
              {burnStats.completedExercises}/{burnStats.totalExercises}
            </div>
            <div style={{ fontSize: '0.68rem', color: '#64748b' }}>
              {burnStats.isAllComplete ? 'ครบทุกท่าแล้ว!' : `${burnStats.completionPercent}%`}
            </div>
          </div>

          <div className="stat-mini">
            <div className="stat-mini-label">เผาผลาญไปแล้ว</div>
            <div className="stat-mini-val num text-amber">{burnStats.burnedFromExercises}</div>
            <div style={{ fontSize: '0.68rem', color: '#64748b' }}>kcal (เฉพาะตารางนี้)</div>
          </div>

          <div className="stat-mini">
            <div className="stat-mini-label">ถ้าทำครบทั้งวัน</div>
            <div className="stat-mini-val num text-cyan">{burnStats.totalDayExerciseCalories}</div>
            <div style={{ fontSize: '0.68rem', color: '#64748b' }}>
              kcal (น้ำหนัก {profile.weightKg} กก.)
            </div>
          </div>
        </div>

        <div className="progress-track" style={{ marginTop: 12, height: 10 }}>
          <div
            className="progress-fill"
            style={{
              width: `${burnStats.completionPercent}%`,
              background: burnStats.isAllComplete
                ? 'linear-gradient(90deg, #10b981, #34d399)'
                : `linear-gradient(90deg, ${activeDay.accentColor}, #38bdf8)`,
            }}
          />
        </div>

        {burnStats.isAllComplete && (
          <div
            style={{
              marginTop: 10,
              padding: '9px 12px',
              borderRadius: 12,
              background: 'rgba(16, 185, 129, 0.16)',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              fontSize: '0.82rem',
              color: '#a7f3d0',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Sparkles size={16} />
            <span>
              ยอดเยี่ยมมาก! คุณทำครบทุกท่าแล้ว เผาผลาญไปทั้งหมด{' '}
              <strong className="num">{burnStats.totalBurnedToday} kcal</strong> อย่าลืมเติมโปรตีนและน้ำเปล่า!
            </span>
          </div>
        )}

        {/* Warmup & Strategy Collapsible */}
        <button
          style={{
            marginTop: 10,
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.78rem',
            color: '#94a3b8',
            padding: '6px 2px 0',
          }}
          onClick={() => setShowWarmup((v) => !v)}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Info size={14} className="text-cyan" />
            วอร์มอัพ & กลยุทธ์คาร์ดิโอประจำวัน
          </span>
          {showWarmup ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>

        {showWarmup && (
          <div
            style={{
              marginTop: 8,
              padding: 11,
              borderRadius: 12,
              background: 'rgba(9,13,22,0.55)',
              fontSize: '0.79rem',
              color: '#cbd5e1',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div>
              <strong className="text-amber">วอร์มอัพ:</strong> {activeDay.warmupTip}
            </div>
            <div>
              <strong className="text-rose">คาร์ดิโอ:</strong> {activeDay.cardioStrategy}
            </div>
          </div>
        )}
      </div>

      {/* Exercise Checklist Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {activeDay.exercises.map((ex, idx) => {
          const progress = log.exercises[ex.id] ?? { completedSets: 0, done: false };
          const exKcal = estimateExerciseCalories(ex, profile.weightKg);
          const isExpanded = !!expandedTips[ex.id];
          const isDone = progress.done || progress.completedSets >= ex.sets;

          return (
            <div key={ex.id} className={`exercise-card ${isDone ? 'done' : ''}`}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <button
                  className={`check-circle ${isDone ? 'checked' : ''}`}
                  aria-label={`เช็คลิสต์ ${ex.thaiName}`}
                  onClick={() => onToggleExerciseDone(ex.id, ex.sets)}
                >
                  <Check size={17} strokeWidth={3} />
                </button>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: '0.94rem',
                          textDecoration: isDone ? 'line-through' : 'none',
                          color: isDone ? '#94a3b8' : '#f8fafc',
                        }}
                      >
                        {idx + 1}. {ex.thaiName}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
                        {ex.name} · {ex.muscleGroup}
                      </div>
                    </div>

                    <span className="badge badge-amber" style={{ flexShrink: 0 }}>
                      <Flame size={11} /> ~{exKcal} kcal
                    </span>
                  </div>

                  {/* Tags & Sets/Reps info */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
                    {ex.equipment.map((eq) => (
                      <span key={eq} className={`badge ${getEquipmentBadgeClass(eq)}`}>
                        {eq}
                      </span>
                    ))}
                    <span className="badge badge-slate num">
                      {ex.sets} เซ็ต × {ex.reps}
                    </span>
                    <span className="badge badge-slate">~{ex.estimatedMinutes} นาที</span>
                  </div>

                  <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: 7 }}>
                    น้ำหนักแนะนำ: <strong style={{ color: '#e2e8f0' }}>{ex.recommendedWeight}</strong>
                  </div>

                  {/* Per-set interactive checkboxes */}
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginTop: 9 }}>
                    {Array.from({ length: ex.sets }, (_, sIdx) => {
                      const setNum = sIdx + 1;
                      const isSetDone = progress.completedSets >= setNum;
                      return (
                        <button
                          key={setNum}
                          className={`set-pill ${isSetDone ? 'completed' : ''}`}
                          onClick={() => {
                            const nextSets = isSetDone ? setNum - 1 : setNum;
                            onSetCompletedSets(ex.id, nextSets, ex.sets);
                          }}
                        >
                          {isSetDone ? '✓ ' : ''}
                          {ex.isCardio ? 'ทำครบ' : `เซ็ต ${setNum}`}
                        </button>
                      );
                    })}

                    {ex.restSeconds > 0 && (
                      <button
                        className="set-pill"
                        style={{
                          marginLeft: 'auto',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          color: '#7dd3fc',
                          borderColor: 'rgba(56, 189, 248, 0.3)',
                        }}
                        onClick={() => onStartRestTimer(ex.restSeconds, ex.thaiName)}
                      >
                        <Clock size={12} />
                        พัก {ex.restSeconds} วิ
                      </button>
                    )}
                  </div>

                  {/* Weight log + Expandable tips */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      marginTop: 10,
                    }}
                  >
                    {!ex.isCardio ? (
                      <input
                        className="input"
                        style={{
                          padding: '5px 9px',
                          fontSize: '0.76rem',
                          maxWidth: 175,
                          borderRadius: 9,
                        }}
                        placeholder="บันทึกน้ำหนักที่ใช้ (กก.)"
                        value={progress.weightUsed ?? ''}
                        onChange={(e) => onUpdateWeightUsed(ex.id, e.target.value)}
                      />
                    ) : (
                      <span style={{ fontSize: '0.74rem', color: '#fda4af' }}>
                        เบิร์นไขมันโดยตรง
                      </span>
                    )}

                    <button
                      style={{
                        fontSize: '0.76rem',
                        color: '#94a3b8',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                      onClick={() => toggleTip(ex.id)}
                    >
                      วิธีเล่น
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>

                  {isExpanded && (
                    <div
                      style={{
                        marginTop: 9,
                        padding: 10,
                        borderRadius: 11,
                        background: 'rgba(9, 13, 22, 0.65)',
                        border: '1px solid rgba(255,255,255,0.06)',
                        fontSize: '0.79rem',
                        color: '#cbd5e1',
                        lineHeight: 1.55,
                      }}
                    >
                      <div>
                        <strong className="text-emerald">เทคนิค:</strong> {ex.tips}
                      </div>
                      {ex.progressionNote && (
                        <div style={{ marginTop: 6, color: '#fcd34d' }}>
                          <strong>การพัฒนาต่อ:</strong> {ex.progressionNote}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Extra Cardio Logger (Running / Cycling / Walking) */}
      <div className="card">
        <div className="section-title">
          <span className="section-title-left">
            <Bike size={18} className="text-rose" />
            บันทึกคาร์ดิโอเพิ่มเติม (วิ่ง / ปั่นจักรยาน)
          </span>
          <span className="badge badge-amber num">~{previewCardioKcal} kcal</span>
        </div>

        <form onSubmit={handleLogCardio} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="grid-3">
            {(['cycling', 'running', 'walking'] as CardioType[]).map((t) => (
              <button
                type="button"
                key={t}
                className={`btn btn-sm ${cardioType === t ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setCardioType(t)}
              >
                {t === 'cycling' ? '🚴 ปั่นจักรยาน' : t === 'running' ? '🏃 วิ่ง' : '🚶 เดินเร็ว'}
              </button>
            ))}
          </div>

          <div className="grid-3">
            {(['light', 'moderate', 'vigorous'] as CardioIntensity[]).map((lvl) => (
              <button
                type="button"
                key={lvl}
                className={`btn btn-sm ${cardioIntensity === lvl ? 'btn-amber' : 'btn-secondary'}`}
                style={{ flexDirection: 'column', gap: 1, padding: '7px 6px' }}
                onClick={() => setCardioIntensity(lvl)}
              >
                <span style={{ fontSize: '0.74rem' }}>{cardioLabels.intensities[lvl].label.split(' ')[0]}</span>
                <span style={{ fontSize: '0.64rem', opacity: 0.85 }}>
                  {lvl === 'light' ? 'Zone 1-2' : lvl === 'moderate' ? 'Zone 2-3' : 'HIIT'}
                </span>
              </button>
            ))}
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 5 }}>
              <span className="text-muted">ระยะเวลา</span>
              <strong className="num text-emerald">{cardioMinutes} นาที</strong>
            </div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
              {[15, 20, 30, 45, 60].map((m) => (
                <button
                  type="button"
                  key={m}
                  className={`set-pill ${cardioMinutes === m ? 'completed' : ''}`}
                  style={{ flex: 1 }}
                  onClick={() => setCardioMinutes(m)}
                >
                  {m} น.
                </button>
              ))}
            </div>
            <input
              type="range"
              min={5}
              max={120}
              step={5}
              value={cardioMinutes}
              onChange={(e) => setCardioMinutes(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#10b981' }}
            />
          </div>

          <input
            className="input"
            placeholder="โน้ตเพิ่มเติม (เช่น ปั่น 12 กม. หรือ วิ่งสวน 4 กม.)"
            value={cardioNote}
            onChange={(e) => setCardioNote(e.target.value)}
          />

          <button type="submit" className="btn btn-primary btn-block">
            <Plus size={16} />
            บันทึก{cardioLabels.types[cardioType]} {cardioMinutes} นาที (+{previewCardioKcal} kcal)
          </button>
        </form>

        {log.cardioSessions.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <div className="divider" />
            <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: 8 }}>
              คาร์ดิโอเสริมที่บันทึกวันนี้:
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {log.cardioSessions.map((s) => (
                <div
                  key={s.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    padding: '9px 11px',
                    borderRadius: 12,
                    background: 'rgba(9,13,22,0.55)',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                      {cardioLabels.types[s.type]} · <span className="num">{s.minutes}</span> นาที
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                      {cardioLabels.intensities[s.intensity].label}
                      {s.note ? ` · ${s.note}` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="badge badge-amber num">-{s.caloriesBurned} kcal</span>
                    <button
                      className="date-nav-btn"
                      aria-label="ลบคาร์ดิโอ"
                      onClick={() => onDeleteCardio(s.id)}
                    >
                      <Trash2 size={14} className="text-rose" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Rest day guidance */}
      <div className="card">
        <div className="section-title" style={{ marginBottom: 8 }}>
          <span className="section-title-left">
            <Dumbbell size={16} className="text-purple" />
            วันเสาร์–อาทิตย์ (วันพักฟื้น)
          </span>
        </div>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.79rem', color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: 5 }}>
          {REST_DAY_TIPS.map((tip, i) => (
            <li key={i}>{tip}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};
