import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  KeyRound,
  Loader2,
  Plus,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  analyzeFoodPhotoWithGemini,
  compressImageToBase64,
  getDemoFoodAnalysis,
} from '../lib/aiFoodScanner';
import { FoodAnalysisResult, MealType, UserProfile } from '../types';

interface ScannerTabProps {
  profile: UserProfile;
  onSaveApiKey: (key: string) => void;
  onLogMeal: (meal: {
    mealType: MealType;
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    portion?: string;
    source: 'ai';
    aiTip?: string;
  }) => void;
}

export const ScannerTab: React.FC<ScannerTabProps> = ({
  profile,
  onSaveApiKey,
  onLogMeal,
}) => {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imagePayload, setImagePayload] = useState<{ base64: string; mimeType: string } | null>(null);
  const [extraNote, setExtraNote] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<FoodAnalysisResult | null>(null);

  // Editable result fields before logging
  const [dishName, setDishName] = useState('');
  const [calories, setCalories] = useState(0);
  const [protein, setProtein] = useState(0);
  const [carbs, setCarbs] = useState(0);
  const [fat, setFat] = useState(0);
  const [multiplier, setMultiplier] = useState(1);
  const [mealType, setMealType] = useState<MealType>('lunch');

  // API key inline editor
  const [showKeySetup, setShowKeySetup] = useState(!profile.geminiApiKey);
  const [apiKeyDraft, setApiKeyDraft] = useState(profile.geminiApiKey);

  const applyResult = (res: FoodAnalysisResult) => {
    setResult(res);
    setDishName(res.dishName);
    setCalories(res.calories);
    setProtein(res.protein);
    setCarbs(res.carbs);
    setFat(res.fat);
    setMultiplier(1);
  };

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    setResult(null);

    try {
      const compressed = await compressImageToBase64(file);
      setPreviewUrl(compressed.previewUrl);
      setImagePayload({ base64: compressed.base64, mimeType: compressed.mimeType });

      if (profile.geminiApiKey.trim()) {
        await runAnalysis(compressed.base64, compressed.mimeType);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'ไม่สามารถอ่านไฟล์ภาพได้');
    }
  };

  const runAnalysis = async (b64?: string, mime?: string) => {
    const targetB64 = b64 ?? imagePayload?.base64;
    const targetMime = mime ?? imagePayload?.mimeType;
    if (!targetB64 || !targetMime) {
      setErrorMsg('กรุณาถ่ายรูปหรือเลือกรูปอาหารก่อนวิเคราะห์');
      return;
    }

    if (!profile.geminiApiKey.trim()) {
      setShowKeySetup(true);
      setErrorMsg('กรุณาใส่ Gemini API Key ฟรีด้านล่างก่อน หรือกดปุ่ม "ทดลองตัวอย่าง" เพื่อดูการทำงาน');
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg(null);
    try {
      const analysis = await analyzeFoodPhotoWithGemini(targetB64, targetMime, profile, extraNote);
      applyResult(analysis);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดระหว่างวิเคราะห์ภาพ';
      setErrorMsg(msg === 'NO_API_KEY' ? 'กรุณาใส่ Gemini API Key ก่อนใช้งาน' : msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRunDemo = () => {
    setErrorMsg(null);
    applyResult(getDemoFoodAnalysis());
  };

  const handleConfirmLog = () => {
    if (!dishName.trim()) return;
    onLogMeal({
      mealType,
      name: dishName.trim(),
      calories: Math.round(calories * multiplier),
      protein: Math.round(protein * multiplier),
      carbs: Math.round(carbs * multiplier),
      fat: Math.round(fat * multiplier),
      portion:
        multiplier === 1
          ? result?.portionDescription
          : `${result?.portionDescription ?? '1 จาน'} (×${multiplier})`,
      source: 'ai',
      aiTip: result?.coachingTip,
    });
    // Reset for next scan
    setResult(null);
    setPreviewUrl(null);
    setImagePayload(null);
    setExtraNote('');
  };

  const hasKey = Boolean(profile.geminiApiKey.trim());

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Header / Camera Capture Card */}
      <div className="card card-hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 7 }}>
              <Sparkles size={19} className="text-emerald" />
              AI สแกนภาพอาหารคำนวณแคลอรี่
            </h2>
            <p style={{ margin: '3px 0 0', fontSize: '0.78rem', color: '#94a3b8' }}>
              ถ่ายรูปมื้ออาหารให้ Gemini AI ประเมินแคลอรี่ โปรตีน คาร์บ ไขมัน และคำแนะนำเฉพาะหุ่นคุณ
            </p>
          </div>
          <button
            className={`badge ${hasKey ? 'badge-emerald' : 'badge-amber'}`}
            onClick={() => setShowKeySetup((v) => !v)}
          >
            <KeyRound size={12} />
            {hasKey ? 'พร้อมใช้ AI' : 'ตั้งค่าคีย์ฟรี'}
          </button>
        </div>

        {/* Hidden file inputs */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: 'none' }}
          onChange={(e) => {
            void handleFileSelected(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={(e) => {
            void handleFileSelected(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        {/* Preview area */}
        {previewUrl ? (
          <div style={{ position: 'relative', marginBottom: 12 }}>
            <img
              src={previewUrl}
              alt="ภาพอาหารที่เลือก"
              style={{
                width: '100%',
                maxHeight: 260,
                objectFit: 'cover',
                borderRadius: 14,
                border: '1px solid rgba(255,255,255,0.12)',
                display: 'block',
              }}
            />
            {isAnalyzing && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 14,
                  background: 'rgba(9, 13, 22, 0.72)',
                  backdropFilter: 'blur(4px)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <Loader2 size={32} className="text-emerald" style={{ animation: 'spin 1s linear infinite' }} />
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>AI กำลังวิเคราะห์อาหารในภาพ...</div>
                <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                  กำลังคำนวณแคลอรี่และสารอาหาร
                </div>
              </div>
            )}
          </div>
        ) : (
          <div
            style={{
              border: '1.5px dashed rgba(16, 185, 129, 0.38)',
              borderRadius: 16,
              padding: '24px 16px',
              textAlign: 'center',
              background: 'rgba(9, 13, 22, 0.45)',
              marginBottom: 12,
            }}
          >
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: 16,
                background: 'rgba(16, 185, 129, 0.14)',
                color: '#34d399',
                display: 'grid',
                placeItems: 'center',
                margin: '0 auto 10px',
              }}
            >
              <Camera size={28} />
            </div>
            <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>ถ่ายรูปจานอาหารของคุณได้เลย</div>
            <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: 3 }}>
              รองรับอาหารไทย อาหารตามสั่ง ข้าวกล่อง เวย์ และเครื่องดื่มทุกชนิด
            </div>
          </div>
        )}

        {/* Capture / Gallery Buttons */}
        <div className="grid-2" style={{ marginBottom: 10 }}>
          <button
            className="btn btn-primary"
            disabled={isAnalyzing}
            onClick={() => cameraInputRef.current?.click()}
          >
            <Camera size={17} />
            เปิดกล้องถ่ายรูป
          </button>
          <button
            className="btn btn-secondary"
            disabled={isAnalyzing}
            onClick={() => galleryInputRef.current?.click()}
          >
            <ImageIcon size={17} />
            เลือกรูปจากเครื่อง
          </button>
        </div>

        {/* Optional Note to improve accuracy */}
        <input
          className="input"
          style={{ fontSize: '0.82rem', marginBottom: 10 }}
          placeholder="ระบุเพิ่มเพื่อให้ AI แม่นขึ้น (ไม่บังคับ) เช่น ข้าวครึ่งจาน ไก่ไม่เอาหนัง"
          value={extraNote}
          onChange={(e) => setExtraNote(e.target.value)}
        />

        <div style={{ display: 'flex', gap: 8 }}>
          {imagePayload && (
            <button
              className="btn btn-primary"
              style={{ flex: 1 }}
              disabled={isAnalyzing}
              onClick={() => void runAnalysis()}
            >
              {isAnalyzing ? <Loader2 size={16} /> : <Wand2 size={16} />}
              {result ? 'วิเคราะห์ภาพนี้อีกครั้ง' : 'วิเคราะห์ภาพด้วย AI'}
            </button>
          )}
          <button
            className="btn btn-secondary btn-sm"
            style={{ flex: imagePayload ? undefined : 1 }}
            disabled={isAnalyzing}
            onClick={handleRunDemo}
          >
            <Sparkles size={14} className="text-amber" />
            ทดลองวิเคราะห์ตัวอย่าง (Demo)
          </button>
        </div>

        {errorMsg && (
          <div
            style={{
              marginTop: 10,
              padding: '10px 12px',
              borderRadius: 12,
              background: 'rgba(244, 63, 94, 0.14)',
              border: '1px solid rgba(244, 63, 94, 0.35)',
              fontSize: '0.8rem',
              color: '#fecdd3',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Analysis Result Card */}
      {result && (
        <div
          className="card"
          style={{
            borderColor: 'rgba(16, 185, 129, 0.45)',
            background: 'linear-gradient(175deg, rgba(16, 185, 129, 0.1), rgba(16, 24, 40, 0.96))',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span className="badge badge-emerald">
              <CheckCircle2 size={13} />
              {result.isDemo ? 'ผลวิเคราะห์ตัวอย่าง' : 'AI วิเคราะห์เสร็จแล้ว'}
            </span>
            <span className="badge badge-slate">
              ความมั่นใจ:{' '}
              {result.confidence === 'high' ? 'สูง' : result.confidence === 'medium' ? 'ปานกลาง' : 'คร่าวๆ'}
            </span>
          </div>

          <label className="field-label">ชื่อเมนูอาหาร (แก้ไขได้)</label>
          <input
            className="input"
            value={dishName}
            onChange={(e) => setDishName(e.target.value)}
            style={{ fontWeight: 700, marginBottom: 10 }}
          />

          {/* Portion Multiplier */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
              ปริมาณที่กินจริง ({result.portionDescription})
            </span>
            <div style={{ display: 'flex', gap: 5 }}>
              {[0.5, 1, 1.5, 2].map((m) => (
                <button
                  key={m}
                  className={`set-pill ${multiplier === m ? 'completed' : ''}`}
                  onClick={() => setMultiplier(m)}
                >
                  ×{m}
                </button>
              ))}
            </div>
          </div>

          {/* Editable Nutrition Grid */}
          <div className="grid-4" style={{ marginBottom: 12 }}>
            <div className="stat-mini">
              <div className="stat-mini-label">แคลอรี่</div>
              <input
                type="number"
                className="input num"
                style={{ padding: '4px 6px', fontSize: '1rem', fontWeight: 800, marginTop: 4 }}
                value={Math.round(calories * multiplier)}
                onChange={(e) => setCalories(Math.round((Number(e.target.value) || 0) / multiplier))}
              />
            </div>
            <div className="stat-mini">
              <div className="stat-mini-label text-emerald">โปรตีน(g)</div>
              <input
                type="number"
                className="input num"
                style={{ padding: '4px 6px', fontSize: '1rem', fontWeight: 800, marginTop: 4 }}
                value={Math.round(protein * multiplier)}
                onChange={(e) => setProtein(Math.round((Number(e.target.value) || 0) / multiplier))}
              />
            </div>
            <div className="stat-mini">
              <div className="stat-mini-label text-cyan">คาร์บ(g)</div>
              <input
                type="number"
                className="input num"
                style={{ padding: '4px 6px', fontSize: '1rem', fontWeight: 800, marginTop: 4 }}
                value={Math.round(carbs * multiplier)}
                onChange={(e) => setCarbs(Math.round((Number(e.target.value) || 0) / multiplier))}
              />
            </div>
            <div className="stat-mini">
              <div className="stat-mini-label text-amber">ไขมัน(g)</div>
              <input
                type="number"
                className="input num"
                style={{ padding: '4px 6px', fontSize: '1rem', fontWeight: 800, marginTop: 4 }}
                value={Math.round(fat * multiplier)}
                onChange={(e) => setFat(Math.round((Number(e.target.value) || 0) / multiplier))}
              />
            </div>
          </div>

          {/* Breakdown */}
          {result.itemsBreakdown.length > 0 && (
            <div
              style={{
                background: 'rgba(9, 13, 22, 0.55)',
                borderRadius: 12,
                padding: 10,
                marginBottom: 10,
                fontSize: '0.78rem',
              }}
            >
              <div style={{ color: '#94a3b8', fontWeight: 600, marginBottom: 4 }}>รายละเอียดส่วนประกอบ:</div>
              <ul style={{ margin: 0, paddingLeft: 16, color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: 3 }}>
                {result.itemsBreakdown.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {/* AI Coach Tip */}
          <div
            style={{
              background: 'rgba(56, 189, 248, 0.1)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              borderRadius: 12,
              padding: 10,
              fontSize: '0.8rem',
              color: '#bae6fd',
              marginBottom: 12,
            }}
          >
            <strong>คำแนะนำโค้ช AI:</strong> {result.coachingTip}
          </div>

          {/* Meal Type Selector & Save Button */}
          <div className="grid-4" style={{ marginBottom: 10 }}>
            {(
              [
                ['breakfast', 'มื้อเช้า'],
                ['lunch', 'มื้อเที่ยง'],
                ['dinner', 'มื้อเย็น'],
                ['snack', 'ของว่าง'],
              ] as [MealType, string][]
            ).map(([mt, label]) => (
              <button
                key={mt}
                className={`btn btn-sm ${mealType === mt ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setMealType(mt)}
              >
                {label}
              </button>
            ))}
          </div>

          <button className="btn btn-primary btn-block" onClick={handleConfirmLog}>
            <Plus size={17} />
            บันทึกเข้ามื้ออาหารวันนี้ ({Math.round(calories * multiplier)} kcal)
          </button>
        </div>
      )}

      {/* Gemini API Key Setup Guide */}
      {showKeySetup && (
        <div className="card">
          <div className="section-title">
            <span className="section-title-left">
              <KeyRound size={17} className="text-amber" />
              วิธีเปิดใช้งาน AI สแกนรูปฟรี (Google Gemini)
            </span>
          </div>
          <ol
            style={{
              margin: '0 0 12px',
              paddingLeft: 18,
              fontSize: '0.8rem',
              color: '#cbd5e1',
              display: 'flex',
              flexDirection: 'column',
              gap: 5,
            }}
          >
            <li>
              กดไปที่{' '}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                style={{ color: '#38bdf8', textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: 3 }}
              >
                Google AI Studio (รับฟรี) <ExternalLink size={12} />
              </a>{' '}
              แล้วล็อกอินด้วยบัญชี Google
            </li>
            <li>กดปุ่ม <strong>Create API Key</strong> แล้วคัดลอกคีย์มาวางด้านล่าง</li>
            <li>
              คีย์จะถูกเก็บไว้เฉพาะในมือถือของคุณ (<code>localStorage</code>) ปลอดภัย ใช้งานบน GitHub Pages ได้ฟรีทันที
            </li>
          </ol>

          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="password"
              className="input"
              placeholder="วาง Gemini API Key (AIza...)"
              value={apiKeyDraft}
              onChange={(e) => setApiKeyDraft(e.target.value)}
            />
            <button
              className="btn btn-primary"
              style={{ flexShrink: 0 }}
              onClick={() => {
                onSaveApiKey(apiKeyDraft.trim());
                if (apiKeyDraft.trim()) setShowKeySetup(false);
              }}
            >
              บันทึกคีย์
            </button>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};
