import React, { useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Flame,
  Layers,
  Play,
  PlayCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { estimateExerciseCalories } from '../lib/nutrition';
import { Exercise } from '../types';
import { ExerciseDemoVisual } from './ExerciseDemoVisual';

interface ExerciseGuideModalProps {
  exercise: Exercise;
  weightKg: number;
  onClose: () => void;
}

export const ExerciseGuideModal: React.FC<ExerciseGuideModalProps> = ({
  exercise,
  weightKg,
  onClose,
}) => {
  const [viewMode, setViewMode] = useState<'animated' | 'side-by-side'>('animated');
  const kcal = estimateExerciseCalories(exercise, weightKg);

  const ytThaiUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(exercise.videoQueryTh)}`;
  const ytEnUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(exercise.videoQueryEn)}`;
  const ytShortsUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${exercise.videoQueryEn} shorts`)}`;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(4, 7, 13, 0.82)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        padding: '12px 10px',
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: 520,
          maxHeight: '90dvh',
          overflowY: 'auto',
          borderRadius: 22,
          borderColor: 'rgba(16, 185, 129, 0.35)',
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 13,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 5 }}>
              <span className="badge badge-emerald">{exercise.muscleGroup}</span>
              <span className="badge badge-amber">
                <Flame size={11} /> ~{kcal} kcal
              </span>
              <span className="badge badge-slate num">
                {exercise.sets} เซ็ต × {exercise.reps}
              </span>
            </div>
            <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800 }}>{exercise.thaiName}</h3>
            <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>{exercise.name}</div>
          </div>

          <button
            className="btn btn-secondary btn-sm"
            aria-label="ปิดหน้าต่างสอนท่า"
            onClick={onClose}
            style={{ padding: 7 }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Toggle Animated vs Side-by-Side */}
        <div className="grid-2" style={{ gap: 6 }}>
          <button
            className={`btn btn-sm ${viewMode === 'animated' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('animated')}
          >
            <Play size={14} /> ภาพเคลื่อนไหว
          </button>
          <button
            className={`btn btn-sm ${viewMode === 'side-by-side' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('side-by-side')}
          >
            <Layers size={14} /> เทียบ 2 จังหวะชัดๆ
          </button>
        </div>

        {/* Visual Demonstration */}
        <ExerciseDemoVisual visualKey={exercise.visualKey} mode={viewMode} />

        {/* Real Video Tutorials (YouTube) */}
        <div
          style={{
            background: 'rgba(244, 63, 94, 0.08)',
            border: '1px solid rgba(244, 63, 94, 0.25)',
            borderRadius: 14,
            padding: 12,
          }}
        >
          <div
            style={{
              fontSize: '0.82rem',
              fontWeight: 700,
              color: '#fecdd3',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              marginBottom: 8,
            }}
          >
            <PlayCircle size={16} className="text-rose" />
            ดูวิดีโอสอนท่าจริงแบบชัดเจน (YouTube)
          </div>
          <div className="grid-2" style={{ gap: 8 }}>
            <a
              href={ytThaiUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-sm"
              style={{
                background: '#e11d48',
                color: '#fff',
                textDecoration: 'none',
              }}
            >
              <Play size={14} fill="currentColor" /> วิดีโอสอน (ภาษาไทย)
              <ExternalLink size={12} />
            </a>
            <a
              href={ytEnUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
              style={{ textDecoration: 'none' }}
            >
              <Play size={14} /> Proper Form (EN)
              <ExternalLink size={12} />
            </a>
          </div>
          <a
            href={ytShortsUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              marginTop: 8,
              fontSize: '0.75rem',
              color: '#fda4af',
              textDecoration: 'underline',
            }}
          >
            ดูคลิปสั้น 30 วิ (YouTube Shorts) <ExternalLink size={11} />
          </a>
        </div>

        {/* Step-by-step instructions */}
        <div
          style={{
            background: 'rgba(9, 13, 22, 0.6)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 14,
            padding: 12,
          }}
        >
          <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: 8, color: '#34d399' }}>
            วิธีเล่นทีละขั้นตอน:
          </div>
          <ol
            style={{
              margin: 0,
              paddingLeft: 18,
              fontSize: '0.81rem',
              color: '#e2e8f0',
              display: 'flex',
              flexDirection: 'column',
              gap: 7,
              lineHeight: 1.5,
            }}
          >
            {exercise.steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>

        {/* Caution & Progression */}
        <div
          style={{
            background: 'rgba(245, 158, 11, 0.1)',
            border: '1px solid rgba(245, 158, 11, 0.28)',
            borderRadius: 14,
            padding: 11,
            fontSize: '0.8rem',
            color: '#fde68a',
            display: 'flex',
            gap: 8,
            alignItems: 'flex-start',
          }}
        >
          <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>ข้อควรระวัง:</strong> {exercise.caution}
          </div>
        </div>

        {exercise.progressionNote && (
          <div
            style={{
              background: 'rgba(56, 189, 248, 0.1)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              borderRadius: 14,
              padding: 11,
              fontSize: '0.79rem',
              color: '#bae6fd',
              display: 'flex',
              gap: 8,
              alignItems: 'flex-start',
            }}
          >
            <Sparkles size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>วิธีพัฒนาต่อ:</strong> {exercise.progressionNote}
            </div>
          </div>
        )}

        <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>
          น้ำหนัก/ความหนักแนะนำ: <strong style={{ color: '#f8fafc' }}>{exercise.recommendedWeight}</strong>
        </div>

        <button className="btn btn-primary btn-block" onClick={onClose}>
          เข้าใจท่าแล้ว กลับไปลุยต่อ
        </button>
      </div>
    </div>
  );
};
