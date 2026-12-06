// Non-writing integration checks. Never send a user's data or create a test issue.
import assert from "node:assert/strict";
const base = "https://seats-movie-ideas.insightfulbottle32.chatgpt.site";
const origin = "https://svajagan.github.io";
for (const [path, status] of [["/health", 200], ["/ideas", 400], ["/queue", 401]]) {
  const response = await fetch(base + path, {
    redirect: "manual", headers: { Origin: origin, "Content-Type": "text/plain;charset=UTF-8" },
    signal: AbortSignal.timeout(15000),
    ...path === "/ideas" ? { method: "POST", body: "{}" } : {}
  });
  console.log(path, response.status);
  assert.equal(response.status, status);
  assert.equal(response.headers.get("access-control-allow-origin"), origin);
  const body = await response.json();
  if (path === "/health") assert.equal(body.ok, true);
  else assert.ok(body.error);
}
