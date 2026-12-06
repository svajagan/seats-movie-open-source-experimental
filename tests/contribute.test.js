const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const { readFileSync } = require("node:fs");

function board(clipboard) {
  const element = (textContent = "") => ({
    textContent,
    setAttribute(name, value) { this[name] = value; },
    addEventListener(type, listener) { this[type] = listener; }
  });
  const filters = ["All", "Rust", "Docs"].map(element);
  const cards = ["Rust", "Docs"].map((area, index) => {
    const nodes = {
      button: element(), h3: element(area + " task"), "h3 + p": element(area + " criteria"),
      a: { href: "https://github.com/svajagan/seats-movie-open-source-experimental/issues/" + (index ? 10 : 8) }
    };
    return { dataset: { area }, querySelector: key => nodes[key], button: nodes.button };
  });
  const nodes = {
    "#filters": { children: filters }, "#result": element(), "#copy": element(), "#close": element(),
    "#briefTitle": element(), "#copied": element(),
    "#prompt": { focus() {}, select() { this.selected = true; } },
    dialog: { showModal() { this.open = true; }, close() { this.open = false; } }
  };
  vm.runInNewContext(readFileSync("contribute/tasks.js", "utf8"), {
    document: { querySelector: key => nodes[key], querySelectorAll: () => cards },
    navigator: { clipboard }
  });
  return { filters, cards, nodes };
}

test("filters announce results and restore all tasks", () => {
  const { filters, cards, nodes } = board();
  filters[1].click();
  assert.equal(filters[1]["aria-pressed"], "true");
  assert.equal(nodes["#result"].textContent, "1 task");
  assert.equal(cards[1].hidden, true);
  filters[0].click();
  assert.equal(nodes["#result"].textContent, "2 tasks");
  assert.equal(cards[1].hidden, false);
});

test("brief copies only on request and uses the chosen issue and criteria", async () => {
  let copied;
  const { cards, nodes } = board({ writeText: value => { copied = value; } });
  cards[1].button.click();
  assert.equal(nodes.dialog.open, true);
  assert.equal(copied, undefined);
  await nodes["#copy"].click();
  assert.match(copied, /issues\/10/);
  assert.match(copied, /Docs criteria/);
  assert.match(copied, /human diff review/);
  nodes["#close"].click();
  assert.equal(nodes.dialog.open, false);
});

test("missing clipboard API leaves the brief selected for manual copy", async () => {
  const { cards, nodes } = board();
  cards[0].button.click();
  await nodes["#copy"].click();
  assert.equal(nodes["#prompt"].selected, true);
  assert.match(nodes["#copied"].textContent, /Text selected/);
});

function editor(navigator = {}, fetch = null) {
  const nodes = {};
  for (const id of ["ideaName", "sendIdea", "publicConsent", "website", "ideaEditor", "ideaText", "ideaStatus", "shareIdea", "copyIdea"]) {
    nodes[id] = {
      value: "", hidden: true,
      addEventListener(type, listener) { this[type] = listener; },
      focus() { this.focused = true; },
      select() { this.selected = true; }
    };
  }
  vm.runInNewContext(readFileSync("contribute/ideas.js", "utf8"), {
    document: { querySelector: key => nodes[key.slice(1)] }, navigator, fetch, AbortSignal
  });
  return nodes;
}

test("idea drafts work without GitHub, clipboard permissions or a sharing API", async () => {
  const ui = editor();
  assert.equal(ui.ideaEditor.hidden, false);
  assert.equal(ui.shareIdea.hidden, true);
  await ui.copyIdea.click();
  assert.equal(ui.ideaText.focused, true);
  ui.ideaText.value = "Make a high contrast seat map.";
  await ui.copyIdea.click();
  assert.equal(ui.ideaText.selected, true);
  assert.match(ui.ideaStatus.textContent, /Text selected/);
});

test("sharing is user-initiated and cancelling preserves the draft", async () => {
  let shared;
  const ui = editor({ share: data => {
    shared = data.text;
    throw new DOMException("Cancelled", "AbortError");
  } });
  ui.ideaText.value = "Add Tamil labels";
  assert.equal(shared, undefined);
  assert.equal(ui.shareIdea.hidden, false);
  await ui.shareIdea.click();
  assert.match(shared, /Add Tamil labels/);
  assert.equal(ui.ideaText.value, "Add Tamil labels");
  assert.equal(ui.ideaStatus.textContent, "");
});

test("public credit requires explicit consent, and only a receipt clears the draft", async () => {
  let calls = 0;
  const ui = editor({}, async (url, opts) => {
    calls++;
    assert.equal(url, "https://seats-movie-ideas.insightfulbottle32.chatgpt.site/ideas");
    assert.equal(opts.credentials, "omit");
    assert.equal(JSON.parse(opts.body).name, "Maya");
    return calls === 1 ? Response.json({ error: "Please retry later" }, {status:429}) :
      Response.json({id: "12345678-abcd-1234-1234-123456789012"}, {status:202});
  });
  ui.ideaName.value = "Maya";
  ui.ideaText.value = "Add a family seat filter";
  await ui.sendIdea.click();
  assert.equal(calls,0);
  ui.publicConsent.checked = true;
  await ui.sendIdea.click();
  assert.equal(ui.ideaText.value,"Add a family seat filter");
  await ui.sendIdea.click();
  assert.equal(ui.ideaText.value,"");
  assert.match(ui.ideaStatus.textContent,/Queued.*12345678/);
  assert.equal(ui.publicConsent.checked,false);
});
