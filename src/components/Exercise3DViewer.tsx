import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { CheckCircle2, Pause, Play, RotateCw, XCircle } from 'lucide-react';
import { VisualDemoKey } from '../types';
import { CameraAngleId, EXERCISE_MEDIA } from '../data/exerciseMedia';
import {
  AnatomyRig,
  applyExercisePose,
  getCameraPresetSpherical,
  loadAnatomyRig,
  updateMuscleHighlights,
} from '../lib/exercise3dRig';
import { MuscleMapBadge } from './MuscleMapBadge';

interface Exercise3DViewerProps {
  visualKey: VisualDemoKey;
}

const ANGLE_OPTIONS: { id: CameraAngleId; label: string }[] = [
  { id: 'three-quarter', label: '3/4' },
  { id: 'front', label: 'หน้า' },
  { id: 'side', label: 'ข้าง' },
  { id: 'top', label: 'บน' },
  { id: 'back', label: 'หลัง' },
];

export const Exercise3DViewer: React.FC<Exercise3DViewerProps> = ({ visualKey }) => {
  const spec = EXERCISE_MEDIA[visualKey] ?? EXERCISE_MEDIA['bench-press'];
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [angle, setAngle] = useState<CameraAngleId>(spec.defaultAngle);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1>(1);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [formMode, setFormMode] = useState<'right' | 'wrong'>('right');
  const [phaseUi, setPhaseUi] = useState(0);
  const [loadingModel, setLoadingModel] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);

  // Mutable animation/camera refs so Three.js loop stays 60fps without re-mounting
  const stateRef = useRef({
    playing: true,
    speed: 1,
    autoOrbit: false,
    wrongMode: false,
    phase: 0,
    manualPhase: null as number | null,
    // Spherical orbit camera (current & target for smooth damping)
    theta: 0.68,
    phi: 1.24,
    radius: 2.45,
    targetY: 0.9,
    goalTheta: 0.68,
    goalPhi: 1.24,
    goalRadius: 2.45,
    goalTargetY: 0.9,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  // Sync React controls -> ref
  useEffect(() => {
    stateRef.current.playing = playing;
    stateRef.current.speed = speed;
    stateRef.current.autoOrbit = autoOrbit;
    stateRef.current.wrongMode = formMode === 'wrong';
  }, [playing, speed, autoOrbit, formMode]);

  // Reset preset when exercise changes
  useEffect(() => {
    setAngle(spec.defaultAngle);
    setFormMode('right');
    setAutoOrbit(false);
    setPlaying(true);
    const cam = getCameraPresetSpherical(spec.defaultAngle, visualKey);
    Object.assign(stateRef.current, {
      phase: 0,
      manualPhase: null,
      theta: cam.theta,
      phi: cam.phi,
      radius: cam.radius,
      targetY: cam.targetY,
      goalTheta: cam.theta,
      goalPhi: cam.phi,
      goalRadius: cam.radius,
      goalTargetY: cam.targetY,
    });
  }, [visualKey, spec.defaultAngle]);

  // Smoothly swing camera when user picks an angle button
  const selectAngle = (nextAngle: CameraAngleId) => {
    setAngle(nextAngle);
    setAutoOrbit(false);
    const cam = getCameraPresetSpherical(nextAngle, visualKey);
    stateRef.current.goalTheta = cam.theta;
    stateRef.current.goalPhi = cam.phi;
    stateRef.current.goalRadius = cam.radius;
    stateRef.current.goalTargetY = cam.targetY;
  };

  const toggleFormMode = (next: 'right' | 'wrong') => {
    setFormMode(next);
    if (next === 'wrong') {
      selectAngle(spec.formCheckAngle);
    }
  };

  // Mount Three.js scene & load sculpted Z-Anatomy GLB
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 340;
    const height = 285;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c1018);
    scene.fog = new THREE.Fog(0x0c1018, 4.8, 9.8);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 30);

    // Dark studio gym floor + subtle grid
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(5.5, 48),
      new THREE.MeshStandardMaterial({ color: 0x111622, roughness: 0.85, metalness: 0.08 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(6, 16, 0x243045, 0x171f2e);
    grid.position.y = 0.002;
    scene.add(grid);

    // Studio 3-point sculptural lighting (matching BodyX / UnbuildAthlete dark studio)
    const hemi = new THREE.HemisphereLight(0xe2ecff, 0x111827, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.65);
    keyLight.position.set(2.2, 4.4, 2.6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 12;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.6;
    keyLight.shadow.camera.bottom = -1.5;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa5c8ff, 1.05);
    rimLight.position.set(-2.5, 2.9, -2.6);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xffedd5, 0.42);
    fillLight.position.set(-2.0, 1.4, 2.2);
    scene.add(fillLight);

    let activeRig: AnatomyRig | null = null;
    let disposed = false;

    setLoadingModel(true);
    loadAnatomyRig()
      .then((rig) => {
        if (disposed) {
          rig.dispose();
          return;
        }
        activeRig = rig;
        scene.add(rig.group);
        setLoadingModel(false);
      })
      .catch(() => {
        if (!disposed) {
          setLoadingModel(false);
          setWebglFailed(true);
        }
      });

    // Pointer / touch orbit handlers
    const canvas = renderer.domElement;
    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'grab';
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';

    const onPointerDown = (e: PointerEvent) => {
      stateRef.current.dragging = true;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
      setAutoOrbit(false);
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!stateRef.current.dragging) return;
      const dx = e.clientX - stateRef.current.lastX;
      const dy = e.clientY - stateRef.current.lastY;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
      stateRef.current.goalTheta -= dx * 0.011;
      stateRef.current.goalPhi = Math.max(0.24, Math.min(1.52, stateRef.current.goalPhi - dy * 0.008));
    };

    const onPointerUp = (e: PointerEvent) => {
      stateRef.current.dragging = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      canvas.style.cursor = 'grab';
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      stateRef.current.goalRadius = Math.max(1.4, Math.min(4.0, stateRef.current.goalRadius + e.deltaY * 0.002));
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 340;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener('resize', onResize);

    // 60fps animation loop
    let rafId = 0;
    let lastTime = performance.now();
    let uiSyncAccum = 0;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const st = stateRef.current;

      if (st.manualPhase !== null) {
        st.phase = st.manualPhase;
      } else if (st.playing) {
        const repDuration = visualKey === 'pullup-negative' || visualKey === 'chinup-negative' ? 3.8 : 2.6;
        st.phase = (st.phase + (dt * st.speed) / repDuration) % 1;
      }

      if (st.autoOrbit && !st.dragging) {
        st.goalTheta += dt * 0.55;
      }

      const damp = 1 - Math.exp(-8 * dt);
      st.theta += (st.goalTheta - st.theta) * damp;
      st.phi += (st.goalPhi - st.phi) * damp;
      st.radius += (st.goalRadius - st.radius) * damp;
      st.targetY += (st.goalTargetY - st.targetY) * damp;

      camera.position.set(
        st.radius * Math.sin(st.phi) * Math.sin(st.theta),
        st.targetY + st.radius * Math.cos(st.phi),
        st.radius * Math.sin(st.phi) * Math.cos(st.theta)
      );
      camera.lookAt(0, st.targetY, 0);

      if (activeRig) {
        const activation = applyExercisePose(activeRig, visualKey, st.phase, st.wrongMode);
        updateMuscleHighlights(activeRig, spec.primaryMuscles, spec.secondaryMuscles, activation, st.wrongMode);
      }

      renderer.render(scene, camera);

      uiSyncAccum += dt;
      if (uiSyncAccum > 0.065) {
        uiSyncAccum = 0;
        setPhaseUi(Math.round(st.phase * 100));
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      if (activeRig) activeRig.dispose();
      renderer.dispose();
    };
  }, [visualKey, spec.primaryMuscles, spec.secondaryMuscles]);

  if (webglFailed) {
    return <MuscleMapBadge primary={spec.primaryMuscles} secondary={spec.secondaryMuscles} mode="full" />;
  }

  const isPeak = phaseUi >= 32 && phaseUi <= 70;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {/* Interactive 3D Viewport */}
      <div
        style={{
          position: 'relative',
          borderRadius: 16,
          overflow: 'hidden',
          border: `1px solid ${formMode === 'wrong' ? 'rgba(239,68,68,0.55)' : `${spec.accent}55`}`,
          background: '#0c1018',
        }}
      >
        {/* Top Overlay Badges */}
        <div
          style={{
            position: 'absolute',
            top: 8,
            left: 8,
            right: 8,
            zIndex: 4,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
        >
          <span
            className="badge"
            style={{
              background:
                formMode === 'wrong' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(15, 23, 42, 0.78)',
              color: formMode === 'wrong' ? '#fca5a5' : '#fdba74',
              borderColor:
                formMode === 'wrong' ? 'rgba(239, 68, 68, 0.55)' : 'rgba(255, 87, 34, 0.45)',
              backdropFilter: 'blur(6px)',
            }}
          >
            {formMode === 'wrong' ? '❌ ตัวอย่างท่าที่มักทำผิด' : `🔥 ${spec.muscleLabel}`}
          </span>

          <span
            className="badge"
            style={{
              background: 'rgba(15, 23, 42, 0.78)',
              color: '#94a3b8',
              borderColor: 'rgba(255,255,255,0.12)',
              backdropFilter: 'blur(6px)',
              fontSize: '0.66rem',
            }}
          >
            ลากหมุน 360° ได้
          </span>
        </div>

        {/* Floating Mini Muscle Map in bottom-right corner (inspired by Image 2) */}
        <div style={{ position: 'absolute', bottom: 8, right: 8, zIndex: 4, pointerEvents: 'none' }}>
          <MuscleMapBadge primary={spec.primaryMuscles} secondary={spec.secondaryMuscles} mode="mini" />
        </div>

        {/* Phase caption in bottom-left */}
        <div
          style={{
            position: 'absolute',
            bottom: 8,
            left: 8,
            zIndex: 4,
            pointerEvents: 'none',
            maxWidth: '72%',
          }}
        >
          <div
            style={{
              background: formMode === 'wrong' ? 'rgba(127, 29, 29, 0.86)' : 'rgba(9, 13, 22, 0.82)',
              border:
                formMode === 'wrong'
                  ? '1px solid rgba(239,68,68,0.5)'
                  : '1px solid rgba(255,255,255,0.12)',
              backdropFilter: 'blur(6px)',
              borderRadius: 10,
              padding: '5px 9px',
              fontSize: '0.73rem',
              fontWeight: 700,
              color: formMode === 'wrong' ? '#fecaca' : '#f8fafc',
            }}
          >
            {formMode === 'wrong'
              ? '❌ ฟอร์มผิด — เทียบท่าถูกด้านล่าง'
              : isPeak
                ? spec.phase2Label
                : spec.phase1Label}
          </div>
        </div>

        {/* Loading overlay while sculpted Z-Anatomy GLB loads first time */}
        {loadingModel && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 6,
              background: 'rgba(12, 16, 24, 0.88)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              color: '#cbd5e1',
              fontSize: '0.78rem',
              fontWeight: 600,
            }}
          >
            <span>กำลังโหลดโมเดล 3D อนาโตมี...</span>
            <span style={{ fontSize: '0.67rem', color: '#64748b' }}>โหลดครั้งแรก ~1.8 MB (เก็บแคชใช้ซ้ำทันที)</span>
          </div>
        )}

        {/* Three.js Canvas Mount */}
        <div ref={mountRef} style={{ width: '100%', height: 285 }} />
      </div>

      {/* Camera Angles Bar (Multi-Angle + Auto 360° Orbit) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 4 }}>
        {ANGLE_OPTIONS.map((opt) => {
          const active = !autoOrbit && angle === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => selectAngle(opt.id)}
              style={{
                padding: '6px 4px',
                borderRadius: 9,
                fontSize: '0.71rem',
                fontWeight: 700,
                border: active ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.1)',
                background: active ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.04)',
                color: active ? '#6ee7b7' : '#cbd5e1',
                cursor: 'pointer',
              }}
            >
              {opt.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setAutoOrbit((v) => !v)}
          style={{
            padding: '6px 4px',
            borderRadius: 9,
            fontSize: '0.7rem',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 3,
            border: autoOrbit ? '1px solid #38bdf8' : '1px solid rgba(255,255,255,0.1)',
            background: autoOrbit ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255,255,255,0.04)',
            color: autoOrbit ? '#7dd3fc' : '#cbd5e1',
            cursor: 'pointer',
          }}
        >
          <RotateCw size={11} /> 360°
        </button>
      </div>

      {/* Playback Controls + Interactive Phase Scrubber */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 12,
          padding: '6px 10px',
        }}
      >
        <button
          type="button"
          onClick={() => {
            stateRef.current.manualPhase = null;
            setPlaying((p) => !p);
          }}
          aria-label={playing ? 'หยุดชั่วคราว' : 'เล่นอนิเมชัน'}
          style={{
            width: 30,
            height: 30,
            borderRadius: 9,
            border: 'none',
            background: '#10b981',
            color: '#04130d',
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          {playing ? <Pause size={14} /> : <Play size={14} />}
        </button>

        <input
          type="range"
          min={0}
          max={100}
          value={phaseUi}
          aria-label="เลื่อนดูจังหวะท่า"
          onChange={(e) => {
            const val = Number(e.target.value);
            setPhaseUi(val);
            setPlaying(false);
            stateRef.current.manualPhase = val / 100;
          }}
          style={{ flex: 1, accentColor: '#10b981', cursor: 'pointer' }}
        />

        <button
          type="button"
          onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}
          style={{
            padding: '4px 8px',
            borderRadius: 8,
            fontSize: '0.72rem',
            fontWeight: 700,
            border: speed === 0.5 ? '1px solid #f59e0b' : '1px solid rgba(255,255,255,0.12)',
            background: speed === 0.5 ? 'rgba(245,158,11,0.18)' : 'rgba(255,255,255,0.05)',
            color: speed === 0.5 ? '#fde68a' : '#cbd5e1',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          {speed === 0.5 ? '0.5x ช้า' : '1x ปกติ'}
        </button>
      </div>

      {/* Form Check Toggle: Right vs Wrong */}
      <div className="grid-2" style={{ gap: 6 }}>
        <button
          type="button"
          onClick={() => toggleFormMode('right')}
          style={{
            padding: '7px 10px',
            borderRadius: 11,
            fontSize: '0.76rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
            border: formMode === 'right' ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.1)',
            background: formMode === 'right' ? 'rgba(16, 185, 129, 0.18)' : 'rgba(255,255,255,0.04)',
            color: formMode === 'right' ? '#6ee7b7' : '#94a3b8',
            cursor: 'pointer',
          }}
        >
          <CheckCircle2 size={14} /> ท่าที่ถูกต้อง ✅
        </button>
        <button
          type="button"
          onClick={() => toggleFormMode('wrong')}
          style={{
            padding: '7px 10px',
            borderRadius: 11,
            fontSize: '0.76rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
            border: formMode === 'wrong' ? '1px solid #ef4444' : '1px solid rgba(255,255,255,0.1)',
            background: formMode === 'wrong' ? 'rgba(239, 68, 68, 0.18)' : 'rgba(255,255,255,0.04)',
            color: formMode === 'wrong' ? '#fca5a5' : '#94a3b8',
            cursor: 'pointer',
          }}
        >
          <XCircle size={14} /> เช็คท่าที่มักผิด ❌
        </button>
      </div>

      {/* Diagnostic Form Cue Banner */}
      <div
        style={{
          borderRadius: 11,
          padding: '8px 10px',
          fontSize: '0.76rem',
          lineHeight: 1.45,
          background: formMode === 'wrong' ? 'rgba(239, 68, 68, 0.12)' : 'rgba(16, 185, 129, 0.1)',
          border:
            formMode === 'wrong'
              ? '1px solid rgba(239, 68, 68, 0.35)'
              : '1px solid rgba(16, 185, 129, 0.28)',
          color: formMode === 'wrong' ? '#fecaca' : '#a7f3d0',
        }}
      >
        <strong>{formMode === 'wrong' ? '❌ ระวังอย่าทำแบบนี้:' : '✅ จุดสังเกตท่าที่ถูก:'}</strong>{' '}
        {formMode === 'wrong' ? spec.wrongCue : spec.rightCue}
      </div>

      <div style={{ fontSize: '0.64rem', color: '#64748b', textAlign: 'right' }}>
        3D Anatomy: Heatsy / Z-Anatomy (BodyParts3D, CC BY-SA 4.0)
      </div>
    </div>
  );
};
