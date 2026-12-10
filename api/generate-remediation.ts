import { GoogleGenAI } from "@google/genai";

interface ApiRequest {
  method?: string;
  body?: Record<string, unknown>;
}

interface ApiResponse {
  status(code: number): ApiResponse;
  setHeader(name: string, value: string | string[]): ApiResponse | void;
  json(body: unknown): ApiResponse | void;
}

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<string, unknown>;
    const subject = String(body.subject || "").slice(0, 120);
    const difficulty = String(body.difficulty || "").slice(0, 200);
    const gradeLevel = String(body.gradeLevel || "").slice(0, 120);

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(200).json({
        activities: [
          "أنشطة النمذجة والممارسة الموجهة وفق مبادئ التعليم الصريح (Enseignement explicite).",
          "بطاقات المران والتكرار المتباعد لتثبيت التعلمات الأساسية.",
          "العمل في مجموعات مرنة غير متجانسة للدعم بالنظير وتصحيح التمثل الخاطئ.",
        ],
        source: "built-in",
      });
    }

    const prompt = `اقترح 3 أنشطة دعم بيداغوجية سريعة قابلة للتطبيق داخل القسم لأستاذ التعليم الابتدائي بالمغرب (مدرسة الريادة):
المادة: ${subject}
نوع التعثر: ${difficulty}
المستوى: ${gradeLevel}
أجب بـ JSON: {"activities": ["نشاط 1", "نشاط 2", "نشاط 3"]}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.status(200).json({ ...parsed, source: "gemini" });
  } catch (err) {
    console.error("Vercel generate-remediation error:", err);
    return res.status(500).json({ error: "فشل التوليد" });
  }
}
