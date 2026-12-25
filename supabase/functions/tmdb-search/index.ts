const TMDB_API_BASE = "https://api.themoviedb.org/3";
const ALLOWED_ORIGINS = new Set([
  "https://hasanms99.github.io",
]);

function isAllowedOrigin(origin: string | null): origin is string {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  try {
    const url = new URL(origin);
    return url.protocol === "http:" &&
      (url.hostname === "localhost" || url.hostname === "127.0.0.1") &&
      url.origin === origin;
  } catch {
    return false;
  }
}

function jsonResponse(body: unknown, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Vary": "Origin",
      ...(origin ? {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
      } : {}),
    },
  });
}

Deno.serve(async (request: Request) => {
  const requestOrigin = request.headers.get("Origin");
  const origin = isAllowedOrigin(requestOrigin) ? requestOrigin : null;

  if (request.method === "OPTIONS") {
    return origin
      ? new Response("ok", {
        headers: {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Vary": "Origin",
        },
      })
      : new Response("Origin not allowed", { status: 403 });
  }

  if (!origin) {
    return jsonResponse({ error: "Origin not allowed" }, 403, null);
  }
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405, origin);
  }

  const apiKey = Deno.env.get("TMDB_API_KEY");
  if (!apiKey) {
    return jsonResponse({
      error: "TMDB server key is not configured",
      code: "tmdb_not_configured",
    }, 503, origin);
  }

  let parsed: unknown;
  try {
    const text = await request.text();
    if (text.length > 2048) {
      return jsonResponse({ error: "Request is too large" }, 413, origin);
    }
    parsed = JSON.parse(text);
  } catch {
    return jsonResponse({ error: "Invalid JSON request" }, 400, origin);
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return jsonResponse({ error: "Invalid JSON request" }, 400, origin);
  }
  const body = parsed as Record<string, unknown>;

  const language = body.language === "en-US" ? "en-US" : "fa-IR";
  let target: URL;

  if (body.action === "search") {
    const query = typeof body.query === "string" ? body.query.trim() : "";
    const mediaType = body.mediaType === "movie" || body.mediaType === "tv"
      ? body.mediaType
      : "multi";
    if (query.length < 2 || query.length > 100) {
      return jsonResponse({ error: "Search query must be between 2 and 100 characters" }, 400, origin);
    }
    target = new URL(`${TMDB_API_BASE}/search/${mediaType}`);
    target.searchParams.set("query", query);
    target.searchParams.set("include_adult", "false");
    target.searchParams.set("page", "1");
  } else if (body.action === "tv-details") {
    const id = typeof body.id === "string" || typeof body.id === "number"
      ? String(body.id)
      : "";
    if (!/^\d{1,12}$/.test(id)) {
      return jsonResponse({ error: "A valid TV show id is required" }, 400, origin);
    }
    target = new URL(`${TMDB_API_BASE}/tv/${id}`);
  } else {
    return jsonResponse({ error: "Unsupported action" }, 400, origin);
  }

  target.searchParams.set("api_key", apiKey);
  target.searchParams.set("language", language);

  try {
    const upstream = await fetch(target, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10000),
    });
    const data = await upstream.json().catch(() => null);

    if (!upstream.ok) {
      const upstreamStatus = upstream.status;
      const status = upstreamStatus === 429 ? 429 : 502;
      return jsonResponse({
        error: upstreamStatus === 401 || upstreamStatus === 403
          ? "TMDB rejected the server API key"
          : "TMDB request failed",
        code: upstreamStatus === 401 || upstreamStatus === 403
          ? "tmdb_auth"
          : "tmdb_upstream",
        upstreamStatus,
      }, status, origin);
    }

    return jsonResponse(data, 200, origin);
  } catch (error) {
    console.error("TMDB upstream request failed:", error);
    return jsonResponse({ error: "Could not connect to TMDB", code: "tmdb_unavailable" }, 502, origin);
  }
});
