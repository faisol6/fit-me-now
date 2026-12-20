import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VisualDemoKey } from '../types';
import { CameraAngleId, MuscleId } from '../data/exerciseMedia';
import { AnatomyMaterialController, createAnatomyMaterial } from './anatomyMaterial';

export interface AnatomyRig {
  group: THREE.Group;
  modelRoot: THREE.Object3D;
  bones: Record<string, THREE.Bone>;
  restTransforms: Record<string, { pos: THREE.Vector3; quat: THREE.Quaternion }>;
  materialCtrl: AnatomyMaterialController;
  equipment: {
    flatBench: THREE.Group;
    uprightBench: THREE.Group;
    pullupRack: THREE.Group;
    spinBike: THREE.Group;
    bikeCrank: THREE.Group;
    stepBlock: THREE.Group;
    mat: THREE.Mesh;
    dbL: THREE.Group;
    dbR: THREE.Group;
    dbShared: THREE.Group;
  };
  dispose: () => void;
}

// Cache the decoded GLB ArrayBuffer so switching exercises or reopening modals is instant
let cachedGlbPromise: Promise<ArrayBuffer> | null = null;

async function decodeGzipBase64ToArrayBuffer(b64: string): Promise<ArrayBuffer> {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}

function fetchAnatomyGlb(): Promise<ArrayBuffer> {
  if (!cachedGlbPromise) {
    cachedGlbPromise = Promise.all([
      import('./anatomyChunks/chunk0'),
      import('./anatomyChunks/chunk1'),
      import('./anatomyChunks/chunk2'),
      import('./anatomyChunks/chunk3'),
    ]).then(([c0, c1, c2, c3]) =>
      decodeGzipBase64ToArrayBuffer(c0.CHUNK_0 + c1.CHUNK_1 + c2.CHUNK_2 + c3.CHUNK_3)
    );
  }
  return cachedGlbPromise;
}

function createHexDumbbell(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x1a202c, roughness: 0.62, metalness: 0.18 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xa0aec0, roughness: 0.24, metalness: 0.88 });

  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016 * scale, 0.016 * scale, 0.145 * scale, 14),
    chromeMat
  );
  handle.rotation.z = Math.PI / 2;
  handle.castShadow = true;
  g.add(handle);

  const hexGeo = new THREE.CylinderGeometry(0.066 * scale, 0.066 * scale, 0.072 * scale, 6);
  for (const side of [-1, 1]) {
    const head = new THREE.Mesh(hexGeo, rubberMat);
    head.rotation.z = Math.PI / 2;
    head.position.x = side * 0.094 * scale;
    head.castShadow = true;
    g.add(head);
  }
  return g;
}

function createFlatBench(): THREE.Group {
  const g = new THREE.Group();
  const padMat = new THREE.MeshStandardMaterial({ color: 0x161b24, roughness: 0.52, metalness: 0.12 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x252d3b, roughness: 0.38, metalness: 0.68 });

  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.07, 1.24), padMat);
  pad.position.set(0, 0.425, 0);
  pad.castShadow = true;
  pad.receiveShadow = true;
  g.add(pad);

  const spineBar = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.055, 1.04), frameMat);
  spineBar.position.set(0, 0.355, 0);
  g.add(spineBar);

  for (const zPos of [-0.45, 0.45]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.36, 0.058), frameMat);
    leg.position.set(0, 0.18, zPos);
    leg.castShadow = true;
    g.add(leg);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.036, 0.065), frameMat);
    foot.position.set(0, 0.018, zPos);
    g.add(foot);
  }
  return g;
}

function createUprightBench(): THREE.Group {
  const g = new THREE.Group();
  const padMat = new THREE.MeshStandardMaterial({ color: 0x161b24, roughness: 0.52, metalness: 0.12 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x252d3b, roughness: 0.38, metalness: 0.68 });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.068, 0.38), padMat);
  seat.position.set(0, 0.43, 0.04);
  seat.castShadow = true;
  g.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.72, 0.065), padMat);
  back.position.set(0, 0.79, -0.20);
  back.rotation.x = -0.12;
  back.castShadow = true;
  g.add(back);

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.055, 0.72), frameMat);
  base.position.set(0, 0.36, -0.02);
  g.add(base);

  for (const zPos of [-0.32, 0.22]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.36, 0.058), frameMat);
    leg.position.set(0, 0.18, zPos);
    g.add(leg);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.036, 0.065), frameMat);
    foot.position.set(0, 0.018, zPos);
    g.add(foot);
  }
  return g;
}

function createPullupRack(): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1f2634, roughness: 0.4, metalness: 0.72 });
  const barMat = new THREE.MeshStandardMaterial({ color: 0x718096, roughness: 0.28, metalness: 0.88 });

  for (const xPos of [-0.62, 0.62]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.058, 2.34, 0.058), steelMat);
    post.position.set(xPos, 1.17, 0);
    post.castShadow = true;
    g.add(post);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.045, 0.84), steelMat);
    foot.position.set(xPos, 0.022, 0);
    g.add(foot);
  }
  const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.32, 16), barMat);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.set(0, 2.24, 0);
  topBar.castShadow = true;
  g.add(topBar);

  return g;
}

function createSpinBike(): { group: THREE.Group; crank: THREE.Group } {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e2532, roughness: 0.45, metalness: 0.62 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.28, metalness: 0.82 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x11161f, roughness: 0.6, metalness: 0.1 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.055, 1.10), frameMat);
  base.position.set(0, 0.035, 0);
  g.add(base);
  for (const zPos of [-0.50, 0.50]) {
    const stab = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.045, 0.065), frameMat);
    stab.position.set(0, 0.022, zPos);
    g.add(stab);
  }

  const flywheel = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.048, 24), wheelMat);
  flywheel.rotation.z = Math.PI / 2;
  flywheel.position.set(0, 0.35, 0.35);
  flywheel.castShadow = true;
  g.add(flywheel);

  const diag = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.50, 0.075), frameMat);
  diag.position.set(0, 0.34, 0.06);
  diag.rotation.x = 0.62;
  g.add(diag);

  const seatPost = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.72, 0.048), frameMat);
  seatPost.position.set(0, 0.46, -0.26);
  seatPost.rotation.x = -0.18;
  g.add(seatPost);

  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.055, 0.25), padMat);
  saddle.position.set(0, 0.83, -0.31);
  g.add(saddle);

  const stem = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.68, 0.048), frameMat);
  stem.position.set(0, 0.55, 0.32);
  stem.rotation.x = 0.18;
  g.add(stem);

  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.44, 12), padMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 0.90, 0.30);
  g.add(bar);

  const crank = new THREE.Group();
  crank.position.set(0, 0.34, -0.04);
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.28, 12), wheelMat);
  axle.rotation.z = Math.PI / 2;
  crank.add(axle);

  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.17, 0.028), wheelMat);
  armL.position.set(0.14, 0.08, 0);
  crank.add(armL);
  const pedalL = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.024, 0.10), padMat);
  pedalL.position.set(0.18, 0.16, 0);
  crank.add(pedalL);

  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.17, 0.028), wheelMat);
  armR.position.set(-0.14, -0.08, 0);
  crank.add(armR);
  const pedalR = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.024, 0.10), padMat);
  pedalR.position.set(-0.18, -0.16, 0);
  crank.add(pedalR);

  g.add(crank);
  return { group: g, crank };
}

export async function loadAnatomyRig(): Promise<AnatomyRig> {
  const ab = await fetchAnatomyGlb();
  const loader = new GLTFLoader();
  const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
    loader.parse(ab.slice(0), '', resolve, reject);
  });

  const group = new THREE.Group();
  const modelRoot = gltf.scene;
  const materialCtrl = createAnatomyMaterial();

  const bones: Record<string, THREE.Bone> = {};
  const restTransforms: Record<string, { pos: THREE.Vector3; quat: THREE.Quaternion }> = {};

  modelRoot.traverse((obj) => {
    if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
      const mesh = obj as THREE.SkinnedMesh;
      mesh.material = materialCtrl.material;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      // Quantized INT16 positions use 0.0001 scale in inverseBindMatrices, so skip raw bounding-sphere culling
      mesh.frustumCulled = false;
    }
    if ((obj as THREE.Bone).isBone) {
      const b = obj as THREE.Bone;
      bones[b.name] = b;
      restTransforms[b.name] = {
        pos: b.position.clone(),
        quat: b.quaternion.clone(),
      };
    }
  });

  group.add(modelRoot);

  // Gym equipment props in world space
  const flatBench = createFlatBench();
  const uprightBench = createUprightBench();
  const pullupRack = createPullupRack();
  const { group: spinBike, crank: bikeCrank } = createSpinBike();

  const stepBlock = new THREE.Group();
  const stepMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.10, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x1c2331, roughness: 0.65, metalness: 0.2 })
  );
  stepMesh.position.set(0, 0.05, 0);
  stepMesh.receiveShadow = true;
  stepBlock.add(stepMesh);

  const mat = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.018, 1.92),
    new THREE.MeshStandardMaterial({ color: 0x161f2f, roughness: 0.85, metalness: 0.05 })
  );
  mat.position.set(0, 0.009, 0);
  mat.receiveShadow = true;

  const dbL = createHexDumbbell(1.0);
  const dbR = createHexDumbbell(1.0);
  const dbShared = createHexDumbbell(1.22);

  group.add(flatBench, uprightBench, pullupRack, spinBike, stepBlock, mat, dbL, dbR, dbShared);

  const dispose = () => {
    materialCtrl.dispose();
    modelRoot.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).geometry.dispose();
      }
    });
  };

  return {
    group,
    modelRoot,
    bones,
    restTransforms,
    materialCtrl,
    equipment: {
      flatBench,
      uprightBench,
      pullupRack,
      spinBike,
      bikeCrank,
      stepBlock,
      mat,
      dbL,
      dbR,
      dbShared,
    },
    dispose,
  };
}

// Reusable scratch math objects (zero GC allocations per frame)
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vC = new THREE.Vector3();
const _vAT = new THREE.Vector3();
const _vU = new THREE.Vector3();
const _vV = new THREE.Vector3();
const _vBGoal = new THREE.Vector3();
const _vCur = new THREE.Vector3();
const _vDes = new THREE.Vector3();
const _qDelta = new THREE.Quaternion();
const _qWorld = new THREE.Quaternion();
const _qParent = new THREE.Quaternion();
const _euler = new THREE.Euler();

function applyLocalEulerDelta(bone: THREE.Bone | undefined, rx: number, ry: number, rz: number) {
  if (!bone) return;
  _euler.set(rx, ry, rz, 'XYZ');
  _qDelta.setFromEuler(_euler);
  bone.quaternion.multiply(_qDelta);
}

function rotateBoneToAim(
  bone: THREE.Bone,
  bonePosWorld: THREE.Vector3,
  childPosWorld: THREE.Vector3,
  desiredDirWorld: THREE.Vector3
) {
  _vCur.copy(childPosWorld).sub(bonePosWorld);
  if (_vCur.lengthSq() < 1e-8) return;
  _vCur.normalize();
  _vDes.copy(desiredDirWorld);
  if (_vDes.lengthSq() < 1e-8) return;
  _vDes.normalize();

  _qDelta.setFromUnitVectors(_vCur, _vDes);
  bone.getWorldQuaternion(_qWorld);
  _qWorld.premultiply(_qDelta);
  if (bone.parent) {
    bone.parent.getWorldQuaternion(_qParent);
    bone.quaternion.copy(_qParent.invert().multiply(_qWorld));
  } else {
    bone.quaternion.copy(_qWorld);
  }
  bone.updateMatrixWorld(true);
}

/**
 * World-space Analytic 2-Bone Inverse Kinematics.
 * Places boneEnd precisely on targetWorld while bending boneB cleanly toward poleWorld.
 */
function solveTwoBoneIK(
  boneA: THREE.Bone | undefined,
  boneB: THREE.Bone | undefined,
  boneEnd: THREE.Bone | undefined,
  targetWorld: THREE.Vector3,
  poleWorld: THREE.Vector3
) {
  if (!boneA || !boneB || !boneEnd) return;
  boneA.updateMatrixWorld(true);

  boneA.getWorldPosition(_vA);
  boneB.getWorldPosition(_vB);
  boneEnd.getWorldPosition(_vC);

  const l1 = _vA.distanceTo(_vB);
  const l2 = _vB.distanceTo(_vC);
  if (l1 < 1e-4 || l2 < 1e-4) return;

  _vAT.copy(targetWorld).sub(_vA);
  const rawDist = _vAT.length();
  if (rawDist < 1e-5) return;

  const minD = Math.abs(l1 - l2) + 0.008;
  const maxD = l1 + l2 - 0.006;
  const d = Math.max(minD, Math.min(maxD, rawDist));

  _vU.copy(_vAT).divideScalar(rawDist);

  // Bend plane normal orthogonal to u, directed toward poleWorld
  _vV.copy(poleWorld).sub(_vA);
  const proj = _vV.dot(_vU);
  _vV.addScaledVector(_vU, -proj);
  if (_vV.lengthSq() < 1e-6) {
    _vV.set(0, 0, 1).cross(_vU);
    if (_vV.lengthSq() < 1e-6) _vV.set(1, 0, 0);
  }
  _vV.normalize();

  const cosAlpha = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const sinAlpha = Math.sqrt(Math.max(0, 1 - cosAlpha * cosAlpha));

  _vBGoal.copy(_vA).addScaledVector(_vU, l1 * cosAlpha).addScaledVector(_vV, l1 * sinAlpha);

  // Aim upper segment A -> B_goal
  _vDes.copy(_vBGoal).sub(_vA);
  rotateBoneToAim(boneA, _vA, _vB, _vDes);

  // Aim lower segment B -> targetWorld
  boneB.getWorldPosition(_vB);
  boneEnd.getWorldPosition(_vC);
  _vDes.copy(targetWorld).sub(_vB);
  rotateBoneToAim(boneB, _vB, _vC, _vDes);
}

function resetRig(rig: AnatomyRig) {
  for (const [name, rest] of Object.entries(rig.restTransforms)) {
    const b = rig.bones[name];
    if (!b) continue;
    b.position.copy(rest.pos);
    b.quaternion.copy(rest.quat);
  }
  rig.modelRoot.position.set(0, 0, 0);
  rig.modelRoot.rotation.set(0, 0, 0);

  const eq = rig.equipment;
  eq.flatBench.visible = false;
  eq.flatBench.position.set(0, 0, 0);
  eq.flatBench.rotation.set(0, 0, 0);
  eq.uprightBench.visible = false;
  eq.pullupRack.visible = false;
  eq.spinBike.visible = false;
  eq.stepBlock.visible = false;
  eq.mat.visible = false;
  eq.dbL.visible = false;
  eq.dbR.visible = false;
  eq.dbShared.visible = false;
  eq.dbL.rotation.set(0, 0, 0);
  eq.dbR.rotation.set(0, 0, 0);
  eq.dbShared.rotation.set(0, 0, 0);
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const _handDir = new THREE.Vector3();

function curlGripFingers(bones: Record<string, THREE.Bone>, side: 'L' | 'R') {
  const fingers = ['index', 'middle', 'ring', 'pinky'];
  for (const f of fingers) {
    applyLocalEulerDelta(bones[`${f}_01${side}`], 1.15, 0, 0);
    applyLocalEulerDelta(bones[`${f}_02${side}`], 1.35, 0, 0);
    applyLocalEulerDelta(bones[`${f}_03${side}`], 0.95, 0, 0);
  }
  const s = side === 'L' ? 1 : -1;
  applyLocalEulerDelta(bones[`thumb_01${side}`], 0.55, 0, s * -0.45);
  applyLocalEulerDelta(bones[`thumb_02${side}`], 0.65, 0, 0);
  applyLocalEulerDelta(bones[`thumb_03${side}`], 0.55, 0, 0);
}

function attachDumbbellToHand(
  rig: AnatomyRig,
  db: THREE.Group,
  side: 'L' | 'R',
  offsetY = 0,
  rx = 0,
  ry = 0,
  rz = 0
) {
  const handBone = rig.bones[`hand${side}`];
  if (!handBone) return;
  curlGripFingers(rig.bones, side);
  handBone.updateMatrixWorld(true);
  handBone.getWorldPosition(_vC);
  // Shift slightly forward along palm (+Y of hand bone) so handle sits inside the closed fist
  _handDir.set(0, 1, 0).transformDirection(handBone.matrixWorld);
  db.position.copy(_vC).addScaledVector(_handDir, 0.068);
  db.position.y += offsetY;
  db.rotation.set(rx, ry, rz);
  db.visible = true;
}

function solveArms(
  rig: AnatomyRig,
  handL: THREE.Vector3,
  poleL: THREE.Vector3,
  handR: THREE.Vector3,
  poleR: THREE.Vector3
) {
  solveTwoBoneIK(rig.bones.upperarmL, rig.bones.forearmL, rig.bones.handL, handL, poleL);
  solveTwoBoneIK(rig.bones.upperarmR, rig.bones.forearmR, rig.bones.handR, handR, poleR);
}

function solveLegs(
  rig: AnatomyRig,
  footL: THREE.Vector3,
  kneeL: THREE.Vector3,
  footR: THREE.Vector3,
  kneeR: THREE.Vector3
) {
  solveTwoBoneIK(rig.bones.thighL, rig.bones.shinL, rig.bones.footL, footL, kneeL);
  solveTwoBoneIK(rig.bones.thighR, rig.bones.shinR, rig.bones.footR, footR, kneeR);
}

/**
 * Applies exact 2-Bone IK biomechanical pose for any of the 27 exercises.
 * phase01 in [0, 1): 0 = start, 0.5 = peak contraction, 1 = start.
 */
export function applyExercisePose(
  rig: AnatomyRig,
  key: VisualDemoKey,
  phase01: number,
  wrongMode: boolean
): number {
  resetRig(rig);
  const p = 0.5 - 0.5 * Math.cos(phase01 * Math.PI * 2);
  const cyc = phase01 * Math.PI * 2;
  const s = Math.sin(cyc);
  const c = Math.cos(cyc);
  const b = rig.bones;
  const eq = rig.equipment;

  const updateWorld = () => rig.group.updateMatrixWorld(true);

  switch (key) {
    case 'bench-press': {
      eq.flatBench.visible = true;
      // Supine on flat bench: head at -Z, hips near +Z edge so legs straddle cleanly to floor
      b.pelvis.position.set(0, 0.56, 0.22);
      applyLocalEulerDelta(b.pelvis, -Math.PI / 2, 0, 0);
      applyLocalEulerDelta(b.spine_02, -0.06, 0, 0); // subtle thoracic arch
      updateWorld();

      // Feet planted firmly on floor on both sides of bench
      solveLegs(
        rig,
        v3(0.28, 0.06, 0.56),
        v3(0.32, 0.54, 0.62),
        v3(-0.28, 0.06, 0.56),
        v3(-0.32, 0.54, 0.62)
      );

      if (wrongMode) {
        // WRONG (Image 3 top): Elbows flared straight out 90° T-shape, dumbbells wide & flat
        const hx = lerp(0.42, 0.34, p);
        const hy = lerp(0.75, 1.04, p);
        const hz = -0.29; // directly in line with shoulders!
        solveArms(
          rig,
          v3(hx, hy, hz),
          v3(0.65, 0.42, -0.29),
          v3(-hx, hy, hz),
          v3(-0.65, 0.42, -0.29)
        );
        attachDumbbellToHand(rig, eq.dbL, 'L', 0.02, 0, 0, 0);
        attachDumbbellToHand(rig, eq.dbR, 'R', 0.02, 0, 0, 0);
      } else {
        // CORRECT (Image 3 bottom): Elbows tucked ~45° toward torso, forearms vertical at bottom,
        // dumbbells converging cleanly together over mid-chest at top without clanking!
        const hx = lerp(0.33, 0.195, p);
        const hy = lerp(0.73, 1.04, p);
        const hz = lerp(-0.17, -0.23, p);
        solveArms(
          rig,
          v3(hx, hy, hz),
          v3(0.42, 0.36, -0.02), // tucked 45° toward ribs!
          v3(-hx, hy, hz),
          v3(-0.42, 0.36, -0.02)
        );
        attachDumbbellToHand(rig, eq.dbL, 'L', 0.02, 0, 0.38, 0);
        attachDumbbellToHand(rig, eq.dbR, 'R', 0.02, 0, -0.38, 0);
      }
      return p;
    }

    case 'squeeze-press': {
      eq.flatBench.visible = true;
      b.pelvis.position.set(0, 0.56, 0.22);
      applyLocalEulerDelta(b.pelvis, -Math.PI / 2, 0, 0);
      updateWorld();

      solveLegs(
        rig,
        v3(0.28, 0.06, 0.56),
        v3(0.32, 0.54, 0.62),
        v3(-0.28, 0.06, 0.56),
        v3(-0.32, 0.54, 0.62)
      );

      if (wrongMode) {
        // WRONG: Dumbbells drifting far apart losing squeeze
        const hx = lerp(0.32, 0.34, p);
        const hy = lerp(0.74, 1.03, p);
        solveArms(rig, v3(hx, hy, -0.18), v3(0.48, 0.38, -0.05), v3(-hx, hy, -0.18), v3(-0.48, 0.38, -0.05));
      } else {
        // CORRECT: Neutral grip hex dumbbells pressed flush side-by-side over sternum
        const hx = 0.085;
        const hy = lerp(0.74, 1.04, p);
        const hz = -0.19;
        solveArms(rig, v3(hx, hy, hz), v3(0.38, 0.38, -0.04), v3(-hx, hy, hz), v3(-0.38, 0.38, -0.04));
      }
      attachDumbbellToHand(rig, eq.dbL, 'L', 0.02, 0, Math.PI / 2, 0);
      attachDumbbellToHand(rig, eq.dbR, 'R', 0.02, 0, Math.PI / 2, 0);
      return p;
    }

    case 'shoulder-press': {
      eq.uprightBench.visible = true;
      b.pelvis.position.set(0, 0.56, 0.02);
      if (wrongMode) {
        applyLocalEulerDelta(b.spine_01, lerp(-0.12, -0.28, p), 0, 0);
        applyLocalEulerDelta(b.spine_02, lerp(-0.10, -0.24, p), 0, 0);
      } else {
        applyLocalEulerDelta(b.spine_01, -0.06, 0, 0);
      }
      updateWorld();

      solveLegs(
        rig,
        v3(0.22, 0.06, 0.44),
        v3(0.22, 0.52, 0.46),
        v3(-0.22, 0.06, 0.44),
        v3(-0.22, 0.52, 0.46)
      );

      if (wrongMode) {
        // WRONG: Elbows flared far behind ears + hyper-arched back
        const hx = lerp(0.36, 0.30, p);
        const hy = lerp(1.18, 1.56, p);
        solveArms(rig, v3(hx, hy, -0.18), v3(0.55, 0.96, -0.30), v3(-hx, hy, -0.18), v3(-0.55, 0.96, -0.30));
      } else {
        // CORRECT: Neutral back, elbows ~30° forward in scapular plane, pressing smoothly overhead
        const hx = lerp(0.31, 0.16, p);
        const hy = lerp(1.17, 1.59, p);
        const hz = lerp(0.06, -0.02, p);
        solveArms(rig, v3(hx, hy, hz), v3(0.46, 0.96, 0.16), v3(-hx, hy, hz), v3(-0.46, 0.96, 0.16));
      }
      attachDumbbellToHand(rig, eq.dbL, 'L', 0.01, 0, 0.2, 0);
      attachDumbbellToHand(rig, eq.dbR, 'R', 0.01, 0, -0.2, 0);
      return p;
    }

    case 'lateral-raise': {
      b.pelvis.position.set(0, 0.86, 0);
      if (wrongMode) {
        applyLocalEulerDelta(b.spine_01, lerp(0.14, -0.22, p), 0, 0);
      } else {
        applyLocalEulerDelta(b.spine_01, 0.12, 0, 0); // athletic 10° slight forward lean
      }
      updateWorld();

      solveLegs(
        rig,
        v3(0.14, 0.06, 0),
        v3(0.15, 0.46, 0.14),
        v3(-0.14, 0.06, 0),
        v3(-0.15, 0.46, 0.14)
      );

      if (wrongMode) {
        // WRONG: Swinging way above shoulder height with shrugged traps
        const hx = lerp(0.26, 0.56, p);
        const hy = lerp(0.84, 1.62, p);
        solveArms(rig, v3(hx, hy, 0.02), v3(0.45, 1.15, -0.20), v3(-hx, hy, 0.02), v3(-0.45, 1.15, -0.20));
      } else {
        // CORRECT: Scapular plane raise to exact shoulder height, soft elbow bend
        const hx = lerp(0.25, 0.66, p);
        const hy = lerp(0.84, 1.36, p);
        const hz = lerp(0.05, 0.16, p);
        solveArms(rig, v3(hx, hy, hz), v3(0.45, 1.12, -0.22), v3(-hx, hy, hz), v3(-0.45, 1.12, -0.22));
      }
      attachDumbbellToHand(rig, eq.dbL, 'L', 0, 0, Math.PI / 2, 0);
      attachDumbbellToHand(rig, eq.dbR, 'R', 0, 0, Math.PI / 2, 0);
      return p;
    }

    case 'tricep-ext': {
      eq.flatBench.visible = true;
      b.pelvis.position.set(0, 0.56, 0.04);
      if (wrongMode) applyLocalEulerDelta(b.spine_01, lerp(-0.10, -0.26, p), 0, 0);
      updateWorld();

      solveLegs(
        rig,
        v3(0.24, 0.06, 0.44),
        v3(0.24, 0.52, 0.46),
        v3(-0.24, 0.06, 0.44),
        v3(-0.24, 0.52, 0.46)
      );

      const hy = lerp(1.16, 1.60, p);
      const hz = lerp(-0.22, -0.05, p);
      if (wrongMode) {
        // WRONG: Elbows flared wide out to sides
        solveArms(rig, v3(0.08, hy, hz), v3(0.55, 1.32, -0.06), v3(-0.08, hy, hz), v3(-0.55, 1.32, -0.06));
      } else {
        // CORRECT: Upper arms vertical & tucked tightly beside ears!
        solveArms(rig, v3(0.06, hy, hz), v3(0.16, 1.48, 0.08), v3(-0.06, hy, hz), v3(-0.16, 1.48, 0.08));
      }
      curlGripFingers(b, 'L'); curlGripFingers(b, 'R'); eq.dbShared.visible = true;
      eq.dbShared.position.set(0, hy + 0.02, hz - 0.02);
      eq.dbShared.rotation.set(0, 0, Math.PI / 2);
      return p;
    }

    case 'cycling': {
      curlGripFingers(b, 'L'); curlGripFingers(b, 'R'); eq.spinBike.visible = true;
      eq.bikeCrank.rotation.x = cyc;
      const saddleDrop = wrongMode ? -0.14 : 0;
      b.pelvis.position.set(0, 0.90 + saddleDrop, -0.30);
      applyLocalEulerDelta(b.spine_01, wrongMode ? 0.44 : 0.28, 0, 0);
      applyLocalEulerDelta(b.spine_02, wrongMode ? 0.28 : 0.16, 0, 0);
      applyLocalEulerDelta(b.neck, -0.26, 0, 0);
      updateWorld();

      // Hands locked cleanly onto handlebars at (x=±0.20, y=0.90, z=0.30)
      solveArms(
        rig,
        v3(0.20, 0.90, 0.30),
        v3(0.32, 0.98, -0.05),
        v3(-0.20, 0.90, 0.30),
        v3(-0.32, 0.98, -0.05)
      );

      // Feet locked cleanly onto exact rotating crank pedals!
      const r = 0.16;
      const pedalLY = 0.34 + Math.cos(cyc) * r;
      const pedalLZ = -0.04 + Math.sin(cyc) * r;
      const pedalRY = 0.34 - Math.cos(cyc) * r;
      const pedalRZ = -0.04 - Math.sin(cyc) * r;
      solveLegs(
        rig,
        v3(0.18, pedalLY + 0.03, pedalLZ),
        v3(0.20, 0.72, 0.42),
        v3(-0.18, pedalRY + 0.03, pedalRZ),
        v3(-0.20, 0.72, 0.42)
      );
      return 0.5 + 0.5 * Math.abs(s);
    }

    case 'pullup-negative':
    case 'chinup-negative': {
      curlGripFingers(b, 'L'); curlGripFingers(b, 'R'); eq.pullupRack.visible = true;
      const isChin = key === 'chinup-negative';
      const drop = p;
      const pelvisY = lerp(1.52, 1.12, drop);
      b.pelvis.position.set(0, pelvisY, 0);
      if (wrongMode) {
        applyLocalEulerDelta(b.spine_02, 0.22, 0, 0);
      } else {
        applyLocalEulerDelta(b.spine_02, -0.08, 0, 0);
      }
      updateWorld();

      // Hands locked 100% onto overhead pull-up bar at y = 2.24!
      const gripX = isChin ? 0.21 : 0.36;
      const elbowPoleZ = isChin ? 0.45 : -0.12;
      solveArms(
        rig,
        v3(gripX, 2.24, 0),
        v3(gripX + (wrongMode ? 0.32 : 0.14), pelvisY + 0.55, elbowPoleZ),
        v3(-gripX, 2.24, 0),
        v3(-gripX - (wrongMode ? 0.32 : 0.14), pelvisY + 0.55, elbowPoleZ)
      );

      // Legs crossed/bent neatly behind while hanging
      solveLegs(
        rig,
        v3(0.08, pelvisY - 0.56, -0.26),
        v3(0.12, pelvisY - 0.32, 0.28),
        v3(-0.08, pelvisY - 0.56, -0.26),
        v3(-0.12, pelvisY - 0.32, 0.28)
      );
      return 1 - drop * 0.35;
    }

    case 'one-arm-row': {
      eq.flatBench.visible = true;
      // Left knee & left hand planted on flat bench, right foot planted wide on floor, right arm rowing
      b.pelvis.position.set(-0.06, 0.80, -0.14);
      applyLocalEulerDelta(b.pelvis, 1.38, 0, 0);
      if (wrongMode) {
        applyLocalEulerDelta(b.spine_01, 0.34, lerp(0, -0.35, p), 0);
        applyLocalEulerDelta(b.spine_02, 0.24, 0, 0);
      } else {
        applyLocalEulerDelta(b.spine_01, 0.04, 0, 0);
      }
      applyLocalEulerDelta(b.neck, -0.45, 0, 0);
      updateWorld();

      // Left knee on bench, right foot wide on floor
      solveLegs(
        rig,
        v3(0.02, 0.46, -0.46),
        v3(0.04, 0.48, -0.10),
        v3(-0.34, 0.06, -0.18),
        v3(-0.32, 0.44, 0.08)
      );

      // Left hand planted firmly on bench; right hand rowing cleanly from floor up to right hip!
      const rowY = lerp(0.32, 0.72, p);
      const rowZ = lerp(0.34, 0.08, p);
      solveArms(
        rig,
        v3(0.05, 0.46, 0.38),
        v3(0.14, 0.68, 0.25),
        v3(-0.24, rowY, rowZ),
        v3(-0.34, 1.05, -0.18)
      );
      attachDumbbellToHand(rig, eq.dbR, 'R', -0.02, 0, Math.PI / 2, 0);
      return p;
    }

    case 'bent-row': {
      b.pelvis.position.set(0, 0.82, -0.12);
      if (wrongMode) {
        applyLocalEulerDelta(b.pelvis, 0.55, 0, 0);
        applyLocalEulerDelta(b.spine_01, 0.38, 0, 0);
        applyLocalEulerDelta(b.spine_02, 0.34, 0, 0);
      } else {
        applyLocalEulerDelta(b.pelvis, 0.92, 0, 0);
        applyLocalEulerDelta(b.spine_01, -0.04, 0, 0);
      }
      applyLocalEulerDelta(b.neck, -0.35, 0, 0);
      updateWorld();

      solveLegs(
        rig,
        v3(0.15, 0.06, 0.02),
        v3(0.16, 0.46, 0.22),
        v3(-0.15, 0.06, 0.02),
        v3(-0.16, 0.46, 0.22)
      );

      const hy = lerp(0.56, 0.86, p);
      const hz = lerp(0.32, 0.08, p);
      solveArms(
        rig,
        v3(0.24, hy, hz),
        v3(0.34, 1.18, -0.22),
        v3(-0.24, hy, hz),
        v3(-0.34, 1.18, -0.22)
      );
      attachDumbbellToHand(rig, eq.dbL, 'L', -0.02, 0, 0.25, 0);
      attachDumbbellToHand(rig, eq.dbR, 'R', -0.02, 0, -0.25, 0);
      return p;
    }

    case 'rear-delt-fly': {
      eq.flatBench.visible = true;
      b.pelvis.position.set(0, 0.56, 0.28);
      if (wrongMode) {
        applyLocalEulerDelta(b.spine_01, 0.22, 0, 0);
      } else {
        applyLocalEulerDelta(b.spine_01, 0.62, 0, 0);
        applyLocalEulerDelta(b.spine_02, 0.32, 0, 0);
      }
      updateWorld();

      solveLegs(
        rig,
        v3(0.18, 0.06, 0.64),
        v3(0.18, 0.52, 0.66),
        v3(-0.18, 0.06, 0.64),
        v3(-0.18, 0.52, 0.66)
      );

      const hx = lerp(0.20, 0.64, p);
      const hy = wrongMode ? lerp(0.72, 1.38, p) : lerp(0.42, 0.94, p);
      const hz = wrongMode ? 0.42 : lerp(0.68, 0.56, p);
      solveArms(
        rig,
        v3(hx, hy, hz),
        v3(0.52, 1.12, 0.35),
        v3(-hx, hy, hz),
        v3(-0.52, 1.12, 0.35)
      );
      attachDumbbellToHand(rig, eq.dbL, 'L', -0.01, 0, Math.PI / 2, 0);
      attachDumbbellToHand(rig, eq.dbR, 'R', -0.01, 0, Math.PI / 2, 0);
      return p;
    }

    case 'bicep-curl': {
      b.pelvis.position.set(0, 0.86, 0);
      if (wrongMode) {
        applyLocalEulerDelta(b.spine_01, lerp(0.10, -0.32, p), 0, 0);
      }
      updateWorld();

      solveLegs(
        rig,
        v3(0.13, 0.06, 0),
        v3(0.14, 0.46, 0.14),
        v3(-0.13, 0.06, 0),
        v3(-0.14, 0.46, 0.14)
      );

      const hy = lerp(0.84, 1.30, p);
      const hz = lerp(0.06, wrongMode ? 0.34 : 0.22, p);
      const elbowZ = wrongMode ? lerp(-0.08, 0.24, p) : -0.12;
      solveArms(
        rig,
        v3(0.23, hy, hz),
        v3(0.24, 1.04, elbowZ),
        v3(-0.23, hy, hz),
        v3(-0.24, 1.04, elbowZ)
      );
      attachDumbbellToHand(rig, eq.dbL, 'L', 0, 0, 0, 0);
      attachDumbbellToHand(rig, eq.dbR, 'R', 0, 0, 0, 0);
      return p;
    }

    case 'hanging-knee': {
      curlGripFingers(b, 'L'); curlGripFingers(b, 'R'); eq.pullupRack.visible = true;
      b.pelvis.position.set(0, 1.14, 0);
      if (!wrongMode) {
        applyLocalEulerDelta(b.pelvis, lerp(0, -0.34, p), 0, 0);
        applyLocalEulerDelta(b.spine_01, lerp(0, 0.24, p), 0, 0);
      } else {
        applyLocalEulerDelta(b.pelvis, lerp(0.22, -0.18, p), 0, 0);
      }
      updateWorld();

      solveArms(
        rig,
        v3(0.26, 2.24, 0),
        v3(0.32, 1.92, 0.12),
        v3(-0.26, 2.24, 0),
        v3(-0.32, 1.92, 0.12)
      );

      if (wrongMode) {
        // WRONG: Swinging straight legs forward without curling pelvis
        solveLegs(
          rig,
          v3(0.09, lerp(0.36, 0.64, p), lerp(-0.14, 0.52, p)),
          v3(0.10, 0.72, 0.45),
          v3(-0.09, lerp(0.36, 0.64, p), lerp(-0.14, 0.52, p)),
          v3(-0.10, 0.72, 0.45)
        );
      } else {
        // CORRECT: Knees curled high toward chest with posterior pelvic tilt
        solveLegs(
          rig,
          v3(0.10, lerp(0.38, 0.94, p), lerp(0.02, 0.34, p)),
          v3(0.12, lerp(0.75, 1.28, p), lerp(0.18, 0.62, p)),
          v3(-0.10, lerp(0.38, 0.94, p), lerp(0.02, 0.34, p)),
          v3(-0.12, lerp(0.75, 1.28, p), lerp(0.18, 0.62, p))
        );
      }
      return p;
    }

    case 'goblet-squat': {
      const squatY = lerp(0.86, 0.48, p);
      const pelvisZ = lerp(0, -0.22, p);
      b.pelvis.position.set(0, squatY, pelvisZ);
      applyLocalEulerDelta(b.spine_01, lerp(0.02, wrongMode ? 0.52 : 0.22, p), 0, 0);
      updateWorld();

      const kneeSpreadX = wrongMode ? lerp(0.20, 0.08, p) : lerp(0.20, 0.32, p);
      const heelLiftY = wrongMode ? lerp(0.06, 0.14, p) : 0.06;
      solveLegs(
        rig,
        v3(0.20, heelLiftY, 0.06),
        v3(kneeSpreadX, lerp(0.46, 0.44, p), 0.45),
        v3(-0.20, heelLiftY, 0.06),
        v3(-kneeSpreadX, lerp(0.46, 0.44, p), 0.45)
      );

      // Holding single vertical dumbbell tight against chest
      const chestY = squatY + 0.40;
      const chestZ = pelvisZ + (wrongMode ? 0.34 : 0.24);
      solveArms(
        rig,
        v3(0.09, chestY, chestZ),
        v3(0.26, chestY - 0.16, chestZ - 0.02),
        v3(-0.09, chestY, chestZ),
        v3(-0.26, chestY - 0.16, chestZ - 0.02)
      );
      curlGripFingers(b, 'L'); curlGripFingers(b, 'R'); eq.dbShared.visible = true;
      eq.dbShared.position.set(0, chestY - 0.03, chestZ + 0.04);
      eq.dbShared.rotation.set(0, 0, Math.PI / 2);
      return p;
    }

    case 'rdl': {
      b.pelvis.position.set(0, lerp(0.86, 0.78, p), lerp(0, -0.26, p));
      if (wrongMode) {
        applyLocalEulerDelta(b.pelvis, lerp(0, 0.62, p), 0, 0);
        applyLocalEulerDelta(b.spine_01, lerp(0, 0.42, p), 0, 0);
        applyLocalEulerDelta(b.spine_02, lerp(0, 0.35, p), 0, 0);
      } else {
        applyLocalEulerDelta(b.pelvis, lerp(0, 1.15, p), 0, 0);
        applyLocalEulerDelta(b.spine_01, -0.04, 0, 0);
      }
      applyLocalEulerDelta(b.neck, lerp(0, -0.45, p), 0, 0);
      updateWorld();

      solveLegs(
        rig,
        v3(0.13, 0.06, 0.02),
        v3(0.14, 0.46, 0.16),
        v3(-0.13, 0.06, 0.02),
        v3(-0.14, 0.46, 0.16)
      );

      // Correct: dumbbells hug shins (z ~ 0.12); Wrong: dumbbells drift far forward (z ~ 0.44)!
      const hy = lerp(0.84, 0.44, p);
      const hz = lerp(0.12, wrongMode ? 0.44 : 0.14, p);
      solveArms(
        rig,
        v3(0.18, hy, hz),
        v3(0.24, hy + 0.25, hz - 0.12),
        v3(-0.18, hy, hz),
        v3(-0.24, hy + 0.25, hz - 0.12)
      );
      attachDumbbellToHand(rig, eq.dbL, 'L', -0.02, 0, 0, 0);
      attachDumbbellToHand(rig, eq.dbR, 'R', -0.02, 0, 0, 0);
      return p;
    }

    case 'bulgarian-split': {
      eq.flatBench.visible = true;
      eq.flatBench.position.set(0, 0, -0.78);
      eq.flatBench.rotation.y = Math.PI / 2;

      const dropY = lerp(0.86, 0.50, p);
      const pelvisZ = wrongMode ? -0.05 : 0.16;
      b.pelvis.position.set(0, dropY, pelvisZ);
      applyLocalEulerDelta(b.spine_01, wrongMode ? lerp(0.08, 0.42, p) : lerp(0.06, 0.16, p), 0, 0);
      updateWorld();

      // Left front foot planted on floor; Right rear foot resting on bench behind!
      const frontZ = wrongMode ? 0.18 : 0.42;
      solveLegs(
        rig,
        v3(0.14, 0.06, frontZ),
        v3(0.16, 0.46, frontZ + (wrongMode ? 0.36 : 0.12)),
        v3(-0.14, 0.48, -0.64),
        v3(-0.14, lerp(0.46, 0.14, p), -0.14)
      );

      solveArms(
        rig,
        v3(0.26, dropY - 0.04, pelvisZ + 0.04),
        v3(0.32, dropY + 0.22, pelvisZ - 0.10),
        v3(-0.26, dropY - 0.04, pelvisZ + 0.04),
        v3(-0.32, dropY + 0.22, pelvisZ - 0.10)
      );
      attachDumbbellToHand(rig, eq.dbL, 'L', -0.02, 0, Math.PI / 2, 0);
      attachDumbbellToHand(rig, eq.dbR, 'R', -0.02, 0, Math.PI / 2, 0);
      return p;
    }

    case 'bench-stepup': {
      eq.flatBench.visible = true;
      eq.flatBench.position.set(0, 0, 0.44);
      eq.flatBench.rotation.y = Math.PI / 2;

      const py = lerp(0.86, 1.30, p);
      const pz = lerp(-0.12, 0.38, p);
      b.pelvis.position.set(0, py, pz);
      applyLocalEulerDelta(b.spine_01, wrongMode ? lerp(0.38, 0.14, p) : lerp(0.14, 0.02, p), 0, 0);
      updateWorld();

      // Right foot planted on bench top (y=0.46, z=0.42); Left foot driving up from floor
      solveLegs(
        rig,
        v3(0.14, lerp(0.06, 0.52, p), lerp(-0.24, 0.34, p)),
        v3(0.14, lerp(0.45, 0.96, p), lerp(-0.08, 0.56, p)),
        v3(-0.14, 0.47, 0.42),
        v3(wrongMode ? -0.02 : -0.16, lerp(0.84, 0.88, p), 0.62)
      );

      solveArms(
        rig,
        v3(0.26, py - 0.04, pz + 0.04),
        v3(0.30, py + 0.22, pz - 0.10),
        v3(-0.26, py - 0.04, pz + 0.04),
        v3(-0.30, py + 0.22, pz - 0.10)
      );
      attachDumbbellToHand(rig, eq.dbL, 'L', -0.02, 0, Math.PI / 2, 0);
      attachDumbbellToHand(rig, eq.dbR, 'R', -0.02, 0, Math.PI / 2, 0);
      return p;
    }

    case 'calf-raise': {
      eq.stepBlock.visible = true;
      const lift = wrongMode ? lerp(0.02, 0.055, p) : lerp(-0.04, 0.12, p);
      b.pelvis.position.set(0, 0.96 + lift, -0.04);
      updateWorld();

      solveLegs(
        rig,
        v3(0.11, 0.14 + lift, -0.04),
        v3(0.12, 0.56 + lift, 0.14),
        v3(-0.11, 0.14 + lift, -0.04),
        v3(-0.12, 0.56 + lift, 0.14)
      );
      applyLocalEulerDelta(b.footL, wrongMode ? lerp(0, 0.15, p) : lerp(-0.28, 0.48, p), 0, 0);
      applyLocalEulerDelta(b.footR, wrongMode ? lerp(0, 0.15, p) : lerp(-0.28, 0.48, p), 0, 0);

      solveArms(
        rig,
        v3(0.24, 0.94 + lift, -0.02),
        v3(0.28, 1.20 + lift, -0.10),
        v3(-0.24, 0.94 + lift, -0.02),
        v3(-0.28, 1.20 + lift, -0.10)
      );
      attachDumbbellToHand(rig, eq.dbL, 'L', -0.02, 0, Math.PI / 2, 0);
      attachDumbbellToHand(rig, eq.dbR, 'R', -0.02, 0, Math.PI / 2, 0);
      return p;
    }

    case 'running': {
      const bounce = Math.abs(s) * 0.07;
      b.pelvis.position.set(0, 0.84 + bounce, 0);
      applyLocalEulerDelta(b.spine_01, wrongMode ? 0.34 : 0.12, 0, 0);
      updateWorld();

      const stride = wrongMode ? 0.52 : 0.38;
      solveLegs(
        rig,
        v3(0.11, 0.08 + Math.max(0, -c) * 0.24, s * stride),
        v3(0.12, 0.48, s * stride + 0.35),
        v3(-0.11, 0.08 + Math.max(0, c) * 0.24, -s * stride),
        v3(-0.12, 0.48, -s * stride + 0.35)
      );
      solveArms(
        rig,
        v3(0.22, 1.06 + bounce, -s * 0.26 + 0.14),
        v3(0.28, 1.02 + bounce, -s * 0.26 - 0.18),
        v3(-0.22, 1.06 + bounce, s * 0.26 + 0.14),
        v3(-0.28, 1.02 + bounce, s * 0.26 - 0.18)
      );
      return 0.45 + 0.55 * Math.abs(s);
    }

    case 'russian-twist': {
      eq.mat.visible = true;
      b.pelvis.position.set(0, 0.15, 0);
      applyLocalEulerDelta(b.pelvis, -0.72, 0, 0);
      const twist = s * 0.85;
      if (wrongMode) {
        applyLocalEulerDelta(b.spine_01, 0.42, twist * 0.12, 0);
        applyLocalEulerDelta(b.spine_02, 0.32, 0, 0);
      } else {
        applyLocalEulerDelta(b.spine_01, 0.05, twist * 0.48, 0);
        applyLocalEulerDelta(b.spine_02, 0.04, twist * 0.48, 0);
      }
      updateWorld();

      solveLegs(
        rig,
        v3(0.12, 0.14, 0.62),
        v3(0.16, 0.48, 0.38),
        v3(-0.12, 0.14, 0.62),
        v3(-0.16, 0.48, 0.38)
      );

      const dbX = Math.sin(twist) * 0.34;
      const dbY = 0.48;
      const dbZ = 0.22 + Math.cos(twist) * 0.06;
      solveArms(
        rig,
        v3(dbX + 0.06, dbY, dbZ),
        v3(dbX + 0.24, dbY - 0.12, dbZ - 0.16),
        v3(dbX - 0.06, dbY, dbZ),
        v3(dbX - 0.24, dbY - 0.12, dbZ - 0.16)
      );
      curlGripFingers(b, 'L'); curlGripFingers(b, 'R'); eq.dbShared.visible = true;
      eq.dbShared.position.set(dbX, dbY, dbZ + 0.02);
      eq.dbShared.rotation.set(0, twist, 0);
      return Math.abs(s);
    }

    case 'plank': {
      eq.mat.visible = true;
      const sag = wrongMode ? -0.18 : 0;
      b.pelvis.position.set(0, 0.38 + sag, -0.10);
      applyLocalEulerDelta(b.pelvis, Math.PI / 2 + (wrongMode ? -0.26 : 0), 0, 0);
      if (wrongMode) {
        applyLocalEulerDelta(b.spine_01, -0.34, 0, 0);
      }
      applyLocalEulerDelta(b.neck, -0.25, 0, 0);
      updateWorld();

      // Forearms planted cleanly on mat right beneath shoulders
      solveArms(
        rig,
        v3(0.14, 0.06, 0.66),
        v3(0.20, 0.06, 0.40),
        v3(-0.14, 0.06, 0.66),
        v3(-0.20, 0.06, 0.40)
      );

      solveLegs(
        rig,
        v3(0.12, 0.08, -0.84),
        v3(0.12, wrongMode ? 0.16 : 0.25, -0.46),
        v3(-0.12, 0.08, -0.84),
        v3(-0.12, wrongMode ? 0.16 : 0.25, -0.46)
      );
      return 0.65 + 0.35 * p;
    }

    case 'bench-climber': {
      eq.flatBench.visible = true;
      eq.flatBench.position.set(0, 0, 0.56);
      eq.flatBench.rotation.y = Math.PI / 2;

      const pike = wrongMode ? 0.28 : 0;
      b.pelvis.position.set(0, 0.60 + pike, -0.16);
      applyLocalEulerDelta(b.pelvis, 1.24 + (wrongMode ? 0.45 : 0), 0, 0);
      applyLocalEulerDelta(b.neck, -0.35, 0, 0);
      updateWorld();

      // Hands locked straight onto bench pad
      solveArms(
        rig,
        v3(0.22, 0.46, 0.50),
        v3(0.26, 0.72, 0.36),
        v3(-0.22, 0.46, 0.50),
        v3(-0.26, 0.72, 0.36)
      );

      const driveL = Math.max(0, s);
      const driveR = Math.max(0, -s);
      solveLegs(
        rig,
        v3(0.12, lerp(0.08, 0.32, driveL), lerp(-0.82, 0.02, driveL)),
        v3(0.14, lerp(0.32, 0.56, driveL), lerp(-0.46, 0.32, driveL)),
        v3(-0.12, lerp(0.08, 0.32, driveR), lerp(-0.82, 0.02, driveR)),
        v3(-0.14, lerp(0.32, 0.56, driveR), lerp(-0.46, 0.32, driveR))
      );
      return 0.4 + 0.6 * Math.abs(s);
    }

    case 'thruster': {
      const squat = 1 - Math.min(1, p * 1.7);
      const press = Math.max(0, (p - 0.38) / 0.62);
      const py = lerp(0.86, 0.48, squat);
      const pz = lerp(0, -0.20, squat);
      b.pelvis.position.set(0, py, pz);
      applyLocalEulerDelta(
        b.spine_01,
        wrongMode ? lerp(0.22, -0.34, press) : lerp(0.18, 0, press),
        0,
        0
      );
      updateWorld();

      solveLegs(
        rig,
        v3(0.18, 0.06, 0.04),
        v3(0.24, lerp(0.46, 0.44, squat), 0.42),
        v3(-0.18, 0.06, 0.04),
        v3(-0.24, lerp(0.46, 0.44, squat), 0.42)
      );

      const hx = lerp(0.22, 0.16, press);
      const hy = lerp(py + 0.56, 1.92, press);
      const hz = lerp(pz + 0.16, 0.02, press);
      solveArms(
        rig,
        v3(hx, hy, hz),
        v3(0.30, hy - 0.24, hz + 0.18),
        v3(-hx, hy, hz),
        v3(-0.30, hy - 0.24, hz + 0.18)
      );
      attachDumbbellToHand(rig, eq.dbL, 'L', 0.01, 0, 0.2, 0);
      attachDumbbellToHand(rig, eq.dbR, 'R', 0.01, 0, -0.2, 0);
      return press > 0.1 ? press : squat;
    }

    case 'arm-superset': {
      if (phase01 < 0.5) {
        // Phase 1: Hammer Curl
        const t = Math.sin(phase01 * Math.PI * 2);
        b.pelvis.position.set(0, 0.86, 0);
        updateWorld();
        solveLegs(
          rig,
          v3(0.13, 0.06, 0),
          v3(0.14, 0.46, 0.14),
          v3(-0.13, 0.06, 0),
          v3(-0.14, 0.46, 0.14)
        );
        solveArms(
          rig,
          v3(0.23, lerp(0.84, 1.28, t), lerp(0.06, 0.22, t)),
          v3(0.24, 1.04, -0.12),
          v3(-0.23, lerp(0.84, 1.28, t), lerp(0.06, 0.22, t)),
          v3(-0.24, 1.04, -0.12)
        );
        attachDumbbellToHand(rig, eq.dbL, 'L', 0, 0, Math.PI / 2, 0);
        attachDumbbellToHand(rig, eq.dbR, 'R', 0, 0, Math.PI / 2, 0);
        return t;
      } else {
        // Phase 2: Bent-Over Tricep Kickback
        const t = Math.sin((phase01 - 0.5) * Math.PI * 2);
        b.pelvis.position.set(0, 0.80, -0.14);
        applyLocalEulerDelta(b.pelvis, 0.96, 0, 0);
        applyLocalEulerDelta(b.neck, -0.35, 0, 0);
        updateWorld();

        solveLegs(
          rig,
          v3(0.14, 0.06, 0.02),
          v3(0.15, 0.46, 0.20),
          v3(-0.14, 0.06, 0.02),
          v3(-0.15, 0.46, 0.20)
        );

        const hy = wrongMode ? lerp(0.62, 1.24, t) : lerp(0.76, 1.04, t);
        const hz = lerp(0.08, -0.38, t);
        const elbowY = wrongMode ? lerp(0.82, 1.26, t) : 1.06;
        solveArms(
          rig,
          v3(0.24, hy, hz),
          v3(0.26, elbowY, -0.08),
          v3(-0.24, hy, hz),
          v3(-0.26, elbowY, -0.08)
        );
        attachDumbbellToHand(rig, eq.dbL, 'L', 0, 0, Math.PI / 2, 0);
        attachDumbbellToHand(rig, eq.dbR, 'R', 0, 0, Math.PI / 2, 0);
        return t;
      }
    }

    case 'walking': {
      b.pelvis.position.set(0, 0.86 + Math.abs(s) * 0.02, 0);
      applyLocalEulerDelta(b.spine_01, wrongMode ? 0.26 : 0.03, 0, 0);
      applyLocalEulerDelta(b.neck, wrongMode ? 0.40 : 0, 0, 0);
      updateWorld();

      const stride = 0.24;
      solveLegs(
        rig,
        v3(0.11, 0.06 + Math.max(0, -c) * 0.08, s * stride),
        v3(0.12, 0.46, s * stride + 0.22),
        v3(-0.11, 0.06 + Math.max(0, c) * 0.08, -s * stride),
        v3(-0.12, 0.46, -s * stride + 0.22)
      );
      if (wrongMode) {
        // WRONG: Slouched phone-neck walk holding hands up in front
        solveArms(
          rig,
          v3(0.10, 1.05, 0.34),
          v3(0.26, 0.96, 0.04),
          v3(-0.10, 1.05, 0.34),
          v3(-0.26, 0.96, 0.04)
        );
      } else {
        solveArms(
          rig,
          v3(0.24, 0.92, -s * 0.22),
          v3(0.28, 1.12, -s * 0.16 - 0.14),
          v3(-0.24, 0.92, s * 0.22),
          v3(-0.28, 1.12, s * 0.16 - 0.14)
        );
      }
      return 0.4 + 0.4 * Math.abs(s);
    }

    case 'stretching': {
      eq.mat.visible = true;
      b.pelvis.position.set(0, lerp(0.86, 0.80, p), lerp(0, -0.14, p));
      applyLocalEulerDelta(b.pelvis, lerp(-0.12, wrongMode ? 1.38 : 0.95, p), 0, 0);
      if (wrongMode) applyLocalEulerDelta(b.spine_02, lerp(0, 0.55, p), 0, 0);
      updateWorld();

      solveLegs(
        rig,
        v3(0.14, 0.06, 0),
        v3(0.15, 0.46, 0.14),
        v3(-0.14, 0.06, 0),
        v3(-0.15, 0.46, 0.14)
      );

      // Phase 0: Open chest & shoulders wide; Phase 1: Smooth hamstring reach
      solveArms(
        rig,
        v3(lerp(0.58, 0.15, p), lerp(1.38, 0.36, p), lerp(-0.14, 0.20, p)),
        v3(0.45, 1.15, -0.22),
        v3(lerp(-0.58, -0.15, p), lerp(1.38, 0.36, p), lerp(-0.14, 0.20, p)),
        v3(-0.45, 1.15, -0.22)
      );
      return 0.45 + 0.45 * p;
    }

    case 'dead-hang': {
      curlGripFingers(b, 'L'); curlGripFingers(b, 'R'); eq.pullupRack.visible = true;
      const decompress = lerp(0, 0.045, p);
      const py = 1.14 - decompress;
      b.pelvis.position.set(0, py, 0);
      if (wrongMode) applyLocalEulerDelta(b.spine_01, 0, 0, 0.16);
      updateWorld();

      solveArms(
        rig,
        v3(wrongMode ? 0.42 : 0.28, 2.24, 0),
        v3(0.32, 1.92, 0.10),
        v3(wrongMode ? -0.14 : -0.28, 2.24, 0),
        v3(-0.32, 1.92, 0.10)
      );
      solveLegs(
        rig,
        v3(0.09, py - 0.78, -0.02),
        v3(0.10, py - 0.40, 0.14),
        v3(-0.09, py - 0.78, -0.02),
        v3(-0.10, py - 0.40, 0.14)
      );
      return 0.45 + 0.5 * p;
    }
  }
}

export function updateMuscleHighlights(
  rig: AnatomyRig,
  primary: MuscleId[],
  secondary: MuscleId[],
  intensity01: number,
  wrongMode: boolean
) {
  rig.materialCtrl.setHeat(primary, secondary, intensity01, wrongMode);
}

export function getCameraPresetSpherical(
  angle: CameraAngleId,
  key: VisualDemoKey
): { theta: number; phi: number; radius: number; targetY: number } {
  const isLow = key === 'plank' || key === 'russian-twist';
  const isBench = key === 'bench-press' || key === 'squeeze-press';
  const isOneArmRow = key === 'one-arm-row';
  const isHigh =
    key === 'pullup-negative' ||
    key === 'chinup-negative' ||
    key === 'hanging-knee' ||
    key === 'dead-hang';
  const isFullStanding =
    key === 'goblet-squat' ||
    key === 'rdl' ||
    key === 'bulgarian-split' ||
    key === 'bench-stepup' ||
    key === 'calf-raise' ||
    key === 'running' ||
    key === 'walking' ||
    key === 'stretching';
  const isOverhead = key === 'shoulder-press' || key === 'tricep-ext' || key === 'thruster';

  const targetY = isLow
    ? 0.34
    : isBench
      ? 0.64
      : isOneArmRow
        ? 0.66
        : isHigh
          ? 1.26
          : isFullStanding
            ? 0.78
            : 0.90;
  const baseRadius = isHigh
    ? 2.80
    : isFullStanding
      ? 2.75
      : isOverhead
        ? 2.68
        : isBench
          ? 2.12
          : isOneArmRow
            ? 2.28
            : 2.45;

  switch (angle) {
    case 'front':
      return { theta: 0, phi: 1.32, radius: baseRadius, targetY };
    case 'side':
      return {
        theta: isOneArmRow ? -Math.PI / 2 : Math.PI / 2,
        phi: 1.32,
        radius: baseRadius,
        targetY,
      };
    case 'back':
      return { theta: Math.PI, phi: 1.32, radius: baseRadius, targetY };
    case 'top':
      // For bench press, match the iconic head-end overhead camera angle (Image 3 / BodyX)!
      return {
        theta: isBench ? Math.PI : 0.2,
        phi: isBench ? 0.68 : 0.34,
        radius: isBench ? 1.85 : baseRadius * 0.94,
        targetY: isBench ? 0.68 : targetY,
      };
    case 'three-quarter':
    default:
      return {
        theta: isBench ? 2.38 : isOneArmRow ? -0.88 : 0.62,
        phi: isBench ? 1.12 : isOneArmRow ? 1.18 : 1.24,
        radius: baseRadius,
        targetY,
      };
  }
}
