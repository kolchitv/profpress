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
  "babobi.ma",
  "www.babobi.ma",
  "files.babobi.ma",
]);

const SAFE_DOC_MIME_MAP: Record<string, { mime: string; ext: string }> = {
  "application/pdf": { mime: "application/pdf", ext: ".pdf" },
  "application/msword": { mime: "application/msword", ext: ".doc" },
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ext: ".docx",
  },
  "application/vnd.ms-powerpoint": {
    mime: "application/vnd.ms-powerpoint",
    ext: ".ppt",
  },
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": {
    mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ext: ".pptx",
  },
  "application/zip": { mime: "application/zip", ext: ".zip" },
  "application/x-zip-compressed": { mime: "application/zip", ext: ".zip" },
  "application/octet-stream": { mime: "application/pdf", ext: ".pdf" },
};

const MAX_VERCEL_BODY_BYTES = 4 * 1024 * 1024; // Stay under Vercel 4.5MB serverless payload limit

function readSingleParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return String(value[0] || "").trim();
  return String(value || "").trim();
}

function extractFileId(req: ApiRequest): string {
  const fromQuery = readSingleParam(req.query?.fileId);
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
          "application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,*/*",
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

function resolveDocType(rawContentType: string | null, finalUrl: string): { mime: string; ext: string } | null {
  const normalized = (rawContentType || "").split(";")[0].trim().toLowerCase();
  if (
    normalized === "text/html" ||
    normalized === "application/xhtml+xml" ||
    normalized === "image/svg+xml" ||
    normalized.includes("javascript")
  ) {
    return null;
  }

  if (normalized && SAFE_DOC_MIME_MAP[normalized]) {
    if (normalized === "application/octet-stream") {
      const lowerPath = new URL(finalUrl).pathname.toLowerCase();
      if (lowerPath.endsWith(".docx")) {
        return SAFE_DOC_MIME_MAP["application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
      }
      if (lowerPath.endsWith(".doc")) {
        return SAFE_DOC_MIME_MAP["application/msword"];
      }
      if (lowerPath.endsWith(".zip")) {
        return SAFE_DOC_MIME_MAP["application/zip"];
      }
    }
    return SAFE_DOC_MIME_MAP[normalized];
  }

  const lowerPath = new URL(finalUrl).pathname.toLowerCase();
  if (lowerPath.endsWith(".docx")) {
    return SAFE_DOC_MIME_MAP["application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
  }
  if (lowerPath.endsWith(".doc")) {
    return SAFE_DOC_MIME_MAP["application/msword"];
  }
  if (lowerPath.endsWith(".zip")) {
    return SAFE_DOC_MIME_MAP["application/zip"];
  }
  return { mime: "application/pdf", ext: ".pdf" };
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const fileId = extractFileId(req);
  if (!/^[a-f0-9]{8,24}$/i.test(fileId)) {
    return res.status(400).json({ error: "معرّف الملف غير صالح" });
  }

  const previewParam = readSingleParam(req.query?.preview);
  const isPreview = previewParam === "1" || previewParam === "true";
  const requestedName = readSingleParam(req.query?.name);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    const upstreamUrl = `https://babobi.ma/prof/public/library/dl/${encodeURIComponent(fileId)}`;
    const { response: upstream, finalUrl } = await fetchAllowlistedUpstream(
      upstreamUrl,
      req.method === "HEAD" ? "HEAD" : "GET",
      controller.signal
    );
    clearTimeout(timer);

    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: "تعذر جلب الملف المطلوب حالياً" });
    }

    const docType = resolveDocType(upstream.headers.get("content-type"), finalUrl);
    if (!docType) {
      return res.status(502).json({ error: "نوع الملف المسترجع غير مدعوم حالياً" });
    }

    const declaredLength = Number(upstream.headers.get("content-length") || "0");
    if (declaredLength > MAX_VERCEL_BODY_BYTES) {
      res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=3600");
      res.setHeader("Location", finalUrl);
      return res.status(302).end();
    }

    const safeBaseName = (requestedName || `profpress-exam-${fileId}`)
      .replace(/[<>:"/\\|?*\x00-\x1F\x7F]+/g, "-")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 120);
    const finalFileName = safeBaseName.toLowerCase().endsWith(docType.ext)
      ? safeBaseName
      : `${safeBaseName}${docType.ext}`;
    const asciiFallback = `profpress-exam-${fileId}${docType.ext}`;

    res.setHeader("Content-Type", docType.mime);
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
    console.error("Vercel exam file proxy error:", err);
    return res.status(502).json({ error: "تعذر تحميل الملف حالياً، يرجى إعادة المحاولة." });
  }
}
