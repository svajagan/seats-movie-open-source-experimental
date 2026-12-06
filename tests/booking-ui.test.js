const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");

// A small DOM fixture runs the actual client with deterministic network responses.
function client(search = "", responses = []) {
  let focused;
  class Element {
    children = [];
    events = {};
    attributes = {};
    classList = { toggle: (name, value) => { this[name] = value; } };
    addEventListener(type, handler) { this.events[type] = handler; }
    setAttribute(key, value) { this.attributes[key] = value; }
    append(child) { this.children.push(child); }
    replaceChildren() { this.children = []; }
    querySelector(selector) {
      assert.equal(selector, ":enabled");
      return this.children.find(button => !button.disabled);
    }
    focus() { focused = this; }
    click() { if (!this.disabled) return this.events.click(); }
  }
  const dom = {};
  for (const [, id] of readFileSync("index.html", "utf8").matchAll(/ id="([^"]+)"/g)) dom[id] = new Element();
  const calls = [];
  const document = {
    getElementById: id => dom[id],
    querySelector: () => null,
    createElement: () => new Element()
  };
  async function fetch(path, options) {
    calls.push([path, options.method, options.body && JSON.parse(options.body)]);
    const [status, payload] = responses.shift() || [503, null];
    return { ok: status < 400, status, json: async () => payload };
  }
  vm.runInNewContext(readFileSync("app.js", "utf8"), {
    document, fetch, location: { search }, URLSearchParams, AbortSignal
  });
  return { ...dom, calls, focused: () => focused };
}

const ready = () => new Promise(resolve => setImmediate(resolve));
const shows = [200, [{ id: "show-1", movie_title: "Demo", theatre_name: "Screen 1",
  price_inr: 275, starts_at: "2026-12-14T10:30:00+05:30" }]];
const inventory = (ids = ["A1", "A2"]) => [200, { show_id: "show-1", seats:
  ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8"].map(id => ({ id, available: ids.includes(id) })) }];
const success = [201, { id: "demo-009", seats: ["A1"], total_price_inr: 275 }];

test("simulation toggles seats, isolates showtimes, confirms and resets without API calls", () => {
  const ui = client();
  const seats = () => ui.seatMap.children;
  assert.equal(seats().length, 48);
  assert.equal(ui.continueBtn.disabled, true);
  seats()[0].click();
  assert.equal(seats()[0].attributes["aria-pressed"], "true");
  assert.equal(ui.totalPrice.textContent, "₹180");
  seats()[0].click();
  assert.equal(ui.totalPrice.textContent, "₹0");
  seats()[0].click();
  ui.continueBtn.click();
  assert.match(ui.apiStatus.textContent, /Simulation complete/);
  assert.equal(seats()[0].disabled, true);
  ui.showtimes.children[1].click();
  seats()[0].click();
  assert.equal(ui.totalPrice.textContent, "₹210");
  ui.showtimes.children[0].click();
  assert.equal(ui.totalPrice.textContent, "₹0");
  assert.equal(seats()[0].disabled, true);
  ui.reset.click();
  assert.equal(seats()[0].disabled, false);
  assert.deepEqual(ui.calls, []);
});

test("arrow keys skip booked seats and the ninth choice leaves the total unchanged", () => {
  const ui = client();
  const buttons = ui.seatMap.children;
  ui.seatMap.events.keydown({ key: "ArrowRight", target: buttons[1], preventDefault() {} });
  assert.equal(ui.focused(), buttons[4]);
  for (const seat of buttons.filter(b => !b.disabled).slice(0, 9)) seat.click();
  assert.match(ui.apiStatus.textContent, /up to eight/);
  assert.equal(ui.totalPrice.textContent, "₹1,440");
  ui.pair.click();
  assert.equal(ui.totalPrice.textContent, "₹360");
  assert.equal(ui.selectedSeats.textContent, "C5, C6");
});

test("the pair finder never spans the aisle", async () => {
  const ui = client("?mode=api", [shows, inventory(["A4", "A5"])]);
  await ready();
  ui.seatMap.children[3].click();
  ui.pair.click();
  assert.match(ui.apiStatus.textContent, /No adjacent pair/);
  assert.equal(ui.selectedSeats.textContent, "A4");
});

test("API mode uses server prices, sends only IDs and refreshes booking inventory", async () => {
  const ui = client("?mode=api", [shows, inventory(), success, inventory(["A2"])]);
  await ready();
  ui.seatMap.children[0].click();
  assert.equal(ui.totalPrice.textContent, "₹275");
  await ui.continueBtn.click();
  assert.deepEqual(ui.calls[2], ["/api/bookings", "POST", { show_id: "show-1", seats: ["A1"] }]);
  assert.match(ui.apiStatus.textContent, /demo-009 confirmed.*₹275/);
  assert.equal(ui.seatMap.children[0].disabled, true);
  assert.equal(ui.continueBtn.disabled, true);
});

test("conflicts display the server error and clear stale selections", async () => {
  const ui = client("?mode=api", [shows, inventory(), [409, { error: { message: "A1 unavailable" } }], inventory([])]);
  await ready();
  ui.seatMap.children[0].click();
  await ui.continueBtn.click();
  assert.equal(ui.apiStatus.textContent, "A1 unavailable");
  assert.equal(ui.totalPrice.textContent, "₹0");
  assert.equal(ui.seatMap.children[0].disabled, true);
});

test("a failed refresh never erases a confirmed booking or leaves stale seats actionable", async () => {
  const ui = client("?mode=api", [shows, inventory(), success, [503, null]]);
  await ready();
  ui.seatMap.children[0].click();
  await ui.continueBtn.click();
  assert.match(ui.apiStatus.textContent, /confirmed.*refresh failed/);
  assert.equal(ui.seatMap.children.length, 0);
  assert.equal(ui.retry.hidden, false);
  assert.equal(ui.continueBtn.disabled, true);
});

test("API failure never falls back to simulated inventory, retry reconnects", async () => {
  const ui = client("?mode=api", [[503, null], shows, inventory()]);
  await ready();
  assert.equal(ui.seatMap.children.length, 0);
  assert.match(ui.apiStatus.textContent, /503/);
  await ui.retry.click();
  assert.equal(ui.seatMap.children.length, 8);
  assert.equal(ui.retry.hidden, true);
});

test("the static price guide matches all simulated showtimes and the pair example", () => {
  const ui = client();
  const guide = readFileSync("index.html", "utf8").split('id="seat-prices"')[1].split("</details>")[0];
  for (const show of ui.showtimes.children) {
    show.click();
    ui.seatMap.children.find(seat => !seat.disabled).click();
    assert.ok(guide.includes(ui.totalPrice.textContent + " at " + show.textContent));
    if (show.textContent === "2:00 pm") {
      ui.pair.click();
      assert.ok(guide.includes("two seats at 2:00 pm total " + ui.totalPrice.textContent));
    }
  }
});
