import { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Clock,
  Dumbbell,
  Flame,
  LayoutDashboard,
  User,
  Utensils,
  X,
} from 'lucide-react';
import { DashboardTab } from './components/DashboardTab';
import { NutritionTab } from './components/NutritionTab';
import { ProfileTab } from './components/ProfileTab';
import { ScannerTab } from './components/ScannerTab';
import { WorkoutTab } from './components/WorkoutTab';
import { WORKOUT_DAYS } from './data/workouts';
import { calculateNutritionTargets, estimateCardioCalories } from './lib/nutrition';
import {
  createEmptyDailyLog,
  formatThaiDate,
  getLocalDateKey,
  loadAppData,
  saveAppData,
} from './lib/storage';
import { AppData, CardioIntensity, CardioType, DailyLog, MealType, UserProfile } from './types';

type TabId = 'dashboard' | 'workout' | 'scanner' | 'nutrition' | 'profile';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function playBeep() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // Ignore audio errors when muted/blocked
  }
}

export function App() {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [selectedDate, setSelectedDate] = useState<string>(() => getLocalDateKey());
  const [toast, setToast] = useState<string | null>(null);

  // Rest timer state
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [timerLabel, setTimerLabel] = useState<string>('');

  // PWA install prompt
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Rest timer countdown
  useEffect(() => {
    if (timerSeconds <= 0) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          playBeep();
          if (navigator.vibrate) navigator.vibrate([160, 80, 160]);
          showToast('หมดเวลาพักแล้ว! ลุยเซ็ตต่อไปเลย 💪');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerSeconds > 0]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const todayKey = getLocalDateKey();
  const currentLog: DailyLog = useMemo(
    () => data.logs[selectedDate] ?? createEmptyDailyLog(selectedDate),
    [data.logs, selectedDate],
  );

  const targets = useMemo(() => calculateNutritionTargets(data.profile), [data.profile]);

  const updateCurrentLog = (updater: (log: DailyLog) => DailyLog) => {
    setData((prev) => {
      const existing = prev.logs[selectedDate] ?? createEmptyDailyLog(selectedDate);
      return {
        ...prev,
        logs: {
          ...prev.logs,
          [selectedDate]: updater(existing),
        },
      };
    });
  };

  const shiftDate = (delta: number) => {
    const dt = new Date(`${selectedDate}T12:00:00`);
    dt.setDate(dt.getDate() + delta);
    setSelectedDate(getLocalDateKey(dt));
  };

  const handleSelectWorkoutDay = (dayId: string) => {
    updateCurrentLog((log) => ({ ...log, selectedWorkoutDayId: dayId }));
  };

  const handleToggleExerciseDone = (exerciseId: string, totalSets: number) => {
    updateCurrentLog((log) => {
      const prev = log.exercises[exerciseId] ?? { completedSets: 0, done: false };
      const nextDone = !prev.done;
      return {
        ...log,
        exercises: {
          ...log.exercises,
          [exerciseId]: {
            ...prev,
            done: nextDone,
            completedSets: nextDone ? totalSets : 0,
          },
        },
      };
    });
  };

  const handleSetCompletedSets = (exerciseId: string, sets: number, totalSets: number) => {
    updateCurrentLog((log) => {
      const prev = log.exercises[exerciseId] ?? { completedSets: 0, done: false };
      const clamped = Math.max(0, Math.min(totalSets, sets));
      return {
        ...log,
        exercises: {
          ...log.exercises,
          [exerciseId]: {
            ...prev,
            completedSets: clamped,
            done: clamped >= totalSets,
          },
        },
      };
    });
  };

  const handleUpdateWeightUsed = (exerciseId: string, weightUsed: string) => {
    updateCurrentLog((log) => {
      const prev = log.exercises[exerciseId] ?? { completedSets: 0, done: false };
      return {
        ...log,
        exercises: {
          ...log.exercises,
          [exerciseId]: { ...prev, weightUsed },
        },
      };
    });
  };

  const handleResetDayProgress = (dayId: string) => {
    const day = WORKOUT_DAYS.find((d) => d.id === dayId);
    if (!day) return;
    updateCurrentLog((log) => {
      const nextEx = { ...log.exercises };
      for (const ex of day.exercises) {
        delete nextEx[ex.id];
      }
      return { ...log, exercises: nextEx };
    });
    showToast('รีเซ็ตเช็คลิสต์ตารางวันนี้แล้ว');
  };

  const handleAddCardio = (
    type: CardioType,
    intensity: CardioIntensity,
    minutes: number,
    note: string,
  ) => {
    const caloriesBurned = estimateCardioCalories(type, intensity, minutes, data.profile.weightKg);
    updateCurrentLog((log) => ({
      ...log,
      cardioSessions: [
        {
          id: `cardio-${Date.now()}`,
          type,
          intensity,
          minutes,
          caloriesBurned,
          note: note.trim() || undefined,
          createdAt: new Date().toISOString(),
        },
        ...log.cardioSessions,
      ],
    }));
    showToast(`บันทึกคาร์ดิโอแล้ว เผาผลาญเพิ่ม ${caloriesBurned} kcal 🔥`);
  };

  const handleDeleteCardio = (id: string) => {
    updateCurrentLog((log) => ({
      ...log,
      cardioSessions: log.cardioSessions.filter((c) => c.id !== id),
    }));
  };

  const handleLogMeal = (meal: {
    mealType: MealType;
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    portion?: string;
    source: 'ai' | 'quick' | 'manual' | 'plan';
    aiTip?: string;
  }) => {
    updateCurrentLog((log) => ({
      ...log,
      meals: [
        {
          ...meal,
          id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          createdAt: new Date().toISOString(),
        },
        ...log.meals,
      ],
    }));
    showToast(`เพิ่ม "${meal.name}" (${meal.calories} kcal) แล้ว`);
  };

  const handleDeleteMeal = (id: string) => {
    updateCurrentLog((log) => ({
      ...log,
      meals: log.meals.filter((m) => m.id !== id),
    }));
  };

  const handleAddWater = (ml: number) => {
    updateCurrentLog((log) => ({ ...log, waterMl: log.waterMl + ml }));
  };

  const handleResetWater = () => {
    updateCurrentLog((log) => ({ ...log, waterMl: 0 }));
  };

  const handleUpdateProfile = (nextProfile: UserProfile) => {
    setData((prev) => ({ ...prev, profile: nextProfile }));
    showToast('บันทึกข้อมูลและคำนวณเป้าหมายใหม่แล้ว ✓');
  };

  const handleSaveApiKey = (key: string) => {
    setData((prev) => ({
      ...prev,
      profile: { ...prev.profile, geminiApiKey: key },
    }));
    showToast(key ? 'บันทึก Gemini API Key เรียบร้อย พร้อมสแกนรูปอาหาร!' : 'ลบ API Key แล้ว');
  };

  const handleLogWeight = (weightKg: number) => {
    const dateKey = selectedDate;
    setData((prev) => {
      const filtered = prev.weightHistory.filter((w) => w.date !== dateKey);
      return {
        ...prev,
        profile: { ...prev.profile, weightKg },
        weightHistory: [...filtered, { date: dateKey, weightKg }].sort((a, b) =>
          a.date.localeCompare(b.date),
        ),
      };
    });
    showToast(`บันทึกน้ำหนัก ${weightKg} กก. แล้ว`);
  };

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') {
      setInstallPrompt(null);
      showToast('กำลังติดตั้ง FitPro TH ลงหน้าจอหลัก!');
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="app-shell">
      {toast && <div className="toast">{toast}</div>}

      {/* Top Sticky Header */}
      <header className="top-header">
        <div className="brand-row">
          <div className="brand-icon">
            <Flame size={20} strokeWidth={2.5} />
          </div>
          <div>
            <div className="brand-title">FitPro TH</div>
            <div className="brand-sub">7-Day Home Gym & AI Calorie</div>
          </div>
        </div>

        <div className="date-chip">
          <button className="date-nav-btn" aria-label="วันก่อนหน้า" onClick={() => shiftDate(-1)}>
            <ChevronLeft size={15} />
          </button>
          <button
            style={{ fontSize: '0.75rem', fontWeight: 600, padding: '0 2px' }}
            onClick={() => setSelectedDate(todayKey)}
            title="กลับไปวันนี้"
          >
            {selectedDate === todayKey ? 'วันนี้' : formatThaiDate(selectedDate)}
          </button>
          <button className="date-nav-btn" aria-label="วันถัดไป" onClick={() => shiftDate(1)}>
            <ChevronRight size={15} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {activeTab === 'dashboard' && (
          <DashboardTab
            profile={data.profile}
            log={currentLog}
            targets={targets}
            onAddWater={handleAddWater}
            onResetWater={handleResetWater}
            onNavigate={setActiveTab}
            onSelectWorkoutDay={handleSelectWorkoutDay}
          />
        )}

        {activeTab === 'workout' && (
          <WorkoutTab
            profile={data.profile}
            log={currentLog}
            onSelectWorkoutDay={handleSelectWorkoutDay}
            onToggleExerciseDone={handleToggleExerciseDone}
            onSetCompletedSets={handleSetCompletedSets}
            onUpdateWeightUsed={handleUpdateWeightUsed}
            onResetDayProgress={handleResetDayProgress}
            onStartRestTimer={(sec, label) => {
              setTimerSeconds(sec);
              setTimerLabel(label);
            }}
            onAddCardio={handleAddCardio}
            onDeleteCardio={handleDeleteCardio}
          />
        )}

        {activeTab === 'scanner' && (
          <ScannerTab
            profile={data.profile}
            onSaveApiKey={handleSaveApiKey}
            onLogMeal={(meal) => {
              handleLogMeal(meal);
              setActiveTab('nutrition');
            }}
          />
        )}

        {activeTab === 'nutrition' && (
          <NutritionTab
            profile={data.profile}
            log={currentLog}
            targets={targets}
            onLogMeal={handleLogMeal}
            onDeleteMeal={handleDeleteMeal}
            onOpenScanner={() => setActiveTab('scanner')}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileTab
            data={data}
            targets={targets}
            canInstallPwa={Boolean(installPrompt)}
            onInstallPwa={() => void handleInstallPwa()}
            onUpdateProfile={handleUpdateProfile}
            onLogWeight={handleLogWeight}
            onImportData={(imported) => {
              setData(imported);
              showToast('นำเข้าข้อมูลสำรองเรียบร้อยแล้ว ✓');
            }}
          />
        )}
      </main>

      {/* Floating Rest Timer */}
      {timerSeconds > 0 && (
        <div className="timer-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <Clock size={18} className="text-emerald" style={{ flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                พักระหว่างเซ็ต · {timerLabel}
              </div>
              <div className="num text-emerald" style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                {formatTimer(timerSeconds)}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setTimerSeconds((s) => s + 15)}
            >
              +15 วิ
            </button>
            <button
              className="btn btn-danger btn-sm"
              aria-label="ปิดตัวจับเวลา"
              onClick={() => setTimerSeconds(0)}
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <nav className="bottom-nav" aria-label="เมนูหลัก">
        <button
          className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <LayoutDashboard size={20} />
          <span>ภาพรวม</span>
        </button>

        <button
          className={`nav-item ${activeTab === 'workout' ? 'active' : ''}`}
          onClick={() => setActiveTab('workout')}
        >
          <Dumbbell size={20} />
          <span>ตาราง 7 วัน</span>
        </button>

        <button
          className={`nav-item nav-item-scan ${activeTab === 'scanner' ? 'active' : ''}`}
          onClick={() => setActiveTab('scanner')}
        >
          <div className="scan-fab">
            <Camera size={17} strokeWidth={2.5} />
          </div>
          <span>สแกนอาหาร</span>
        </button>

        <button
          className={`nav-item ${activeTab === 'nutrition' ? 'active' : ''}`}
          onClick={() => setActiveTab('nutrition')}
        >
          <Utensils size={20} />
          <span>โภชนาการ</span>
        </button>

        <button
          className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          <User size={20} />
          <span>โปรไฟล์</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
