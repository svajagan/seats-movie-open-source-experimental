import { test } from "node:test";
import assert from "node:assert/strict";
import { formatIdea, publish } from "../scripts/publish-ideas.mjs";

const idea = { id: "13fef89c-243e-497e-b17c-330408edce96", name: "Maya", text: "Add a filter for wheelchair spaces." };
test("the credited idea is plain text and does not claim a verified identity", () => {
  const issue = formatIdea(idea);
  assert.match(issue.title, /Maya/);
  assert.match(issue.body, /self-reported/);
  assert.ok(issue.body.includes("    " + idea.text));
  for (const edit of [{name:"@owner"}, {text:"Visit https://evil.test"}, {text:"Test\n@maintainers"}, {id:"../../issues"}]) {
    assert.throws(() => formatIdea({...idea,...edit}));
  }
});
test("import uses separate credentials and acknowledges only after publication", async () => {
  const recorded = [];
  const request = async (url, token, data) => {
    assert.equal(token, url.startsWith("https://api.github.com/") ? "github" : "identity");
    if (!data) return recorded;
    if (url.endsWith("/ack")) {
      assert.equal(recorded.length, 1);
      assert.deepEqual(data.ids, [idea.id]);
      return {};
    }
    recorded.push({ ...data, user: { login: "github-actions[bot]" } });
    return { number: 42 };
  };
  await publish([idea],request,"github","identity");
  await publish([idea],request,"github","identity");
  assert.equal(recorded.length,1);
});
test("failure to publish leaves an idea in the queue", async () => {
  let acknowledged = false;
  await assert.rejects(publish([idea], async (url, token, data) => {
    if (!data) return [];
    if (url.endsWith("/ack")) acknowledged = true;
    throw new Error("unavailable");
  }),/unavailable/);
  assert.equal(acknowledged,false);
});
