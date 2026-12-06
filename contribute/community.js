"use strict";

const project = "svajagan/seats-movie-open-source-experimental";
const github = "https://github.com/";
async function showCommunity(id, path, toRows, empty) {
  const list = document.getElementById(id);
  try {
    const response = await fetch("https://api.github.com/repos/" + project + path, {
      credentials: "omit", referrerPolicy: "no-referrer", redirect: "error", signal: AbortSignal.timeout(9000)
    });
    if (!response.ok) throw new Error();
    const rows = toRows(await response.json());
    for (const { label, url, count } of rows.slice(0, 5)) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = url;
      link.textContent = label;
      const metric = document.createElement("span");
      metric.textContent = count;
      item.append(link, metric);
      list.append(item);
    }
    if (!rows.length) list.textContent = empty;
  } catch {
    list.textContent = "Live data is unavailable. Use the GitHub link below.";
  }
}

// The local test fixture and offline previews should not need external GitHub requests.
if (location.hostname === "svajagan.github.io") {
  showCommunity("contributors", "/contributors?per_page=100", people => people
    .filter(p => p.type === "User" && /^[a-z0-9-]+$/i.test(p.login) && Number.isInteger(p.contributions))
    .sort((a, b) => b.contributions - a.contributions)
    .map(p => ({ label: p.login, url: github + p.login, count: p.contributions + (p.contributions === 1 ? " commit" : " commits") })),
    "No public contributors yet.");
  showCommunity("credits", "/issues?state=all&labels=enhancement&sort=created&per_page=30", issues =>
    issues.filter(i => !i.pull_request && Number.isInteger(i.number)).flatMap(issue => {
      const bot = issue.user?.login === "github-actions[bot]";
      const name = bot ? issue.title.match(/^\[Website idea\] (.+) · [a-f0-9]{8}$/u)?.[1]
        : issue.user?.type === "User" ? issue.user.login : null;
      if (!name) return [];
      return [{ label: name, url: github + project + "/issues/" + issue.number, count: "Idea #" + issue.number }];
    }), "Published ideas will appear here.");
}
