const origin = "https://svajagan.github.io";
const project = "svajagan/seats-movie-open-source-experimental";
const issuer = "https://token.actions.githubusercontent.com";
const audience = "seats-ideas-1485095049";
const queueKey = "pending-v1.json";
const encoder = new TextEncoder();
const headers = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex",
  "Referrer-Policy": "no-referrer"
};

const json = (data, status = 200) => Response.json(data, { status, headers });
const fail = (error, status) => json({ error }, status);
function decode(part) {
  const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")), c => c.charCodeAt(0));
}

// Verify short-lived Actions identity against GitHub's keys, never a URL from the caller.
export async function trusted(token, getKeys = (url, options) => globalThis.fetch(url, options), report = () => {}) {
  let stage = "claims";
  const refuse = reason => {
    report(reason);
    return false;
  };
  try {
    if (!token || token.length > 12000) return refuse("missing");
    const parts = token.split(".");
    if (parts.length !== 3) return refuse("format");
    const [header, claims] = parts.slice(0, 2).map(p => JSON.parse(new TextDecoder().decode(decode(p))));
    const now = Date.now() / 1000;
    if (header.alg !== "RS256" || typeof header.kid !== "string") return refuse("algorithm");
    if (claims.iss !== issuer) return refuse("issuer");
    if (claims.aud !== audience) return refuse("audience");
    if (String(claims.repository_id) !== "1485095049" || claims.repository !== project) return refuse("repository");
    if (claims.ref !== "refs/heads/main" ||
        claims.workflow_ref !== project + "/.github/workflows/ideas.yml@refs/heads/main" ||
        !["schedule", "workflow_dispatch", "push"].includes(claims.event_name)) return refuse("workflow");
    if (!Number.isFinite(claims.exp) || !Number.isFinite(claims.nbf) ||
        claims.exp <= now || claims.exp > now + 900 || claims.nbf > now + 15) return refuse("lifetime");
    stage = "keys";
    const response = await getKeys(issuer + "/.well-known/jwks", {
      redirect: "manual", headers: { "User-Agent": "Seats-Movie-Ideas", Accept: "application/json" }
    });
    if (!response.ok) return refuse("JWKS " + response.status);
    stage = "decode";
    const jwk = (await response.json()).keys.find(k => k.kid === header.kid && k.kty === "RSA");
    if (!jwk) return refuse("no matching key");
    stage = "verify";
    const key = await crypto.subtle.importKey("jwk", { kty: "RSA", e: jwk.e, n: jwk.n, alg: "RS256" },
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    return await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, decode(parts[2]), encoder.encode(parts[0] + "." + parts[1])) || refuse("signature");
  } catch { return refuse(stage); }
}

async function readBody(request) {
  if (!request.body || Number(request.headers.get("content-length")) > 4096) return null;
  const reader = request.body.getReader();
  const bytes = new Uint8Array(4096);
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value.length + size > bytes.length) { await reader.cancel(); return null; }
      bytes.set(value, size);
      size += value.length;
    }
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, size)));
  } catch { return null; }
}

const clean = value => typeof value === "string" ? value.normalize("NFKC").trim().replace(/\s+/gu, " ") : "";
async function digest(value) {
  const bytes = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
}

async function read(bucket) {
  const file = await bucket.get(queueKey);
  return { etag: file?.etag, data: file ? await file.json() : { pending: [], recent: [], salt: crypto.randomUUID() } };
}

// Conditional writes prevent two simultaneous requests from overwriting one another.
async function update(bucket, apply) {
  for (let i = 0; i < 4; i++) {
    const { etag, data } = await read(bucket);
    const result = await apply(data);
    if (!result.ok) return result;
    const onlyIf = new Headers(etag ? { "If-Match": '"' + etag + '"' } : { "If-None-Match": "*" });
    if (await bucket.put(queueKey, JSON.stringify(data), { onlyIf })) return result;
  }
  return fail("Service busy. Please retry shortly.", 503);
}

async function receive(request, bucket) {
  if (request.headers.get("Origin") !== origin) return fail("Invalid origin.", 403);
  const input = await readBody(request);
  const name = clean(input?.name);
  const text = clean(input?.text);
  if (!input || input.website || input.consent !== true ||
      !/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._'-]{0,39}$/u.test(name) ||
      text.length < 12 || text.length > 800 || !/\p{L}/u.test(text) ||
      /[@<>`]|https?:|www\.|\p{Cf}|\p{Cc}|(?:\d[ .()+-]*){9}/iu.test(text + " " + name)) {
    return fail("Use a display name and 12–800 characters of plain text. Leave out links, contact details and markup. Confirm public sharing.", 400);
  }
  const now = Date.now();
  const hash = await digest(text.toLowerCase());
  return update(bucket, async data => {
    data.recent = data.recent.filter(item => item.time > now - 86400000);
    const ip = request.headers.get("CF-Connecting-IP");
    const tag = ip ? await digest(data.salt + ip + Math.floor(now / 86400000)) : null;
    if (data.recent.some(item => item.hash === hash) || data.pending.some(item => item.hash === hash)) {
      return fail("That idea is already in the queue or was recently submitted.", 409);
    }
    if (data.pending.length >= 40 || data.recent.length >= 20 ||
        (tag && data.recent.some(item => item.tag === tag && item.time > now - 600000))) {
      return fail("Submission limit reached. Try again later.", 429);
    }
    const id = crypto.randomUUID();
    data.pending.push({ id, name, text, hash });
    data.recent.push({ time: now, hash, tag });
    return json({ id }, 202);
  });
}

async function handle(request, env) {
  const path = new URL(request.url).pathname;
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (path === "/" && request.method === "GET") {
    return Response.redirect(origin + "/seats-movie-open-source-experimental/contribute/#ideas", 302);
  }
  if (!env.BUCKET) return fail("Storage unavailable.", 503);
  if (path === "/health" && request.method === "GET") {
    await env.BUCKET.head(queueKey);
    return json({ ok: true });
  }
  if (path === "/ideas" && request.method === "POST") return receive(request, env.BUCKET);
  if (path !== "/queue" && path !== "/ack") return fail("Not found.", 404);
  const token = request.headers.get("Authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return fail("Unauthorized.", 401);
  let rejected;
  if (!await trusted(token, undefined, reason => { rejected = reason; })) {
    console.error("Workflow authorization failure", rejected);
    if (rejected === "keys") return fail("Identity provider unavailable.", 503);
    if (rejected === "decode" || rejected.startsWith("JWKS ")) return fail("Invalid identity provider response.", 502);
    if (rejected === "verify") return fail("Signature verification unavailable.", 500);
    return fail("Forbidden.", 403);
  }
  if (path === "/queue" && request.method === "GET") {
    const { data } = await read(env.BUCKET);
    return json(data.pending.slice(0, 5).map(({ id, name, text }) => ({ id, name, text })));
  }
  if (path === "/ack" && request.method === "POST") {
    const input = await readBody(request);
    if (!Array.isArray(input?.ids) || input.ids.length > 5) return fail("Invalid IDs.", 400);
    return update(env.BUCKET, data => {
      data.pending = data.pending.filter(item => !input.ids.includes(item.id));
      return json({ ok: true });
    });
  }
  return fail("Unsupported method.", 405);
}

export default {
  async fetch(request, env) {
    try { return await handle(request, env); }
    catch { return fail("Service temporarily unavailable. Please retry.", 503); }
  }
};
