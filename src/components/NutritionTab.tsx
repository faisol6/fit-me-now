import React, { useMemo, useState } from 'react';
import {
  Camera,
  Check,
  Flame,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Utensils,
} from 'lucide-react';
import { SAMPLE_RECOMP_MEAL_PLAN, THAI_FOOD_DATABASE } from '../data/foods';
import { DailyLog, FoodItemTemplate, MealType, NutritionTargets, UserProfile } from '../types';

interface NutritionTabProps {
  profile: UserProfile;
  log: DailyLog;
  targets: NutritionTargets;
  onLogMeal: (meal: {
    mealType: MealType;
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    portion?: string;
    source: 'ai' | 'quick' | 'manual' | 'plan';
  }) => void;
  onDeleteMeal: (id: string) => void;
  onOpenScanner: () => void;
}

const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: 'มื้อเช้า',
  lunch: 'มื้อกลางวัน',
  dinner: 'มื้อเย็น',
  snack: 'ของว่าง / ก่อน-หลังเวท',
};

export const NutritionTab: React.FC<NutritionTabProps> = ({
  profile,
  log,
  targets,
  onLogMeal,
  onDeleteMeal,
  onOpenScanner,
}) => {
  const [subTab, setSubTab] = useState<'today' | 'quick' | 'plan'>('today');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('แนะนำลดไขมัน');
  const [selectedMealType, setSelectedMealType] = useState<MealType>('lunch');

  // Manual food entry
  const [manualName, setManualName] = useState('');
  const [manualCal, setManualCal] = useState('');
  const [manualPro, setManualPro] = useState('');
  const [manualCarb, setManualCarb] = useState('');
  const [manualFat, setManualFat] = useState('');

  const consumed = useMemo(
    () =>
      log.meals.reduce(
        (acc, m) => ({
          calories: acc.calories + m.calories,
          protein: acc.protein + m.protein,
          carbs: acc.carbs + m.carbs,
          fat: acc.fat + m.fat,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 },
      ),
    [log.meals],
  );

  const filteredFoods = useMemo(() => {
    const q = search.trim().toLowerCase();
    return THAI_FOOD_DATABASE.filter((item) => {
      const matchesQuery = !q || item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
      if (!matchesQuery) return false;
      if (category === 'ทั้งหมด') return true;
      if (category === 'แนะนำลดไขมัน') return Boolean(item.recommendedForRecomp);
      return item.category === category;
    });
  }, [search, category]);

  const handleQuickAdd = (item: FoodItemTemplate) => {
    onLogMeal({
      mealType: selectedMealType,
      name: item.name,
      calories: item.calories,
      protein: item.protein,
      carbs: item.carbs,
      fat: item.fat,
      portion: item.portion,
      source: 'quick',
    });
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName.trim() || !manualCal) return;
    onLogMeal({
      mealType: selectedMealType,
      name: manualName.trim(),
      calories: Math.max(0, Math.round(Number(manualCal) || 0)),
      protein: Math.max(0, Math.round(Number(manualPro) || 0)),
      carbs: Math.max(0, Math.round(Number(manualCarb) || 0)),
      fat: Math.max(0, Math.round(Number(manualFat) || 0)),
      source: 'manual',
    });
    setManualName('');
    setManualCal('');
    setManualPro('');
    setManualCarb('');
    setManualFat('');
    setSubTab('today');
  };

  const planTotals = SAMPLE_RECOMP_MEAL_PLAN.reduce(
    (acc, s) => ({
      calories: acc.calories + s.calories,
      protein: acc.protein + s.protein,
      carbs: acc.carbs + s.carbs,
      fat: acc.fat + s.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Daily Calorie & Macro Requirement Banner */}
      <div className="card card-hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              ความต้องการอาหารต่อวัน ({profile.weightKg} กก. / {profile.heightCm} ซม.)
            </div>
            <div className="num" style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: 1 }}>
              <span className="text-emerald">{consumed.calories.toLocaleString()}</span>{' '}
              <span style={{ fontSize: '0.9rem', color: '#94a3b8', fontWeight: 600 }}>
                / {targets.targetCalories.toLocaleString()} kcal
              </span>
            </div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={onOpenScanner}>
            <Camera size={15} />
            สแกนรูป
          </button>
        </div>

        <div className="grid-3">
          <div className="stat-mini">
            <div className="stat-mini-label text-emerald">โปรตีนเป้าหมาย</div>
            <div className="stat-mini-val num">
              {consumed.protein}
              <span style={{ fontSize: '0.76rem', color: '#64748b' }}>/{targets.proteinG}g</span>
            </div>
          </div>
          <div className="stat-mini">
            <div className="stat-mini-label text-cyan">คาร์บเป้าหมาย</div>
            <div className="stat-mini-val num">
              {consumed.carbs}
              <span style={{ fontSize: '0.76rem', color: '#64748b' }}>/{targets.carbsG}g</span>
            </div>
          </div>
          <div className="stat-mini">
            <div className="stat-mini-label text-amber">ไขมันเป้าหมาย</div>
            <div className="stat-mini-val num">
              {consumed.fat}
              <span style={{ fontSize: '0.76rem', color: '#64748b' }}>/{targets.fatG}g</span>
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: 10 }}>
          คำนวณจาก TDEE <strong className="num">{targets.tdee}</strong> kcal ลดลง{' '}
          <strong className="num text-emerald">{targets.deficit} kcal/วัน</strong> เพื่อลดไขมัน ~0.5 กก./สัปดาห์ พร้อมโปรตีนสูงป้องกันการเสียกล้ามเนื้อ
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="seg-tabs">
        <button className={`seg-tab ${subTab === 'today' ? 'active' : ''}`} onClick={() => setSubTab('today')}>
          บันทึกวันนี้ ({log.meals.length})
        </button>
        <button className={`seg-tab ${subTab === 'quick' ? 'active' : ''}`} onClick={() => setSubTab('quick')}>
          เพิ่มอาหารด่วน
        </button>
        <button className={`seg-tab ${subTab === 'plan' ? 'active' : ''}`} onClick={() => setSubTab('plan')}>
          แผนอาหารแนะนำ
        </button>
      </div>

      {/* SUB-TAB 1: Today's Logged Meals */}
      {subTab === 'today' && (
        <div className="card">
          <div className="section-title">
            <span className="section-title-left">
              <Utensils size={17} className="text-emerald" />
              รายการอาหารที่กินวันนี้
            </span>
            <button className="btn btn-secondary btn-sm" onClick={() => setSubTab('quick')}>
              <Plus size={14} /> เพิ่มเมนู
            </button>
          </div>

          {log.meals.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 10px', color: '#94a3b8', fontSize: '0.84rem' }}>
              ยังไม่ได้บันทึกมื้ออาหารวันนี้
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12 }}>
                <button className="btn btn-primary btn-sm" onClick={onOpenScanner}>
                  <Camera size={14} /> ถ่ายรูปอาหาร AI
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => setSubTab('plan')}>
                  ดูแผนอาหารแนะนำ
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {log.meals.map((m) => (
                <div
                  key={m.id}
                  style={{
                    padding: '11px 12px',
                    borderRadius: 13,
                    background: 'rgba(9,13,22,0.52)',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                        <span className="badge badge-slate">{MEAL_TYPE_LABELS[m.mealType]}</span>
                        {m.source === 'ai' && (
                          <span className="badge badge-emerald">
                            <Sparkles size={10} /> AI Scan
                          </span>
                        )}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{m.name}</div>
                      {m.portion && (
                        <div style={{ fontSize: '0.73rem', color: '#64748b' }}>{m.portion}</div>
                      )}
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 4 }} className="num">
                        P {m.protein}g · C {m.carbs}g · F {m.fat}g
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                      <div style={{ textAlign: 'right' }}>
                        <div className="num text-amber" style={{ fontWeight: 800, fontSize: '0.96rem' }}>
                          {m.calories}
                        </div>
                        <div style={{ fontSize: '0.68rem', color: '#64748b' }}>kcal</div>
                      </div>
                      <button
                        className="date-nav-btn"
                        aria-label="ลบอาหาร"
                        onClick={() => onDeleteMeal(m.id)}
                      >
                        <Trash2 size={14} className="text-rose" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: Quick Add Thai Database + Manual Entry */}
      {subTab === 'quick' && (
        <>
          <div className="card">
            <div className="field-label">เลือกมื้อที่จะบันทึก</div>
            <div className="grid-4" style={{ marginBottom: 12 }}>
              {(
                [
                  ['breakfast', 'เช้า'],
                  ['lunch', 'เที่ยง'],
                  ['dinner', 'เย็น'],
                  ['snack', 'ว่าง'],
                ] as [MealType, string][]
              ).map(([mt, lbl]) => (
                <button
                  key={mt}
                  className={`btn btn-sm ${selectedMealType === mt ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setSelectedMealType(mt)}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div style={{ position: 'relative', marginBottom: 10 }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}
              />
              <input
                className="input"
                style={{ paddingLeft: 36 }}
                placeholder="ค้นหาเมนู เช่น อกไก่, ไข่ต้ม, กะเพรา, ปลาเผา, เวย์..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="scroll-pills" style={{ marginBottom: 10 }}>
              {['แนะนำลดไขมัน', 'ทั้งหมด', 'โปรตีนสูง', 'อาหารจานเดียว', 'คาร์บ/ผัก', 'ของว่าง/เครื่องดื่ม'].map(
                (cat) => (
                  <button
                    key={cat}
                    className={`set-pill ${category === cat ? 'completed' : ''}`}
                    style={{ flexShrink: 0 }}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </button>
                ),
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 380, overflowY: 'auto' }}>
              {filteredFoods.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '10px 11px',
                    borderRadius: 12,
                    background: 'rgba(9,13,22,0.52)',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>{item.name}</div>
                    <div style={{ fontSize: '0.73rem', color: '#94a3b8' }} className="num">
                      <strong className="text-amber">{item.calories} kcal</strong> · P {item.protein}g · C{' '}
                      {item.carbs}g · F {item.fat}g
                    </div>
                  </div>
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ flexShrink: 0, padding: '6px 10px' }}
                    onClick={() => handleQuickAdd(item)}
                  >
                    <Plus size={14} /> เพิ่ม
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Manual Food Entry */}
          <div className="card">
            <div className="section-title">กรอกรายการอาหารเอง</div>
            <form onSubmit={handleManualSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <input
                className="input"
                placeholder="ชื่ออาหาร เช่น ข้าวแกงกะหรี่ไก่"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                required
              />
              <div className="grid-4">
                <div>
                  <label className="field-label">แคลอรี่*</label>
                  <input
                    type="number"
                    className="input num"
                    placeholder="450"
                    value={manualCal}
                    onChange={(e) => setManualCal(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="field-label">โปรตีน(g)</label>
                  <input
                    type="number"
                    className="input num"
                    placeholder="35"
                    value={manualPro}
                    onChange={(e) => setManualPro(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label">คาร์บ(g)</label>
                  <input
                    type="number"
                    className="input num"
                    placeholder="45"
                    value={manualCarb}
                    onChange={(e) => setManualCarb(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label">ไขมัน(g)</label>
                  <input
                    type="number"
                    className="input num"
                    placeholder="12"
                    value={manualFat}
                    onChange={(e) => setManualFat(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-secondary btn-block">
                <Check size={15} /> บันทึกอาหารที่กรอกเอง
              </button>
            </form>
          </div>
        </>
      )}

      {/* SUB-TAB 3: Recommended Daily Meal Plan */}
      {subTab === 'plan' && (
        <div className="card">
          <div className="section-title">
            <span className="section-title-left">
              <Flame size={17} className="text-emerald" />
              ตัวอย่างแผนอาหาร 1 วัน (ลดไขมัน + สร้างกล้าม)
            </span>
          </div>
          <p style={{ margin: '0 0 12px', fontSize: '0.8rem', color: '#94a3b8' }}>
            รวมทั้งวันประมาณ <strong className="num text-amber">{planTotals.calories} kcal</strong> · โปรตีน{' '}
            <strong className="num text-emerald">{planTotals.protein}g</strong> · คาร์บ{' '}
            <strong className="num text-cyan">{planTotals.carbs}g</strong> · ไขมัน{' '}
            <strong className="num">{planTotals.fat}g</strong> (เน้นวัตถุดิบหาง่ายและฮาลาล 100%)
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {SAMPLE_RECOMP_MEAL_PLAN.map((slot) => (
              <div
                key={slot.id}
                style={{
                  padding: 12,
                  borderRadius: 14,
                  background: 'rgba(9,13,22,0.55)',
                  border: '1px solid rgba(255,255,255,0.07)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                  <span className="badge badge-emerald">{slot.label}</span>
                  <span style={{ fontSize: '0.72rem', color: '#64748b' }}>{slot.timing}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 3 }}>{slot.name}</div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: 8 }}>{slot.items}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="num" style={{ fontSize: '0.76rem', color: '#cbd5e1' }}>
                    <strong className="text-amber">{slot.calories} kcal</strong> · P {slot.protein}g · C {slot.carbs}g · F{' '}
                    {slot.fat}g
                  </span>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      onLogMeal({
                        mealType: slot.mealType,
                        name: slot.name,
                        calories: slot.calories,
                        protein: slot.protein,
                        carbs: slot.carbs,
                        fat: slot.fat,
                        source: 'plan',
                      })
                    }
                  >
                    <Plus size={13} /> เพิ่มมื้อนี้
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
