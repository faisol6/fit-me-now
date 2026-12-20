import * as THREE from 'three';
import { MuscleId } from '../data/exerciseMedia';

/**
 * Maps each FitPro muscle group to exact part indices in Heatsy / Z-Anatomy muscles.json.
 * In body_superficial.app5m.glb, _part_id = 1 + 2 * part_index + side (side 0 = L, 1 = R).
 */
const MUSCLE_PART_INDICES: Record<MuscleId, number[]> = {
  chest: [16, 17, 18], // pectoralis major (clavicular, sternocostal, abdominal)
  'front-delts': [9], // deltoid anterior
  'side-delts': [10], // deltoid lateral
  'rear-delts': [11, 13, 14], // deltoid posterior, infraspinatus, teres minor
  biceps: [85, 86, 87], // biceps brachii long/short, brachialis
  triceps: [89, 90, 91], // triceps long/lateral/medial
  forearms: [93, 94, 96, 97, 98, 100, 105, 106, 107, 109],
  abs: [41], // rectus abdominis
  obliques: [42, 43, 21], // external/internal obliques + serratus anterior
  'upper-back': [25, 26, 27, 30, 31], // trapezius upper/middle/lower + rhomboids
  lats: [28, 29], // latissimus dorsi + teres major
  'lower-back': [35, 36, 37, 38], // erector spinae + multifidus
  glutes: [48, 49, 50], // gluteus maximus/medius/minimus
  quads: [58, 59, 60, 61, 47, 51], // rectus femoris, vastus lateralis/medialis/intermedius
  hamstrings: [67, 68, 69, 70], // biceps femoris, semitendinosus, semimembranosus
  calves: [71, 72, 73], // gastrocnemius medial/lateral + soleus
};

export interface AnatomyMaterialController {
  material: THREE.MeshStandardMaterial;
  setHeat: (
    primary: MuscleId[],
    secondary: MuscleId[],
    intensity01: number,
    wrongMode: boolean
  ) => void;
  dispose: () => void;
}

/**
 * Builds a studio-grade MeshStandardMaterial with custom GLSL shader injection
 * that renders:
 * - Matte sculpted cool alabaster-grey anatomical mannequin (UnbuildAthlete / BodyX style)
 * - Clean matte black athletic shorts region (zero clipping with thighs)
 * - Vivid glowing orange-red striated muscle fibers driven by _part_id, _fiber, and _tendon
 * - Crimson warning highlight in wrong-form diagnostic mode
 */
export function createAnatomyMaterial(): AnatomyMaterialController {
  // 256x1 RGBA lookup texture indexed by _part_id:
  // R = primary heat (0..255), G = secondary heat (0..255), B = error heat (0..255)
  const lutData = new Uint8Array(256 * 4);
  const heatTex = new THREE.DataTexture(lutData, 256, 1, THREE.RGBAFormat);
  heatTex.minFilter = THREE.NearestFilter;
  heatTex.magFilter = THREE.NearestFilter;
  heatTex.needsUpdate = true;

  const uniforms = {
    uHeatTex: { value: heatTex },
    uPulse: { value: 0.8 },
  };

  const material = new THREE.MeshStandardMaterial({
    color: 0xd2d8e2,
    roughness: 0.46,
    metalness: 0.05,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uHeatTex = uniforms.uHeatTex;
    shader.uniforms.uPulse = uniforms.uPulse;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute float _part_id;
        attribute vec3 _fiber;
        attribute float _tendon;
        varying float vPartId;
        varying vec3 vFiber;
        varying float vTendon;
        varying vec3 vRestPos;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vPartId = _part_id;
        vFiber = normalize(_fiber + vec3(0.0001));
        vTendon = _tendon;
        vRestPos = position * 0.0001;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D uHeatTex;
        uniform float uPulse;
        varying float vPartId;
        varying vec3 vFiber;
        varying float vTendon;
        varying vec3 vRestPos;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec4 heatSample = texture2D(uHeatTex, vec2((vPartId + 0.5) / 256.0, 0.5));
        float hPrim = heatSample.r;
        float hSec = heatSample.g;
        float hErr = heatSample.b;
        float muscleMask = clamp(1.0 - vTendon * 0.82, 0.15, 1.0);

        // Sleek matte black compression shorts band (hips to upper-mid thigh)
        float inShorts = smoothstep(0.65, 0.68, vRestPos.y) * (1.0 - smoothstep(0.91, 0.94, vRestPos.y))
          * (1.0 - smoothstep(0.21, 0.25, abs(vRestPos.x)));
        // Allow active glutes/quads heat to shine cleanly through shorts when targeted
        float shortsStrength = inShorts * (1.0 - max(hPrim, hErr) * 0.62);
        vec3 baseMannequin = mix(vec3(0.79, 0.82, 0.87), vec3(0.08, 0.095, 0.13), shortsStrength);

        // Subtle anatomical muscle striation along _fiber direction
        vec3 crossDir = normalize(cross(vFiber, vec3(0.0, 0.0, 1.0)) + vec3(0.001, 0.001, 0.0));
        float fiberPhase = dot(vRestPos * 190.0, crossDir) + dot(vRestPos * 42.0, vFiber);
        float striation = 0.5 + 0.5 * sin(fiberPhase);

        // Rich fiery orange-red muscle color + anatomical fiber contrast (BodyX / UnbuildAthlete look)
        vec3 primCol = mix(vec3(0.72, 0.08, 0.01), vec3(0.98, 0.28, 0.04), striation * 0.72 + 0.14);
        vec3 secCol = mix(vec3(0.68, 0.26, 0.03), vec3(0.92, 0.48, 0.10), striation * 0.55 + 0.15);
        vec3 errCol = mix(vec3(0.68, 0.03, 0.04), vec3(0.96, 0.14, 0.10), striation * 0.55 + 0.15);

        vec3 col = baseMannequin;
        col = mix(col, secCol, hSec * muscleMask * 0.78);
        col = mix(col, primCol, hPrim * muscleMask * 0.96);
        col = mix(col, errCol, hErr * muscleMask * 0.96);
        diffuseColor.rgb = col;`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        vec4 eHeat = texture2D(uHeatTex, vec2((vPartId + 0.5) / 256.0, 0.5));
        float eMask = clamp(1.0 - vTendon * 0.85, 0.06, 1.0);
        // Subtle bright rim halo on active muscles
        vec3 vDir = normalize(vViewPosition);
        float fresnel = pow(1.0 - clamp(abs(dot(normal, vDir)), 0.0, 1.0), 2.4);
        vec3 glowPrim = vec3(0.96, 0.16, 0.01) * eHeat.r * eMask * (0.28 + 0.34 * uPulse + fresnel * 0.65);
        vec3 glowSec = vec3(0.82, 0.34, 0.03) * eHeat.g * eMask * (0.10 + 0.14 * uPulse);
        vec3 glowErr = vec3(0.95, 0.05, 0.05) * eHeat.b * eMask * (0.34 + 0.36 * uPulse + fresnel * 0.60);
        totalEmissiveRadiance += glowPrim + glowSec + glowErr;`
      );
  };

  material.customProgramCacheKey = () => 'fitpro-anatomy-fiber-v1';

  const setHeat = (
    primary: MuscleId[],
    secondary: MuscleId[],
    intensity01: number,
    wrongMode: boolean
  ) => {
    lutData.fill(0);
    uniforms.uPulse.value = 0.4 + 0.6 * intensity01;

    const writeGroup = (muscles: MuscleId[], channelOffset: 0 | 1 | 2, strength: number) => {
      const byteVal = Math.max(0, Math.min(255, Math.round(strength * 255)));
      for (const m of muscles) {
        const indices = MUSCLE_PART_INDICES[m];
        if (!indices) continue;
        for (const pIdx of indices) {
          for (const side of [0, 1]) {
            const partId = 1 + 2 * pIdx + side;
            if (partId > 0 && partId < 256) {
              const px = partId * 4 + channelOffset;
              lutData[px] = Math.max(lutData[px], byteVal);
            }
          }
        }
      }
    };

    if (wrongMode) {
      writeGroup(primary, 2, 0.85 + 0.15 * intensity01);
      writeGroup(secondary, 1, 0.35);
    } else {
      writeGroup(primary, 0, 0.65 + 0.35 * intensity01);
      writeGroup(secondary, 1, 0.55 + 0.3 * intensity01);
    }
    heatTex.needsUpdate = true;
  };

  const dispose = () => {
    heatTex.dispose();
    material.dispose();
  };

  return { material, setHeat, dispose };
}
