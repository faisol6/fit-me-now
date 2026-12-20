import React, { Suspense, useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Play, XCircle } from 'lucide-react';
import { VisualDemoKey } from '../types';
import { EXERCISE_MEDIA } from '../data/exerciseMedia';
import { MuscleMapBadge } from './MuscleMapBadge';

const Exercise3DViewer = React.lazy(() =>
  import('./Exercise3DViewer').then((m) => ({ default: m.Exercise3DViewer }))
);

export type DemoVisualMode = 'video' | '3d' | 'muscles' | 'compact';

interface ExerciseDemoVisualProps {
  visualKey: VisualDemoKey;
  mode?: DemoVisualMode;
}

export const ExerciseDemoVisual: React.FC<ExerciseDemoVisualProps> = ({
  visualKey,
  mode = 'video',
}) => {
  const spec = EXERCISE_MEDIA[visualKey] ?? EXERCISE_MEDIA['bench-press'];
  const [selectedVideoIdx, setSelectedVideoIdx] = useState(0);
  const [thumbFailed, setThumbFailed] = useState(false);

  useEffect(() => {
    setSelectedVideoIdx(0);
    setThumbFailed(false);
  }, [visualKey]);

  const activeVideo = spec.videos[selectedVideoIdx] ?? spec.videos[0];
  const thumbUrl = activeVideo ? `https://i.ytimg.com/vi/${activeVideo.id}/mqdefault.jpg` : '';

  // Compact thumbnail for WorkoutTab exercise cards
  if (mode === 'compact') {
    return (
      <div
        style={{
          width: 92,
          height: 64,
          borderRadius: 12,
          background: '#0b101a',
          border: `1px solid ${spec.accent}55`,
          overflow: 'hidden',
          flexShrink: 0,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {thumbUrl && !thumbFailed ? (
          <>
            <img
              src={thumbUrl}
              alt={spec.muscleLabel}
              loading="lazy"
              onError={() => setThumbFailed(true)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
                filter: 'brightness(0.84)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.58) 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  background: 'rgba(16, 185, 129, 0.92)',
                  color: '#04130d',
                  display: 'grid',
                  placeItems: 'center',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.45)',
                }}
              >
                <Play size={13} fill="currentColor" style={{ marginLeft: 1 }} />
              </div>
            </div>
            <span
              style={{
                position: 'absolute',
                bottom: 3,
                right: 4,
                fontSize: '0.58rem',
                fontWeight: 800,
                padding: '1px 4px',
                borderRadius: 5,
                background: 'rgba(9, 13, 22, 0.84)',
                color: '#e2e8f0',
                letterSpacing: '0.02em',
              }}
            >
              คลิป+3D
            </span>
          </>
        ) : (
          <MuscleMapBadge primary={spec.primaryMuscles} secondary={spec.secondaryMuscles} mode="mini" />
        )}
      </div>
    );
  }

  // Interactive 360° 3D Anatomical Animation mode
  if (mode === '3d') {
    return (
      <Suspense
        fallback={
          <div
            style={{
              height: 270,
              borderRadius: 16,
              background: '#0c1018',
              border: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#94a3b8',
              fontSize: '0.82rem',
            }}
          >
            กำลังโหลดโมเดล 3D หมุนได้ 360°...
          </div>
        }
      >
        <Exercise3DViewer visualKey={visualKey} />
      </Suspense>
    );
  }

  // Full Anatomical Muscle Map + Form Check Breakdown
  if (mode === 'muscles') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <MuscleMapBadge primary={spec.primaryMuscles} secondary={spec.secondaryMuscles} mode="full" />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          <div
            style={{
              borderRadius: 12,
              padding: '9px 11px',
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: '#a7f3d0',
              fontSize: '0.78rem',
              lineHeight: 1.48,
              display: 'flex',
              gap: 8,
              alignItems: 'flex-start',
            }}
          >
            <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 1, color: '#34d399' }} />
            <div>
              <strong>ท่าที่ถูกต้อง:</strong> {spec.rightCue}
            </div>
          </div>

          <div
            style={{
              borderRadius: 12,
              padding: '9px 11px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#fecaca',
              fontSize: '0.78rem',
              lineHeight: 1.48,
              display: 'flex',
              gap: 8,
              alignItems: 'flex-start',
            }}
          >
            <XCircle size={16} style={{ flexShrink: 0, marginTop: 1, color: '#f87171' }} />
            <div>
              <strong>จุดที่มักเล่นผิด:</strong> {spec.wrongCue}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default Mode: Embedded Real Instructor Video Player
  const embedSrc = activeVideo
    ? `https://www.youtube-nocookie.com/embed/${activeVideo.id}?rel=0&modestbranding=1&playsinline=1`
    : '';
  const watchUrl = activeVideo ? `https://www.youtube.com/watch?v=${activeVideo.id}` : '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {/* Video Selector Pills when multiple curated videos exist */}
      {spec.videos.length > 1 && (
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {spec.videos.map((v, idx) => {
            const active = idx === selectedVideoIdx;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedVideoIdx(idx)}
                style={{
                  flex: 1,
                  minWidth: 118,
                  padding: '6px 9px',
                  borderRadius: 10,
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: active ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.1)',
                  background: active ? 'rgba(16, 185, 129, 0.18)' : 'rgba(255,255,255,0.04)',
                  color: active ? '#6ee7b7' : '#cbd5e1',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 6,
                }}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {v.lang === 'th' ? '🇹🇭 ' : '🎥 '}
                  {v.label}
                </span>
                <span style={{ fontSize: '0.65rem', opacity: 0.78, flexShrink: 0 }}>{v.duration}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* 16:9 Embedded Real Instructor Video Frame */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16 / 9',
          borderRadius: 15,
          overflow: 'hidden',
          background: '#090d16',
          border: `1px solid ${spec.accent}44`,
        }}
      >
        {embedSrc && (
          <iframe
            key={activeVideo.id}
            src={embedSrc}
            title={activeVideo.label}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            style={{
              width: '100%',
              height: '100%',
              border: 0,
              display: 'block',
            }}
          />
        )}
      </div>

      {/* Video Channel Bar + Mini Muscle Map + Quick Open in YouTube */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 12,
          padding: '7px 10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <MuscleMapBadge primary={spec.primaryMuscles} secondary={spec.secondaryMuscles} mode="mini" />
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: '0.76rem',
                fontWeight: 700,
                color: '#f1f5f9',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {activeVideo?.channel} · {activeVideo?.duration}
            </div>
            <div style={{ fontSize: '0.69rem', color: '#94a3b8' }}>โฟกัส: {spec.muscleLabel}</div>
          </div>
        </div>

        <a
          href={watchUrl}
          target="_blank"
          rel="noreferrer"
          className="btn btn-secondary btn-sm"
          style={{
            textDecoration: 'none',
            padding: '5px 9px',
            fontSize: '0.7rem',
            flexShrink: 0,
          }}
        >
          YouTube <ExternalLink size={11} />
        </a>
      </div>

      {/* Quick Form Check Strip right under the video */}
      <div
        style={{
          borderRadius: 11,
          padding: '7px 10px',
          background: 'rgba(16, 185, 129, 0.08)',
          border: '1px solid rgba(16, 185, 129, 0.24)',
          fontSize: '0.74rem',
          color: '#a7f3d0',
          lineHeight: 1.45,
        }}
      >
        <strong>✅ จุดโฟกัส:</strong> {spec.rightCue}
      </div>
    </div>
  );
};
