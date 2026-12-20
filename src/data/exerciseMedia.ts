import { VisualDemoKey } from '../types';

export type MuscleId =
  | 'chest'
  | 'front-delts'
  | 'side-delts'
  | 'rear-delts'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'upper-back'
  | 'lats'
  | 'lower-back'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'calves';

export type CameraAngleId = 'three-quarter' | 'front' | 'side' | 'top' | 'back';

export interface CuratedVideo {
  id: string;
  label: string;
  channel: string;
  duration: string;
  lang: 'en' | 'th';
}

export interface ExerciseMediaSpec {
  muscleLabel: string;
  accent: string;
  primaryMuscles: MuscleId[];
  secondaryMuscles: MuscleId[];
  phase1Label: string;
  phase2Label: string;
  wrongCue: string;
  rightCue: string;
  defaultAngle: CameraAngleId;
  formCheckAngle: CameraAngleId;
  videos: CuratedVideo[];
}

export const MUSCLE_THAI_NAMES: Record<MuscleId, string> = {
  chest: 'หน้าอก (Pecs)',
  'front-delts': 'ไหล่หน้า',
  'side-delts': 'ไหล่ข้าง',
  'rear-delts': 'ไหล่หลัง',
  biceps: 'หน้าแขน (Biceps)',
  triceps: 'หลังแขน (Triceps)',
  forearms: 'แขนท่อนล่าง / แรงกำมือ',
  abs: 'หน้าท้อง (Abs)',
  obliques: 'เอวข้าง (Obliques)',
  'upper-back': 'หลังบน & สะบัก',
  lats: 'ปีกหลัง (Lats)',
  'lower-back': 'หลังล่าง',
  glutes: 'ก้น & สะโพก (Glutes)',
  quads: 'ต้นขาหน้า (Quads)',
  hamstrings: 'ต้นขาหลัง (Hamstrings)',
  calves: 'น่อง (Calves)',
};

export const EXERCISE_MEDIA: Record<VisualDemoKey, ExerciseMediaSpec> = {
  'bench-press': {
    muscleLabel: 'อกกลาง + หลังแขน',
    accent: '#10b981',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'front-delts'],
    phase1Label: '1. ลดดัมเบลข้างอก (ศอก 45°)',
    phase2Label: '2. ดันขึ้นสุด บีบหน้าอก',
    wrongCue: 'กางศอกฉาก 90° ขนานไหล่ — แรงกดลงข้อไหล่เสี่ยงบาดเจ็บ',
    rightCue: 'หุบศอกเฉียง ~45° เข้าลำตัว แขนท่อนล่างตั้งฉาก ดันบีบหน้าอกเต็มๆ',
    defaultAngle: 'three-quarter',
    formCheckAngle: 'top',
    videos: [
      { id: 'M0tN99QgPyU', label: 'เดโม 50 วิ (ท่าถูกเป๊ะ)', channel: 'All Strength Training', duration: '0:50', lang: 'en' },
      { id: 'YQ2s_Y7g5Qk', label: 'คลิปสั้น RP (10 วิ)', channel: 'Renaissance Periodization', duration: '0:10', lang: 'en' },
      { id: 'DI20cv690ik', label: 'สอนภาษาไทย (โค้ชออตโต้)', channel: 'Homefittools', duration: '2:27', lang: 'th' },
    ],
  },
  'squeeze-press': {
    muscleLabel: 'อกใน + อกกลาง',
    accent: '#10b981',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'front-delts'],
    phase1Label: '1. บีบดัมเบลชิดแตะกลางอก',
    phase2Label: '2. บีบชิดตลอด ดันขึ้นตรงๆ',
    wrongCue: 'ปล่อยดัมเบลแยกห่างกัน — เสียแรงบีบอกใน กลายเป็นดันปกติ',
    rightCue: 'หันฝ่ามือเข้าหากัน บีบดัมเบลประกบชิดแน่นตลอดทุกจังหวะ',
    defaultAngle: 'three-quarter',
    formCheckAngle: 'top',
    videos: [
      { id: 'rHfxaP0iF1E', label: 'สอนละเอียด & จุดพลาด', channel: 'J2FIT Strength', duration: '5:59', lang: 'en' },
      { id: 'afhV-OIVxC8', label: 'เดโมท่า Squeeze Press', channel: 'Jordan Syatt', duration: '1:05', lang: 'en' },
    ],
  },
  'shoulder-press': {
    muscleLabel: 'หัวไหล่หน้า & กลาง',
    accent: '#38bdf8',
    primaryMuscles: ['front-delts', 'side-delts'],
    secondaryMuscles: ['triceps'],
    phase1Label: '1. พักดัมเบลระดับหู (ศอกเยื้องหน้า)',
    phase2Label: '2. ดันตรงเหนือศีรษะ ไม่แอ่นหลัง',
    wrongCue: 'แอ่นหลังล่างโค้งและกางศอกตึงไปด้านหลัง — เจ็บหลังล่างและไหล่',
    rightCue: 'นั่งหลังตรงเกร็งหน้าท้อง เยื้องศอกมาด้านหน้า ~30° แล้วดันขึ้นตรง',
    defaultAngle: 'three-quarter',
    formCheckAngle: 'side',
    videos: [
      { id: 'xyZNXTBomrs', label: 'สอนภาษาไทย (1 นาที)', channel: 'SquatCouple', duration: '1:06', lang: 'th' },
      { id: 'qEwKCR5JCog', label: 'สอนละเอียด (EN)', channel: 'ScottHermanFitness', duration: '2:24', lang: 'en' },
    ],
  },
  'lateral-raise': {
    muscleLabel: 'หัวไหล่ข้าง',
    accent: '#38bdf8',
    primaryMuscles: ['side-delts'],
    secondaryMuscles: ['upper-back', 'front-delts'],
    phase1Label: '1. ยืนโน้มหน้าเล็กน้อย ถือข้างตัว',
    phase2Label: '2. กางแขนระดับไหล่ ไม่ยักบ่า',
    wrongCue: 'ยักไหล่ขึ้นหาหูและเหวี่ยงตัว — บ่า (Traps) แย่งงานไหล่ข้างหมด',
    rightCue: 'กดบ่าลงต่ำ งอศอกนิดๆ กางออกเฉียงมาหน้าเล็กน้อยหยุดแค่ระดับไหล่',
    defaultAngle: 'front',
    formCheckAngle: 'front',
    videos: [
      { id: 'kFAoe7Ihs_I', label: 'เดโม 29 วิ (ท่าถูกเป๊ะ)', channel: 'Rich Hill', duration: '0:29', lang: 'en' },
      { id: 'puqaiVqacvQ', label: 'สอนภาษาไทย (FIT DESIGN)', channel: 'FIT DESIGN PRIME', duration: '4:41', lang: 'th' },
      { id: 'y20AKNAmGOg', label: 'เช็คจุดพลาด (HeroAthletes)', channel: 'HeroAthletes', duration: '5:32', lang: 'th' },
    ],
  },
  'tricep-ext': {
    muscleLabel: 'หลังแขน (Triceps)',
    accent: '#10b981',
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['abs'],
    phase1Label: '1. ล็อกศอกชิดหู พับลงหลังหัว',
    phase2Label: '2. เหยียดแขนขึ้นสุด บีบหลังแขน',
    wrongCue: 'กางศอกบานออกข้างและแอ่นหลัง — แรงหนีออกจากหลังแขน',
    rightCue: 'ล็อกต้นแขนตั้งตรงชิดหู ขยับเฉพาะข้อศอกพับลง-เหยียดขึ้น',
    defaultAngle: 'back',
    formCheckAngle: 'back',
    videos: [
      { id: '4--u52sHZPs', label: 'เดโมสั้น 17 วิ (ชัดมาก)', channel: 'Functional Bodybuilding', duration: '0:17', lang: 'en' },
      { id: 'jwp9BLH91sM', label: 'สอนภาษาไทย (โค้ชออตโต้)', channel: 'Homefittools', duration: '1:57', lang: 'th' },
    ],
  },
  cycling: {
    muscleLabel: 'ขา + หัวใจ (Zone 2)',
    accent: '#f59e0b',
    primaryMuscles: ['quads', 'calves'],
    secondaryMuscles: ['glutes', 'hamstrings'],
    phase1Label: '1. กดบันไดลง เข่างอ ~25–30°',
    phase2Label: '2. ควงรอบขาต่อเนื่อง 70–85 RPM',
    wrongCue: 'ปรับเบาะเตี้ยเกินไป เข่างอมากจนปวดหน้าเข่า และหลังค่อมเกร็งไหล่',
    rightCue: 'เบาะสูงระดับสะโพก ตอนเหยียบล่างสุดเข่างอเล็กน้อย ~25–30° หลังตรงผ่อนคลาย',
    defaultAngle: 'side',
    formCheckAngle: 'side',
    videos: [
      { id: 'Ta5FmARpFhQ', label: 'วิธีตั้งเบาะ & ท่าปั่นที่ถูก', channel: 'Spinning Instructor', duration: '3:40', lang: 'en' },
      { id: 'vDus3tYFEeg', label: 'ตั้งท่าปั่นไม่ให้ปวดเข่า/หลัง', channel: 'Bike Setup Guide', duration: '4:15', lang: 'en' },
    ],
  },
  'pullup-negative': {
    muscleLabel: 'ปีกหลัง (Lats) + แขน',
    accent: '#a855f7',
    primaryMuscles: ['lats', 'upper-back'],
    secondaryMuscles: ['biceps', 'forearms'],
    phase1Label: '1. ก้าวขึ้นคางพ้นบาร์ บีบสะบักลง',
    phase2Label: '2. ต้านน้ำหนักผ่อนลงช้าๆ 3–5 วิ',
    wrongCue: 'ไหล่ห่อขึ้นหาหูแล้วปล่อยตัวร่วงเร็ว — กระชากข้อไหล่ ไม่โดนปีกหลัง',
    rightCue: 'กดไหล่ลงห่างหู เชิดอกเข้าหาบาร์ ต้านผ่อนลงช้าๆ นับ 1-2-3-4-5',
    defaultAngle: 'back',
    formCheckAngle: 'back',
    videos: [
      { id: 'FFaU5ZxOyy8', label: 'เดโม 34 วิ (Negative Pull-Up)', channel: 'The Healthy Habit', duration: '0:34', lang: 'en' },
      { id: 'iAMh1kq59o0', label: 'สอนฝึกดึงข้อภาษาไทย', channel: 'SIX PACK PROJECT', duration: '12:00', lang: 'th' },
    ],
  },
  'one-arm-row': {
    muscleLabel: 'ปีกหลัง & หลังกลาง',
    accent: '#a855f7',
    primaryMuscles: ['lats', 'upper-back'],
    secondaryMuscles: ['rear-delts', 'biceps'],
    phase1Label: '1. หลังตรงขนานพื้น ยืดปีกหลังลง',
    phase2Label: '2. ดึงศอกเฉียงไปทางสะโพก',
    wrongCue: 'หลังค่อมและบิดเอวกระชากขึ้น — ปวดหลังล่างและใช้แขนดึงแทนหลัง',
    rightCue: 'ล็อกหลังตรงนิ่งเหมือนโต๊ะ ดึงศอกเฉียงไปกระเป๋ากางเกงด้านหลัง',
    defaultAngle: 'three-quarter',
    formCheckAngle: 'side',
    videos: [
      { id: 'KRN38chlkds', label: 'สอนละเอียด (บนม้านั่ง)', channel: 'ScottHermanFitness', duration: '2:56', lang: 'en' },
      { id: 'yy3dgposEOw', label: 'สอนภาษาไทย (SIX PACK)', channel: 'SIX PACK PROJECT', duration: '3:43', lang: 'th' },
    ],
  },
  'bent-row': {
    muscleLabel: 'หลังหนา & หลังกลาง',
    accent: '#a855f7',
    primaryMuscles: ['upper-back', 'lats'],
    secondaryMuscles: ['rear-delts', 'lower-back', 'biceps'],
    phase1Label: '1. พับสะโพก 45° ล็อกหลังล่างตรง',
    phase2Label: '2. ดึงดัมเบลเข้าเอว บีบสะบัก',
    wrongCue: 'งอหลังค่อมเป็นรูปตัว C — อันตรายต่อหมอนรองกระดูกหลังล่าง',
    rightCue: 'พับจากสะโพกเชิดอก หลังตรงแน่ว ดึงศอกชิดลำตัวเข้าหาข้างเอว',
    defaultAngle: 'three-quarter',
    formCheckAngle: 'side',
    videos: [
      { id: '6TSP1TRMUzs', label: 'เดโม & ฟอร์มที่ถูก (EN)', channel: 'ScottHermanFitness', duration: '2:41', lang: 'en' },
      { id: 'IyfWH-J2E4c', label: 'สอนภาษาไทย (โค้ชออตโต้)', channel: 'Homefittools', duration: '2:27', lang: 'th' },
    ],
  },
  'rear-delt-fly': {
    muscleLabel: 'ไหล่หลัง & สะบัก',
    accent: '#38bdf8',
    primaryMuscles: ['rear-delts', 'upper-back'],
    secondaryMuscles: ['lats'],
    phase1Label: '1. นั่งโน้มอกชิดหน้าขา แขนห้อยลง',
    phase2Label: '2. กางแขนออกกว้าง บีบไหล่หลัง',
    wrongCue: 'นั่งตัวตั้งเกินไปและยักบ่าขึ้น — ไปโดนกล้ามบ่าบนแทนไหล่หลัง',
    rightCue: 'พับลำตัวลงใกล้ต้นขา หลังตรง กางแขนกวาดออกด้านข้างระดับไหล่',
    defaultAngle: 'back',
    formCheckAngle: 'back',
    videos: [
      { id: 'Fnz4v8WA5kM', label: 'เดโม 39 วิ (ชัดมาก)', channel: 'Gareth Sapstead', duration: '0:39', lang: 'en' },
      { id: 'iXv1Wugjurc', label: 'เทคนิคโดนไหล่หลังเต็มๆ', channel: 'ScottHermanFitness', duration: '2:30', lang: 'en' },
    ],
  },
  'bicep-curl': {
    muscleLabel: 'หน้าแขน (Biceps)',
    accent: '#38bdf8',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
    phase1Label: '1. ยืนตรง ล็อกศอกแนบข้างลำตัว',
    phase2Label: '2. พับแขนขึ้นสุด บีบหน้าแขน',
    wrongCue: 'เอนหลังโยกเอวเหวี่ยงดัมเบลและศอกพุ่งไปข้างหน้า — โกงแรงไม่โดนหน้าแขน',
    rightCue: 'ลำตัวนิ่งสนิท ปักศอกติดข้างซี่โครง พับขึ้น-ผ่อนลงช้าๆ 2–3 วิ',
    defaultAngle: 'three-quarter',
    formCheckAngle: 'side',
    videos: [
      { id: '57AAdTceDbY', label: 'เดโม 26 วิ (3 ขั้นเป๊ะ)', channel: 'Born Fitness', duration: '0:26', lang: 'en' },
      { id: 'c6Xj4vzAmEE', label: 'แก้จุดพลาด Bicep Curl', channel: 'Tim Bullici', duration: '3:15', lang: 'en' },
    ],
  },
  'hanging-knee': {
    muscleLabel: 'หน้าท้องล่าง & แกนกลาง',
    accent: '#f43f5e',
    primaryMuscles: ['abs'],
    secondaryMuscles: ['obliques', 'forearms'],
    phase1Label: '1. โหนตัวนิ่ง เกร็งไหล่ไม่แกว่ง',
    phase2Label: '2. ยกเข่าพร้อม "ม้วนสะโพกขึ้น"',
    wrongCue: 'แกว่งตัวเหวี่ยงขาขึ้นลง — ใช้กล้ามเนื้อสะโพก (Hip Flexor) แทนหน้าท้อง',
    rightCue: 'คุมตัวให้นิ่ง ดึงเข่าขึ้นสูงแล้วม้วนก้นกบขึ้นด้านบน บีบหน้าท้องล่างสุด',
    defaultAngle: 'side',
    formCheckAngle: 'side',
    videos: [
      { id: 'G6a5267YpHM', label: 'เดโมสั้น 20 วิ (ชัดเป๊ะ)', channel: 'FIT.nl', duration: '0:20', lang: 'en' },
      { id: 'l7OroezzX9k', label: 'สอนฟอร์ม 23 วิ (Runna)', channel: 'Runna', duration: '0:23', lang: 'en' },
    ],
  },
  'goblet-squat': {
    muscleLabel: 'ต้นขาหน้า & ก้น',
    accent: '#f59e0b',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['abs', 'hamstrings'],
    phase1Label: '1. อุ้มดัมเบลแนบอก วางเท้ามั่นคง',
    phase2Label: '2. ย่อลึกต้นขาขนานพื้น เข่าตามปลายเท้า',
    wrongCue: 'เข่าหุบเข้าด้านใน (Knee Valgus) ส้นเท้าลอย และหลังงอคว่ำหน้า',
    rightCue: 'เชิดอก ส้นเท้าติดพื้น กางเข่าตามแนวปลายเท้า ย่อลงลึกแล้วดันส้นเท้าขึ้น',
    defaultAngle: 'three-quarter',
    formCheckAngle: 'front',
    videos: [
      { id: 'CkFzgR55gho', label: 'เดโมท่า Goblet Squat (EN)', channel: 'Physique Development', duration: '1:40', lang: 'en' },
      { id: 'TDp-A4a4nTE', label: 'สอนภาษาไทย (แก้ปวดเข่า)', channel: 'หมอก๊อต ฟื้นฟูวัยเก๋า', duration: '5:51', lang: 'th' },
    ],
  },
  rdl: {
    muscleLabel: 'ต้นขาหลัง & ก้น',
    accent: '#f59e0b',
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['lower-back', 'forearms'],
    phase1Label: '1. ยืนตรง ดัมเบลชิดหน้าขา',
    phase2Label: '2. ดันก้นไปหลัง หลังตรงเป๊ะ',
    wrongCue: 'งอหลังล่างและปล่อยดัมเบลยื่นห่างหน้าแข้ง — ปวดหลังล่างทันที',
    rightCue: 'เข่างอนิดเดียว ดันสะโพกไปข้างหลังให้สุด รูดดัมเบลชิดหน้าขา หลังตรงเป๊ะ',
    defaultAngle: 'side',
    formCheckAngle: 'side',
    videos: [
      { id: 'zIJ2E001FgI', label: 'เดโม 67 วิ (ชัดมาก)', channel: 'J2FIT Strength', duration: '1:07', lang: 'en' },
      { id: 'FQKfr1YDhEk', label: 'สอนละเอียด (ScottHerman)', channel: 'ScottHermanFitness', duration: '1:58', lang: 'en' },
      { id: 'tj7j66O4h7E', label: 'สอนภาษาไทย (โค้ชออตโต้)', channel: 'Homefittools', duration: '2:42', lang: 'th' },
    ],
  },
  'bulgarian-split': {
    muscleLabel: 'ต้นขาหน้า & ก้น (ข้างเดียว)',
    accent: '#f59e0b',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings', 'abs'],
    phase1Label: '1. พาดหลังเท้าบนม้านั่ง ก้าวหน้าพอดี',
    phase2Label: '2. ย่อลงตรงๆ หน้าแข้งเกือบตั้งฉาก',
    wrongCue: 'ยืนชิดม้านั่งเกินไป เข่าพุ่งเลยปลายเท้ามากและส้นเท้าหน้าลอย',
    rightCue: 'ก้าวขาหน้าออกไปให้พอดี ย่อตัวลงตรงๆ คุมหน้าแข้งตั้งฉาก ดันขึ้นด้วยส้นเท้า',
    defaultAngle: 'three-quarter',
    formCheckAngle: 'side',
    videos: [
      { id: 'iqepOgMjIb8', label: 'สอนละเอียด (MuscleWiki)', channel: 'MuscleWiki', duration: '4:13', lang: 'en' },
      { id: 'l2q-K4HMvAA', label: 'สอนภาษาไทย (Fitterminal)', channel: 'Fitterminal', duration: '1:45', lang: 'th' },
    ],
  },
  'bench-stepup': {
    muscleLabel: 'ต้นขา & ความมั่นคงเข่า',
    accent: '#f59e0b',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['calves', 'abs'],
    phase1Label: '1. วางเท้าเต็มบนม้านั่ง ตัวตรง',
    phase2Label: '2. ดันส้นเท้าหน้ายกตัวขึ้นยืนตรง',
    wrongCue: 'เข่าหน้าหุบเข้าในและใช้ขาหลังดีดตัวส่ง — เข่ารับแรงบิดและขาหน้าไม่ทำงาน',
    rightCue: 'วางเท้าเต็มใบ กางเข่าตรงแนวปลายเท้า ออกแรงดันจากส้นเท้าหน้าช้าๆ คุมลงนิ่ง',
    defaultAngle: 'three-quarter',
    formCheckAngle: 'front',
    videos: [
      { id: '9ZknEYboBOQ', label: 'เดโมสั้น 25 วิ', channel: 'Bobby Maximus', duration: '0:25', lang: 'en' },
      { id: 'fd5sF59qezI', label: 'สอนฟอร์ม 56 วิ', channel: 'Human Kinetics', duration: '0:56', lang: 'en' },
    ],
  },
  'calf-raise': {
    muscleLabel: 'น่อง (Calves)',
    accent: '#f59e0b',
    primaryMuscles: ['calves'],
    secondaryMuscles: ['forearms'],
    phase1Label: '1. หย่อนส้นเท้าลงสุดยืดน่อง',
    phase2Label: '2. เขย่งสุดปลายเท้า ค้างบีบ 1 วิ',
    wrongCue: 'เด้งขึ้นลงเร็วๆ ครึ่งจังหวะ — เอ็นร้อยหวายเด้งแทนกล้ามเนื้อน่อง',
    rightCue: 'หย่อนส้นเท้าลงลึกให้สุด เขย่งขึ้นสูงค้างบีบ 1 วิ แล้วค่อยๆ ผ่อนลงช้าๆ',
    defaultAngle: 'back',
    formCheckAngle: 'side',
    videos: [
      { id: 'HvvqTpTongY', label: 'เดโม 44 วิ (เขย่งบนสเต็ป)', channel: 'Live Lean TV', duration: '0:44', lang: 'en' },
    ],
  },
  running: {
    muscleLabel: 'คาร์ดิโอ & ขา (ถนอมเข่า)',
    accent: '#10b981',
    primaryMuscles: ['quads', 'calves', 'hamstrings'],
    secondaryMuscles: ['glutes', 'abs'],
    phase1Label: '1. ลงน้ำหนักกลางเท้าใต้สะโพก',
    phase2Label: '2. ก้าวสั้นถี่ แขนงอ 90° แกว่งหน้า-หลัง',
    wrongCue: 'ก้าวยาวเกินตัวลงส้นเท้ากระแทก (Overstriding) และห่อไหล่หลังค่อม',
    rightCue: 'ตัวตรงโน้มหน้าจากข้อเท้าเล็กน้อย ลงกลางเท้านุ่มๆ ใต้สะโพก แกว่งแขน 90°',
    defaultAngle: 'side',
    formCheckAngle: 'side',
    videos: [
      { id: 'LnNse_AwPyE', label: 'ท่าวิ่งที่ถูกต้องสำหรับมือใหม่', channel: 'Sunny Health & Fitness', duration: '4:30', lang: 'en' },
      { id: 'NhXSuyklE48', label: 'จังหวะลงเท้า & ท่าวิ่งถนอมเข่า', channel: 'Outperform', duration: '3:50', lang: 'en' },
    ],
  },
  'russian-twist': {
    muscleLabel: 'เอวข้าง (Obliques)',
    accent: '#f43f5e',
    primaryMuscles: ['obliques', 'abs'],
    secondaryMuscles: ['front-delts'],
    phase1Label: '1. นั่งเอน 45° หลังตรง บิดไปซ้าย',
    phase2Label: '2. บิดทั้งหัวไหล่และอกไปขวา',
    wrongCue: 'นั่งหลังค่อมแล้วแกว่งแต่มือซ้าย-ขวา — ปวดหลังล่าง เอวข้างแทบไม่ทำงาน',
    rightCue: 'เชิดอกล็อกหลังตรง เกร็งท้อง แล้วหมุนทั้งหัวไหล่และลำตัวตามดัมเบล',
    defaultAngle: 'three-quarter',
    formCheckAngle: 'side',
    videos: [
      { id: 'tw9f3J1vGmo', label: 'เดโม 32 วิ (ท่าถูกเป๊ะ)', channel: 'BACK2BASICS', duration: '0:32', lang: 'en' },
    ],
  },
  plank: {
    muscleLabel: 'แกนกลางทั้งหมด (Core)',
    accent: '#f43f5e',
    primaryMuscles: ['abs', 'obliques'],
    secondaryMuscles: ['glutes', 'front-delts', 'lower-back'],
    phase1Label: '1. ศอกตรงใต้ไหล่ กดสะบักมั่นคง',
    phase2Label: '2. เกร็งท้อง+ก้น ลำตัวตรงเป็นเส้นเดียว',
    wrongCue: 'ปล่อยสะโพกห้อยตกแอ่นหลังล่าง หรือโด่งก้นสูงเกินไป — ปวดหลังล่างทันที',
    rightCue: 'ศอกตรงใต้ไหล่ ม้วนก้นเกร็งท้องและบีบก้นแน่น หัว-ไหล่-สะโพก-ส้นเท้าเป็นเส้นตรง',
    defaultAngle: 'side',
    formCheckAngle: 'side',
    videos: [
      { id: 'jDZsXIkwWQ4', label: 'สอนภาษาไทย (18 วิ ชัดเป๊ะ)', channel: 'Fitterminal', duration: '0:18', lang: 'th' },
      { id: '3QZlgJ40LfU', label: 'เดโม 24 วิ (HSS)', channel: 'Hospital for Special Surgery', duration: '0:24', lang: 'en' },
      { id: 'mH5Sfb_KTGg', label: 'เจาะท่าแพลงก์ที่ถูก (EN)', channel: 'Well+Good', duration: '1:41', lang: 'en' },
    ],
  },
  'bench-climber': {
    muscleLabel: 'หน้าท้อง & เบิร์นไขมัน',
    accent: '#f43f5e',
    primaryMuscles: ['abs', 'quads'],
    secondaryMuscles: ['front-delts', 'obliques'],
    phase1Label: '1. มือยันขอบม้านั่งแน่น ตัวตรงเป็นแพลงก์',
    phase2Label: '2. ดึงเข่าสลับเข้าหาอก สะโพกนิ่ง',
    wrongCue: 'โด่งก้นขึ้นสูงเหมือนตัว V หรือปล่อยสะโพกเด้งขึ้นลงตามจังหวะขา',
    rightCue: 'คุมแนวลำตัวตรงนิ่งเหมือนแพลงก์ ดึงเข่าเข้าหาอกสลับซ้าย-ขวาอย่างคุมจังหวะ',
    defaultAngle: 'side',
    formCheckAngle: 'side',
    videos: [
      { id: 'slBA5o8nP3U', label: 'เดโม 67 วิ (Incline Climbers)', channel: 'Girls Gone Strong', duration: '1:07', lang: 'en' },
    ],
  },
  'chinup-negative': {
    muscleLabel: 'ปีกหลัง + หน้าแขน',
    accent: '#a855f7',
    primaryMuscles: ['lats', 'biceps'],
    secondaryMuscles: ['upper-back', 'forearms'],
    phase1Label: '1. หงายมือจับกว้างเท่าไหล่ คางพ้นบาร์',
    phase2Label: '2. บีบสะบักลง ค่อยๆ ผ่อนลงช้าๆ 3–5 วิ',
    wrongCue: 'ไหล่ห่อขึ้นปิดหูและปล่อยแขนร่วงเร็ว — เสี่ยงเจ็บไหล่และไม่ได้แรงต้าน',
    rightCue: 'หงายฝ่ามือเข้าหาตัว เชิดอกกดสะบักลง ค่อยๆ ต้านน้ำหนักผ่อนลงช้าที่สุด',
    defaultAngle: 'front',
    formCheckAngle: 'side',
    videos: [
      { id: 'Dx740NIKX94', label: 'เดโม 53 วิ (Negative Chin-Up)', channel: 'Girls Gone Strong', duration: '0:53', lang: 'en' },
    ],
  },
  thruster: {
    muscleLabel: 'ขา + ไหล่ + คาร์ดิโอทั้งตัว',
    accent: '#10b981',
    primaryMuscles: ['quads', 'glutes', 'front-delts'],
    secondaryMuscles: ['triceps', 'abs'],
    phase1Label: '1. ย่อสควอทลึก พักดัมเบลบนบ่า',
    phase2Label: '2. ดันตัวยืนส่งแรงดันดัมเบลเหนือหัว',
    wrongCue: 'แอ่นหลังล่างโค้งตอนดันเหนือหัว และแยกจังหวะสควอทกับดันจนเสียแรงส่ง',
    rightCue: 'เกร็งท้องแน่น ลุกขึ้นจากสควอทแล้วส่งแรงต่อเนื่องดันดัมเบลขึ้นตรงเหนือหัว',
    defaultAngle: 'three-quarter',
    formCheckAngle: 'side',
    videos: [
      { id: 'M5gEwLTtWbg', label: 'เดโม 48 วิ (CrossFit)', channel: 'CrossFit', duration: '0:48', lang: 'en' },
      { id: 'u3wKkZjE8QM', label: 'สอนละเอียด 72 วิ (CrossFit)', channel: 'CrossFit', duration: '1:12', lang: 'en' },
    ],
  },
  'arm-superset': {
    muscleLabel: 'หน้าแขน + หลังแขน',
    accent: '#38bdf8',
    primaryMuscles: ['biceps', 'triceps'],
    secondaryMuscles: ['forearms'],
    phase1Label: '1. Hammer Curl (หันฝ่ามือเข้าหากัน)',
    phase2Label: '2. Tricep Kickback (ล็อกต้นแขนเหยียดสุด)',
    wrongCue: 'เหวี่ยงต้นแขนแกว่งขึ้นลงตอนทำ Kickback — เสียแรงโฟกัสหลังแขน',
    rightCue: 'พับสะโพกหลังตรง ล็อกต้นแขนขนานลำตัวนิ่งๆ แล้วเหยียดเฉพาะข้อศอกสุด',
    defaultAngle: 'side',
    formCheckAngle: 'side',
    videos: [
      { id: 'PqEkAns041k', label: 'เดโม Hammer Curl + Kickback', channel: 'Twist Studios', duration: '1:10', lang: 'en' },
      { id: 'teHHz4rLhds', label: 'เดโม Kickback 20 วิ', channel: 'Denvyr', duration: '0:20', lang: 'en' },
    ],
  },
  walking: {
    muscleLabel: 'ฟื้นฟูระบบไหลเวียน & ขา',
    accent: '#64748b',
    primaryMuscles: ['calves', 'quads'],
    secondaryMuscles: ['glutes', 'hamstrings'],
    phase1Label: '1. ยืดอกมองตรง แกว่งแขนธรรมชาติ',
    phase2Label: '2. ก้าวสม่ำเสมอ ลงส้นส่งแรงปลายเท้า',
    wrongCue: 'ก้มหน้าดูมือถือ คอยื่น ไหล่ห่อ — ปวดคอ บ่า และหายใจไม่เต็มปอด',
    rightCue: 'ศีรษะตั้งตรง มองไปข้างหน้า ผ่อนไหล่ลง แกว่งแขนสวนทางขาเป็นจังหวะ',
    defaultAngle: 'side',
    formCheckAngle: 'side',
    videos: [
      { id: 'ZFqwPExMbIQ', label: 'นักกายภาพสอนท่าเดินที่ถูก', channel: 'Rehab and Revive', duration: '2:47', lang: 'en' },
      { id: '2VVjeqedgQY', label: 'วิธีเดินเร็วเผาไขมัน', channel: "Rhythm 'n' Health", duration: '4:37', lang: 'en' },
    ],
  },
  stretching: {
    muscleLabel: 'ยืดเหยียดฟื้นฟูทั้งตัว',
    accent: '#64748b',
    primaryMuscles: ['chest', 'lats', 'hamstrings'],
    secondaryMuscles: ['lower-back', 'quads', 'glutes'],
    phase1Label: '1. เปิดอก-ไหล่ หายใจเข้าลึก',
    phase2Label: '2. พับตัวยืดหลังและต้นขาช้าๆ',
    wrongCue: 'กระตุกขย่มฝืนยืดจนเจ็บแปล๊บและกลั้นหายใจ — เสี่ยงกล้ามเนื้อฉีก',
    rightCue: 'ยืดค้างนิ่งระดับตึงสบาย 30 วิ พร้อมหายใจเข้าลึก-ผ่อนลมหายใจออกช้าๆ',
    defaultAngle: 'three-quarter',
    formCheckAngle: 'side',
    videos: [
      { id: 'c7Gr8Rv0iMs', label: 'ยืดเหยียดทั้งตัว 10 นาที', channel: 'nourishmovelove', duration: '10:00', lang: 'en' },
      { id: 'KH6XnFYHedI', label: 'ยืดคลายกล้ามเนื้อสำหรับมือใหม่', channel: 'Julia Reppel', duration: '10:00', lang: 'en' },
    ],
  },
  'dead-hang': {
    muscleLabel: 'ยืดกระดูกสันหลัง & แรงกำมือ',
    accent: '#64748b',
    primaryMuscles: ['lats', 'forearms'],
    secondaryMuscles: ['upper-back', 'lower-back'],
    phase1Label: '1. จับบาร์กว้างกว่าไหล่ ปล่อยตัวห้อยตรง',
    phase2Label: '2. หายใจลึก คลายหลังล่างและเปิดไหล่',
    wrongCue: 'จับบาร์เบี้ยวไม่สมดุลหรือกระโดดปล่อยมือกระแทกพื้นแรงๆ',
    rightCue: 'กำบาร์เต็มมือสมดุล ปล่อยลำตัวทิ้งดิ่งคลายสันหลัง ค้าง 20–30 วิ แล้ววางเท้าลงม้านั่ง',
    defaultAngle: 'front',
    formCheckAngle: 'back',
    videos: [
      { id: 'NUv1WpYA_x8', label: 'สอน Dead Hang ยืดหลังที่ถูก', channel: 'Dr. Jon Saunders', duration: '6:09', lang: 'en' },
      { id: 'hLaINsXkCXE', label: 'เทคนิค Dead Hang เปิดไหล่', channel: 'Salt N Pepper Fitness', duration: '9:04', lang: 'en' },
    ],
  },
};
