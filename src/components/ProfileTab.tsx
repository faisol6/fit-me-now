import React, { useRef, useState } from 'react';
import {
  Activity,
  Download,
  Dumbbell,
  KeyRound,
  Save,
  Scale,
  Smartphone,
  TrendingDown,
  Upload,
} from 'lucide-react';
import { WORKOUT_DAYS } from '../data/workouts';
import { calculateWorkoutDayBurn } from '../lib/nutrition';
import { formatThaiDate, getLastNDaysKeys } from '../lib/storage';
import { AppData, GoalMode, NutritionTargets, Sex, UserProfile } from '../types';

interface ProfileTabProps {
  data: AppData;
  targets: NutritionTargets;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
  onUpdateProfile: (next: UserProfile) => void;
  onLogWeight: (weightKg: number) => void;
  onImportData: (imported: AppData) => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  data,
  targets,
  canInstallPwa,
  onInstallPwa,
  onUpdateProfile,
  onLogWeight,
  onImportData,
}) => {
  const { profile, weightHistory, logs } = data;
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [newWeight, setNewWeight] = useState(String(profile.weightKg));
  const importRef = useRef<HTMLInputElement>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(draft);
  };

  const handleWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const w = Number(newWeight);
    if (!Number.isFinite(w) || w < 30 || w > 250) return;
    onLogWeight(Number(w.toFixed(1)));
    setDraft((prev) => ({ ...prev, weightKg: Number(w.toFixed(1)) }));
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fitpro-th-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as AppData;
      if (!parsed.profile || !parsed.logs) throw new Error('ไฟล์ไม่ถูกต้อง');
      onImportData(parsed);
      setDraft(parsed.profile);
    } catch {
      alert('ไม่สามารถนำเข้าไฟล์สำรองข้อมูลได้ กรุณาตรวจสอบไฟล์ JSON');
    }
  };

  // Weight SVG Chart data
  const sortedWeights = [...weightHistory].sort((a, b) => a.date.localeCompare(b.date)).slice(-14);
  const minW = Math.min(...sortedWeights.map((w) => w.weightKg), profile.targetWeightKg) - 1;
  const maxW = Math.max(...sortedWeights.map((w) => w.weightKg)) + 1;
  const rangeW = Math.max(1, maxW - minW);

  const chartPoints = sortedWeights.map((entry, idx) => {
    const x = sortedWeights.length === 1 ? 150 : 20 + (idx / (sortedWeights.length - 1)) * 260;
    const y = 95 - ((entry.weightKg - minW) / rangeW) * 75;
    return { ...entry, x, y };
  });

  const last7Keys = getLastNDaysKeys(7);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* PWA Install Card */}
      {canInstallPwa && (
        <div
          className="card"
          style={{
            borderColor: 'rgba(16, 185, 129, 0.45)',
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.16), rgba(14, 24, 42, 0.95))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Smartphone size={22} className="text-emerald" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>ติดตั้งเป็นแอปบนมือถือ (PWA)</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>ใช้งานเต็มจอ เปิดเร็ว ใช้งานออฟไลน์ได้</div>
            </div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={onInstallPwa}>
            ติดตั้งเลย
          </button>
        </div>
      )}

      {/* Weight Check-in & Chart */}
      <div className="card">
        <div className="section-title">
          <span className="section-title-left">
            <TrendingDown size={18} className="text-emerald" />
            ติดตามน้ำหนัก & BMI
          </span>
          <span className="badge badge-amber">
            BMI {targets.bmi} ({targets.bmiLabel})
          </span>
        </div>

        <form onSubmit={handleWeightSubmit} style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Scale
              size={15}
              style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}
            />
            <input
              type="number"
              step="0.1"
              className="input num"
              style={{ paddingLeft: 34 }}
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              placeholder="ชั่งน้ำหนักวันนี้ (กก.)"
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ flexShrink: 0 }}>
            บันทึกน้ำหนัก
          </button>
        </form>

        {/* SVG Weight Trend */}
        <div
          style={{
            background: 'rgba(9,13,22,0.55)',
            borderRadius: 14,
            padding: '10px 8px 6px',
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <svg viewBox="0 0 300 115" style={{ width: '100%', height: 'auto', display: 'block' }}>
            {/* Target weight dashed line */}
            {(() => {
              const targetY = 95 - ((profile.targetWeightKg - minW) / rangeW) * 75;
              return (
                <>
                  <line
                    x1="15"
                    x2="285"
                    y1={targetY}
                    y2={targetY}
                    stroke="#10b981"
                    strokeDasharray="4 4"
                    strokeOpacity="0.45"
                  />
                  <text x="282" y={targetY - 4} fill="#34d399" fontSize="8" textAnchor="end">
                    เป้า {profile.targetWeightKg} กก.
                  </text>
                </>
              );
            })()}

            {chartPoints.length > 1 && (
              <polyline
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={chartPoints.map((p) => `${p.x},${p.y}`).join(' ')}
              />
            )}

            {chartPoints.map((p) => (
              <g key={p.date}>
                <circle cx={p.x} cy={p.y} r="4" fill="#090d16" stroke="#38bdf8" strokeWidth="2.5" />
                <text x={p.x} y={p.y - 8} fill="#e2e8f0" fontSize="8.5" textAnchor="middle" fontWeight="700">
                  {p.weightKg}
                </text>
                <text x={p.x} y="110" fill="#64748b" fontSize="7" textAnchor="middle">
                  {p.date.slice(5)}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* 7-Day Activity Summary */}
      <div className="card">
        <div className="section-title">
          <span className="section-title-left">
            <Activity size={17} className="text-cyan" />
            สถิติย้อนหลัง 7 วัน
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {last7Keys
            .slice()
            .reverse()
            .map((dateKey) => {
              const dayLog = logs[dateKey];
              if (!dayLog) {
                return (
                  <div
                    key={dateKey}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.78rem',
                      color: '#64748b',
                      padding: '7px 10px',
                      borderRadius: 10,
                      background: 'rgba(9,13,22,0.35)',
                    }}
                  >
                    <span>{formatThaiDate(dateKey)}</span>
                    <span>ยังไม่มีบันทึก</span>
                  </div>
                );
              }

              const wDay =
                WORKOUT_DAYS.find((d) => d.id === dayLog.selectedWorkoutDayId) ?? WORKOUT_DAYS[0];
              const burn = calculateWorkoutDayBurn(wDay, dayLog, profile.weightKg);
              const eaten = dayLog.meals.reduce((s, m) => s + m.calories, 0);

              return (
                <div
                  key={dateKey}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.79rem',
                    padding: '8px 11px',
                    borderRadius: 11,
                    background: 'rgba(9,13,22,0.55)',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{formatThaiDate(dateKey)}</div>
                    <div style={{ fontSize: '0.71rem', color: '#94a3b8' }}>
                      เวท {burn.completionPercent}% ({burn.completedExercises}/{burn.totalExercises} ท่า)
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }} className="num">
                    <div className="text-cyan">กิน {eaten} kcal</div>
                    <div className="text-amber" style={{ fontSize: '0.73rem' }}>
                      เบิร์น {burn.totalBurnedToday} kcal
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Body Profile & Goal Settings */}
      <div className="card">
        <div className="section-title">ตั้งค่าข้อมูลร่างกาย & เป้าหมาย</div>
        <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="grid-2">
            <div>
              <label className="field-label">น้ำหนักปัจจุบัน (กก.)</label>
              <input
                type="number"
                step="0.1"
                className="input num"
                value={draft.weightKg}
                onChange={(e) => setDraft({ ...draft, weightKg: Number(e.target.value) || 0 })}
              />
            </div>
            <div>
              <label className="field-label">ส่วนสูง (ซม.)</label>
              <input
                type="number"
                className="input num"
                value={draft.heightCm}
                onChange={(e) => setDraft({ ...draft, heightCm: Number(e.target.value) || 0 })}
              />
            </div>
          </div>

          <div className="grid-3">
            <div>
              <label className="field-label">อายุ (ปี)</label>
              <input
                type="number"
                className="input num"
                value={draft.age}
                onChange={(e) => setDraft({ ...draft, age: Number(e.target.value) || 0 })}
              />
            </div>
            <div>
              <label className="field-label">เพศ</label>
              <select
                className="select"
                value={draft.sex}
                onChange={(e) => setDraft({ ...draft, sex: e.target.value as Sex })}
              >
                <option value="male">ชาย</option>
                <option value="female">หญิง</option>
              </select>
            </div>
            <div>
              <label className="field-label">เป้า (กก.)</label>
              <input
                type="number"
                step="0.5"
                className="input num"
                value={draft.targetWeightKg}
                onChange={(e) => setDraft({ ...draft, targetWeightKg: Number(e.target.value) || 0 })}
              />
            </div>
          </div>

          <div className="grid-2">
            <div>
              <label className="field-label">เป้าหมายหลัก</label>
              <select
                className="select"
                value={draft.goal}
                onChange={(e) => setDraft({ ...draft, goal: e.target.value as GoalMode })}
              >
                <option value="recomp">ลดไขมัน + สร้างกล้ามเนื้อ</option>
                <option value="fatloss">เน้นลดน้ำหนักเร็วขึ้น</option>
                <option value="maintain">รักษาน้ำหนัก + เพิ่มกล้าม</option>
              </select>
            </div>
            <div>
              <label className="field-label">ออกกำลังกาย/สัปดาห์</label>
              <select
                className="select"
                value={draft.workoutDaysPerWeek}
                onChange={(e) => setDraft({ ...draft, workoutDaysPerWeek: Number(e.target.value) })}
              >
                <option value={3}>3 วัน / สัปดาห์</option>
                <option value={4}>4 วัน / สัปดาห์</option>
                <option value={5}>5 วัน / สัปดาห์ (แนะนำ)</option>
                <option value={6}>6 วัน / สัปดาห์</option>
              </select>
            </div>
          </div>

          <div>
            <label className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <KeyRound size={13} className="text-amber" />
              Google Gemini API Key (สำหรับสแกนภาพอาหาร)
            </label>
            <input
              type="password"
              className="input"
              placeholder="AIza..."
              value={draft.geminiApiKey}
              onChange={(e) => setDraft({ ...draft, geminiApiKey: e.target.value })}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            <Save size={16} /> บันทึกการตั้งค่า & คำนวณแคลอรี่ใหม่
          </button>
        </form>
      </div>

      {/* Equipment Summary */}
      <div className="card">
        <div className="section-title">
          <span className="section-title-left">
            <Dumbbell size={17} className="text-purple" />
            อุปกรณ์ที่โปรแกรมนี้รองรับ 100%
          </span>
        </div>
        <div className="grid-2" style={{ fontSize: '0.8rem' }}>
          <div className="stat-mini">
            <div style={{ fontWeight: 700, color: '#7dd3fc' }}>🪑 ม้านั่งออกกำลังกาย</div>
            <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: 2 }}>
              Bench Press, Row, Bulgarian Split Squat, Step-Up
            </div>
          </div>
          <div className="stat-mini">
            <div style={{ fontWeight: 700, color: '#34d399' }}>🏋️ ดัมเบลรวม 40 กก.</div>
            <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: 2 }}>
              ปรับได้ถึง 20 กก./ข้าง ครอบคลุมทั้งอก หลัง ขา ไหล่ แขน
            </div>
          </div>
          <div className="stat-mini">
            <div style={{ fontWeight: 700, color: '#d8b4fe' }}>🪜 บาร์ดึงข้อ</div>
            <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: 2 }}>
              Negative Pull-ups, Chin-ups, Hanging Knee Raise
            </div>
          </div>
          <div className="stat-mini">
            <div style={{ fontWeight: 700, color: '#fda4af' }}>🚴 วิ่ง & ปั่นจักรยาน</div>
            <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: 2 }}>
              Zone 2 ถนอมเข่า + Run-Walk + HIIT ปิดท้าย
            </div>
          </div>
        </div>
      </div>

      {/* Backup Export/Import */}
      <div className="card">
        <div className="section-title">สำรองและกู้คืนข้อมูล (JSON)</div>
        <div className="grid-2">
          <button className="btn btn-secondary btn-sm" onClick={handleExport}>
            <Download size={15} /> สำรองข้อมูลออก
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => importRef.current?.click()}>
            <Upload size={15} /> นำเข้าข้อมูลเดิม
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={(e) => {
              void handleImportFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
      </div>
    </div>
  );
};
