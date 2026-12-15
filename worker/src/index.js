/**
 * 横断幕シミュレーター用 Gemini API 安全プロキシ（Cloudflare Workers）
 * - Gemini API キーをフロントエンドから分離し、Worker Secret（GEMINI_API_KEY）で保持する
 * - ALLOWED_ORIGINS で許可されたオリジンからのリクエストのみ中継する
 */

const MODEL_RE = /^gemini-[a-z0-9.\-]+$/i;

function getAllowedOrigins(env) {
  return String(env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function buildCorsHeaders(origin, allowed) {
  const headers = {
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
  if (origin && allowed.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const allowed = getAllowedOrigins(env);
    const cors = buildCorsHeaders(origin, allowed);

    if (request.method === 'OPTIONS') {
      if (!allowed.includes(origin)) { // 依頼元が無い・許可リストに無い依頼は断る（2026-12-15）
        return new Response('Forbidden origin', { status: 403 });
      }
      return new Response(null, { status: 204, headers: cors });
    }

    if (request.method === 'GET' && url.pathname === '/health') {
      return Response.json(
        { ok: true, service: 'banner-simulator-api', keyConfigured: Boolean(env.GEMINI_API_KEY) },
        { headers: cors }
      );
    }

    if (request.method !== 'POST' || url.pathname !== '/api/gemini') {
      return Response.json({ error: { message: 'Not Found' } }, { status: 404, headers: cors });
    }

    if (!allowed.includes(origin)) { // 依頼元が無い・許可リストに無い依頼は断る（2026-12-15）
      return Response.json({ error: { message: '許可されていないオリジンです' } }, { status: 403, headers: cors });
    }

    if (!env.GEMINI_API_KEY) {
      return Response.json(
        { error: { message: 'Worker 側に GEMINI_API_KEY が未設定です' } },
        { status: 500, headers: cors }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: { message: 'JSON 形式が不正です' } }, { status: 400, headers: cors });
    }

    const model = String(body?.model || '').trim();
    const payload = body?.payload;
    if (!MODEL_RE.test(model) || !payload || typeof payload !== 'object') {
      return Response.json(
        { error: { message: 'model または payload が不正です' } },
        { status: 400, headers: cors }
      );
    }

    const upstreamUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const upstream = await fetch(upstreamUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': env.GEMINI_API_KEY,
      },
      body: JSON.stringify(payload),
    });

    const respHeaders = new Headers(cors);
    respHeaders.set('Content-Type', upstream.headers.get('Content-Type') || 'application/json');
    return new Response(upstream.body, {
      status: upstream.status,
      headers: respHeaders,
    });
  },
};
