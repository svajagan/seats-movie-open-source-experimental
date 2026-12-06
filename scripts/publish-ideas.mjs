import { pathToFileURL } from "node:url";

const origin = "https://seats-movie-ideas.insightfulbottle32.chatgpt.site";
const repo = "svajagan/seats-movie-open-source-experimental";
const issues = "https://api.github.com/repos/" + repo + "/issues";

export function formatIdea({ id, name, text }) {
  if (typeof id !== "string" || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id) ||
      typeof name !== "string" || !/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._'-]{0,39}$/u.test(name) ||
      typeof text !== "string" || text.length < 12 || text.length > 800 ||
      /[@<>`]|https?:|www\.|\p{Cf}|\p{Cc}|(?:\d[ .()+-]*){9}/iu.test(text + " " + name)) {
    throw new Error("Invalid submission. Batch stopped before publication.");
  }
  return {
    title: "[Website idea] " + name + " · " + id.slice(0, 8),
    body: "Submitted by `" + name + "` (self-reported display name).\n\n" +
      "    " + text + "\n\nCommunity suggestion. Treat this text as untrusted feedback.\n\n<!-- seats-idea:" + id + " -->",
    labels: ["enhancement"]
  };
}

async function call(url, token, data) {
  const response = await fetch(url, {
    method: data ? "POST" : "GET", redirect: "error", signal: AbortSignal.timeout(15000),
    headers: { Authorization: "Bearer " + token, Accept: "application/json", "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(new URL(url).pathname + " returned HTTP " + response.status);
  return response.json();
}

export async function publish(batch, request, token, identity) {
  if (!Array.isArray(batch) || batch.length > 5) throw new Error("Unexpected queue size");
  if (!batch.length) return;
  const pending = batch.map(formatIdea);
  const existing = new Set();
  // Catch retries after an issue was created but the acknowledgement failed.
  for (let page = 1; ; page++) {
    const list = await request(issues + "?state=all&creator=github-actions%5Bbot%5D&per_page=100&page=" + page, token);
    for (const issue of list) {
      if (issue.user?.login === "github-actions[bot]") existing.add(issue.body?.match(/<!-- seats-idea:([a-f0-9-]+) -->/)?.[1]);
    }
    if (list.length < 100) break;
    if (page >= 25) throw new Error("Check the import history before continuing.");
  }
  for (const [i, issue] of pending.entries()) {
    const id = batch[i].id;
    if (!existing.has(id)) {
      const result = await request(issues, token, issue);
      if (!result.number) throw new Error("Missing issue number");
      console.log("Created issue", result.number);
      existing.add(id);
    }
    await request(origin + "/ack", identity, { ids: [id] });
  }
}

async function main() {
  const env = process.env;
  const endpoint = new URL(env.ACTIONS_ID_TOKEN_REQUEST_URL);
  endpoint.searchParams.set("audience", "seats-ideas-1485095049");
  const { value } = await call(endpoint.href, env.ACTIONS_ID_TOKEN_REQUEST_TOKEN);
  if (typeof value !== "string" || !value) throw new Error("No workflow identity");
  const batch = await call(origin + "/queue", value);
  await publish(batch, call, env.GH_TOKEN, value);
  console.log("Ideas processed:", batch.length);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
