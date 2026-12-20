import React from 'react';
import { MUSCLE_THAI_NAMES, MuscleId } from '../data/exerciseMedia';

interface MuscleMapBadgeProps {
  primary: MuscleId[];
  secondary?: MuscleId[];
  mode?: 'mini' | 'full';
}

const BodyFrontSvg: React.FC<{ primary: MuscleId[]; secondary: MuscleId[]; width: number }> = ({
  primary,
  secondary,
  width,
}) => {
  const fillOf = (id: MuscleId) => {
    if (primary.includes(id)) return '#ff5722';
    if (secondary.includes(id)) return '#f59e0b';
    return '#334155';
  };
  const glowOf = (id: MuscleId) => (primary.includes(id) ? 'url(#mglow)' : undefined);

  return (
    <svg viewBox="0 0 120 220" width={width} style={{ height: 'auto', display: 'block' }}>
      <defs>
        <filter id="mglow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* Silhouette outline */}
      <g fill="#1e293b" stroke="#64748b" strokeWidth="1.2">
        <ellipse cx="60" cy="22" rx="11" ry="13" />
        <rect x="54" y="34" width="12" height="10" rx="3" />
        <path d="M36,46 Q60,40 84,46 L78,108 L42,108 Z" />
        <path d="M42,108 L78,108 L74,126 L46,126 Z" fill="#0f172a" />
        {/* Legs base */}
        <path d="M44,124 L57,124 L55,208 L44,208 Z" />
        <path d="M63,124 L76,124 L76,208 L65,208 Z" />
      </g>

      {/* Front Delts & Side Delts */}
      <ellipse cx="33" cy="54" rx="8.5" ry="10" fill={fillOf('side-delts')} filter={glowOf('side-delts')} />
      <ellipse cx="87" cy="54" rx="8.5" ry="10" fill={fillOf('side-delts')} filter={glowOf('side-delts')} />
      <ellipse cx="38" cy="54" rx="6" ry="8" fill={fillOf('front-delts')} filter={glowOf('front-delts')} />
      <ellipse cx="82" cy="54" rx="6" ry="8" fill={fillOf('front-delts')} filter={glowOf('front-delts')} />

      {/* Pectoralis Major (Chest) */}
      <path d="M42,50 Q51,48 59,53 L58,69 Q47,72 41,65 Z" fill={fillOf('chest')} filter={glowOf('chest')} />
      <path d="M78,50 Q69,48 61,53 L62,69 Q73,72 79,65 Z" fill={fillOf('chest')} filter={glowOf('chest')} />

      {/* Biceps */}
      <ellipse cx="29" cy="76" rx="5.5" ry="12" fill={fillOf('biceps')} filter={glowOf('biceps')} />
      <ellipse cx="91" cy="76" rx="5.5" ry="12" fill={fillOf('biceps')} filter={glowOf('biceps')} />

      {/* Forearms */}
      <path d="M24,89 L32,89 L28,116 L21,116 Z" fill={fillOf('forearms')} filter={glowOf('forearms')} />
      <path d="M88,89 L96,89 L99,116 L92,116 Z" fill={fillOf('forearms')} filter={glowOf('forearms')} />

      {/* Abs */}
      <g fill={fillOf('abs')} filter={glowOf('abs')}>
        <rect x="52" y="72" width="7" height="8" rx="2.5" />
        <rect x="61" y="72" width="7" height="8" rx="2.5" />
        <rect x="52" y="82" width="7" height="8" rx="2.5" />
        <rect x="61" y="82" width="7" height="8" rx="2.5" />
        <rect x="53" y="92" width="6" height="10" rx="2.5" />
        <rect x="61" y="92" width="6" height="10" rx="2.5" />
      </g>

      {/* Obliques */}
      <path d="M43,72 L50,74 L50,101 L45,103 Z" fill={fillOf('obliques')} filter={glowOf('obliques')} />
      <path d="M77,72 L70,74 L70,101 L75,103 Z" fill={fillOf('obliques')} filter={glowOf('obliques')} />

      {/* Quads */}
      <path d="M44,125 Q51,123 57,127 L55,163 Q48,166 43,159 Z" fill={fillOf('quads')} filter={glowOf('quads')} />
      <path d="M76,125 Q69,123 63,127 L65,163 Q72,166 77,159 Z" fill={fillOf('quads')} filter={glowOf('quads')} />

      {/* Front Calves (Tibialis / Side Gastroc peek) */}
      <ellipse cx="48" cy="184" rx="4.5" ry="13" fill={fillOf('calves')} filter={glowOf('calves')} />
      <ellipse cx="72" cy="184" rx="4.5" ry="13" fill={fillOf('calves')} filter={glowOf('calves')} />
    </svg>
  );
};

const BodyBackSvg: React.FC<{ primary: MuscleId[]; secondary: MuscleId[]; width: number }> = ({
  primary,
  secondary,
  width,
}) => {
  const fillOf = (id: MuscleId) => {
    if (primary.includes(id)) return '#ff5722';
    if (secondary.includes(id)) return '#f59e0b';
    return '#334155';
  };
  const glowOf = (id: MuscleId) => (primary.includes(id) ? 'url(#mglow2)' : undefined);

  return (
    <svg viewBox="0 0 120 220" width={width} style={{ height: 'auto', display: 'block' }}>
      <defs>
        <filter id="mglow2" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* Silhouette outline */}
      <g fill="#1e293b" stroke="#64748b" strokeWidth="1.2">
        <ellipse cx="60" cy="22" rx="11" ry="13" />
        <rect x="54" y="34" width="12" height="10" rx="3" />
        <path d="M36,46 Q60,40 84,46 L78,108 L42,108 Z" />
        <path d="M44,124 L57,124 L55,208 L44,208 Z" />
        <path d="M63,124 L76,124 L76,208 L65,208 Z" />
      </g>

      {/* Upper Back / Traps & Rhomboids */}
      <path d="M51,39 L69,39 L76,55 L60,76 L44,55 Z" fill={fillOf('upper-back')} filter={glowOf('upper-back')} />

      {/* Rear Delts */}
      <ellipse cx="35" cy="54" rx="8" ry="9" fill={fillOf('rear-delts')} filter={glowOf('rear-delts')} />
      <ellipse cx="85" cy="54" rx="8" ry="9" fill={fillOf('rear-delts')} filter={glowOf('rear-delts')} />

      {/* Lats (V-taper wings) */}
      <path d="M40,60 L54,70 L53,94 L44,92 Z" fill={fillOf('lats')} filter={glowOf('lats')} />
      <path d="M80,60 L66,70 L67,94 L76,92 Z" fill={fillOf('lats')} filter={glowOf('lats')} />

      {/* Lower Back */}
      <path d="M53,86 L67,86 L66,105 L54,105 Z" fill={fillOf('lower-back')} filter={glowOf('lower-back')} />

      {/* Triceps */}
      <ellipse cx="29" cy="76" rx="6" ry="13" fill={fillOf('triceps')} filter={glowOf('triceps')} />
      <ellipse cx="91" cy="76" rx="6" ry="13" fill={fillOf('triceps')} filter={glowOf('triceps')} />

      {/* Forearms */}
      <path d="M24,89 L32,89 L28,116 L21,116 Z" fill={fillOf('forearms')} filter={glowOf('forearms')} />
      <path d="M88,89 L96,89 L99,116 L92,116 Z" fill={fillOf('forearms')} filter={glowOf('forearms')} />

      {/* Glutes */}
      <ellipse cx="51" cy="117" rx="9" ry="11" fill={fillOf('glutes')} filter={glowOf('glutes')} />
      <ellipse cx="69" cy="117" rx="9" ry="11" fill={fillOf('glutes')} filter={glowOf('glutes')} />

      {/* Hamstrings */}
      <path d="M44,129 L57,129 L55,163 L45,162 Z" fill={fillOf('hamstrings')} filter={glowOf('hamstrings')} />
      <path d="M63,129 L76,129 L75,162 L65,163 Z" fill={fillOf('hamstrings')} filter={glowOf('hamstrings')} />

      {/* Calves */}
      <ellipse cx="49" cy="182" rx="6" ry="14" fill={fillOf('calves')} filter={glowOf('calves')} />
      <ellipse cx="71" cy="182" rx="6" ry="14" fill={fillOf('calves')} filter={glowOf('calves')} />
    </svg>
  );
};

export const MuscleMapBadge: React.FC<MuscleMapBadgeProps> = ({
  primary,
  secondary = [],
  mode = 'mini',
}) => {
  if (mode === 'mini') {
    const backFocus = primary.some((m) =>
      ['lats', 'upper-back', 'rear-delts', 'triceps', 'hamstrings', 'glutes', 'calves', 'lower-back'].includes(m)
    );
    return (
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 2,
          padding: '4px 5px',
          borderRadius: 10,
          background: 'rgba(9, 13, 22, 0.78)',
          border: '1px solid rgba(255,255,255,0.14)',
          backdropFilter: 'blur(6px)',
        }}
        title="กล้ามเนื้อหลักที่ทำงาน"
      >
        {backFocus ? (
          <BodyBackSvg primary={primary} secondary={secondary} width={34} />
        ) : (
          <BodyFrontSvg primary={primary} secondary={secondary} width={34} />
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        background: 'rgba(9, 13, 22, 0.85)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 16,
        padding: 14,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', gap: 10 }}>
        <div style={{ textAlign: 'center' }}>
          <BodyFrontSvg primary={primary} secondary={secondary} width={108} />
          <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: 4, fontWeight: 600 }}>ด้านหน้า (Front)</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <BodyBackSvg primary={primary} secondary={secondary} width={108} />
          <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: 4, fontWeight: 600 }}>ด้านหลัง (Back)</div>
        </div>
      </div>

      <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: '#ff5722',
              boxShadow: '0 0 8px #ff5722',
              display: 'inline-block',
            }}
          />
          <span style={{ fontSize: '0.74rem', color: '#cbd5e1', fontWeight: 700 }}>กล้ามเนื้อหลัก:</span>
          {primary.map((m) => (
            <span
              key={m}
              className="badge"
              style={{
                background: 'rgba(255, 87, 34, 0.16)',
                color: '#fdba74',
                borderColor: 'rgba(255, 87, 34, 0.45)',
              }}
            >
              {MUSCLE_THAI_NAMES[m]}
            </span>
          ))}
        </div>

        {secondary.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: '#f59e0b',
                display: 'inline-block',
              }}
            />
            <span style={{ fontSize: '0.74rem', color: '#94a3b8', fontWeight: 600 }}>กล้ามเนื้อรอง:</span>
            {secondary.map((m) => (
              <span
                key={m}
                className="badge"
                style={{
                  background: 'rgba(245, 158, 11, 0.12)',
                  color: '#fde68a',
                  borderColor: 'rgba(245, 158, 11, 0.35)',
                }}
              >
                {MUSCLE_THAI_NAMES[m]}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
