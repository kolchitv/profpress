import path from "path";

interface ApiRequest {
  method?: string;
  url?: string;
  query: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  status(code: number): ApiResponse;
  setHeader(name: string, value: string | string[]): ApiResponse | void;
  json(body: unknown): ApiResponse | void;
  send(body: unknown): ApiResponse | void;
  end(chunk?: unknown): void;
}

const ALLOWED_UPSTREAM_HOSTS = new Set([
  "files.arabicprof.com",
  "arabicprof.com",
  "www.arabicprof.com",
]);

const EXT_MIME_MAP: Record<string, string> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

const MAX_VERCEL_BODY_BYTES = 4 * 1024 * 1024;

function readSingleParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return String(value[0] || "").trim();
  return String(value || "").trim();
}

function extractFileName(req: ApiRequest): string {
  const fromQuery = readSingleParam(req.query?.fileName);
  if (fromQuery) return fromQuery;
  if (req.url) {
    const pathname = req.url.split("?")[0] || "";
    const parts = pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1] || "";
    try {
      return decodeURIComponent(last).trim();
    } catch {
      return last.trim();
    }
  }
  return "";
}

async function fetchAllowlistedUpstream(
  initialUrl: string,
  method: "GET" | "HEAD",
  signal: AbortSignal
): Promise<{ response: Response; finalUrl: string }> {
  let currentUrl = initialUrl;

  for (let hop = 0; hop < 4; hop++) {
    const parsed = new URL(currentUrl);
    if (parsed.protocol !== "https:" || !ALLOWED_UPSTREAM_HOSTS.has(parsed.hostname.toLowerCase())) {
      throw new Error("Blocked upstream host");
    }

    const response = await fetch(currentUrl, {
      method,
      redirect: "manual",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) ProfPress-Internal/1.0",
        Accept:
          "application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation,*/*",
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
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const fileName = extractFileName(req);
  if (
    !fileName ||
    fileName.length > 160 ||
    !/^[a-zA-Z0-9._-]+\.(pdf|docx?|pptx?)$/i.test(fileName) ||
    fileName.includes("..")
  ) {
    return res.status(400).json({ error: "اسم الملف غير صالح" });
  }

  const previewParam = readSingleParam(req.query?.preview);
  const isPreview = previewParam === "1" || previewParam === "true";
  const requestedName = readSingleParam(req.query?.name);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    const upstreamUrl = `https://files.arabicprof.com/${encodeURIComponent(fileName)}`;
    const { response: upstream, finalUrl } = await fetchAllowlistedUpstream(
      upstreamUrl,
      req.method === "HEAD" ? "HEAD" : "GET",
      controller.signal
    );
    clearTimeout(timer);

    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: "تعذر جلب ملف الدرس المطلوب حالياً" });
    }

    const rawMime = (upstream.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (
      rawMime === "text/html" ||
      rawMime === "application/xhtml+xml" ||
      rawMime === "image/svg+xml" ||
      rawMime.includes("javascript")
    ) {
      return res.status(502).json({ error: "نوع الملف المسترجع غير مدعوم حالياً" });
    }

    const ext = path.extname(fileName).toLowerCase() || ".pdf";
    const contentType = EXT_MIME_MAP[ext] || "application/octet-stream";

    const declaredLength = Number(upstream.headers.get("content-length") || "0");
    if (declaredLength > MAX_VERCEL_BODY_BYTES) {
      res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=3600");
      res.setHeader("Location", finalUrl);
      return res.status(302).end();
    }

    const safeBaseName = (requestedName || "profpress-middle-lesson")
      .replace(/[<>:"/\\|?*\x00-\x1F\x7F]+/g, "-")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 120);
    const finalFileName = safeBaseName.toLowerCase().endsWith(ext)
      ? safeBaseName
      : `${safeBaseName}${ext}`;
    const asciiFallback = `profpress-lesson-${fileName}`;

    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400");
    res.setHeader(
      "Content-Disposition",
      `${isPreview ? "inline" : "attachment"}; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(finalFileName)}`
    );

    if (req.method === "HEAD") {
      if (declaredLength > 0) {
        res.setHeader("Content-Length", String(declaredLength));
      }
      return res.status(200).end();
    }

    const buffer = Buffer.from(await upstream.arrayBuffer());
    if (buffer.length > MAX_VERCEL_BODY_BYTES) {
      res.setHeader("Location", finalUrl);
      return res.status(302).end();
    }

    res.setHeader("Content-Length", String(buffer.length));
    return res.status(200).send(buffer);
  } catch (err) {
    clearTimeout(timer);
    console.error("Vercel middle lesson file proxy error:", err);
    return res.status(502).json({ error: "تعذر تحميل ملف الدرس حالياً، يرجى إعادة المحاولة." });
  }
}
