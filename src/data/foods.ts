import { FoodItemTemplate, MealType } from '../types';

/**
 * ฐานข้อมูลอาหารไทยและอาหารฟิตเนส (ฮาลาล 100% — เน้นอกไก่ เนื้อวัว ปลา ไข่ เต้าหู้)
 * เหมาะสำหรับการลดไขมัน + สร้างกล้ามเนื้อ
 */
export const THAI_FOOD_DATABASE: FoodItemTemplate[] = [
  // โปรตีนสูง (เหมาะกับลดน้ำหนัก + สร้างกล้ามเนื้อ)
  { id: 'chicken-breast-150', name: 'อกไก่ย่าง / อกไก่นึ่ง (150 กรัม)', category: 'โปรตีนสูง', portion: '150 กรัม (สุก)', calories: 245, protein: 46, carbs: 0, fat: 5, recommendedForRecomp: true },
  { id: 'chicken-breast-711', name: 'อกไก่นุ่ม 7-11 (1 ซอง)', category: 'โปรตีนสูง', portion: '1 ซอง (80–90 กรัม)', calories: 110, protein: 22, carbs: 2, fat: 1.5, recommendedForRecomp: true },
  { id: 'boiled-egg-2', name: 'ไข่ต้ม 2 ฟอง', category: 'โปรตีนสูง', portion: '2 ฟอง (เบอร์ 2)', calories: 145, protein: 12, carbs: 1, fat: 10, recommendedForRecomp: true },
  { id: 'egg-whites-4', name: 'ไข่ขาวต้ม 4 ฟอง', category: 'โปรตีนสูง', portion: '4 ฟอง', calories: 68, protein: 14, carbs: 1, fat: 0, recommendedForRecomp: true },
  { id: 'whey-1scoop', name: 'เวย์โปรตีน (1 สกู๊ป ชงน้ำ)', category: 'โปรตีนสูง', portion: '1 สกู๊ป (~32 กรัม)', calories: 125, protein: 25, carbs: 3, fat: 1.5, recommendedForRecomp: true },
  { id: 'grilled-chicken-thigh', name: 'ไก่ย่างไม่ติดหนัง (สะโพก/น่อง)', category: 'โปรตีนสูง', portion: '1 ชิ้น (~150 กรัม)', calories: 270, protein: 35, carbs: 4, fat: 12, recommendedForRecomp: true },
  { id: 'grilled-tilapia', name: 'ปลานิลเผา / ปลากะพงนึ่งมะนาว (ครึ่งตัว)', category: 'โปรตีนสูง', portion: '180 กรัมเนื้อปลา', calories: 230, protein: 42, carbs: 2, fat: 5, recommendedForRecomp: true },
  { id: 'tuna-water', name: 'ทูน่าในน้ำแร่ (1 กระป๋อง)', category: 'โปรตีนสูง', portion: '1 กระป๋อง (~130 กรัม)', calories: 140, protein: 30, carbs: 0, fat: 1.5, recommendedForRecomp: true },
  { id: 'grilled-beef', name: 'เนื้อวัวย่างไม่ติดมัน (150 กรัม)', category: 'โปรตีนสูง', portion: '150 กรัม', calories: 290, protein: 39, carbs: 0, fat: 14, recommendedForRecomp: true },
  { id: 'salmon-grilled', name: 'แซลมอนย่าง (120 กรัม)', category: 'โปรตีนสูง', portion: '1 ชิ้น (120 กรัม)', calories: 250, protein: 26, carbs: 0, fat: 15, recommendedForRecomp: true },
  { id: 'tofu-egg', name: 'เต้าหู้ไข่ 1 หลอด', category: 'โปรตีนสูง', portion: '1 หลอด', calories: 120, protein: 10, carbs: 4, fat: 7 },
  { id: 'milk-high-protein', name: 'นมโปรตีนสูง (เช่น Meiji / Hooray 340ml)', category: 'โปรตีนสูง', portion: '1 ขวด', calories: 210, protein: 28, carbs: 16, fat: 3.5, recommendedForRecomp: true },

  // อาหารจานเดียว
  { id: 'kaprao-chicken-egg', name: 'ข้าวผัดกะเพราอกไก่ + ไข่ดาว (น้ำมันน้อย)', category: 'อาหารจานเดียว', portion: '1 จาน', calories: 520, protein: 36, carbs: 58, fat: 15, recommendedForRecomp: true },
  { id: 'kaprao-beef', name: 'ข้าวผัดกะเพราเนื้อสับ + ไข่ดาว', category: 'อาหารจานเดียว', portion: '1 จาน', calories: 640, protein: 32, carbs: 62, fat: 28 },
  { id: 'khao-man-gai-lean', name: 'ข้าวมันไก่ไม่เอาหนัง (ข้าวสวย/ข้าวมันน้อย)', category: 'อาหารจานเดียว', portion: '1 จาน', calories: 480, protein: 32, carbs: 58, fat: 12, recommendedForRecomp: true },
  { id: 'khao-man-gai', name: 'ข้าวมันไก่ตอน (ปกติ)', category: 'อาหารจานเดียว', portion: '1 จาน', calories: 620, protein: 26, carbs: 68, fat: 26 },
  { id: 'khao-mok-gai', name: 'ข้าวหมกไก่ (อก/สะโพกไม่ติดหนัง)', category: 'อาหารจานเดียว', portion: '1 จาน', calories: 560, protein: 30, carbs: 68, fat: 18 },
  { id: 'suki-nam-chicken', name: 'สุกี้น้ำอกไก่/ทะเล + ไข่', category: 'อาหารจานเดียว', portion: '1 ชามใหญ่', calories: 380, protein: 32, carbs: 42, fat: 8, recommendedForRecomp: true },
  { id: 'somtum-gaiyang', name: 'ส้มตำไทย + ไก่ย่าง (อก) + ข้าวเหนียวครึ่งห่อ', category: 'อาหารจานเดียว', portion: '1 ชุด', calories: 460, protein: 38, carbs: 54, fat: 9, recommendedForRecomp: true },
  { id: 'noodle-chicken-clear', name: 'ก๋วยเตี๋ยวเส้นเล็กน้ำใสไก่ฉีก/ลูกชิ้นเนื้อ', category: 'อาหารจานเดียว', portion: '1 ชาม', calories: 370, protein: 24, carbs: 50, fat: 8, recommendedForRecomp: true },
  { id: 'noodle-beef', name: 'ก๋วยเตี๋ยวเนื้อน้ำตก (เส้นหมี่)', category: 'อาหารจานเดียว', portion: '1 ชาม', calories: 430, protein: 28, carbs: 48, fat: 13 },
  { id: 'fried-rice-chicken', name: 'ข้าวผัดไก่ + ไข่', category: 'อาหารจานเดียว', portion: '1 จาน', calories: 580, protein: 25, carbs: 68, fat: 22 },
  { id: 'omelette-rice', name: 'ข้าวไข่เจียว (2 ฟอง)', category: 'อาหารจานเดียว', portion: '1 จาน', calories: 560, protein: 16, carbs: 58, fat: 28 },
  { id: 'pad-thai-shrimp', name: 'ผัดไทยกุ้งสด', category: 'อาหารจานเดียว', portion: '1 จาน', calories: 590, protein: 24, carbs: 74, fat: 22 },
  { id: 'larb-chicken', name: 'ลาบอกไก่ / ลาบเนื้อ + ผักสด', category: 'อาหารจานเดียว', portion: '1 จาน', calories: 250, protein: 34, carbs: 10, fat: 7, recommendedForRecomp: true },
  { id: 'tomyum-shrimp', name: 'ต้มยำกุ้งน้ำใส (1 ถ้วย)', category: 'อาหารจานเดียว', portion: '1 ถ้วย', calories: 160, protein: 20, carbs: 10, fat: 4, recommendedForRecomp: true },
  { id: 'jok-chicken-egg', name: 'โจ๊กไก่สับใส่ไข่ลวก', category: 'อาหารจานเดียว', portion: '1 ชาม', calories: 310, protein: 20, carbs: 42, fat: 6, recommendedForRecomp: true },

  // คาร์บ / ผัก
  { id: 'brown-rice-1', name: 'ข้าวกล้อง / ข้าวไรซ์เบอร์รี่ (1 ทัพพีครึ่ง)', category: 'คาร์บ/ผัก', portion: '150 กรัม (สุก)', calories: 170, protein: 4, carbs: 36, fat: 1, recommendedForRecomp: true },
  { id: 'white-rice-1', name: 'ข้าวสวยหอมมะลิ (1 ทัพพีครึ่ง)', category: 'คาร์บ/ผัก', portion: '150 กรัม (สุก)', calories: 195, protein: 3.5, carbs: 43, fat: 0.5 },
  { id: 'oats-50g', name: 'ข้าวโอ๊ตต้ม (50 กรัมแห้ง)', category: 'คาร์บ/ผัก', portion: '50 กรัม', calories: 190, protein: 7, carbs: 33, fat: 3.5, recommendedForRecomp: true },
  { id: 'sweet-potato', name: 'มันหวานญี่ปุ่นนึ่ง (150 กรัม)', category: 'คาร์บ/ผัก', portion: '1 หัวกลาง', calories: 135, protein: 2, carbs: 31, fat: 0.2, recommendedForRecomp: true },
  { id: 'wholewheat-2', name: 'ขนมปังโฮลวีท (2 แผ่น)', category: 'คาร์บ/ผัก', portion: '2 แผ่น', calories: 160, protein: 7, carbs: 28, fat: 2, recommendedForRecomp: true },
  { id: 'stir-fry-veggies', name: 'ผัดผักรวมน้ำมันน้อย', category: 'คาร์บ/ผัก', portion: '1 จาน', calories: 110, protein: 4, carbs: 12, fat: 5, recommendedForRecomp: true },

  // ของว่าง / เครื่องดื่ม
  { id: 'banana-1', name: 'กล้วยหอม 1 ลูก (ก่อนออกกำลังกาย)', category: 'ของว่าง/เครื่องดื่ม', portion: '1 ลูกกลาง', calories: 105, protein: 1.3, carbs: 27, fat: 0.4, recommendedForRecomp: true },
  { id: 'apple-1', name: 'แอปเปิ้ล / ฝรั่ง (1 ลูก)', category: 'ของว่าง/เครื่องดื่ม', portion: '1 ลูกกลาง', calories: 85, protein: 1, carbs: 21, fat: 0.3, recommendedForRecomp: true },
  { id: 'black-coffee', name: 'อเมริกาโน่เย็น (ไม่หวาน)', category: 'ของว่าง/เครื่องดื่ม', portion: '1 แก้ว', calories: 10, protein: 0, carbs: 2, fat: 0, recommendedForRecomp: true },
  { id: 'soy-milk-unsweet', name: 'น้ำเต้าหู้ไม่ใส่น้ำตาล (1 ถุง/กล่อง)', category: 'ของว่าง/เครื่องดื่ม', portion: '250 ml', calories: 110, protein: 9, carbs: 7, fat: 5, recommendedForRecomp: true },
  { id: 'greek-yogurt', name: 'กรีกโยเกิร์ตรสธรรมชาติ (150 กรัม)', category: 'ของว่าง/เครื่องดื่ม', portion: '1 ถ้วย', calories: 130, protein: 14, carbs: 7, fat: 4, recommendedForRecomp: true },
  { id: 'almonds-20g', name: 'อัลมอนด์อบไม่เค็ม (1 กำมือเล็ก ~20 กรัม)', category: 'ของว่าง/เครื่องดื่ม', portion: '20 กรัม', calories: 120, protein: 4.5, carbs: 4, fat: 10, recommendedForRecomp: true },
  { id: 'iced-latte-less', name: 'ลาเต้เย็นหวานน้อย', category: 'ของว่าง/เครื่องดื่ม', portion: '1 แก้ว', calories: 160, protein: 6, carbs: 20, fat: 6 },
  { id: 'bubble-tea', name: 'ชานมไข่มุก (หวานปกติ)', category: 'ของว่าง/เครื่องดื่ม', portion: '1 แก้ว', calories: 380, protein: 3, carbs: 68, fat: 11 },
];

export interface SuggestedMealSlot {
  id: string;
  mealType: MealType;
  label: string;
  timing: string;
  name: string;
  items: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

/**
 * แผนอาหารตัวอย่าง 1 วันสำหรับลดไขมัน + สร้างกล้ามเนื้อ (~2,150 kcal | โปรตีน ~172 กรัม)
 */
export const SAMPLE_RECOMP_MEAL_PLAN: SuggestedMealSlot[] = [
  {
    id: 'plan-breakfast',
    mealType: 'breakfast',
    label: 'มื้อเช้า (ปลุกเผาผลาญ)',
    timing: '07:30 – 08:30',
    name: 'ไข่ต้ม 3 ฟอง + ขนมปังโฮลวีท 2 แผ่น + นมโปรตีนสูง 1 ขวด',
    items: 'โปรตีนแน่นตั้งแต่มื้อแรก ลดอาการหิวจุกจิกระหว่างวัน',
    calories: 560,
    protein: 52,
    carbs: 46,
    fat: 18,
  },
  {
    id: 'plan-lunch',
    mealType: 'lunch',
    label: 'มื้อกลางวัน (เติมแรงทำงาน & เตรียมเวท)',
    timing: '12:00 – 13:00',
    name: 'ข้าวไรซ์เบอร์รี่ 1.5 ทัพพี + กะเพราอกไก่น้ำมันน้อย + ไข่ดาวน้ำ',
    items: 'เลือกข้าวไม่ขัดสีและเน้นเนื้ออกไก่ ~150 กรัม',
    calories: 550,
    protein: 44,
    carbs: 60,
    fat: 14,
  },
  {
    id: 'plan-prepost',
    mealType: 'snack',
    label: 'ก่อน-หลังออกกำลังกาย',
    timing: 'ก่อนเวท 45 นาที / หลังเวททันที',
    name: 'กล้วยหอม 1 ลูก (ก่อนเล่น) + เวย์โปรตีน 1 สกู๊ป หรือ อกไก่นุ่ม 7-11 (หลังเล่น)',
    items: 'ให้พลังยกเวทเต็มที่ + ซ่อมแซมกล้ามเนื้อทันทีหลังเวท',
    calories: 230,
    protein: 26,
    carbs: 30,
    fat: 2,
  },
  {
    id: 'plan-dinner',
    mealType: 'dinner',
    label: 'มื้อเย็น (โปรตีนสูง คาร์บพอเหมาะ)',
    timing: '18:30 – 19:30',
    name: 'ปลานิลเผา / ไก่ย่างไม่ติดหนัง 200 กรัม + ส้มตำไม่หวาน + ข้าวกล้อง 1 ทัพพี',
    items: 'อิ่มท้องนาน โปรตีนสูงช่วยซ่อมกล้ามเนื้อตลอดคืนโดยไม่เกินแคลอรี่',
    calories: 620,
    protein: 52,
    carbs: 58,
    fat: 18,
  },
];
