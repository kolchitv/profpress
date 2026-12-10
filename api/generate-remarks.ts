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
    const studentName = String(body.studentName || "").slice(0, 120);
    const subject = String(body.subject || "").slice(0, 120);
    const level = String(body.level || "").slice(0, 120);
    const tone = String(body.tone || "encouraging").slice(0, 60);
    const maxScore = Math.max(1, Number(body.maxScore) || 10);
    const normalizedScore = Math.max(0, Number(body.score) || 0);
    const ratio = normalizedScore / maxScore;

    const ai = getGeminiClient();
    if (!ai) {
      let fallbackAr = "";
      let fallbackFr = "";

      if (ratio >= 0.9) {
        fallbackAr = `نتائج ممتازة تدل على استيعاب عميق واجتهاد متواصل في مادة ${subject || "المادة"}. هنيئاً لك وإلى الأمام دائماً.`;
        fallbackFr = `Excellent travail! Très bonne maîtrise des compétences en ${subject || "la matière"}. Félicitations!`;
      } else if (ratio >= 0.75) {
        fallbackAr = `مستوى جيد جداً ومشاركة متميزة. يرجى الاستمرار على نفس النهج لتحقيق نتائج أفضل.`;
        fallbackFr = `Très bon travail et participation active. Continuez ainsi!`;
      } else if (ratio >= 0.6) {
        fallbackAr = `مستوى حسن ومجهود مشكور. يحتاج لمزيد من التركيز والدقة في التطبيقات الكتابية.`;
        fallbackFr = `Bon travail dans l'ensemble. Des efforts réguliers permettront d'exceller encore plus.`;
      } else if (ratio >= 0.5) {
        fallbackAr = `مستوى متوسط. الكفايات الأساسية في طور الاكتساب، ينصح بتكثيف المراجعة المنزلية.`;
        fallbackFr = `Résultats moyens. Les compétences de base sont en voie d'acquisition. Travaillez avec plus de régularité.`;
      } else {
        fallbackAr = `تعثرات في المكتسبات الأساسية. يحتاج إلى دعم استدراكي مكثف والمتابعة المستمرة في البيت والمدرسة.`;
        fallbackFr = `Des difficultés persistantes. Un soutien pédagogique régulier et un suivi renforcé sont indispensables.`;
      }

      return res.status(200).json({
        remarkAr: fallbackAr,
        remarkFr: fallbackFr,
        source: "built-in",
      });
    }

    const prompt = `أنت خبير بيداغوجي ومفتش تربوي بالتعليم الابتدائي المغربي ونظام مسار (Massar) ومدارس الريادة.
المطلوب توليد 3 خيارات لملاحظات وتقديرات دفتر النتائج/نظام مسار للتلميذ باللغة العربية والفرنسية:
- اسم التلميذ: ${studentName || "التلميذ(ة)"}
- المادة / المكون: ${subject || "المواد المدمجة"}
- النقطة المحصل عليها: ${normalizedScore} من ${maxScore}
- المستوى الدراسي: ${level || "التعليم الابتدائي"}
- نبرة الملاحظة: ${tone} (بيداغوجية، محفزة، دقيقة، خالية من التجريح)

أجب بصيغة JSON فقط بالتنسيق التالي:
{
  "options": [
    {
      "ar": "ملاحظة مركزة وموجزة متوافقة مع خانة مسار",
      "fr": "Appréciation concise en français pour Massar",
      "type": "رسمية / موجزة"
    },
    {
      "ar": "ملاحظة تشجيعية وتوجيهية مفصلة",
      "fr": "Appréciation encourageante et détaillée",
      "type": "تشجيعية"
    },
    {
      "ar": "ملاحظة تركز على خطة الدعم والمعالجة",
      "fr": "Appréciation axée sur le soutien pédagogique",
      "type": "علاجية"
    }
  ]
}`;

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
    console.error("Vercel generate-remarks error:", err);
    return res.status(500).json({ error: "فشل في توليد الملاحظات، يرجى المحاولة لاحقاً." });
  }
}
