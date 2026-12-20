import { FoodAnalysisResult, UserProfile } from '../types';

/**
 * ย่อและบีบอัดรูปภาพจากกล้องมือถือก่อนส่งให้ AI เพื่อให้วิเคราะห์เร็วมากและประหยัดเน็ต
 */
export async function compressImageToBase64(
  file: File,
  maxDimension = 1024,
  quality = 0.82,
): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  const previewUrl = URL.createObjectURL(file);

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพนี้ได้'));
    el.src = previewUrl;
  });

  let { width, height } = img;
  if (width > maxDimension || height > maxDimension) {
    if (width >= height) {
      height = Math.round((height * maxDimension) / width);
      width = maxDimension;
    } else {
      width = Math.round((width * maxDimension) / height);
      height = maxDimension;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('เบราว์เซอร์ไม่รองรับการประมวลผลภาพ');
  ctx.drawImage(img, 0, 0, width, height);

  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  const base64 = dataUrl.split(',')[1] ?? '';

  return {
    base64,
    mimeType: 'image/jpeg',
    previewUrl,
  };
}

function buildFoodPrompt(profile: UserProfile, extraNote: string): string {
  return `คุณคือผู้เชี่ยวชาญด้านโภชนาการและฟิตเนส (Sports Nutritionist) สำหรับคนไทย
วิเคราะห์รูปอาหารนี้ให้ละเอียดและแม่นยำตามปริมาณที่เห็นจริงในจาน

ข้อมูลผู้ใช้:
- น้ำหนัก ${profile.weightKg} กก., ส่วนสูง ${profile.heightCm} ซม.
- เป้าหมาย: ${profile.goal === 'recomp' ? 'ลดไขมันและสร้างกล้ามเนื้อ (Body Recomposition)' : profile.goal === 'fatloss' ? 'ลดน้ำหนักและไขมัน' : 'รักษาน้ำหนักและสร้างกล้ามเนื้อ'}
${extraNote.trim() ? `- ข้อมูลเพิ่มเติมจากผู้ใช้: "${extraNote.trim()}"` : ''}

ตอบกลับเป็น JSON เท่านั้น ตามโครงสร้างนี้ (ห้ามมีข้อความอื่นนอก JSON):
{
  "dishName": "ชื่อเมนูอาหารภาษาไทยที่ชัดเจน",
  "portionDescription": "ปริมาณโดยประมาณ เช่น 1 จานกลาง ข้าวประมาณ 1.5 ทัพพี",
  "calories": ตัวเลขแคลอรี่รวม (จำนวนเต็ม kcal),
  "protein": ตัวเลขโปรตีน (จำนวนเต็ม กรัม),
  "carbs": ตัวเลขคาร์โบไฮเดรต (จำนวนเต็ม กรัม),
  "fat": ตัวเลขไขมัน (จำนวนเต็ม กรัม),
  "confidence": "high" หรือ "medium" หรือ "low",
  "itemsBreakdown": ["รายการส่วนประกอบและแคลอรี่คร่าวๆ เช่น อกไก่ ~150g (240 kcal)", "..."],
  "coachingTip": "คำแนะนำสั้นๆ 1-2 ประโยคภาษาไทย สำหรับเป้าหมายลดไขมัน+สร้างกล้ามเนื้อของมื้อนี้"
}`;
}

function extractJsonObject(text: string): Record<string, unknown> {
  const cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('AI ตอบกลับในรูปแบบที่ไม่ใช่ JSON');
  }
  return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
}

/**
 * เรียก Google Gemini API โดยตรงจากเบราว์เซอร์ด้วย API Key ของผู้ใช้ (รองรับ GitHub Pages 100%)
 */
export async function analyzeFoodPhotoWithGemini(
  base64: string,
  mimeType: string,
  profile: UserProfile,
  extraNote = '',
): Promise<FoodAnalysisResult> {
  const apiKey = profile.geminiApiKey.trim();
  if (!apiKey) {
    throw new Error('NO_API_KEY');
  }

  const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
  const prompt = buildFoodPrompt(profile, extraNote);
  let lastError = 'ไม่สามารถเชื่อมต่อ Gemini API ได้';

  for (const model of models) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType,
                  data: base64,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      let detail = `HTTP ${response.status}`;
      try {
        const errJson = (await response.json()) as { error?: { message?: string } };
        if (errJson.error?.message) detail = errJson.error.message;
      } catch {
        // ignore parse error
      }
      lastError = detail;
      // If API key is invalid (400/403), don't retry other models
      if (response.status === 400 || response.status === 401 || response.status === 403) {
        throw new Error(`API Key ไม่ถูกต้องหรือไม่มีสิทธิ์ใช้งาน: ${detail}`);
      }
      continue;
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
    if (!rawText) {
      lastError = 'AI ไม่ได้ส่งข้อความวิเคราะห์กลับมา';
      continue;
    }

    const parsed = extractJsonObject(rawText);
    const confidenceVal = parsed.confidence;
    const confidence: 'high' | 'medium' | 'low' =
      confidenceVal === 'high' || confidenceVal === 'medium' || confidenceVal === 'low'
        ? confidenceVal
        : 'medium';

    return {
      dishName: String(parsed.dishName ?? 'มื้ออาหารจากภาพ'),
      portionDescription: String(parsed.portionDescription ?? '1 จาน'),
      calories: Math.max(0, Math.round(Number(parsed.calories) || 0)),
      protein: Math.max(0, Math.round(Number(parsed.protein) || 0)),
      carbs: Math.max(0, Math.round(Number(parsed.carbs) || 0)),
      fat: Math.max(0, Math.round(Number(parsed.fat) || 0)),
      confidence,
      itemsBreakdown: Array.isArray(parsed.itemsBreakdown)
        ? parsed.itemsBreakdown.map((item) => String(item))
        : [],
      coachingTip: String(
        parsed.coachingTip ?? 'ดื่มน้ำเปล่าตามและคุมปริมาณน้ำมัน/ซอสเพื่อเป้าหมายลดไขมัน',
      ),
    };
  }

  throw new Error(lastError);
}

export function getDemoFoodAnalysis(): FoodAnalysisResult {
  return {
    dishName: 'ข้าวไรซ์เบอร์รี่ + กะเพราอกไก่ไข่ดาวน้ำ (ตัวอย่างทดสอบ)',
    portionDescription: '1 จานกลาง (ข้าว 1.5 ทัพพี + อกไก่ ~150 กรัม + ไข่ 1 ฟอง)',
    calories: 515,
    protein: 45,
    carbs: 54,
    fat: 12,
    confidence: 'high',
    itemsBreakdown: [
      'อกไก่ผัดกะเพราน้ำมันน้อย ~150g (~255 kcal | โปรตีน 38g)',
      'ข้าวไรซ์เบอร์รี่ 1.5 ทัพพี (~175 kcal | คาร์บ 38g)',
      'ไข่ดาวน้ำ 1 ฟอง (~85 kcal | โปรตีน 7g)',
    ],
    coachingTip:
      'มื้อนี้เหมาะมากสำหรับเป้าหมายลดไขมัน + สร้างกล้ามเนื้อ! โปรตีนสูงถึง 45g และไขมันต่ำมาก',
    isDemo: true,
  };
}
