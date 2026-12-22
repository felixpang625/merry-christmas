import { DurableObject } from "cloudflare:workers";

const YEARS = new Set(["2023", "2024", "2025", "2026"]);
const ALLOWED_ORIGINS = new Set([
  "https://felixpang625.github.io",
  "http://localhost:8000",
  "http://127.0.0.1:8000",
]);
const MAX_TEXT = 4000;
const MAX_IMAGE = 500000;
const MAX_BODY = 1600000;

function corsHeaders(origin) {
  const allow = ALLOWED_ORIGINS.has(origin) ? origin : "https://felixpang625.github.io";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function json(data, origin, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      ...corsHeaders(origin),
      "Cache-Control": "no-store",
    },
  });
}

function emptyStore() {
  return { years: {}, ask: { answer: "", noBecameYes: false } };
}

function cleanYear(body) {
  const text = typeof body.text === "string" ? body.text.slice(0, MAX_TEXT) : "";
  let image = typeof body.image === "string" ? body.image : "";
  if (image && (!image.startsWith("data:image/") || image.length > MAX_IMAGE)) {
    image = "";
  }
  return { image, text };
}

function cleanAsk(body) {
  return {
    answer: body.answer === "yes" ? "yes" : "",
    noBecameYes: !!body.noBecameYes,
  };
}

export class Keepsake extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
  }

  async readStore() {
    const stored = await this.ctx.storage.get("keepsake");
    if (!stored) return emptyStore();
    return {
      years: stored.years && typeof stored.years === "object" ? stored.years : {},
      ask: stored.ask && typeof stored.ask === "object" ? stored.ask : emptyStore().ask,
    };
  }

  async fetch(request) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    const url = new URL(request.url);

    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/keepsake")) {
      return json(await this.readStore(), origin);
    }

    if (request.method !== "PUT") {
      return json({ error: "method" }, origin, 405);
    }

    const length = Number(request.headers.get("Content-Length") || "0");
    if (length > MAX_BODY) {
      return json({ error: "too large" }, origin, 413);
    }

    let body;
    try {
      body = await request.json();
    } catch (err) {
      return json({ error: "json" }, origin, 400);
    }

    const store = await this.readStore();
    const yearMatch = url.pathname.match(/^\/years\/(2023|2024|2025|2026)$/);
    if (yearMatch && YEARS.has(yearMatch[1])) {
      store.years[yearMatch[1]] = cleanYear(body || {});
      await this.ctx.storage.put("keepsake", store);
      return json(store, origin);
    }

    if (url.pathname === "/ask") {
      store.ask = cleanAsk(body || {});
      await this.ctx.storage.put("keepsake", store);
      return json(store, origin);
    }

    return json({ error: "path" }, origin, 404);
  }
}

export default {
  async fetch(request, env) {
    const stub = env.KEEPSAKE_DO.getByName("shared");
    return stub.fetch(request);
  },
};
