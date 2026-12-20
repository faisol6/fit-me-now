import * as THREE from 'three';
import { VisualDemoKey } from '../types';
import { CameraAngleId, MuscleId } from '../data/exerciseMedia';

export interface MannequinRig {
  group: THREE.Group;
  root: THREE.Group;
  pelvis: THREE.Group;
  spine: THREE.Group;
  chest: THREE.Group;
  neck: THREE.Group;
  shoulderL: THREE.Group;
  shoulderR: THREE.Group;
  elbowL: THREE.Group;
  elbowR: THREE.Group;
  gripL: THREE.Group;
  gripR: THREE.Group;
  hipL: THREE.Group;
  hipR: THREE.Group;
  kneeL: THREE.Group;
  kneeR: THREE.Group;
  ankleL: THREE.Group;
  ankleR: THREE.Group;
  muscleMeshes: Record<MuscleId, THREE.MeshStandardMaterial[]>;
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
}

function makeBodyMat(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: 0xd6dce6,
    roughness: 0.48,
    metalness: 0.06,
  });
}

function makeMuscleMat(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: 0xd6dce6,
    roughness: 0.45,
    metalness: 0.06,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });
}

function createHexDumbbell(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.65, metalness: 0.15 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.85 });

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.017 * scale, 0.017 * scale, 0.14 * scale, 12), chromeMat);
  handle.rotation.z = Math.PI / 2;
  handle.castShadow = true;
  g.add(handle);

  const hexGeo = new THREE.CylinderGeometry(0.068 * scale, 0.068 * scale, 0.075 * scale, 6);
  const headL = new THREE.Mesh(hexGeo, rubberMat);
  headL.rotation.z = Math.PI / 2;
  headL.position.x = -0.095 * scale;
  headL.castShadow = true;
  g.add(headL);

  const headR = new THREE.Mesh(hexGeo, rubberMat);
  headR.rotation.z = Math.PI / 2;
  headR.position.x = 0.095 * scale;
  headR.castShadow = true;
  g.add(headR);

  return g;
}

function createFlatBench(): THREE.Group {
  const g = new THREE.Group();
  const padMat = new THREE.MeshStandardMaterial({ color: 0x171c26, roughness: 0.55, metalness: 0.1 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x262e3d, roughness: 0.4, metalness: 0.65 });

  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.075, 1.24), padMat);
  pad.position.set(0, 0.42, 0);
  pad.castShadow = true;
  pad.receiveShadow = true;
  g.add(pad);

  const spineBar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 1.06), frameMat);
  spineBar.position.set(0, 0.35, 0);
  g.add(spineBar);

  for (const zPos of [-0.46, 0.46]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.06), frameMat);
    leg.position.set(0, 0.18, zPos);
    leg.castShadow = true;
    g.add(leg);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.07), frameMat);
    foot.position.set(0, 0.02, zPos);
    g.add(foot);
  }
  return g;
}

function createUprightBench(): THREE.Group {
  const g = new THREE.Group();
  const padMat = new THREE.MeshStandardMaterial({ color: 0x171c26, roughness: 0.55, metalness: 0.1 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x262e3d, roughness: 0.4, metalness: 0.65 });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.40), padMat);
  seat.position.set(0, 0.43, 0.04);
  seat.castShadow = true;
  g.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.72, 0.07), padMat);
  back.position.set(0, 0.79, -0.20);
  back.rotation.x = -0.14;
  back.castShadow = true;
  g.add(back);

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.74), frameMat);
  base.position.set(0, 0.36, -0.02);
  g.add(base);

  for (const zPos of [-0.34, 0.24]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.06), frameMat);
    leg.position.set(0, 0.18, zPos);
    g.add(leg);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.07), frameMat);
    foot.position.set(0, 0.02, zPos);
    g.add(foot);
  }
  return g;
}

function createPullupRack(): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x222938, roughness: 0.42, metalness: 0.72 });
  const barMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.3, metalness: 0.85 });

  for (const xPos of [-0.62, 0.62]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.34, 0.06), steelMat);
    post.position.set(xPos, 1.17, 0);
    post.castShadow = true;
    g.add(post);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.86), steelMat);
    foot.position.set(xPos, 0.025, 0);
    g.add(foot);
  }
  const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.32, 16), barMat);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.set(0, 2.24, 0);
  topBar.castShadow = true;
  g.add(topBar);

  return g;
}

function createSpinBike(): { group: THREE.Group; crank: THREE.Group } {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e2532, roughness: 0.45, metalness: 0.6 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.28, metalness: 0.82 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x11161f, roughness: 0.6, metalness: 0.1 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.06, 1.12), frameMat);
  base.position.set(0, 0.04, 0);
  g.add(base);
  for (const zPos of [-0.52, 0.52]) {
    const stabilizer = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.05, 0.07), frameMat);
    stabilizer.position.set(0, 0.025, zPos);
    g.add(stabilizer);
  }

  // Flywheel in front (+Z)
  const flywheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 24), wheelMat);
  flywheel.rotation.z = Math.PI / 2;
  flywheel.position.set(0, 0.36, 0.36);
  flywheel.castShadow = true;
  g.add(flywheel);

  // Diagonal frame tube
  const diag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.08), frameMat);
  diag.position.set(0, 0.34, 0.06);
  diag.rotation.x = 0.62;
  g.add(diag);

  // Seat post & saddle (-Z)
  const seatPost = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 0.05), frameMat);
  seatPost.position.set(0, 0.46, -0.26);
  seatPost.rotation.x = -0.18;
  g.add(seatPost);

  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.26), padMat);
  saddle.position.set(0, 0.84, -0.31);
  g.add(saddle);

  // Handlebar post & grips (+Z)
  const stem = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.70, 0.05), frameMat);
  stem.position.set(0, 0.56, 0.32);
  stem.rotation.x = 0.18;
  g.add(stem);

  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 12), padMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 0.90, 0.30);
  g.add(bar);

  // Rotating crank assembly
  const crank = new THREE.Group();
  crank.position.set(0, 0.34, -0.04);
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 12), wheelMat);
  axle.rotation.z = Math.PI / 2;
  crank.add(axle);

  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.18, 0.03), wheelMat);
  armL.position.set(0.14, 0.08, 0);
  crank.add(armL);
  const pedalL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, 0.11), padMat);
  pedalL.position.set(0.18, 0.16, 0);
  crank.add(pedalL);

  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.18, 0.03), wheelMat);
  armR.position.set(-0.14, -0.08, 0);
  crank.add(armR);
  const pedalR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, 0.11), padMat);
  pedalR.position.set(-0.18, -0.16, 0);
  crank.add(pedalR);

  g.add(crank);
  return { group: g, crank };
}

export function buildMannequinRig(): MannequinRig {
  const group = new THREE.Group();
  const root = new THREE.Group();
  group.add(root);

  const bodyMat = makeBodyMat();
  const shortsMat = new THREE.MeshStandardMaterial({ color: 0x141820, roughness: 0.72, metalness: 0.04 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1a1f2b, roughness: 0.6, metalness: 0.1 });

  const muscleIds: MuscleId[] = [
    'chest',
    'front-delts',
    'side-delts',
    'rear-delts',
    'biceps',
    'triceps',
    'forearms',
    'abs',
    'obliques',
    'upper-back',
    'lats',
    'lower-back',
    'glutes',
    'quads',
    'hamstrings',
    'calves',
  ];
  const muscleMeshes = {} as Record<MuscleId, THREE.MeshStandardMaterial[]>;
  for (const id of muscleIds) muscleMeshes[id] = [];

  const regMuscle = (id: MuscleId): THREE.MeshStandardMaterial => {
    const m = makeMuscleMat();
    muscleMeshes[id].push(m);
    return m;
  };

  // --- PELVIS (origin ~ y = 0.94 when standing) ---
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.94, 0);
  root.add(pelvis);

  // Athletic shorts waistband & pelvic core
  const pelvisCore = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.155, 0.19, 18), shortsMat);
  pelvisCore.scale.set(1.12, 1, 0.78);
  pelvisCore.castShadow = true;
  pelvis.add(pelvisCore);

  // Sculpted Glutes (Left & Right)
  const gluteGeo = new THREE.SphereGeometry(0.095, 16, 14);
  for (const side of [-1, 1]) {
    const glute = new THREE.Mesh(gluteGeo, regMuscle('glutes'));
    glute.scale.set(0.95, 1.08, 0.85);
    glute.position.set(side * 0.075, -0.02, -0.068);
    glute.castShadow = true;
    pelvis.add(glute);
  }

  // --- SPINE (Abdomen / Core) ---
  const spine = new THREE.Group();
  spine.position.set(0, 0.10, 0);
  pelvis.add(spine);

  const waistCore = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.135, 0.22, 18), bodyMat);
  waistCore.scale.set(1.06, 1, 0.74);
  waistCore.position.set(0, 0.11, 0);
  waistCore.castShadow = true;
  spine.add(waistCore);

  // Six-pack Rectus Abdominis plates
  const absMat = regMuscle('abs');
  for (let row = 0; row < 3; row++) {
    for (const side of [-1, 1]) {
      const abPad = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), absMat);
      abPad.scale.set(1.05, 0.92, 0.55);
      abPad.position.set(side * 0.036, 0.045 + row * 0.068, 0.092);
      spine.add(abPad);
    }
  }

  // Obliques (left & right waist flanks)
  const obMat = regMuscle('obliques');
  for (const side of [-1, 1]) {
    const ob = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.13, 8, 12), obMat);
    ob.scale.set(0.75, 1, 1.05);
    ob.position.set(side * 0.125, 0.10, 0.03);
    ob.rotation.z = side * -0.08;
    spine.add(ob);
  }

  // Lower Back (Erector Spinae)
  const lbMat = regMuscle('lower-back');
  for (const side of [-1, 1]) {
    const lb = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.13, 8, 12), lbMat);
    lb.position.set(side * 0.048, 0.10, -0.088);
    spine.add(lb);
  }

  // --- CHEST / UPPER TORSO ---
  const chest = new THREE.Group();
  chest.position.set(0, 0.22, 0);
  spine.add(chest);

  const ribcage = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.145, 0.27, 20), bodyMat);
  ribcage.scale.set(1.12, 1, 0.72);
  ribcage.position.set(0, 0.13, 0);
  ribcage.castShadow = true;
  chest.add(ribcage);

  // Sculpted Pectoralis Major (left & right chest slabs)
  const chestMat = regMuscle('chest');
  for (const side of [-1, 1]) {
    const pec = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 14), chestMat);
    pec.scale.set(1.12, 0.82, 0.52);
    pec.position.set(side * 0.086, 0.155, 0.105);
    pec.rotation.y = side * 0.18;
    pec.castShadow = true;
    chest.add(pec);
  }

  // Sculpted Latissimus Dorsi (V-taper back wings)
  const latsMat = regMuscle('lats');
  for (const side of [-1, 1]) {
    const lat = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.16, 10, 14), latsMat);
    lat.scale.set(1.0, 1.0, 0.65);
    lat.position.set(side * 0.125, 0.095, -0.072);
    lat.rotation.z = side * -0.26;
    lat.rotation.y = side * -0.22;
    lat.castShadow = true;
    chest.add(lat);
  }

  // Upper Back (Traps + Rhomboids)
  const ubMat = regMuscle('upper-back');
  const trap = new THREE.Mesh(new THREE.ConeGeometry(0.155, 0.16, 16), ubMat);
  trap.scale.set(1.18, 1, 0.62);
  trap.position.set(0, 0.265, -0.02);
  chest.add(trap);

  for (const side of [-1, 1]) {
    const rhomb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), ubMat);
    rhomb.scale.set(1.05, 1.15, 0.55);
    rhomb.position.set(side * 0.075, 0.185, -0.102);
    chest.add(rhomb);
  }

  // --- NECK & HEAD ---
  const neck = new THREE.Group();
  neck.position.set(0, 0.29, 0);
  chest.add(neck);

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.11, 14), bodyMat);
  neckMesh.position.set(0, 0.04, 0);
  neck.add(neckMesh);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 20, 18), bodyMat);
  head.scale.set(0.88, 1.12, 0.96);
  head.position.set(0, 0.175, 0.012);
  head.castShadow = true;
  neck.add(head);

  const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.052, 0.075, 14), bodyMat);
  jaw.scale.set(0.95, 1, 0.92);
  jaw.position.set(0, 0.115, 0.032);
  neck.add(jaw);

  // --- ARMS (Left = +X, Right = -X) ---
  function buildArm(side: 1 | -1) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.235, 0.225, 0);
    chest.add(shoulder);

    // 3-head Deltoid Caps
    const fDelt = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), regMuscle('front-delts'));
    fDelt.scale.set(0.88, 1.1, 0.85);
    fDelt.position.set(side * 0.008, -0.005, 0.038);
    shoulder.add(fDelt);

    const sDelt = new THREE.Mesh(new THREE.SphereGeometry(0.066, 14, 12), regMuscle('side-delts'));
    sDelt.scale.set(0.92, 1.18, 0.95);
    sDelt.position.set(side * 0.025, -0.01, 0);
    sDelt.castShadow = true;
    shoulder.add(sDelt);

    const rDelt = new THREE.Mesh(new THREE.SphereGeometry(0.060, 14, 12), regMuscle('rear-delts'));
    rDelt.scale.set(0.88, 1.08, 0.85);
    rDelt.position.set(side * 0.006, -0.005, -0.038);
    shoulder.add(rDelt);

    // Upper Arm Core
    const upperCore = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.21, 8, 14), bodyMat);
    upperCore.position.set(0, -0.145, 0);
    upperCore.castShadow = true;
    shoulder.add(upperCore);

    // Sculpted Bicep Belly (front)
    const bicep = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 12), regMuscle('biceps'));
    bicep.scale.set(0.86, 1.65, 0.88);
    bicep.position.set(0, -0.145, 0.026);
    bicep.castShadow = true;
    shoulder.add(bicep);

    // Sculpted Tricep Belly (rear)
    const tricep = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), regMuscle('triceps'));
    tricep.scale.set(0.92, 1.72, 0.88);
    tricep.position.set(0, -0.14, -0.028);
    tricep.castShadow = true;
    shoulder.add(tricep);

    // Elbow & Forearm
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.285, 0);
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.029, 0.25, 14), regMuscle('forearms'));
    forearm.position.set(0, -0.125, 0);
    forearm.castShadow = true;
    elbow.add(forearm);

    const grip = new THREE.Group();
    grip.position.set(0, -0.275, 0);
    elbow.add(grip);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), bodyMat);
    hand.scale.set(0.85, 1.15, 0.85);
    grip.add(hand);

    return { shoulder, elbow, grip };
  }

  const armL = buildArm(1);
  const armR = buildArm(-1);

  // --- LEGS (Left = +X, Right = -X) ---
  function buildLeg(side: 1 | -1) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.105, -0.06, 0);
    pelvis.add(hip);

    // Shorts leg sleeve
    const shortLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.078, 0.18, 16), shortsMat);
    shortLeg.position.set(0, -0.09, 0);
    shortLeg.castShadow = true;
    hip.add(shortLeg);

    // Thigh Core
    const thighCore = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.056, 0.39, 16), bodyMat);
    thighCore.position.set(0, -0.22, 0);
    thighCore.castShadow = true;
    hip.add(thighCore);

    // Sculpted Quadriceps (front thigh)
    const quad = new THREE.Mesh(new THREE.SphereGeometry(0.066, 14, 12), regMuscle('quads'));
    quad.scale.set(0.98, 2.25, 0.85);
    quad.position.set(0, -0.24, 0.032);
    quad.castShadow = true;
    hip.add(quad);

    // Sculpted Hamstrings (rear thigh)
    const ham = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), regMuscle('hamstrings'));
    ham.scale.set(0.92, 2.15, 0.82);
    ham.position.set(0, -0.23, -0.034);
    hip.add(ham);

    // Knee & Shin
    const knee = new THREE.Group();
    knee.position.set(0, -0.43, 0);
    hip.add(knee);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.054, 12, 10), bodyMat);
    knee.add(kneeCap);

    const shinCore = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.036, 0.39, 14), bodyMat);
    shinCore.position.set(0, -0.195, 0);
    shinCore.castShadow = true;
    knee.add(shinCore);

    // Sculpted Calf Gastrocnemius
    const calf = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), regMuscle('calves'));
    calf.scale.set(0.92, 1.85, 0.92);
    calf.position.set(0, -0.155, -0.028);
    calf.castShadow = true;
    knee.add(calf);

    // Ankle & Sneaker
    const ankle = new THREE.Group();
    ankle.position.set(0, -0.405, 0);
    knee.add(ankle);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.068, 0.22), shoeMat);
    shoe.position.set(0, -0.015, 0.055);
    shoe.castShadow = true;
    ankle.add(shoe);

    return { hip, knee, ankle };
  }

  const legL = buildLeg(1);
  const legR = buildLeg(-1);

  // --- EQUIPMENT ---
  const flatBench = createFlatBench();
  const uprightBench = createUprightBench();
  const pullupRack = createPullupRack();
  const { group: spinBike, crank: bikeCrank } = createSpinBike();
  const stepBlock = new THREE.Group();
  const stepMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.10, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x1d2432, roughness: 0.65, metalness: 0.2 })
  );
  stepMesh.position.set(0, 0.05, 0);
  stepMesh.receiveShadow = true;
  stepBlock.add(stepMesh);

  const mat = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.018, 1.95),
    new THREE.MeshStandardMaterial({ color: 0x172030, roughness: 0.85, metalness: 0.05 })
  );
  mat.position.set(0, 0.009, 0);
  mat.receiveShadow = true;

  const dbL = createHexDumbbell(1);
  const dbR = createHexDumbbell(1);
  const dbShared = createHexDumbbell(1.22);

  armL.grip.add(dbL);
  armR.grip.add(dbR);
  root.add(dbShared);

  group.add(flatBench, uprightBench, pullupRack, spinBike, stepBlock, mat);

  return {
    group,
    root,
    pelvis,
    spine,
    chest,
    neck,
    shoulderL: armL.shoulder,
    shoulderR: armR.shoulder,
    elbowL: armL.elbow,
    elbowR: armR.elbow,
    gripL: armL.grip,
    gripR: armR.grip,
    hipL: legL.hip,
    hipR: legR.hip,
    kneeL: legL.knee,
    kneeR: legR.knee,
    ankleL: legL.ankle,
    ankleR: legL.ankle,
    muscleMeshes,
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
  };
}

function resetRig(rig: MannequinRig) {
  const zero = (o: THREE.Object3D) => {
    o.rotation.set(0, 0, 0);
  };
  rig.root.position.set(0, 0, 0);
  rig.root.rotation.set(0, 0, 0);
  rig.pelvis.position.set(0, 0.94, 0);
  zero(rig.pelvis);
  zero(rig.spine);
  zero(rig.chest);
  zero(rig.neck);
  zero(rig.shoulderL);
  zero(rig.shoulderR);
  zero(rig.elbowL);
  zero(rig.elbowR);
  zero(rig.hipL);
  zero(rig.hipR);
  zero(rig.kneeL);
  zero(rig.kneeR);
  zero(rig.ankleL);
  zero(rig.ankleR);
  rig.equipment.dbL.rotation.set(0, 0, 0);
  rig.equipment.dbR.rotation.set(0, 0, 0);
  rig.equipment.dbL.position.set(0, 0, 0);
  rig.equipment.dbR.position.set(0, 0, 0);
  rig.equipment.dbShared.rotation.set(0, 0, 0);
  rig.equipment.dbShared.position.set(0, 0, 0);

  rig.equipment.flatBench.visible = false;
  rig.equipment.flatBench.position.set(0, 0, 0);
  rig.equipment.flatBench.rotation.set(0, 0, 0);
  rig.equipment.uprightBench.visible = false;
  rig.equipment.pullupRack.visible = false;
  rig.equipment.spinBike.visible = false;
  rig.equipment.stepBlock.visible = false;
  rig.equipment.mat.visible = false;
  rig.equipment.dbL.visible = false;
  rig.equipment.dbR.visible = false;
  rig.equipment.dbShared.visible = false;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function updateMuscleHighlights(
  rig: MannequinRig,
  primary: MuscleId[],
  secondary: MuscleId[],
  intensity01: number,
  wrongMode: boolean
) {
  const baseColor = new THREE.Color(0xd6dce6);
  const primColor = new THREE.Color(0xf96630);
  const primEmissive = new THREE.Color(0xff3808);
  const secColor = new THREE.Color(0xe6a168);
  const secEmissive = new THREE.Color(0xd97706);
  const errColor = new THREE.Color(0xef4444);
  const errEmissive = new THREE.Color(0xdc2626);

  const pulse = 0.45 + 0.55 * intensity01;

  for (const [id, mats] of Object.entries(rig.muscleMeshes) as [MuscleId, THREE.MeshStandardMaterial[]][]) {
    const isPrim = primary.includes(id);
    const isSec = secondary.includes(id);

    for (const mat of mats) {
      if (wrongMode && isPrim) {
        mat.color.copy(baseColor).lerp(errColor, 0.55);
        mat.emissive.copy(errEmissive);
        mat.emissiveIntensity = 0.35 + 0.4 * pulse;
      } else if (isPrim) {
        mat.color.copy(baseColor).lerp(primColor, 0.55 + 0.42 * intensity01);
        mat.emissive.copy(primEmissive);
        mat.emissiveIntensity = 0.28 + 0.72 * pulse;
      } else if (isSec) {
        mat.color.copy(baseColor).lerp(secColor, 0.35 + 0.25 * intensity01);
        mat.emissive.copy(secEmissive);
        mat.emissiveIntensity = 0.12 + 0.26 * pulse;
      } else {
        mat.color.copy(baseColor);
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
      }
    }
  }
}

/**
 * Applies biomechanically accurate 3D pose for any of the 27 exercises.
 * phase01 in [0, 1): 0 = start, 0.5 = peak contraction, 1 = start.
 * Returns normalized muscle activation intensity [0, 1].
 */
export function applyExercisePose(
  rig: MannequinRig,
  key: VisualDemoKey,
  phase01: number,
  wrongMode: boolean
): number {
  resetRig(rig);
  const p = 0.5 - 0.5 * Math.cos(phase01 * Math.PI * 2); // smooth 0 -> 1 -> 0
  const cyc = phase01 * Math.PI * 2;
  const s = Math.sin(cyc);
  const c = Math.cos(cyc);

  const eq = rig.equipment;

  switch (key) {
    case 'bench-press': {
      eq.flatBench.visible = true;
      eq.dbL.visible = true;
      eq.dbR.visible = true;
      // Supine on flat bench: head toward -Z, hips near +Z front end so knees drop cleanly off the pad to the floor
      rig.pelvis.position.set(0, 0.54, 0.30);
      rig.pelvis.rotation.x = -Math.PI / 2;
      rig.spine.rotation.x = 0.06; // gentle thoracic arch
      rig.hipL.rotation.set(0.32, 0, 0.34);
      rig.hipR.rotation.set(0.32, 0, -0.34);
      rig.kneeL.rotation.x = 1.24;
      rig.kneeR.rotation.x = 1.24;

      if (wrongMode) {
        // WRONG: Elbows flared wide at 90° T-shape!
        rig.shoulderL.rotation.set(-Math.PI / 2, 0, lerp(1.52, 0.32, p));
        rig.shoulderR.rotation.set(-Math.PI / 2, 0, lerp(-1.52, -0.32, p));
        rig.elbowL.rotation.set(0, 0, lerp(-1.45, -0.18, p));
        rig.elbowR.rotation.set(0, 0, lerp(1.45, 0.18, p));
      } else {
        // CORRECT: Elbows tucked ~45° toward ribs, pressing up & converging slightly
        rig.shoulderL.rotation.set(lerp(-0.92, -1.55, p), lerp(0.45, 0.12, p), lerp(0.88, 0.18, p));
        rig.shoulderR.rotation.set(lerp(-0.92, -1.55, p), lerp(-0.45, -0.12, p), lerp(-0.88, -0.18, p));
        rig.elbowL.rotation.set(lerp(-1.35, -0.16, p), 0, lerp(-0.35, -0.05, p));
        rig.elbowR.rotation.set(lerp(-1.35, -0.16, p), 0, lerp(0.35, 0.05, p));
        eq.dbL.rotation.y = 0.35;
        eq.dbR.rotation.y = -0.35;
      }
      return p;
    }

    case 'squeeze-press': {
      eq.flatBench.visible = true;
      eq.dbL.visible = true;
      eq.dbR.visible = true;
      rig.pelvis.position.set(0, 0.54, 0.30);
      rig.pelvis.rotation.x = -Math.PI / 2;
      rig.hipL.rotation.set(0.32, 0, 0.34);
      rig.hipR.rotation.set(0.32, 0, -0.34);
      rig.kneeL.rotation.x = 1.24;
      rig.kneeR.rotation.x = 1.24;

      // Neutral grip dumbbells oriented parallel along body axis
      eq.dbL.rotation.y = Math.PI / 2;
      eq.dbR.rotation.y = Math.PI / 2;
      if (wrongMode) {
        // WRONG: Dumbbells drifting far apart losing squeeze
        rig.shoulderL.rotation.set(lerp(-0.85, -1.52, p), 0, lerp(1.05, 0.65, p));
        rig.shoulderR.rotation.set(lerp(-0.85, -1.52, p), 0, lerp(-1.05, -0.65, p));
        rig.elbowL.rotation.set(lerp(-1.4, -0.2, p), 0, 0);
        rig.elbowR.rotation.set(lerp(-1.4, -0.2, p), 0, 0);
      } else {
        // CORRECT: Tightly pressed together over sternum
        rig.shoulderL.rotation.set(lerp(-0.48, -1.52, p), 0.15, lerp(0.35, -0.14, p));
        rig.shoulderR.rotation.set(lerp(-0.48, -1.52, p), -0.15, lerp(-0.35, 0.14, p));
        rig.elbowL.rotation.set(lerp(-1.62, -0.18, p), 0, lerp(-0.48, -0.05, p));
        rig.elbowR.rotation.set(lerp(-1.62, -0.18, p), 0, lerp(0.48, 0.05, p));
      }
      return p;
    }

    case 'shoulder-press': {
      eq.uprightBench.visible = true;
      eq.dbL.visible = true;
      eq.dbR.visible = true;
      rig.pelvis.position.set(0, 0.56, 0.04);
      rig.hipL.rotation.x = -1.48;
      rig.hipR.rotation.x = -1.48;
      rig.hipL.rotation.z = 0.22;
      rig.hipR.rotation.z = -0.22;
      rig.kneeL.rotation.x = 1.52;
      rig.kneeR.rotation.x = 1.52;

      if (wrongMode) {
        // WRONG: Hyper-arching lower back backward & flared arms behind ears
        rig.spine.rotation.x = lerp(-0.18, -0.44, p);
        rig.shoulderL.rotation.set(0, 0, lerp(1.65, 2.75, p));
        rig.shoulderR.rotation.set(0, 0, lerp(-1.65, -2.75, p));
        rig.elbowL.rotation.set(0, 0, lerp(1.42, 0.22, p));
        rig.elbowR.rotation.set(0, 0, lerp(-1.42, -0.22, p));
      } else {
        // CORRECT: Neutral braced spine, elbows ~30° forward in scapular plane
        rig.spine.rotation.x = -0.06;
        rig.shoulderL.rotation.set(lerp(-0.45, -0.15, p), 0, lerp(1.42, 2.86, p));
        rig.shoulderR.rotation.set(lerp(-0.45, -0.15, p), 0, lerp(-1.42, -2.86, p));
        rig.elbowL.rotation.set(0, 0, lerp(1.48, 0.18, p));
        rig.elbowR.rotation.set(0, 0, lerp(-1.48, -0.18, p));
      }
      return p;
    }

    case 'lateral-raise': {
      eq.dbL.visible = true;
      eq.dbR.visible = true;
      rig.hipL.rotation.z = 0.08;
      rig.hipR.rotation.z = -0.08;
      eq.dbL.rotation.y = Math.PI / 2;
      eq.dbR.rotation.y = Math.PI / 2;

      if (wrongMode) {
        // WRONG: Swinging torso backward & lifting way too high shrugging traps
        rig.spine.rotation.x = lerp(0.18, -0.22, p);
        rig.shoulderL.rotation.set(0, 0, lerp(0.15, 2.15, p));
        rig.shoulderR.rotation.set(0, 0, lerp(-0.15, -2.15, p));
        rig.elbowL.rotation.set(-0.2, 0, 0);
        rig.elbowR.rotation.set(-0.2, 0, 0);
      } else {
        // CORRECT: Slight 10° athletic forward hinge, scapular plane raise to exact shoulder height
        rig.spine.rotation.x = 0.14;
        rig.shoulderL.rotation.set(lerp(-0.08, -0.28, p), 0, lerp(0.14, 1.48, p));
        rig.shoulderR.rotation.set(lerp(-0.08, -0.28, p), 0, lerp(-0.14, -1.48, p));
        rig.elbowL.rotation.set(-0.26, 0, 0.14);
        rig.elbowR.rotation.set(-0.26, 0, -0.14);
      }
      return p;
    }

    case 'tricep-ext': {
      eq.flatBench.visible = true;
      eq.dbShared.visible = true;
      rig.pelvis.position.set(0, 0.56, 0.04);
      rig.hipL.rotation.x = -1.48;
      rig.hipR.rotation.x = -1.48;
      rig.hipL.rotation.z = 0.24;
      rig.hipR.rotation.z = -0.24;
      rig.kneeL.rotation.x = 1.52;
      rig.kneeR.rotation.x = 1.52;

      if (wrongMode) {
        // WRONG: Elbows flared wide out to sides & lower back overarching
        rig.spine.rotation.x = lerp(-0.12, -0.32, p);
        rig.shoulderL.rotation.set(-2.55, 0, 0.62);
        rig.shoulderR.rotation.set(-2.55, 0, -0.62);
        rig.elbowL.rotation.set(lerp(-1.85, -0.25, p), 0, -0.45);
        rig.elbowR.rotation.set(lerp(-1.85, -0.25, p), 0, 0.45);
      } else {
        // CORRECT: Upper arms locked vertical near ears, pure elbow extension
        rig.spine.rotation.x = 0.02;
        rig.shoulderL.rotation.set(-3.02, 0, -0.06);
        rig.shoulderR.rotation.set(-3.02, 0, 0.06);
        rig.elbowL.rotation.set(lerp(-2.05, -0.16, p), 0, -0.14);
        rig.elbowR.rotation.set(lerp(-2.05, -0.16, p), 0, 0.14);
      }
      // Position shared vertical hex dumbbell smoothly between both hands
      eq.dbShared.rotation.z = Math.PI / 2;
      eq.dbShared.position.set(0, lerp(1.38, 1.88, p), lerp(-0.20, -0.02, p));
      return p;
    }

    case 'cycling': {
      eq.spinBike.visible = true;
      eq.bikeCrank.rotation.x = cyc;
      const saddleDrop = wrongMode ? -0.14 : 0;
      rig.pelvis.position.set(0, 0.96 + saddleDrop, -0.30);
      rig.spine.rotation.x = wrongMode ? 0.68 : 0.42;
      rig.chest.rotation.x = wrongMode ? 0.22 : 0.08;
      rig.neck.rotation.x = -0.28;

      // Hands resting on handlebars
      rig.shoulderL.rotation.set(-1.05, 0, -0.06);
      rig.shoulderR.rotation.set(-1.05, 0, 0.06);
      rig.elbowL.rotation.set(-0.28, 0, 0);
      rig.elbowR.rotation.set(-0.28, 0, 0);

      // Continuous cyclic pedaling synced to bike crank
      const legBias = wrongMode ? 0.35 : 0;
      rig.hipL.rotation.x = -0.95 - 0.48 * c - legBias;
      rig.kneeL.rotation.x = 1.05 + 0.56 * c + legBias * 1.4;
      rig.hipR.rotation.x = -0.95 + 0.48 * c - legBias;
      rig.kneeR.rotation.x = 1.05 - 0.56 * c + legBias * 1.4;
      return 0.5 + 0.5 * Math.abs(s);
    }

    case 'pullup-negative':
    case 'chinup-negative': {
      eq.pullupRack.visible = true;
      const isChin = key === 'chinup-negative';
      // Phase 0 = top (chin over bar), Phase 0.5..1 = controlled slow descent to hang
      const drop = p;
      const bodyY = lerp(1.34, 0.86, drop);
      rig.pelvis.position.set(0, bodyY, 0);
      rig.hipL.rotation.x = -0.22;
      rig.hipR.rotation.x = -0.22;
      rig.kneeL.rotation.x = 1.25;
      rig.kneeR.rotation.x = 1.25;

      if (wrongMode) {
        // WRONG: Shrugged shoulders, hunched chest forward, swinging knees
        rig.chest.rotation.x = 0.26;
        rig.shoulderL.rotation.set(lerp(-1.4, -3.05, drop), 0, isChin ? 0.15 : 0.42);
        rig.shoulderR.rotation.set(lerp(-1.4, -3.05, drop), 0, isChin ? -0.15 : -0.42);
        rig.elbowL.rotation.set(lerp(-1.85, -0.05, drop), 0, 0);
        rig.elbowR.rotation.set(lerp(-1.85, -0.05, drop), 0, 0);
      } else {
        // CORRECT: Proud chest, depressed scapula, smooth eccentric lowering
        rig.spine.rotation.x = -0.08;
        if (isChin) {
          rig.shoulderL.rotation.set(lerp(-0.95, -3.02, drop), 0, lerp(0.18, 0.10, drop));
          rig.shoulderR.rotation.set(lerp(-0.95, -3.02, drop), 0, lerp(-0.18, -0.10, drop));
          rig.elbowL.rotation.set(lerp(-2.22, -0.12, drop), 0, 0);
          rig.elbowR.rotation.set(lerp(-2.22, -0.12, drop), 0, 0);
        } else {
          rig.shoulderL.rotation.set(lerp(-0.65, -2.98, drop), 0, lerp(1.05, 0.34, drop));
          rig.shoulderR.rotation.set(lerp(-0.65, -2.98, drop), 0, lerp(-1.05, -0.34, drop));
          rig.elbowL.rotation.set(lerp(-1.95, -0.12, drop), 0, lerp(0.55, 0, drop));
          rig.elbowR.rotation.set(lerp(-1.95, -0.12, drop), 0, lerp(-0.55, 0, drop));
        }
      }
      return 1 - drop * 0.4; // eccentric tension stays high!
    }

    case 'one-arm-row': {
      eq.flatBench.visible = true;
      eq.dbR.visible = true;
      eq.dbR.rotation.y = Math.PI / 2;
      // Left knee & left hand planted on flat bench, right foot planted wide on floor, right arm rowing
      rig.pelvis.position.set(-0.08, 0.78, -0.12);
      rig.pelvis.rotation.x = 1.38; // horizontal tabletop torso facing +Z
      rig.spine.rotation.x = wrongMode ? 0.42 : 0.04;
      rig.spine.rotation.y = wrongMode ? lerp(0, -0.45, p) : 0; // twisting torso in wrong mode!

      // Left leg kneeling on bench
      rig.hipL.rotation.x = 0.20;
      rig.kneeL.rotation.x = 1.62;
      // Right leg planted wide on floor
      rig.hipR.rotation.x = -1.22;
      rig.hipR.rotation.z = -0.26;
      rig.kneeR.rotation.x = 0.25;

      // Left support arm planted straight down onto bench
      rig.shoulderL.rotation.set(-1.42, 0, -0.12);
      rig.elbowL.rotation.set(-0.08, 0, 0);

      // Right working arm rowing back toward hip pocket
      rig.shoulderR.rotation.set(lerp(-1.38, -0.15, p), 0, -0.08);
      rig.elbowR.rotation.set(lerp(-0.12, -1.55, p), 0, 0);
      return p;
    }

    case 'bent-row': {
      eq.dbL.visible = true;
      eq.dbR.visible = true;
      rig.pelvis.position.set(0, 0.88, -0.06);
      rig.hipL.rotation.x = -0.35;
      rig.hipR.rotation.x = -0.35;
      rig.kneeL.rotation.x = 0.42;
      rig.kneeR.rotation.x = 0.42;
      rig.hipL.rotation.z = 0.08;
      rig.hipR.rotation.z = -0.08;

      if (wrongMode) {
        // WRONG: Severely rounded hunchback C-spine!
        rig.pelvis.rotation.x = 0.55;
        rig.spine.rotation.x = 0.45;
        rig.chest.rotation.x = 0.35;
      } else {
        // CORRECT: Clean 45° hip hinge with laser-flat neutral spine
        rig.pelvis.rotation.x = 0.88;
        rig.spine.rotation.x = -0.05;
        rig.chest.rotation.x = -0.04;
      }
      rig.neck.rotation.x = -0.35;
      rig.shoulderL.rotation.set(lerp(-0.88, 0.28, p), 0, 0.14);
      rig.shoulderR.rotation.set(lerp(-0.88, 0.28, p), 0, -0.14);
      rig.elbowL.rotation.set(lerp(-0.14, -1.52, p), 0, 0);
      rig.elbowR.rotation.set(lerp(-0.14, -1.52, p), 0, 0);
      return p;
    }

    case 'rear-delt-fly': {
      eq.flatBench.visible = true;
      eq.dbL.visible = true;
      eq.dbR.visible = true;
      rig.pelvis.position.set(0, 0.56, 0.28);
      rig.hipL.rotation.x = -1.48;
      rig.hipR.rotation.x = -1.48;
      rig.hipL.rotation.z = 0.18;
      rig.hipR.rotation.z = -0.18;
      rig.kneeL.rotation.x = 1.52;
      rig.kneeR.rotation.x = 1.52;

      if (wrongMode) {
        // WRONG: Sitting too upright & shrugging arms high toward ears
        rig.spine.rotation.x = 0.25;
        rig.shoulderL.rotation.set(-0.35, 0, lerp(0.25, 1.92, p));
        rig.shoulderR.rotation.set(-0.35, 0, lerp(-0.25, -1.92, p));
      } else {
        // CORRECT: Chest hinged deeply over thighs, wide reverse-fly sweep
        rig.spine.rotation.x = 0.96;
        rig.chest.rotation.x = 0.14;
        rig.shoulderL.rotation.set(lerp(-1.05, -0.95, p), 0, lerp(0.16, 1.48, p));
        rig.shoulderR.rotation.set(lerp(-1.05, -0.95, p), 0, lerp(-0.16, -1.48, p));
      }
      rig.elbowL.rotation.set(-0.25, 0, 0);
      rig.elbowR.rotation.set(-0.25, 0, 0);
      return p;
    }

    case 'bicep-curl': {
      eq.dbL.visible = true;
      eq.dbR.visible = true;
      rig.hipL.rotation.z = 0.08;
      rig.hipR.rotation.z = -0.08;

      if (wrongMode) {
        // WRONG: Leaning back swinging torso & flaring elbows far forward
        rig.spine.rotation.x = lerp(0.14, -0.34, p);
        rig.shoulderL.rotation.set(lerp(0.15, -0.78, p), 0, 0.16);
        rig.shoulderR.rotation.set(lerp(0.15, -0.78, p), 0, -0.16);
      } else {
        // CORRECT: Rock-solid upright posture, elbows pinned to ribs
        rig.shoulderL.rotation.set(0.04, 0, 0.08);
        rig.shoulderR.rotation.set(0.04, 0, -0.08);
      }
      rig.elbowL.rotation.set(lerp(-0.14, -2.25, p), 0, 0);
      rig.elbowR.rotation.set(lerp(-0.14, -2.25, p), 0, 0);
      return p;
    }

    case 'hanging-knee': {
      eq.pullupRack.visible = true;
      rig.pelvis.position.set(0, 1.05, 0);
      rig.shoulderL.rotation.set(-3.04, 0, 0.14);
      rig.shoulderR.rotation.set(-3.04, 0, -0.14);
      rig.elbowL.rotation.set(-0.08, 0, 0);
      rig.elbowR.rotation.set(-0.08, 0, 0);

      if (wrongMode) {
        // WRONG: Swinging straight legs back & forth from hip flexors, zero pelvic curl
        rig.pelvis.rotation.x = lerp(0.28, -0.25, p);
        rig.hipL.rotation.x = lerp(0.25, -0.95, p);
        rig.hipR.rotation.x = lerp(0.25, -0.95, p);
        rig.kneeL.rotation.x = 0.25;
        rig.kneeR.rotation.x = 0.25;
      } else {
        // CORRECT: Controlled knees raised high + posterior pelvic curl crunching abs!
        rig.spine.rotation.x = lerp(0, 0.36, p);
        rig.pelvis.rotation.x = lerp(0, -0.42, p);
        rig.hipL.rotation.x = lerp(-0.08, -1.78, p);
        rig.hipR.rotation.x = lerp(-0.08, -1.78, p);
        rig.kneeL.rotation.x = lerp(0.12, 1.72, p);
        rig.kneeR.rotation.x = lerp(0.12, 1.72, p);
      }
      return p;
    }

    case 'goblet-squat': {
      eq.dbShared.visible = true;
      eq.dbShared.rotation.z = Math.PI / 2;
      const squatY = lerp(0.94, 0.52, p);
      rig.pelvis.position.set(0, squatY, lerp(0, -0.18, p));

      // Holding single dumbbell vertically right at chest
      rig.shoulderL.rotation.set(-0.55, 0, -0.14);
      rig.shoulderR.rotation.set(-0.55, 0, 0.14);
      rig.elbowL.rotation.set(-1.95, 0, -0.24);
      rig.elbowR.rotation.set(-1.95, 0, 0.24);
      eq.dbShared.position.set(0, squatY + 0.36, lerp(0.24, 0.16, p));

      if (wrongMode) {
        // WRONG: Knees caving inward (valgus) & torso collapsing forward
        rig.spine.rotation.x = lerp(0.05, 0.62, p);
        rig.hipL.rotation.set(lerp(0, -1.68, p), 0, lerp(0.14, -0.12, p));
        rig.hipR.rotation.set(lerp(0, -1.68, p), 0, lerp(-0.14, 0.12, p));
        rig.kneeL.rotation.x = lerp(0.05, 1.85, p);
        rig.kneeR.rotation.x = lerp(0.05, 1.85, p);
        rig.ankleL.rotation.x = lerp(0, 0.35, p); // heels lifting!
        rig.ankleR.rotation.x = lerp(0, 0.35, p);
      } else {
        // CORRECT: Upright chest, knees tracking out cleanly over toes, heels flat
        rig.spine.rotation.x = lerp(0.04, 0.24, p);
        rig.hipL.rotation.set(lerp(0, -1.72, p), 0, lerp(0.16, 0.34, p));
        rig.hipR.rotation.set(lerp(0, -1.72, p), 0, lerp(-0.16, -0.34, p));
        rig.kneeL.rotation.x = lerp(0.06, 1.88, p);
        rig.kneeR.rotation.x = lerp(0.06, 1.88, p);
        rig.ankleL.rotation.x = lerp(0, -0.22, p);
        rig.ankleR.rotation.x = lerp(0, -0.22, p);
      }
      return p;
    }

    case 'rdl': {
      eq.dbL.visible = true;
      eq.dbR.visible = true;
      rig.pelvis.position.set(0, lerp(0.94, 0.84, p), lerp(0, -0.22, p));
      rig.hipL.rotation.z = 0.06;
      rig.hipR.rotation.z = -0.06;
      rig.kneeL.rotation.x = lerp(0.08, 0.28, p);
      rig.kneeR.rotation.x = lerp(0.08, 0.28, p);

      if (wrongMode) {
        // WRONG: Rounded lower back & dumbbells drifting far away from shins!
        rig.pelvis.rotation.x = lerp(0, 0.65, p);
        rig.spine.rotation.x = lerp(0, 0.48, p);
        rig.chest.rotation.x = lerp(0, 0.32, p);
        rig.shoulderL.rotation.set(lerp(-0.12, -1.62, p), 0, 0.08);
        rig.shoulderR.rotation.set(lerp(-0.12, -1.62, p), 0, -0.08);
      } else {
        // CORRECT: Pure hip hinge, flat straight neutral spine, dumbbells vertical hugging shins
        rig.pelvis.rotation.x = lerp(0, 1.18, p);
        rig.spine.rotation.x = -0.04;
        rig.hipL.rotation.x = lerp(-0.04, -1.26, p);
        rig.hipR.rotation.x = lerp(-0.04, -1.26, p);
        rig.shoulderL.rotation.set(lerp(-0.06, -1.16, p), 0, 0.05);
        rig.shoulderR.rotation.set(lerp(-0.06, -1.16, p), 0, -0.05);
      }
      rig.neck.rotation.x = lerp(0, -0.45, p);
      return p;
    }

    case 'bulgarian-split': {
      eq.flatBench.visible = true;
      eq.flatBench.position.set(0, 0, -0.78);
      eq.flatBench.rotation.y = Math.PI / 2;
      eq.dbL.visible = true;
      eq.dbR.visible = true;
      eq.dbL.rotation.y = Math.PI / 2;
      eq.dbR.rotation.y = Math.PI / 2;

      const dropY = lerp(0.92, 0.56, p);
      rig.pelvis.position.set(0, dropY, wrongMode ? -0.05 : 0.16);
      rig.spine.rotation.x = wrongMode ? lerp(0.1, 0.45, p) : lerp(0.08, 0.18, p);

      // Front (Left) leg lunging
      rig.hipL.rotation.x = lerp(-0.28, wrongMode ? -1.48 : -1.52, p);
      rig.kneeL.rotation.x = lerp(0.24, wrongMode ? 2.08 : 1.56, p);

      // Rear (Right) foot elevated on bench behind
      rig.hipR.rotation.x = lerp(0.32, 0.72, p);
      rig.kneeR.rotation.x = lerp(0.55, 1.48, p);

      rig.shoulderL.rotation.set(0, 0, 0.08);
      rig.shoulderR.rotation.set(0, 0, -0.08);
      return p;
    }

    case 'bench-stepup': {
      eq.flatBench.visible = true;
      eq.flatBench.position.set(0, 0, 0.44);
      eq.flatBench.rotation.y = Math.PI / 2;
      eq.dbL.visible = true;
      eq.dbR.visible = true;
      eq.dbL.rotation.y = Math.PI / 2;
      eq.dbR.rotation.y = Math.PI / 2;

      rig.pelvis.position.set(0, lerp(0.92, 1.36, p), lerp(-0.14, 0.38, p));
      rig.spine.rotation.x = wrongMode ? lerp(0.45, 0.15, p) : lerp(0.15, 0.02, p);
      // Working right leg planted on bench driving straight up
      rig.hipR.rotation.set(lerp(-1.42, -0.04, p), 0, wrongMode ? 0.18 : -0.06);
      rig.kneeR.rotation.x = lerp(1.52, 0.05, p);
      // Trailing left leg rising off floor
      rig.hipL.rotation.x = lerp(0.24, -0.45, p);
      rig.kneeL.rotation.x = lerp(0.18, 0.85, p);

      rig.shoulderL.rotation.set(0, 0, 0.08);
      rig.shoulderR.rotation.set(0, 0, -0.08);
      return p;
    }

    case 'calf-raise': {
      eq.stepBlock.visible = true;
      eq.dbL.visible = true;
      eq.dbR.visible = true;
      eq.dbL.rotation.y = Math.PI / 2;
      eq.dbR.rotation.y = Math.PI / 2;

      const lift = wrongMode ? lerp(0.02, 0.055, p) : lerp(-0.04, 0.115, p);
      rig.pelvis.position.set(0, 1.04 + lift, -0.04);
      rig.ankleL.rotation.x = wrongMode ? lerp(0, 0.18, p) : lerp(-0.28, 0.52, p);
      rig.ankleR.rotation.x = wrongMode ? lerp(0, 0.18, p) : lerp(-0.28, 0.52, p);
      rig.hipL.rotation.z = 0.05;
      rig.hipR.rotation.z = -0.05;
      rig.shoulderL.rotation.set(0, 0, 0.07);
      rig.shoulderR.rotation.set(0, 0, -0.07);
      return p;
    }

    case 'running': {
      const bounce = Math.abs(s) * 0.08;
      rig.pelvis.position.set(0, 0.90 + bounce, 0);
      rig.spine.rotation.x = wrongMode ? 0.38 : 0.14; // slouched vs tall athletic lean
      const stride = wrongMode ? 0.92 : 0.68;
      rig.hipL.rotation.x = s * stride;
      rig.kneeL.rotation.x = Math.max(0.12, -c * 1.18 + 0.55);
      rig.hipR.rotation.x = -s * stride;
      rig.kneeR.rotation.x = Math.max(0.12, c * 1.18 + 0.55);
      // Opposite arm swing at 90°
      rig.shoulderL.rotation.x = -s * 0.72;
      rig.shoulderR.rotation.x = s * 0.72;
      rig.elbowL.rotation.x = -1.48;
      rig.elbowR.rotation.x = -1.48;
      return 0.45 + 0.55 * Math.abs(s);
    }

    case 'russian-twist': {
      eq.mat.visible = true;
      eq.dbShared.visible = true;
      rig.pelvis.position.set(0, 0.16, 0);
      rig.pelvis.rotation.x = -0.78; // V-sit leaning back ~45°
      rig.hipL.rotation.x = -0.82;
      rig.hipR.rotation.x = -0.82;
      rig.kneeL.rotation.x = 1.42;
      rig.kneeR.rotation.x = 1.42;

      const twist = s * 0.85;
      if (wrongMode) {
        // WRONG: Hunched lower back, torso barely rotating — only arms waving!
        rig.spine.rotation.x = 0.48;
        rig.spine.rotation.y = twist * 0.15;
        rig.shoulderL.rotation.set(-1.12, twist * 0.8, -0.2);
        rig.shoulderR.rotation.set(-1.12, twist * 0.8, 0.2);
      } else {
        // CORRECT: Flat proud spine, full torso & shoulder rotation
        rig.spine.rotation.x = 0.06;
        rig.spine.rotation.y = twist * 0.55;
        rig.chest.rotation.y = twist * 0.55;
        rig.shoulderL.rotation.set(-1.05, 0, -0.24);
        rig.shoulderR.rotation.set(-1.05, 0, 0.24);
      }
      rig.elbowL.rotation.set(-1.15, 0, -0.2);
      rig.elbowR.rotation.set(-1.15, 0, 0.2);
      eq.dbShared.position.set(Math.sin(twist) * 0.34, 0.46, 0.18);
      eq.dbShared.rotation.y = twist;
      return Math.abs(s);
    }

    case 'plank': {
      eq.mat.visible = true;
      // Prone plank facing down, head toward +Z, feet at -Z
      const sag = wrongMode ? -0.18 : 0;
      rig.pelvis.position.set(0, 0.38 + sag, -0.05);
      rig.pelvis.rotation.x = Math.PI / 2 + (wrongMode ? -0.32 : 0);
      rig.spine.rotation.x = wrongMode ? -0.38 : 0.02;
      rig.neck.rotation.x = -0.18;

      // Forearms planted under shoulders
      rig.shoulderL.rotation.set(-1.52, 0, 0.06);
      rig.shoulderR.rotation.set(-1.52, 0, -0.06);
      rig.elbowL.rotation.set(-1.48, 0, -0.12);
      rig.elbowR.rotation.set(-1.48, 0, 0.12);

      // Legs straight back to toes
      rig.hipL.rotation.x = wrongMode ? 0.32 : 0.02;
      rig.hipR.rotation.x = wrongMode ? 0.32 : 0.02;
      rig.ankleL.rotation.x = -1.25;
      rig.ankleR.rotation.x = -1.25;
      return 0.65 + 0.35 * p;
    }

    case 'bench-climber': {
      eq.flatBench.visible = true;
      eq.flatBench.position.set(0, 0, 0.56);
      eq.flatBench.rotation.y = Math.PI / 2;

      const pike = wrongMode ? 0.28 : 0;
      rig.pelvis.position.set(0, 0.56 + pike, -0.22);
      rig.pelvis.rotation.x = 1.24 + (wrongMode ? 0.48 : 0);
      rig.spine.rotation.x = wrongMode ? 0.22 : 0;

      // Straight arms pushing firmly onto bench edge
      rig.shoulderL.rotation.set(-1.32, 0, 0.08);
      rig.shoulderR.rotation.set(-1.32, 0, -0.08);
      rig.elbowL.rotation.set(-0.08, 0, 0);
      rig.elbowR.rotation.set(-0.08, 0, 0);

      // Alternating knee drives toward chest
      const driveL = Math.max(0, s);
      const driveR = Math.max(0, -s);
      rig.hipL.rotation.x = lerp(0.05, -1.68, driveL);
      rig.kneeL.rotation.x = lerp(0.08, 1.82, driveL);
      rig.hipR.rotation.x = lerp(0.05, -1.68, driveR);
      rig.kneeR.rotation.x = lerp(0.08, 1.82, driveR);
      return 0.4 + 0.6 * Math.abs(s);
    }

    case 'thruster': {
      eq.dbL.visible = true;
      eq.dbR.visible = true;
      // Seamless 2-stage flow: 0 = deep squat rack -> 0.5 = standing overhead press lockout
      const squat = 1 - Math.min(1, p * 1.7);
      const press = Math.max(0, (p - 0.38) / 0.62);
      rig.pelvis.position.set(0, lerp(0.94, 0.52, squat), lerp(0, -0.16, squat));
      rig.hipL.rotation.set(lerp(0, -1.68, squat), 0, lerp(0.10, 0.28, squat));
      rig.hipR.rotation.set(lerp(0, -1.68, squat), 0, lerp(-0.10, -0.28, squat));
      rig.kneeL.rotation.x = lerp(0.05, 1.85, squat);
      rig.kneeR.rotation.x = lerp(0.05, 1.85, squat);

      rig.spine.rotation.x = wrongMode ? lerp(0.25, -0.38, press) : lerp(0.20, 0.0, press);
      rig.shoulderL.rotation.set(lerp(-0.95, -0.12, press), 0, lerp(0.45, 2.92, press));
      rig.shoulderR.rotation.set(lerp(-0.95, -0.12, press), 0, lerp(-0.45, -2.92, press));
      rig.elbowL.rotation.set(lerp(-1.95, -0.14, press), 0, 0);
      rig.elbowR.rotation.set(lerp(-1.95, -0.14, press), 0, 0);
      return press > 0.1 ? press : squat;
    }

    case 'arm-superset': {
      eq.dbL.visible = true;
      eq.dbR.visible = true;
      eq.dbL.rotation.y = Math.PI / 2;
      eq.dbR.rotation.y = Math.PI / 2;
      // First half: Hammer Curl; Second half: Bent-over Tricep Kickback
      if (phase01 < 0.5) {
        const t = Math.sin(phase01 * Math.PI * 2);
        rig.shoulderL.rotation.set(0.04, 0, 0.08);
        rig.shoulderR.rotation.set(0.04, 0, -0.08);
        rig.elbowL.rotation.set(lerp(-0.14, -2.18, t), 0, 0);
        rig.elbowR.rotation.set(lerp(-0.14, -2.18, t), 0, 0);
        return t;
      } else {
        const t = Math.sin((phase01 - 0.5) * Math.PI * 2);
        rig.pelvis.position.set(0, 0.88, -0.06);
        rig.pelvis.rotation.x = 0.88;
        rig.hipL.rotation.x = -0.88;
        rig.hipR.rotation.x = -0.88;
        rig.kneeL.rotation.x = 0.25;
        rig.kneeR.rotation.x = 0.25;
        if (wrongMode) {
          // WRONG: Swinging upper arms up & down instead of locking elbows!
          rig.shoulderL.rotation.set(lerp(-0.6, 0.85, t), 0, 0.12);
          rig.shoulderR.rotation.set(lerp(-0.6, 0.85, t), 0, -0.12);
        } else {
          // CORRECT: Upper arms locked parallel to torso, pure elbow kickback
          rig.shoulderL.rotation.set(0.58, 0, 0.08);
          rig.shoulderR.rotation.set(0.58, 0, -0.08);
        }
        rig.elbowL.rotation.set(lerp(-1.58, -0.08, t), 0, 0);
        rig.elbowR.rotation.set(lerp(-1.58, -0.08, t), 0, 0);
        return t;
      }
    }

    case 'walking': {
      rig.pelvis.position.set(0, 0.94 + Math.abs(s) * 0.025, 0);
      rig.spine.rotation.x = wrongMode ? 0.34 : 0.04;
      rig.neck.rotation.x = wrongMode ? 0.42 : 0; // phone-neck slouch in wrong mode!
      rig.hipL.rotation.x = s * 0.44;
      rig.kneeL.rotation.x = Math.max(0.06, -c * 0.55 + 0.22);
      rig.hipR.rotation.x = -s * 0.44;
      rig.kneeR.rotation.x = Math.max(0.06, c * 0.55 + 0.22);
      rig.shoulderL.rotation.x = wrongMode ? -0.65 : -s * 0.42;
      rig.shoulderR.rotation.x = wrongMode ? -0.65 : s * 0.42;
      rig.elbowL.rotation.x = wrongMode ? -1.45 : -0.35;
      rig.elbowR.rotation.x = wrongMode ? -1.45 : -0.35;
      return 0.4 + 0.4 * Math.abs(s);
    }

    case 'stretching': {
      eq.mat.visible = true;
      // Smooth standing chest-opener -> hamstring fold mobility flow
      const fold = p;
      rig.pelvis.position.set(0, lerp(0.94, 0.88, fold), 0);
      rig.pelvis.rotation.x = lerp(-0.14, wrongMode ? 1.55 : 1.05, fold);
      rig.hipL.rotation.x = lerp(0.14, wrongMode ? -1.55 : -1.05, fold);
      rig.hipR.rotation.x = lerp(0.14, wrongMode ? -1.55 : -1.05, fold);
      rig.spine.rotation.x = wrongMode ? lerp(0, 0.58, fold) : 0.06;
      rig.kneeL.rotation.x = 0.14;
      rig.kneeR.rotation.x = 0.14;
      rig.shoulderL.rotation.set(lerp(0.35, -1.25, fold), 0, lerp(1.38, 0.15, fold));
      rig.shoulderR.rotation.set(lerp(0.35, -1.25, fold), 0, lerp(-1.38, -0.15, fold));
      return 0.45 + 0.45 * fold;
    }

    case 'dead-hang': {
      eq.pullupRack.visible = true;
      // Subtle breathing spinal decompression stretch
      const decompress = lerp(0, 0.045, p);
      rig.pelvis.position.set(0, 0.90 - decompress, 0);
      rig.shoulderL.rotation.set(-3.04, 0, wrongMode ? 0.42 : 0.22);
      rig.shoulderR.rotation.set(-3.04, 0, wrongMode ? -0.08 : -0.22);
      rig.spine.rotation.z = wrongMode ? 0.16 : 0;
      rig.hipL.rotation.x = -0.04;
      rig.hipR.rotation.x = -0.04;
      rig.kneeL.rotation.x = 0.12;
      rig.kneeR.rotation.x = 0.12;
      return 0.45 + 0.5 * p;
    }
  }
}

export function getCameraPresetSpherical(
  angle: CameraAngleId,
  key: VisualDemoKey
): { theta: number; phi: number; radius: number; targetY: number } {
  const isLow = key === 'plank' || key === 'russian-twist';
  const isBench = key === 'bench-press' || key === 'squeeze-press';
  const isHigh = key === 'pullup-negative' || key === 'chinup-negative' || key === 'hanging-knee' || key === 'dead-hang';

  const targetY = isLow ? 0.36 : isBench ? 0.62 : isHigh ? 1.24 : 0.92;
  const baseRadius = isHigh ? 2.85 : isBench ? 2.25 : 2.55;

  switch (angle) {
    case 'front':
      return { theta: 0, phi: 1.32, radius: baseRadius, targetY };
    case 'side':
      return { theta: Math.PI / 2, phi: 1.36, radius: baseRadius, targetY };
    case 'back':
      return { theta: Math.PI, phi: 1.32, radius: baseRadius, targetY };
    case 'top':
      return {
        theta: isBench ? Math.PI : 0.25,
        phi: isBench ? 0.42 : 0.32,
        radius: baseRadius * 0.95,
        targetY,
      };
    case 'three-quarter':
    default:
      return { theta: 0.68, phi: 1.24, radius: baseRadius, targetY };
  }
}
