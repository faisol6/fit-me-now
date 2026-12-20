import React, { useEffect, useState } from 'react';
import { VisualDemoKey } from '../types';

type Point = [number, number];

interface Pose {
  head: Point;
  neck: Point;
  hip: Point;
  elbowL: Point;
  handL: Point;
  elbowR?: Point;
  handR?: Point;
  kneeL: Point;
  footL: Point;
  kneeR?: Point;
  footR?: Point;
  dumbbells?: Point[];
  muscleSpot: Point;
  muscleRadius?: number;
  arrow?: { from: Point; to: Point };
}

interface VisualSpec {
  scene: 'bench-flat' | 'bench-sit' | 'bench-side' | 'pullup-bar' | 'floor' | 'bike' | 'run' | 'walk' | 'stand';
  phase1Label: string;
  phase2Label: string;
  muscleLabel: string;
  accent: string;
  start: Pose;
  peak: Pose;
}

const SPECS: Record<VisualDemoKey, VisualSpec> = {
  'bench-press': {
    scene: 'bench-flat',
    phase1Label: '1. ลดดัมเบลข้างอก (ศอก 45°)',
    phase2Label: '2. ดันขึ้นสุด บีบหน้าอก',
    muscleLabel: 'อกกลาง + หลังแขน',
    accent: '#10b981',
    start: {
      head: [66, 98],
      neck: [80, 102],
      hip: [134, 104],
      elbowL: [95, 114],
      handL: [96, 86],
      kneeL: [164, 106],
      footL: [168, 146],
      dumbbells: [[96, 84]],
      muscleSpot: [94, 100],
      arrow: { from: [96, 74], to: [96, 46] },
    },
    peak: {
      head: [66, 98],
      neck: [80, 102],
      hip: [134, 104],
      elbowL: [94, 78],
      handL: [94, 48],
      kneeL: [164, 106],
      footL: [168, 146],
      dumbbells: [[94, 46]],
      muscleSpot: [94, 100],
      muscleRadius: 12,
      arrow: { from: [94, 54], to: [94, 80] },
    },
  },
  'squeeze-press': {
    scene: 'bench-flat',
    phase1Label: '1. บีบดัมเบลชิดแตะอก',
    phase2Label: '2. บีบชิดดันขึ้นตรงๆ',
    muscleLabel: 'อกใน + อกกลาง',
    accent: '#10b981',
    start: {
      head: [66, 98],
      neck: [80, 102],
      hip: [134, 104],
      elbowL: [100, 110],
      handL: [95, 88],
      kneeL: [164, 106],
      footL: [168, 146],
      dumbbells: [[92, 86], [99, 86]],
      muscleSpot: [95, 99],
      arrow: { from: [95, 76], to: [95, 48] },
    },
    peak: {
      head: [66, 98],
      neck: [80, 102],
      hip: [134, 104],
      elbowL: [95, 76],
      handL: [95, 48],
      kneeL: [164, 106],
      footL: [168, 146],
      dumbbells: [[92, 46], [99, 46]],
      muscleSpot: [95, 99],
      muscleRadius: 12,
      arrow: { from: [95, 55], to: [95, 82] },
    },
  },
  'shoulder-press': {
    scene: 'bench-sit',
    phase1Label: '1. พักดัมเบลระดับหู',
    phase2Label: '2. ดันตรงเหนือศีรษะ',
    muscleLabel: 'หัวไหล่หน้า & กลาง',
    accent: '#38bdf8',
    start: {
      head: [110, 56],
      neck: [110, 72],
      hip: [110, 112],
      elbowL: [84, 84],
      handL: [82, 60],
      elbowR: [136, 84],
      handR: [138, 60],
      kneeL: [96, 116],
      footL: [92, 148],
      kneeR: [124, 116],
      footR: [128, 148],
      dumbbells: [[82, 58], [138, 58]],
      muscleSpot: [110, 74],
      arrow: { from: [148, 62], to: [148, 30] },
    },
    peak: {
      head: [110, 56],
      neck: [110, 72],
      hip: [110, 112],
      elbowL: [92, 52],
      handL: [95, 24],
      elbowR: [128, 52],
      handR: [125, 24],
      kneeL: [96, 116],
      footL: [92, 148],
      kneeR: [124, 116],
      footR: [128, 148],
      dumbbells: [[95, 22], [125, 22]],
      muscleSpot: [110, 74],
      muscleRadius: 12,
      arrow: { from: [148, 30], to: [148, 60] },
    },
  },
  'lateral-raise': {
    scene: 'stand',
    phase1Label: '1. ยืนถือดัมเบลข้างตัว',
    phase2Label: '2. กางแขนระดับไหล่',
    muscleLabel: 'หัวไหล่ข้าง',
    accent: '#38bdf8',
    start: {
      head: [110, 38],
      neck: [110, 54],
      hip: [110, 96],
      elbowL: [92, 76],
      handL: [90, 98],
      elbowR: [128, 76],
      handR: [130, 98],
      kneeL: [100, 122],
      footL: [96, 148],
      kneeR: [120, 122],
      footR: [124, 148],
      dumbbells: [[90, 100], [130, 100]],
      muscleSpot: [122, 56],
      arrow: { from: [138, 92], to: [158, 56] },
    },
    peak: {
      head: [110, 38],
      neck: [110, 54],
      hip: [110, 96],
      elbowL: [80, 58],
      handL: [54, 56],
      elbowR: [140, 58],
      handR: [166, 56],
      kneeL: [100, 122],
      footL: [96, 148],
      kneeR: [120, 122],
      footR: [124, 148],
      dumbbells: [[52, 56], [168, 56]],
      muscleSpot: [124, 56],
      muscleRadius: 11,
      arrow: { from: [160, 62], to: [138, 94] },
    },
  },
  'tricep-ext': {
    scene: 'bench-sit',
    phase1Label: '1. พับศอกลงหลังศีรษะ',
    phase2Label: '2. เหยียดขึ้นสุด บีบหลังแขน',
    muscleLabel: 'หลังแขน (Triceps)',
    accent: '#10b981',
    start: {
      head: [108, 58],
      neck: [106, 74],
      hip: [106, 112],
      elbowL: [104, 44],
      handL: [86, 62],
      kneeL: [138, 114],
      footL: [142, 148],
      dumbbells: [[84, 64]],
      muscleSpot: [102, 56],
      arrow: { from: [80, 54], to: [100, 24] },
    },
    peak: {
      head: [108, 58],
      neck: [106, 74],
      hip: [106, 112],
      elbowL: [106, 48],
      handL: [106, 22],
      kneeL: [138, 114],
      footL: [142, 148],
      dumbbells: [[106, 20]],
      muscleSpot: [104, 56],
      muscleRadius: 11,
      arrow: { from: [98, 28], to: [82, 56] },
    },
  },
  'pullup-negative': {
    scene: 'pullup-bar',
    phase1Label: '1. ก้าวขึ้นคางพ้นบาร์',
    phase2Label: '2. ต้านผ่อนลงช้าๆ 3-5 วิ',
    muscleLabel: 'ปีกหลัง + แขน',
    accent: '#a855f7',
    start: {
      head: [110, 34],
      neck: [110, 48],
      hip: [110, 88],
      elbowL: [80, 56],
      handL: [82, 26],
      elbowR: [140, 56],
      handR: [138, 26],
      kneeL: [102, 110],
      footL: [98, 126],
      kneeR: [118, 110],
      footR: [122, 126],
      muscleSpot: [110, 64],
      muscleRadius: 13,
      arrow: { from: [158, 52], to: [158, 92] },
    },
    peak: {
      head: [110, 62],
      neck: [110, 76],
      hip: [110, 114],
      elbowL: [90, 50],
      handL: [82, 26],
      elbowR: [130, 50],
      handR: [138, 26],
      kneeL: [102, 134],
      footL: [100, 146],
      kneeR: [118, 134],
      footR: [120, 146],
      muscleSpot: [110, 90],
      arrow: { from: [158, 60], to: [158, 96] },
    },
  },
  'chinup-negative': {
    scene: 'pullup-bar',
    phase1Label: '1. จับหงายมือ คางพ้นบาร์',
    phase2Label: '2. เกร็งหน้าแขน+หลังผ่อนลงช้าๆ',
    muscleLabel: 'หลัง + หน้าแขน',
    accent: '#a855f7',
    start: {
      head: [110, 32],
      neck: [110, 46],
      hip: [110, 86],
      elbowL: [92, 54],
      handL: [96, 26],
      elbowR: [128, 54],
      handR: [124, 26],
      kneeL: [104, 108],
      footL: [102, 124],
      kneeR: [116, 108],
      footR: [118, 124],
      muscleSpot: [94, 48],
      muscleRadius: 11,
      arrow: { from: [152, 50], to: [152, 92] },
    },
    peak: {
      head: [110, 62],
      neck: [110, 76],
      hip: [110, 114],
      elbowL: [96, 52],
      handL: [96, 26],
      elbowR: [124, 52],
      handR: [124, 26],
      kneeL: [104, 134],
      footL: [102, 146],
      kneeR: [116, 134],
      footR: [118, 146],
      muscleSpot: [110, 88],
      arrow: { from: [152, 60], to: [152, 96] },
    },
  },
  'one-arm-row': {
    scene: 'bench-side',
    phase1Label: '1. เหยียดแขนตรง หลังขนานพื้น',
    phase2Label: '2. ดึงศอกเฉียงไปทางสะโพก',
    muscleLabel: 'ปีกหลัง & หลังกลาง',
    accent: '#38bdf8',
    start: {
      head: [66, 78],
      neck: [80, 84],
      hip: [132, 86],
      elbowL: [84, 102],
      handL: [82, 114],
      elbowR: [92, 108],
      handR: [92, 134],
      kneeL: [132, 112],
      footL: [152, 112],
      kneeR: [148, 120],
      footR: [156, 148],
      dumbbells: [[92, 136]],
      muscleSpot: [108, 84],
      arrow: { from: [98, 130], to: [116, 92] },
    },
    peak: {
      head: [66, 78],
      neck: [80, 84],
      hip: [132, 86],
      elbowL: [84, 102],
      handL: [82, 114],
      elbowR: [114, 72],
      handR: [118, 96],
      kneeL: [132, 112],
      footL: [152, 112],
      kneeR: [148, 120],
      footR: [156, 148],
      dumbbells: [[118, 98]],
      muscleSpot: [108, 84],
      muscleRadius: 12,
      arrow: { from: [116, 94], to: [96, 132] },
    },
  },
  'bent-row': {
    scene: 'stand',
    phase1Label: '1. พับสะโพก หลังตรง 45°',
    phase2Label: '2. ดึงศอกเข้าข้างเอว บีบสะบัก',
    muscleLabel: 'หลังหนา & สะบัก',
    accent: '#38bdf8',
    start: {
      head: [70, 62],
      neck: [84, 70],
      hip: [128, 92],
      elbowL: [86, 96],
      handL: [86, 122],
      kneeL: [122, 122],
      footL: [124, 148],
      dumbbells: [[86, 124]],
      muscleSpot: [104, 78],
      arrow: { from: [94, 118], to: [112, 86] },
    },
    peak: {
      head: [70, 62],
      neck: [84, 70],
      hip: [128, 92],
      elbowL: [108, 66],
      handL: [114, 92],
      kneeL: [122, 122],
      footL: [124, 148],
      dumbbells: [[114, 94]],
      muscleSpot: [104, 78],
      muscleRadius: 13,
      arrow: { from: [112, 88], to: [92, 120] },
    },
  },
  'rear-delt-fly': {
    scene: 'bench-sit',
    phase1Label: '1. นั่งโน้มอกเข้าต้นขา',
    phase2Label: '2. กางแขนออกด้านข้าง',
    muscleLabel: 'ไหล่หลัง',
    accent: '#38bdf8',
    start: {
      head: [110, 74],
      neck: [110, 86],
      hip: [110, 114],
      elbowL: [96, 108],
      handL: [98, 128],
      elbowR: [124, 108],
      handR: [122, 128],
      kneeL: [94, 120],
      footL: [90, 148],
      kneeR: [126, 120],
      footR: [130, 148],
      dumbbells: [[98, 130], [122, 130]],
      muscleSpot: [110, 84],
      arrow: { from: [130, 122], to: [162, 88] },
    },
    peak: {
      head: [110, 74],
      neck: [110, 86],
      hip: [110, 114],
      elbowL: [78, 88],
      handL: [54, 84],
      elbowR: [142, 88],
      handR: [166, 84],
      kneeL: [94, 120],
      footL: [90, 148],
      kneeR: [126, 120],
      footR: [130, 148],
      dumbbells: [[52, 84], [168, 84]],
      muscleSpot: [110, 84],
      muscleRadius: 12,
      arrow: { from: [160, 92], to: [132, 122] },
    },
  },
  'bicep-curl': {
    scene: 'stand',
    phase1Label: '1. ล็อกศอกแนบลำตัว',
    phase2Label: '2. พับแขนขึ้น บีบหน้าแขน',
    muscleLabel: 'หน้าแขน (Biceps)',
    accent: '#10b981',
    start: {
      head: [110, 38],
      neck: [110, 54],
      hip: [108, 96],
      elbowL: [108, 80],
      handL: [112, 104],
      kneeL: [110, 122],
      footL: [108, 148],
      dumbbells: [[112, 106]],
      muscleSpot: [112, 70],
      arrow: { from: [126, 100], to: [130, 62] },
    },
    peak: {
      head: [110, 38],
      neck: [110, 54],
      hip: [108, 96],
      elbowL: [108, 80],
      handL: [126, 58],
      kneeL: [110, 122],
      footL: [108, 148],
      dumbbells: [[128, 56]],
      muscleSpot: [114, 70],
      muscleRadius: 11,
      arrow: { from: [134, 66], to: [126, 102] },
    },
  },
  'arm-superset': {
    scene: 'stand',
    phase1Label: '1. Hammer Curl หน้าแขน',
    phase2Label: '2. ต่อด้วย Kickback หลังแขน',
    muscleLabel: 'หน้าแขน + หลังแขน',
    accent: '#a855f7',
    start: {
      head: [106, 38],
      neck: [106, 54],
      hip: [106, 96],
      elbowL: [106, 78],
      handL: [126, 58],
      kneeL: [106, 122],
      footL: [106, 148],
      dumbbells: [[128, 56]],
      muscleSpot: [112, 68],
      arrow: { from: [134, 88], to: [134, 58] },
    },
    peak: {
      head: [76, 62],
      neck: [90, 70],
      hip: [126, 92],
      elbowL: [104, 74],
      handL: [132, 72],
      kneeL: [120, 122],
      footL: [122, 148],
      dumbbells: [[134, 72]],
      muscleSpot: [112, 72],
      muscleRadius: 11,
      arrow: { from: [108, 88], to: [136, 72] },
    },
  },
  'hanging-knee': {
    scene: 'pullup-bar',
    phase1Label: '1. โหนบาร์ตัวนิ่งไม่แกว่ง',
    phase2Label: '2. ม้วนสะโพก ยกเข่าชิดอก',
    muscleLabel: 'หน้าท้องล่าง',
    accent: '#f43f5e',
    start: {
      head: [108, 54],
      neck: [108, 66],
      hip: [108, 100],
      elbowL: [108, 46],
      handL: [108, 26],
      kneeL: [108, 124],
      footL: [108, 146],
      muscleSpot: [110, 92],
      arrow: { from: [124, 124], to: [136, 92] },
    },
    peak: {
      head: [108, 54],
      neck: [108, 66],
      hip: [112, 98],
      elbowL: [108, 46],
      handL: [108, 26],
      kneeL: [138, 86],
      footL: [132, 108],
      muscleSpot: [112, 90],
      muscleRadius: 12,
      arrow: { from: [142, 94], to: [124, 126] },
    },
  },
  'goblet-squat': {
    scene: 'stand',
    phase1Label: '1. ยืนถือดัมเบลแนบอก',
    phase2Label: '2. ดันก้นไปหลัง ย่อสควอท',
    muscleLabel: 'ต้นขาหน้า & ก้น',
    accent: '#f59e0b',
    start: {
      head: [110, 38],
      neck: [110, 54],
      hip: [108, 96],
      elbowL: [116, 72],
      handL: [124, 62],
      kneeL: [112, 122],
      footL: [110, 148],
      dumbbells: [[126, 62]],
      muscleSpot: [106, 108],
      arrow: { from: [82, 76], to: [82, 114] },
    },
    peak: {
      head: [112, 68],
      neck: [108, 82],
      hip: [86, 116],
      elbowL: [116, 98],
      handL: [124, 88],
      kneeL: [122, 118],
      footL: [112, 148],
      dumbbells: [[126, 88]],
      muscleSpot: [104, 116],
      muscleRadius: 13,
      arrow: { from: [82, 114], to: [82, 76] },
    },
  },
  rdl: {
    scene: 'stand',
    phase1Label: '1. ยืนตรงดัมเบลชิดหน้าขา',
    phase2Label: '2. ดันสะโพกไปหลัง หลังตรงเป๊ะ',
    muscleLabel: 'ต้นขาหลัง & ก้น',
    accent: '#f59e0b',
    start: {
      head: [110, 38],
      neck: [110, 54],
      hip: [108, 96],
      elbowL: [112, 78],
      handL: [114, 102],
      kneeL: [110, 122],
      footL: [110, 148],
      dumbbells: [[114, 104]],
      muscleSpot: [104, 108],
      arrow: { from: [126, 104], to: [126, 130] },
    },
    peak: {
      head: [148, 72],
      neck: [134, 78],
      hip: [92, 92],
      elbowL: [130, 102],
      handL: [124, 126],
      kneeL: [110, 122],
      footL: [110, 148],
      dumbbells: [[124, 128]],
      muscleSpot: [102, 108],
      muscleRadius: 13,
      arrow: { from: [94, 92], to: [74, 92] },
    },
  },
  'bulgarian-split': {
    scene: 'bench-side',
    phase1Label: '1. พาดเท้าหลังบนม้านั่ง',
    phase2Label: '2. ย่อเข่าลงตรงๆ ขาหน้าตั้งฉาก',
    muscleLabel: 'ต้นขาหน้า & ก้น',
    accent: '#f59e0b',
    start: {
      head: [126, 40],
      neck: [124, 56],
      hip: [122, 94],
      elbowL: [124, 78],
      handL: [124, 102],
      kneeL: [138, 120],
      footL: [140, 148],
      kneeR: [104, 114],
      footR: [78, 112],
      dumbbells: [[124, 104]],
      muscleSpot: [130, 108],
      arrow: { from: [156, 72], to: [156, 108] },
    },
    peak: {
      head: [130, 62],
      neck: [126, 76],
      hip: [116, 112],
      elbowL: [126, 98],
      handL: [126, 122],
      kneeL: [144, 118],
      footL: [142, 148],
      kneeR: [102, 138],
      footR: [78, 112],
      dumbbells: [[126, 124]],
      muscleSpot: [130, 116],
      muscleRadius: 13,
      arrow: { from: [156, 108], to: [156, 72] },
    },
  },
  'bench-stepup': {
    scene: 'bench-side',
    phase1Label: '1. วางเท้าเต็มแผ่นบนม้านั่ง',
    phase2Label: '2. ถีบขาบนขึ้นยืนตรง',
    muscleLabel: 'ต้นขา & ก้น',
    accent: '#f59e0b',
    start: {
      head: [132, 52],
      neck: [130, 66],
      hip: [128, 102],
      elbowL: [128, 86],
      handL: [128, 110],
      kneeL: [110, 106],
      footL: [92, 112],
      kneeR: [140, 124],
      footR: [146, 148],
      dumbbells: [[128, 112]],
      muscleSpot: [114, 106],
      arrow: { from: [150, 96], to: [122, 58] },
    },
    peak: {
      head: [96, 26],
      neck: [96, 40],
      hip: [96, 74],
      elbowL: [96, 58],
      handL: [96, 82],
      kneeL: [94, 94],
      footL: [92, 112],
      kneeR: [114, 90],
      footR: [114, 110],
      dumbbells: [[96, 84]],
      muscleSpot: [96, 84],
      muscleRadius: 12,
      arrow: { from: [124, 62], to: [148, 98] },
    },
  },
  'calf-raise': {
    scene: 'stand',
    phase1Label: '1. ส้นเท้าแตะพื้น',
    phase2Label: '2. เขย่งสุดค้าง 1 วิ ผ่อนช้าๆ',
    muscleLabel: 'น่อง (Calves)',
    accent: '#f59e0b',
    start: {
      head: [110, 42],
      neck: [110, 58],
      hip: [110, 98],
      elbowL: [110, 82],
      handL: [110, 106],
      kneeL: [110, 124],
      footL: [114, 148],
      dumbbells: [[110, 108]],
      muscleSpot: [108, 136],
      arrow: { from: [134, 144], to: [134, 122] },
    },
    peak: {
      head: [110, 30],
      neck: [110, 46],
      hip: [110, 86],
      elbowL: [110, 70],
      handL: [110, 94],
      kneeL: [110, 112],
      footL: [116, 146],
      dumbbells: [[110, 96]],
      muscleSpot: [108, 126],
      muscleRadius: 11,
      arrow: { from: [134, 122], to: [134, 144] },
    },
  },
  thruster: {
    scene: 'stand',
    phase1Label: '1. สควอทดัมเบลระดับบ่า',
    phase2Label: '2. ยืนขึ้นพร้อมดันเหนือหัว',
    muscleLabel: 'ขา + ไหล่ + หัวใจ',
    accent: '#a855f7',
    start: {
      head: [110, 68],
      neck: [106, 82],
      hip: [86, 116],
      elbowL: [114, 96],
      handL: [114, 80],
      kneeL: [122, 118],
      footL: [112, 148],
      dumbbells: [[114, 78]],
      muscleSpot: [104, 114],
      arrow: { from: [142, 92], to: [142, 34] },
    },
    peak: {
      head: [110, 46],
      neck: [110, 60],
      hip: [110, 98],
      elbowL: [110, 42],
      handL: [110, 20],
      kneeL: [110, 122],
      footL: [110, 148],
      dumbbells: [[110, 18]],
      muscleSpot: [110, 62],
      muscleRadius: 12,
      arrow: { from: [142, 34], to: [142, 92] },
    },
  },
  'russian-twist': {
    scene: 'floor',
    phase1Label: '1. เอนหลัง 45° บิดซ้าย',
    phase2Label: '2. บิดไหล่สลับขวา',
    muscleLabel: 'เอวข้าง & แกนกลาง',
    accent: '#f43f5e',
    start: {
      head: [82, 82],
      neck: [92, 94],
      hip: [112, 128],
      elbowL: [106, 108],
      handL: [122, 116],
      kneeL: [140, 114],
      footL: [158, 134],
      dumbbells: [[124, 118]],
      muscleSpot: [104, 112],
      arrow: { from: [128, 118], to: [104, 102] },
    },
    peak: {
      head: [84, 82],
      neck: [94, 94],
      hip: [112, 128],
      elbowL: [98, 110],
      handL: [96, 126],
      kneeL: [140, 114],
      footL: [158, 134],
      dumbbells: [[94, 128]],
      muscleSpot: [104, 112],
      muscleRadius: 12,
      arrow: { from: [98, 124], to: [124, 112] },
    },
  },
  plank: {
    scene: 'floor',
    phase1Label: '1. ศอกตรงใต้ไหล่',
    phase2Label: '2. เกร็งท้อง+ก้น ลำตัวตรงเป๊ะ',
    muscleLabel: 'แกนกลาง (Core)',
    accent: '#f43f5e',
    start: {
      head: [58, 106],
      neck: [72, 110],
      hip: [122, 112],
      elbowL: [72, 144],
      handL: [54, 146],
      kneeL: [150, 128],
      footL: [174, 144],
      muscleSpot: [104, 114],
      arrow: { from: [110, 128], to: [110, 110] },
    },
    peak: {
      head: [58, 104],
      neck: [72, 108],
      hip: [122, 109],
      elbowL: [72, 144],
      handL: [54, 146],
      kneeL: [150, 126],
      footL: [174, 144],
      muscleSpot: [104, 111],
      muscleRadius: 14,
      arrow: { from: [110, 126], to: [110, 108] },
    },
  },
  'bench-climber': {
    scene: 'bench-side',
    phase1Label: '1. มือจับม้านั่ง แทงเข่าขวา',
    phase2Label: '2. สลับแทงเข่าซ้ายต่อเนื่อง',
    muscleLabel: 'หน้าท้อง + คาร์ดิโอ',
    accent: '#f43f5e',
    start: {
      head: [78, 76],
      neck: [88, 86],
      hip: [130, 106],
      elbowL: [84, 100],
      handL: [80, 112],
      kneeL: [116, 112],
      footL: [122, 132],
      kneeR: [152, 126],
      footR: [172, 146],
      muscleSpot: [112, 98],
      arrow: { from: [138, 126], to: [112, 110] },
    },
    peak: {
      head: [78, 76],
      neck: [88, 86],
      hip: [130, 106],
      elbowL: [84, 100],
      handL: [80, 112],
      kneeL: [152, 126],
      footL: [172, 146],
      kneeR: [112, 108],
      footR: [118, 130],
      muscleSpot: [112, 98],
      muscleRadius: 12,
      arrow: { from: [138, 126], to: [112, 108] },
    },
  },
  cycling: {
    scene: 'bike',
    phase1Label: '1. รอบขา 75-85 RPM',
    phase2Label: '2. ปั่นต่อเนื่อง Zone 2 ถนอมเข่า',
    muscleLabel: 'หัวใจ + ต้นขา + เบิร์นไขมัน',
    accent: '#10b981',
    start: {
      head: [124, 48],
      neck: [118, 62],
      hip: [94, 88],
      elbowL: [130, 74],
      handL: [144, 72],
      kneeL: [118, 102],
      footL: [118, 126],
      kneeR: [104, 112],
      footR: [108, 136],
      muscleSpot: [106, 98],
      arrow: { from: [102, 118], to: [126, 126] },
    },
    peak: {
      head: [124, 48],
      neck: [118, 62],
      hip: [94, 88],
      elbowL: [130, 74],
      handL: [144, 72],
      kneeL: [104, 112],
      footL: [106, 136],
      kneeR: [120, 98],
      footR: [122, 120],
      muscleSpot: [110, 98],
      muscleRadius: 12,
      arrow: { from: [124, 126], to: [100, 118] },
    },
  },
  running: {
    scene: 'run',
    phase1Label: '1. ก้าวสั้น ลงกลางเท้าเบาๆ',
    phase2Label: '2. วิ่ง 2 นาที สลับเดิน 1 นาที',
    muscleLabel: 'หัวใจ + เบิร์นไขมัน',
    accent: '#f43f5e',
    start: {
      head: [116, 40],
      neck: [112, 54],
      hip: [104, 92],
      elbowL: [124, 72],
      handL: [138, 64],
      elbowR: [92, 74],
      handR: [84, 86],
      kneeL: [126, 114],
      footL: [132, 144],
      kneeR: [92, 118],
      footR: [74, 134],
      muscleSpot: [108, 104],
      arrow: { from: [74, 52], to: [146, 52] },
    },
    peak: {
      head: [118, 36],
      neck: [114, 50],
      hip: [106, 88],
      elbowL: [94, 70],
      handL: [84, 82],
      elbowR: [128, 68],
      handR: [140, 60],
      kneeL: [94, 114],
      footL: [78, 136],
      kneeR: [128, 110],
      footR: [136, 140],
      muscleSpot: [112, 104],
      muscleRadius: 12,
      arrow: { from: [82, 48], to: [152, 48] },
    },
  },
  walking: {
    scene: 'walk',
    phase1Label: '1. หลังตรง แกว่งแขนสบายๆ',
    phase2Label: '2. เดินต่อเนื่อง 20-30 นาที',
    muscleLabel: 'ฟื้นฟู + เผาไขมันเบาๆ',
    accent: '#14b8a6',
    start: {
      head: [112, 40],
      neck: [110, 54],
      hip: [108, 94],
      elbowL: [120, 76],
      handL: [128, 92],
      elbowR: [98, 76],
      handR: [92, 94],
      kneeL: [120, 120],
      footL: [128, 148],
      kneeR: [98, 122],
      footR: [90, 148],
      muscleSpot: [110, 112],
      arrow: { from: [80, 52], to: [144, 52] },
    },
    peak: {
      head: [114, 38],
      neck: [112, 52],
      hip: [110, 92],
      elbowL: [98, 76],
      handL: [92, 94],
      elbowR: [122, 76],
      handR: [130, 92],
      kneeL: [98, 120],
      footL: [92, 148],
      kneeR: [122, 120],
      footR: [130, 148],
      muscleSpot: [112, 112],
      muscleRadius: 11,
      arrow: { from: [84, 50], to: [148, 50] },
    },
  },
  stretching: {
    scene: 'floor',
    phase1Label: '1. ยืดหลัง & สะโพกช้าๆ',
    phase2Label: '2. หายใจลึก ค้างท่าละ 30 วิ',
    muscleLabel: 'คลายตึงทั้งตัว',
    accent: '#14b8a6',
    start: {
      head: [110, 42],
      neck: [110, 56],
      hip: [110, 96],
      elbowL: [92, 42],
      handL: [100, 22],
      elbowR: [128, 42],
      handR: [120, 22],
      kneeL: [102, 122],
      footL: [98, 148],
      kneeR: [118, 122],
      footR: [122, 148],
      muscleSpot: [110, 74],
      arrow: { from: [110, 54], to: [110, 24] },
    },
    peak: {
      head: [142, 96],
      neck: [130, 92],
      hip: [94, 96],
      elbowL: [134, 114],
      handL: [128, 138],
      kneeL: [102, 122],
      footL: [102, 148],
      muscleSpot: [104, 108],
      muscleRadius: 13,
      arrow: { from: [134, 106], to: [128, 136] },
    },
  },
  'dead-hang': {
    scene: 'pullup-bar',
    phase1Label: '1. จับบาร์กว้างกว่าไหล่',
    phase2Label: '2. ปล่อยตัวยืดหลัง ค้าง 20-30 วิ',
    muscleLabel: 'ยืดกระดูกสันหลัง & กำมือ',
    accent: '#14b8a6',
    start: {
      head: [110, 62],
      neck: [110, 74],
      hip: [110, 110],
      elbowL: [92, 50],
      handL: [86, 26],
      elbowR: [128, 50],
      handR: [134, 26],
      kneeL: [104, 130],
      footL: [104, 148],
      kneeR: [116, 130],
      footR: [116, 148],
      muscleSpot: [110, 92],
      arrow: { from: [152, 74], to: [152, 114] },
    },
    peak: {
      head: [110, 66],
      neck: [110, 78],
      hip: [110, 116],
      elbowL: [90, 52],
      handL: [86, 26],
      elbowR: [130, 52],
      handR: [134, 26],
      kneeL: [104, 134],
      footL: [104, 150],
      kneeR: [116, 134],
      footR: [116, 150],
      muscleSpot: [110, 96],
      muscleRadius: 14,
      arrow: { from: [152, 80], to: [152, 120] },
    },
  },
};

function renderSceneProps(scene: VisualSpec['scene']) {
  return (
    <>
      {/* Subtle floor line */}
      <line x1="16" y1="150" x2="204" y2="150" stroke="rgba(148,163,184,0.28)" strokeWidth="2" strokeLinecap="round" />

      {scene === 'bench-flat' && (
        <g>
          {/* Bench cushion */}
          <rect x="52" y="108" width="102" height="10" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
          {/* Bench legs */}
          <line x1="68" y1="118" x2="64" y2="150" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <line x1="138" y1="118" x2="142" y2="150" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {scene === 'bench-sit' && (
        <g>
          <rect x="82" y="116" width="56" height="9" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
          <line x1="92" y1="125" x2="88" y2="150" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="128" y1="125" x2="132" y2="150" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {scene === 'bench-side' && (
        <g>
          <rect x="54" y="114" width="84" height="10" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
          <line x1="68" y1="124" x2="64" y2="150" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <line x1="124" y1="124" x2="128" y2="150" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {scene === 'pullup-bar' && (
        <g>
          {/* Upright posts & top bar */}
          <line x1="48" y1="24" x2="172" y2="24" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
          <line x1="56" y1="24" x2="56" y2="150" stroke="rgba(148,163,184,0.3)" strokeWidth="3" />
          <line x1="164" y1="24" x2="164" y2="150" stroke="rgba(148,163,184,0.3)" strokeWidth="3" />
        </g>
      )}

      {scene === 'bike' && (
        <g>
          {/* Rear & front wheels */}
          <circle cx="76" cy="128" r="21" fill="none" stroke="#475569" strokeWidth="3.5" />
          <circle cx="148" cy="128" r="21" fill="none" stroke="#475569" strokeWidth="3.5" />
          {/* Frame */}
          <polyline points="76,128 112,128 138,88 94,94 76,128" fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="138" y1="88" x2="148" y2="128" stroke="#64748b" strokeWidth="2.5" />
          <line x1="134" y1="72" x2="148" y2="72" stroke="#94a3b8" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="138" y1="88" x2="141" y2="72" stroke="#94a3b8" strokeWidth="2.5" />
          {/* Seat */}
          <line x1="86" y1="90" x2="102" y2="90" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          {/* Crank circle */}
          <circle cx="112" cy="128" r="7" fill="none" stroke="#10b981" strokeWidth="2" strokeDasharray="3 2" />
        </g>
      )}

      {(scene === 'run' || scene === 'walk') && (
        <g>
          <line x1="36" y1="154" x2="72" y2="154" stroke="rgba(16,185,129,0.35)" strokeWidth="2" strokeLinecap="round" />
          <line x1="90" y1="154" x2="132" y2="154" stroke="rgba(16,185,129,0.25)" strokeWidth="2" strokeLinecap="round" />
          <line x1="150" y1="154" x2="184" y2="154" stroke="rgba(16,185,129,0.35)" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
    </>
  );
}

function renderPose(pose: Pose, accent: string, markerId: string) {
  return (
    <g style={{ transition: 'all 0.35s ease' }}>
      {/* Glowing target muscle hotspot */}
      <circle
        cx={pose.muscleSpot[0]}
        cy={pose.muscleSpot[1]}
        r={pose.muscleRadius ?? 10}
        fill={accent}
        opacity="0.32"
      />
      <circle cx={pose.muscleSpot[0]} cy={pose.muscleSpot[1]} r="4" fill={accent} opacity="0.9" />

      {/* Back/Secondary leg */}
      {pose.kneeR && pose.footR && (
        <g stroke="#64748b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <polyline points={`${pose.hip[0]},${pose.hip[1]} ${pose.kneeR[0]},${pose.kneeR[1]} ${pose.footR[0]},${pose.footR[1]}`} />
        </g>
      )}

      {/* Back/Secondary arm */}
      {pose.elbowR && pose.handR && (
        <g stroke="#94a3b8" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <polyline points={`${pose.neck[0]},${pose.neck[1]} ${pose.elbowR[0]},${pose.elbowR[1]} ${pose.handR[0]},${pose.handR[1]}`} />
        </g>
      )}

      {/* Primary leg */}
      <g stroke="#cbd5e1" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <polyline points={`${pose.hip[0]},${pose.hip[1]} ${pose.kneeL[0]},${pose.kneeL[1]} ${pose.footL[0]},${pose.footL[1]}`} />
      </g>

      {/* Torso */}
      <line
        x1={pose.neck[0]}
        y1={pose.neck[1]}
        x2={pose.hip[0]}
        y2={pose.hip[1]}
        stroke="#f8fafc"
        strokeWidth="8.5"
        strokeLinecap="round"
      />

      {/* Head */}
      <circle cx={pose.head[0]} cy={pose.head[1]} r="10" fill="#f8fafc" />

      {/* Primary arm */}
      <g stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <polyline points={`${pose.neck[0]},${pose.neck[1]} ${pose.elbowL[0]},${pose.elbowL[1]} ${pose.handL[0]},${pose.handL[1]}`} />
      </g>

      {/* Dumbbells */}
      {pose.dumbbells?.map(([dx, dy], i) => (
        <g key={i}>
          <line x1={dx - 11} y1={dy} x2={dx + 11} y2={dy} stroke="#94a3b8" strokeWidth="3.5" strokeLinecap="round" />
          <rect x={dx - 13} y={dy - 6} width="5" height="12" rx="1.8" fill={accent} />
          <rect x={dx + 8} y={dy - 6} width="5" height="12" rx="1.8" fill={accent} />
        </g>
      ))}

      {/* Direction arrow */}
      {pose.arrow && (
        <line
          x1={pose.arrow.from[0]}
          y1={pose.arrow.from[1]}
          x2={pose.arrow.to[0]}
          y2={pose.arrow.to[1]}
          stroke={accent}
          strokeWidth="2.6"
          strokeDasharray="4 3"
          markerEnd={`url(#${markerId})`}
        />
      )}
    </g>
  );
}

interface ExerciseDemoVisualProps {
  visualKey: VisualDemoKey;
  mode?: 'animated' | 'side-by-side' | 'compact';
}

export const ExerciseDemoVisual: React.FC<ExerciseDemoVisualProps> = ({
  visualKey,
  mode = 'animated',
}) => {
  const spec = SPECS[visualKey] ?? SPECS['bench-press'];
  const [phase, setPhase] = useState<0 | 1>(0);

  useEffect(() => {
    if (mode === 'side-by-side') return;
    const id = window.setInterval(() => {
      setPhase((p) => (p === 0 ? 1 : 0));
    }, 1350);
    return () => window.clearInterval(id);
  }, [mode, visualKey]);

  const markerId = `arrow-${visualKey}-${mode}`;

  if (mode === 'compact') {
    const pose = phase === 0 ? spec.start : spec.peak;
    return (
      <div
        style={{
          width: 74,
          height: 62,
          borderRadius: 12,
          background: 'rgba(9, 13, 22, 0.85)',
          border: `1px solid ${spec.accent}44`,
          overflow: 'hidden',
          flexShrink: 0,
          position: 'relative',
        }}
      >
        <svg viewBox="0 0 220 165" style={{ width: '100%', height: '100%', display: 'block' }}>
          <defs>
            <marker id={markerId} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill={spec.accent} />
            </marker>
          </defs>
          {renderSceneProps(spec.scene)}
          {renderPose(pose, spec.accent, markerId)}
        </svg>
      </div>
    );
  }

  if (mode === 'side-by-side') {
    return (
      <div className="grid-2" style={{ gap: 8 }}>
        {[
          { label: spec.phase1Label, pose: spec.start, id: `${markerId}-1` },
          { label: spec.phase2Label, pose: spec.peak, id: `${markerId}-2` },
        ].map((frame, i) => (
          <div
            key={i}
            style={{
              background: 'rgba(9, 13, 22, 0.85)',
              border: `1px solid ${i === 1 ? `${spec.accent}66` : 'rgba(255,255,255,0.08)'}`,
              borderRadius: 14,
              padding: 8,
            }}
          >
            <svg viewBox="0 0 220 165" style={{ width: '100%', height: 'auto', display: 'block' }}>
              <defs>
                <marker id={frame.id} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill={spec.accent} />
                </marker>
              </defs>
              {renderSceneProps(spec.scene)}
              {renderPose(frame.pose, spec.accent, frame.id)}
            </svg>
            <div
              style={{
                fontSize: '0.7rem',
                fontWeight: 600,
                textAlign: 'center',
                color: i === 1 ? '#e2e8f0' : '#94a3b8',
                marginTop: 4,
              }}
            >
              {frame.label}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Full Animated Mode
  const activePose = phase === 0 ? spec.start : spec.peak;
  return (
    <div
      style={{
        background: 'radial-gradient(circle at 50% 35%, rgba(16,185,129,0.12), rgba(9,13,22,0.92) 72%)',
        border: `1px solid ${spec.accent}55`,
        borderRadius: 16,
        padding: '10px 10px 12px',
        position: 'relative',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <span
          className="badge"
          style={{
            background: `${spec.accent}22`,
            color: spec.accent,
            borderColor: `${spec.accent}55`,
          }}
        >
          โฟกัส: {spec.muscleLabel}
        </span>
        <span className="badge badge-slate">
          {phase === 0 ? 'จังหวะที่ 1/2' : 'จังหวะที่ 2/2'}
        </span>
      </div>

      <svg viewBox="0 0 220 165" style={{ width: '100%', maxHeight: 205, display: 'block', margin: '0 auto' }}>
        <defs>
          <marker id={markerId} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill={spec.accent} />
          </marker>
        </defs>
        {renderSceneProps(spec.scene)}
        {renderPose(activePose, spec.accent, markerId)}
      </svg>

      <div
        style={{
          marginTop: 6,
          padding: '7px 10px',
          borderRadius: 10,
          background: 'rgba(255,255,255,0.05)',
          textAlign: 'center',
          fontSize: '0.82rem',
          fontWeight: 700,
          color: phase === 1 ? '#f8fafc' : '#cbd5e1',
        }}
      >
        {phase === 0 ? spec.phase1Label : spec.phase2Label}
      </div>
    </div>
  );
};
