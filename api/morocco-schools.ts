interface ApiRequest {
  method?: string;
  query: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  status(code: number): ApiResponse;
  setHeader(name: string, value: string | string[]): ApiResponse | void;
  json(body: unknown): ApiResponse | void;
}

function readSingleParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return String(value[0] || "").trim();
  return String(value || "").trim();
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed", schools: [] });
  }

  const dirId = readSingleParam(req.query?.directorate_id);
  if (!/^\d{1,6}$/.test(dirId)) {
    return res.status(400).json({ error: "Invalid directorate_id", schools: [] });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    const upstream = await fetch(
      `https://taalimtools.com/tools/school-info/ajax.php?action=get_schools&directorate_id=${encodeURIComponent(dirId)}`,
      {
        headers: { "User-Agent": "Mozilla/5.0 Profpress-Directory/1.0" },
        signal: controller.signal,
      }
    );
    clearTimeout(timer);

    if (!upstream.ok) {
      return res.status(200).json({ schools: [], fallback: true });
    }

    const data = await upstream.json();
    const schools = Array.isArray(data) ? data : [];
    res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400");
    return res.status(200).json({ schools, cached: false });
  } catch {
    clearTimeout(timer);
    return res.status(200).json({ schools: [], fallback: true });
  }
}
