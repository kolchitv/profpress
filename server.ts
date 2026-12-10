import express from "express";
import fs from "fs";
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
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.sendFile(path.join(process.cwd(), "public", "robots.txt"));
  });

  // Direct route for sitemap.xml
  app.get("/sitemap.xml", (_req, res) => {
    res.type("application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.sendFile(path.join(process.cwd(), "public", "sitemap.xml"));
  });

  // Prevent search engines from wasting crawl budget on API endpoints
  app.use("/api", (_req, res, next) => {
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    next();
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

  const fetchAllowlistedDoc = async (
    initialUrl: string,
    allowedHosts: Set<string>,
    acceptHeader: string,
    signal: AbortSignal
  ): Promise<{ response: Response; finalUrl: string }> => {
    let currentUrl = initialUrl;
    for (let hop = 0; hop < 4; hop++) {
      const parsed = new URL(currentUrl);
      if (parsed.protocol !== "https:" || !allowedHosts.has(parsed.hostname.toLowerCase())) {
        throw new Error("Blocked upstream host");
      }
      const response = await fetch(currentUrl, {
        redirect: "manual",
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) ProfPress-Internal/1.0",
          Accept: acceptHeader,
        },
        signal,
      });
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (!location) {
          return { response, finalUrl: currentUrl };
        }
        currentUrl = new URL(location, currentUrl).toString();
        continue;
      }
      return { response, finalUrl: currentUrl };
    }
    throw new Error("Too many upstream redirects");
  };

  const EXAM_ALLOWED_HOSTS = new Set(["babobi.ma", "www.babobi.ma", "files.babobi.ma"]);
  const MIDDLE_LESSON_ALLOWED_HOSTS = new Set([
    "files.arabicprof.com",
    "arabicprof.com",
    "www.arabicprof.com",
  ]);
  const BLOCKED_DOC_MIMES = new Set([
    "text/html",
    "application/xhtml+xml",
    "image/svg+xml",
    "text/javascript",
    "application/javascript",
  ]);

  // Internal exam file proxy for direct download & in-app PDF preview (no external redirect)
  app.get("/api/exam-file/:fileId", async (req, res) => {
    const fileId = String(req.params.fileId || "").trim();
    if (!/^[a-f0-9]{8,24}$/i.test(fileId)) {
      return res.status(400).json({ error: "معرّف الملف غير صالح" });
    }

    const isPreview = req.query.preview === "1" || req.query.preview === "true";
    const requestedName = String(req.query.name || "").trim();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const { response: upstream, finalUrl } = await fetchAllowlistedDoc(
        `https://babobi.ma/prof/public/library/dl/${encodeURIComponent(fileId)}`,
        EXAM_ALLOWED_HOSTS,
        "application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,*/*",
        controller.signal
      );
      clearTimeout(timer);

      if (!upstream.ok) {
        return res.status(upstream.status).json({ error: "تعذر جلب الملف المطلوب حالياً" });
      }

      const rawMime = (upstream.headers.get("content-type") || "application/pdf")
        .split(";")[0]
        .trim()
        .toLowerCase();
      if (BLOCKED_DOC_MIMES.has(rawMime)) {
        return res.status(502).json({ error: "نوع الملف المسترجع غير مدعوم حالياً" });
      }

      const lowerPath = new URL(finalUrl).pathname.toLowerCase();
      let ext = ".pdf";
      let contentType = "application/pdf";
      if (rawMime.includes("wordprocessingml") || lowerPath.endsWith(".docx")) {
        ext = ".docx";
        contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
      } else if (rawMime.includes("msword") || lowerPath.endsWith(".doc")) {
        ext = ".doc";
        contentType = "application/msword";
      } else if (rawMime.includes("zip") || lowerPath.endsWith(".zip")) {
        ext = ".zip";
        contentType = "application/zip";
      }

      const safeBaseName = (requestedName || `profpress-exam-${fileId}`)
        .replace(/[<>:"/\\|?*\x00-\x1F\x7F]+/g, "-")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 120);
      const finalFileName = safeBaseName.toLowerCase().endsWith(ext)
        ? safeBaseName
        : `${safeBaseName}${ext}`;
      const asciiFallback = `profpress-exam-${fileId}${ext}`;

      const buffer = Buffer.from(await upstream.arrayBuffer());

      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Content-Type", contentType);
      res.setHeader("Content-Length", String(buffer.length));
      res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400");
      res.setHeader(
        "Content-Disposition",
        `${isPreview ? "inline" : "attachment"}; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(finalFileName)}`
      );
      return res.send(buffer);
    } catch (err) {
      clearTimeout(timer);
      console.error("Exam file internal proxy error:", err);
      return res.status(502).json({ error: "تعذر تحميل الملف حالياً، يرجى إعادة المحاولة." });
    }
  });

  // Internal Middle School Arabic lesson file proxy (PDF / Word / PPTX direct download & inline preview)
  app.get("/api/middle-lesson-file/:fileName", async (req, res) => {
    const fileName = String(req.params.fileName || "").trim();
    if (
      fileName.length > 160 ||
      !/^[a-zA-Z0-9._-]+\.(pdf|docx?|pptx?)$/i.test(fileName) ||
      fileName.includes("..")
    ) {
      return res.status(400).json({ error: "اسم الملف غير صالح" });
    }

    const isPreview = req.query.preview === "1" || req.query.preview === "true";
    const requestedName = String(req.query.name || "").trim();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const { response: upstream } = await fetchAllowlistedDoc(
        `https://files.arabicprof.com/${encodeURIComponent(fileName)}`,
        MIDDLE_LESSON_ALLOWED_HOSTS,
        "application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation,*/*",
        controller.signal
      );
      clearTimeout(timer);

      if (!upstream.ok) {
        return res.status(upstream.status).json({ error: "تعذر جلب ملف الدرس المطلوب حالياً" });
      }

      const rawMime = (upstream.headers.get("content-type") || "")
        .split(";")[0]
        .trim()
        .toLowerCase();
      if (BLOCKED_DOC_MIMES.has(rawMime)) {
        return res.status(502).json({ error: "نوع الملف المسترجع غير مدعوم حالياً" });
      }

      const ext = path.extname(fileName).toLowerCase() || ".pdf";
      const contentType =
        ext === ".pdf"
          ? "application/pdf"
          : ext === ".docx"
          ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          : ext === ".doc"
          ? "application/msword"
          : ext === ".pptx"
          ? "application/vnd.openxmlformats-officedocument.presentationml.presentation"
          : ext === ".ppt"
          ? "application/vnd.ms-powerpoint"
          : "application/octet-stream";

      const safeBaseName = (requestedName || `profpress-middle-lesson`)
        .replace(/[<>:"/\\|?*\x00-\x1F\x7F]+/g, "-")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 120);
      const finalFileName = safeBaseName.toLowerCase().endsWith(ext)
        ? safeBaseName
        : `${safeBaseName}${ext}`;
      const asciiFallback = `profpress-lesson-${fileName}`;

      const buffer = Buffer.from(await upstream.arrayBuffer());

      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Content-Type", contentType);
      res.setHeader("Content-Length", String(buffer.length));
      res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400");
      res.setHeader(
        "Content-Disposition",
        `${isPreview ? "inline" : "attachment"}; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(finalFileName)}`
      );
      return res.send(buffer);
    } catch (err) {
      clearTimeout(timer);
      console.error("Middle lesson file internal proxy error:", err);
      return res.status(502).json({ error: "تعذر تحميل ملف الدرس حالياً، يرجى إعادة المحاولة." });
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
    const distIndexPath = path.join(distPath, "index.html");
    const ssrTabMeta: Record<string, { title: string; description: string }> = {
      primaire: {
        title: "التعليم الابتدائي 1AEP–6AEP – فروض ودروس الريادة | بروف بريس",
        description: "تصفح وحمّل مجاناً فروض المراقبة المستمرة المصححة PDF وWord، دروس التعليم الصريح، وخطاطات الدعم لجميع مستويات الابتدائي.",
      },
      primary_1: {
        title: "فروض ودروس المستوى الأول ابتدائي 2026/2027 PDF | بروف بريس",
        description: "حمّل مجاناً فروض المراقبة المستمرة المصححة PDF وWord ودروس وجذاذات المستوى الأول ابتدائي 1AEP على منصة بروف بريس.",
      },
      primary_2: {
        title: "فروض ودروس المستوى الثاني ابتدائي 2026/2027 PDF | بروف بريس",
        description: "حمّل مجاناً فروض المراقبة المستمرة المصححة PDF وWord ودروس وجذاذات المستوى الثاني ابتدائي 2AEP على منصة بروف بريس.",
      },
      primary_3: {
        title: "فروض ودروس المستوى الثالث ابتدائي 2026/2027 PDF | بروف بريس",
        description: "حمّل مجاناً فروض المراقبة المستمرة المصححة PDF وWord ودروس وجذاذات المستوى الثالث ابتدائي 3AEP على منصة بروف بريس.",
      },
      primary_4: {
        title: "فروض ودروس المستوى الرابع ابتدائي 2026/2027 PDF | بروف بريس",
        description: "حمّل مجاناً فروض المراقبة المستمرة المصححة PDF وWord ودروس وجذاذات المستوى الرابع ابتدائي 4AEP على منصة بروف بريس.",
      },
      primary_5: {
        title: "فروض ودروس المستوى الخامس ابتدائي 2026/2027 PDF | بروف بريس",
        description: "حمّل مجاناً فروض المراقبة المستمرة المصححة PDF وWord ودروس وجذاذات المستوى الخامس ابتدائي 5AEP على منصة بروف بريس.",
      },
      primary_6: {
        title: "فروض ودروس المستوى السادس ابتدائي 2026/2027 PDF | بروف بريس",
        description: "حمّل مجاناً فروض المراقبة المستمرة المصححة والامتحانات الإقليمية ودروس التعليم الصريح للمستوى السادس ابتدائي 6AEP.",
      },
      middle_1: {
        title: "دروس وفروض الأولى إعدادي 2026/2027 PDF وWord | بروف بريس",
        description: "حمّل مجاناً 81 درساً وجذاذة في اللغة العربية (التعليم العام ومدارس الريادة) وفروض المراقبة المستمرة المصححة للأولى إعدادي PDF وWord وPPTX.",
      },
      middle_2: {
        title: "دروس وفروض الثانية إعدادي 2026/2027 PDF وWord | بروف بريس",
        description: "حمّل مجاناً 81 درساً وجذاذة في اللغة العربية (التعليم العام ومدارس الريادة) وفروض المراقبة المستمرة المصححة للثانية إعدادي PDF وWord وPPTX.",
      },
      middle_3: {
        title: "دروس وفروض وامتحانات الثالثة إعدادي 2026/2027 PDF | بروف بريس",
        description: "حمّل مجاناً 69 درساً وجذاذة في اللغة العربية (مرشدي والريادة) وفروض المراقبة المستمرة والامتحانات المحلية والجهوية للثالثة إعدادي 3AC.",
      },
      high_common: {
        title: "فروض ودروس الجذع المشترك 2026/2027 PDF | بروف بريس",
        description: "حمّل مجاناً فروض المراقبة المستمرة المصححة PDF وWord ودروس الجذع المشترك علمي وأدبي على منصة بروف بريس.",
      },
      high_1bac: {
        title: "فروض وامتحانات الأولى باكالوريا 2026/2027 PDF | بروف بريس",
        description: "حمّل مجاناً فروض المراقبة المستمرة المصححة والامتحانات الجهوية للأولى باكالوريا 1BAC على منصة بروف بريس.",
      },
      high_2bac: {
        title: "فروض وامتحانات الثانية باكالوريا 2026/2027 PDF | بروف بريس",
        description: "حمّل مجاناً فروض المراقبة المستمرة المصححة والامتحانات الوطنية للثانية باكالوريا 2BAC على منصة بروف بريس.",
      },
      explicit_teaching: {
        title: "دروس التعليم الصريح لمؤسسات الريادة (1–6) | بروف بريس",
        description: "حمّل جميع عروض وبطاقات ومجزوءات التعليم الصريح لمؤسسات الريادة في العربية والفرنسية والرياضيات للمستويات 1 إلى 6.",
      },
      mindmaps: {
        title: "الخطاطات الذهنية ونموذج الخريطة الذهنية للدرس A4 | بروف بريس",
        description: "صمّم واطبع الخريطة الذهنية للدرس (فروع حول المركز أو تسلسل بالأسهم A4 أفقي) مع خطاطات التعليم الصريح والدعم المكثف TaRL.",
      },
      intensive_support: {
        title: "حصص الدعم المكثف TaRL لمؤسسات الريادة (1–6) | بروف بريس",
        description: "حقيبة حصص الدعم المكثف طارل لجميع المستويات والمواد: عروض PPTX، جذاذات، كراسات المتعلم، وخطاطات ذهنية جاهزة.",
      },
      pedagogical_docs: {
        title: "مركز الوثائق التربوية وأدوات الأستاذ 2026/2027 | بروف بريس",
        description: "جميع وثائق الأستاذ الجاهزة للتعديل والطباعة A4: الملف التراكمي، استعمال الزمن، المذكرة اليومية، سجل الحضور، والشاشة التفاعلية.",
      },
      classroom_screen: {
        title: "شاشة العرض التفاعلية الحماسية للدروس | أدوات الأستاذ",
        description: "اعرض دروس PowerPoint وGoogle Slides في الفصل بجانب لوحة المتسابقين، القرعة العشوائية بالصوت، مؤقت الأنشطة ومنصة التتويج.",
      },
      eduraeda_generator: {
        title: "مولد الجذاذات والخطاطات الذكي (EduRaeda) | بروف بريس",
        description: "أداة مدمجة داخل بروف بريس لتحويل الدروس والوثائق التعليمية إلى جذاذات تربوية وخطاطات ذهنية احترافية جاهزة للطباعة.",
      },
      covers: {
        title: "منشئ واجهات الملفات التربوية بالعربية والفرنسية | بروف بريس",
        description: "صمّم وحمّل مجاناً واجهات احترافية للملف التراكمي ودفتر النصوص والجذاذات بالعربية والفرنسية جاهزة للطباعة A4.",
      },
      competitions: {
        title: "مباريات التعليم 2026/2027 – التوصيفات والنماذج | بروف بريس",
        description: "حضّر لمباريات ولوج المراكز الجهوية CRMEF وأطر التدريس بالمغرب: التوصيفات الرسمية، مواضيع الامتحانات المصححة، وعلوم التربية.",
      },
      professional_exams: {
        title: "الامتحانات المهنية لوزارة التربية الوطنية | بروف بريس",
        description: "مواضيع الامتحانات المهنية السابقة مع عناصر الإجابة، ملخصات علوم التربية والديداكتيك، والمستجدات التربوية.",
      },
      movements_schools: {
        title: "الحركات الانتقالية ودليل المؤسسات بالمغرب | بروف بريس",
        description: "تصفح دليل المؤسسات التعليمية، رموز GRESA، ومستجدات الحركات الانتقالية لنساء ورجال التعليم بالمغرب.",
      },
      holidays: {
        title: "لائحة العطل المدرسية الرسمية 2026/2027 بالمغرب | بروف بريس",
        description: "اللائحة الرسمية الكاملة للعطل المدرسية والأعياد الدينية والوطنية بالموسم الدراسي 2026/2027 جاهزة للطباعة A4.",
      },
      news: {
        title: "مستجدات وأخبار التعليم بالمغرب 2026/2027 | بروف بريس",
        description: "تابع آخر المذكرات الوزارية، مستجدات مؤسسات الريادة، الحركة الانتقالية، والامتحانات الإشهادية بالمغرب.",
      },
      orientation: {
        title: "بوابة التوجيه المدرسي والجامعي بالمغرب | بروف بريس",
        description: "دليل المدارس العليا والمعاهد، شروط الولوج، عتبات الانتقاء، ومباريات ما بعد الباكالوريا بالمغرب.",
      },
    };

    const escapeHtmlAttr = (val: string) =>
      val.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    // Aggressive immutable caching for hashed Vite build assets so Googlebot & users load instantly
    app.use(
      "/assets",
      express.static(path.join(distPath, "assets"), {
        maxAge: "1y",
        immutable: true,
      })
    );
    app.use(express.static(distPath, { index: false, maxAge: "1h" }));
    app.get("*", (req, res) => {
      if (req.path !== "/") {
        if (/^\/(?:api|assets)(?:\/|$)/.test(req.path) || !req.accepts("html")) {
          return res.sendStatus(404);
        }
        return res.status(404).sendFile(path.join(distPath, "404.html"));
      }

      const tab = typeof req.query.tab === "string" ? req.query.tab.trim() : "";
      const meta = ssrTabMeta[tab];
      res.setHeader("Cache-Control", "public, max-age=300, stale-while-revalidate=3600");
      if (!meta || !fs.existsSync(distIndexPath)) {
        return res.sendFile(distIndexPath);
      }

      const canonical = `https://www.profpress.net/?tab=${encodeURIComponent(tab)}`;
      const safeTitle = escapeHtmlAttr(meta.title);
      const safeDesc = escapeHtmlAttr(meta.description);

      let html = fs.readFileSync(distIndexPath, "utf-8");
      html = html
        .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
        .replace(
          /<meta\s+name="description"[^>]*>/,
          `<meta name="description" content="${safeDesc}" />`
        )
        .replace(
          /<link\s+rel="canonical"[^>]*>/,
          `<link rel="canonical" href="${canonical}" />`
        )
        .replace(
          /<link\s+rel="alternate"\s+hreflang="(ar-MA|x-default)"[^>]*>/g,
          `<link rel="alternate" hreflang="$1" href="${canonical}" />`
        )
        .replace(
          /<meta\s+property="og:url"[^>]*>/,
          `<meta property="og:url" content="${canonical}" />`
        )
        .replace(
          /<meta\s+property="og:title"[^>]*>/,
          `<meta property="og:title" content="${safeTitle}" />`
        )
        .replace(
          /<meta\s+property="og:description"[^>]*>/,
          `<meta property="og:description" content="${safeDesc}" />`
        )
        .replace(
          /<meta\s+name="twitter:title"[^>]*>/,
          `<meta name="twitter:title" content="${safeTitle}" />`
        )
        .replace(
          /<meta\s+name="twitter:description"[^>]*>/,
          `<meta name="twitter:description" content="${safeDesc}" />`
        );

      res.type("text/html; charset=utf-8");
      return res.send(html);
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Teacher Documents App running at http://localhost:${PORT}`);
  });
}

startServer();
