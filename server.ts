import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Direct route for Google AdSense ads.txt verification
  app.get("/ads.txt", (_req, res) => {
    res.type("text/plain; charset=utf-8");
    res.send("google.com, pub-2606934361036411, DIRECT, f08c47fec0942fa0\n");
  });

  // Direct route for robots.txt
  app.get("/robots.txt", (_req, res) => {
    res.type("text/plain; charset=utf-8");
    res.sendFile(path.join(process.cwd(), "public", "robots.txt"));
  });

  // Direct route for sitemap.xml
  app.get("/sitemap.xml", (_req, res) => {
    res.type("application/xml; charset=utf-8");
    res.sendFile(path.join(process.cwd(), "public", "sitemap.xml"));
  });

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Cached Morocco schools by provincial directorate ID
  const directorateSchoolsCache = new Map<string, { data: any[]; cachedAt: number }>();
  app.get("/api/morocco-schools", async (req, res) => {
    const dirId = String(req.query.directorate_id || "").trim();
    if (!/^\d+$/.test(dirId)) {
      return res.status(400).json({ error: "Invalid directorate_id", schools: [] });
    }

    const cached = directorateSchoolsCache.get(dirId);
    if (cached && Date.now() - cached.cachedAt < 24 * 60 * 60 * 1000) {
      return res.json({ schools: cached.data, cached: true });
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const upstream = await fetch(
        `https://taalimtools.com/tools/school-info/ajax.php?action=get_schools&directorate_id=${encodeURIComponent(dirId)}`,
        {
          headers: { "User-Agent": "Mozilla/5.0 Profpress-Directory/1.0" },
          signal: controller.signal,
        }
      );
      clearTimeout(timer);
      if (!upstream.ok) {
        return res.json({ schools: [], fallback: true });
      }
      const data = await upstream.json();
      const schools = Array.isArray(data) ? data : [];
      directorateSchoolsCache.set(dirId, { data: schools, cachedAt: Date.now() });
      return res.json({ schools, cached: false });
    } catch {
      return res.json({ schools: [], fallback: true });
    }
  });

  // Internal exam file proxy for direct download & in-app PDF preview (no external redirect)
  app.get("/api/exam-file/:fileId", async (req, res) => {
    const fileId = String(req.params.fileId || "").trim();
    if (!/^[a-f0-9]{8,24}$/i.test(fileId)) {
      return res.status(400).json({ error: "معرّف الملف غير صالح" });
    }

    const isPreview = req.query.preview === "1" || req.query.preview === "true";
    const requestedName = String(req.query.name || "").trim();

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      const upstream = await fetch(
        `https://babobi.ma/prof/public/library/dl/${encodeURIComponent(fileId)}`,
        {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) ProfPress-Internal/1.0",
            Accept: "application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,*/*",
          },
          signal: controller.signal,
        }
      );
      clearTimeout(timer);

      if (!upstream.ok) {
        return res.status(upstream.status).json({ error: "تعذر جلب الملف المطلوب حالياً" });
      }

      const contentType = upstream.headers.get("content-type") || "application/pdf";
      let ext = ".pdf";
      if (contentType.includes("wordprocessingml")) {
        ext = ".docx";
      } else if (contentType.includes("msword")) {
        ext = ".doc";
      } else if (contentType.includes("zip")) {
        ext = ".zip";
      }

      const safeBaseName = (requestedName || `profpress-exam-${fileId}`)
        .replace(/[<>:"/\\|?*\x00-\x1F]+/g, "-")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 120);
      const finalFileName = safeBaseName.toLowerCase().endsWith(ext)
        ? safeBaseName
        : `${safeBaseName}${ext}`;
      const asciiFallback = `profpress-exam-${fileId}${ext}`;

      const buffer = Buffer.from(await upstream.arrayBuffer());

      res.setHeader("Content-Type", contentType);
      res.setHeader("Content-Length", String(buffer.length));
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.setHeader(
        "Content-Disposition",
        `${isPreview ? "inline" : "attachment"}; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(finalFileName)}`
      );
      return res.send(buffer);
    } catch (err) {
      console.error("Exam file internal proxy error:", err);
      return res.status(502).json({ error: "تعذر تحميل الملف حالياً، يرجى إعادة المحاولة." });
    }
  });

  // AI-powered Massar & Pedagogical Remark Generator
  app.post("/api/generate-remarks", async (req, res) => {
    try {
      const { studentName, subject, score, maxScore = 10, level, tone = "encouraging", language = "ar" } = req.body;
      const normalizedScore = Number(score) || 0;
      const ratio = normalizedScore / (Number(maxScore) || 10);

      const ai = getGeminiClient();
      if (!ai) {
        // High-quality fallback rule-based generation if no API key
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

        return res.json({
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

      const responseText = response.text || "{}";
      const parsed = JSON.parse(responseText);
      return res.json({
        ...parsed,
        source: "gemini",
      });
    } catch (err: any) {
      console.error("Error generating remarks:", err);
      return res.status(500).json({ error: "فشل في توليد الملاحظات، يرجى المحاولة لاحقاً." });
    }
  });

  // AI Support & Remediation Suggestion for Pioneer Schools (روائز الدعم وخطة المعالجة)
  app.post("/api/generate-remediation", async (req, res) => {
    try {
      const { subject, difficulty, gradeLevel } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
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
      return res.json({ ...parsed, source: "gemini" });
    } catch (err: any) {
      console.error("Error in remediation generation:", err);
      return res.status(500).json({ error: "فشل التوليد" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: "spa",
    });

    // Prevent @vite/client from opening a failing WebSocket on port 24678 while HMR is disabled
    app.get("/@vite/client", (_req, res) => {
      res.type("application/javascript; charset=utf-8");
      res.send(`const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    if (style.parentNode) style.parentNode.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url) { return url; }
export class ErrorOverlay extends HTMLElement {}
`);
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Teacher Documents App running at http://localhost:${PORT}`);
  });
}

startServer();
