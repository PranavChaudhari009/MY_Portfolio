// Vercel Node Function. These credentials must never be exposed through VITE_*.
let cached: { count: number; expires: number } | null = null;

export async function GET() {
  const headers = {
    "Cache-Control": "public, max-age=0, s-maxage=60",
  };
  if (cached && cached.expires > Date.now()) {
    return Response.json({ count: cached.count }, { headers });
  }
  const token = process.env.VERCEL_ANALYTICS_TOKEN;
  const projectId = process.env.VERCEL_ANALYTICS_PROJECT_ID;
  const teamId = process.env.VERCEL_ANALYTICS_TEAM_ID;
  if (!token || !projectId || !teamId) {
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  const now = Date.now();
  const url = new URL("https://api.vercel.com/v1/query/web-analytics/visits/count");
  url.search = new URLSearchParams({
    projectId,
    teamId,
    since: new Date(now - 24 * 60 * 60 * 1000).toISOString(),
    until: new Date(now).toISOString(),
    filter: "environment eq 'production'",
  }).toString();
  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error("Analytics unavailable");
    const result = await response.json();
    const count = result.data?.visitors;
    if (!Number.isSafeInteger(count) || count < 0) throw new Error("Invalid visitor count");
    cached = { count, expires: Date.now() + 60_000 };
    return Response.json({ count }, { headers });
  } catch {
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
