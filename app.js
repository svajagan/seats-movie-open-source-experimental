"use strict";

const byId = id => document.getElementById(id);
const map = byId("seatMap");
const apiBase = document.querySelector('meta[name="booking-api-base"]')?.content.replace(/\/$/, "");
const useApi = apiBase !== undefined || new URLSearchParams(location.search).get("mode") === "api";
const selected = new Set();
const maxSeats = 8;
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
let activeShow;
let busy = false;

// The static simulation is deliberately separate from API inventory. Never use it on API errors.
function previewShows() {
  return ["10:30 am", "2:00 pm", "7:30 pm"].map((time, index) => ({
    time,
    price_inr: [180, 210, 240][index],
    booked: new Set([
      ["A3", "A4", "B7", "C2", "C3", "D5", "D6", "E1", "F7", "F8"],
      ["B2", "B3", "C6", "D1", "D2", "E4", "E5", "F3"],
      ["A7", "A8", "B5", "C2", "C3", "D1", "D6", "E2", "E3", "E7", "F4", "F5"]
    ][index])
  }));
}

function previewMap() {
  return Array.from({ length: 48 }, (_, i) => {
    const id = "ABCDEF"[Math.floor(i / 8)] + (i % 8 + 1);
    return { id, available: !activeShow.booked.has(id) };
  });
}

function statusMessage(message, error = false) {
  byId("apiStatus").textContent = message;
  byId("apiStatus").classList.toggle("error", error);
}

function summary() {
  byId("selectedSeats").textContent = [...selected].sort().join(", ") || "None selected";
  byId("totalPrice").textContent = currency.format(selected.size * (activeShow?.price_inr || 0));
  byId("pair").disabled = busy || !activeShow || !map.children.length;
  byId("continueBtn").disabled = !selected.size || busy || !activeShow;
  for (const button of byId("showtimes").children) button.disabled = busy;
}

function toggleSeat(button) {
  if (busy || button.disabled) return;
  const id = button.textContent;
  if (selected.has(id)) selected.delete(id);
  else if (selected.size === maxSeats) {
    statusMessage("You can select up to eight seats. Deselect one to change your choice.", true);
    return;
  } else selected.add(id);
  button.classList.toggle("selected", selected.has(id));
  button.setAttribute("aria-pressed", String(selected.has(id)));
  summary();
  statusMessage(selected.size
    ? byId("selectedSeats").textContent + " selected · " + byId("totalPrice").textContent + " total"
    : "No seats selected.");
}

// Rank adjacent pairs by distance from the centre of this eight-column auditorium.
byId("pair").addEventListener("click", () => {
  const seats = [...map.children];
  const middleRow = (Math.ceil(seats.length / 8) - 1) / 2;
  let best = null;
  let distance = Infinity;
  for (let i = 0; i < seats.length - 1; i++) {
    if (i % 4 === 3 || seats[i].disabled || seats[i + 1].disabled) continue;
    const score = (Math.floor(i / 8) - middleRow) ** 2 + (i % 8 - 3) ** 2;
    if (score < distance) {
      best = [seats[i], seats[i + 1]];
      distance = score;
    }
  }
  if (!best) {
    statusMessage("No adjacent pair is available. Your selection is unchanged.", true);
    return;
  }
  selected.clear();
  for (const seat of seats) {
    const chosen = best.includes(seat);
    if (chosen) selected.add(seat.textContent);
    seat.classList.toggle("selected", chosen);
    seat.setAttribute("aria-pressed", String(chosen));
  }
  summary();
  statusMessage(byId("selectedSeats").textContent + " selected together · " + byId("totalPrice").textContent + " total");
  best[0].focus();
});

function renderSeats(seats) {
  selected.clear();
  map.replaceChildren();
  for (const { id, available } of seats) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = id;
    button.className = available ? "seat" : "seat occupied";
    button.disabled = !available;
    button.setAttribute("aria-label", "Seat " + id + (available ? "" : ", booked"));
    button.setAttribute("aria-pressed", "false");
    button.tabIndex = -1;
    button.addEventListener("click", () => toggleSeat(button));
    map.append(button);
  }
  const first = map.querySelector(":enabled");
  if (first) first.tabIndex = 0;
  summary();
}

map.addEventListener("focusin", event => {
  for (const seat of map.children) seat.tabIndex = seat === event.target ? 0 : -1;
});

map.addEventListener("keydown", event => {
  const step = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!step || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  const seats = [...map.children];
  const start = seats.indexOf(event.target);
  for (let i = start + step; seats[i]; i += step) {
    if (Math.abs(step) === 1 && Math.floor(i / 8) !== Math.floor(start / 8)) return;
    if (!seats[i].disabled) {
      seats[i].focus();
      return;
    }
  }
});

function displayShow(show) {
  activeShow = show;
  for (const button of byId("showtimes").children) {
    button.setAttribute("aria-pressed", String(button.value === show.time));
  }
  byId("price").textContent = currency.format(show.price_inr) + " per seat · Up to 8 seats";
}

function startPreview() {
  byId("mode").textContent = "Browser simulation";
  byId("reset").hidden = false;
  const shows = previewShows();
  function choose(show) {
    if (activeShow === show) return;
    displayShow(show);
    renderSeats(previewMap());
    statusMessage("Simulated booking only. No payments or real tickets.");
  }
  byId("showtimes").replaceChildren();
  for (const show of shows) {
    const button = document.createElement("button");
    button.textContent = button.value = show.time;
    button.addEventListener("click", () => choose(show));
    byId("showtimes").append(button);
  }
  choose(shows[0]);
}

async function api(path, booking) {
  const response = await fetch((apiBase || "") + path, {
    method: booking ? "POST" : "GET",
    headers: { Accept: "application/json", ...(booking && { "Content-Type": "application/json" }) },
    body: booking ? JSON.stringify(booking) : undefined,
    signal: AbortSignal.timeout(12000),
    cache: "no-store"
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error?.message || "Booking service returned HTTP " + response.status + ".");
  if (!data) throw new Error("Invalid booking service response.");
  return data;
}

async function loadSeats() {
  const data = await api("/api/shows/" + encodeURIComponent(activeShow.id) + "/seats");
  if (data.show_id !== activeShow.id || !Array.isArray(data.seats) ||
      !data.seats.every(seat => typeof seat.id === "string" && typeof seat.available === "boolean")) {
    throw new Error("Invalid seat map.");
  }
  renderSeats(data.seats);
}

function unavailable(message) {
  activeShow = null;
  renderSeats([]);
  byId("retry").hidden = false;
  statusMessage(message, true);
}

async function startApi() {
  byId("mode").textContent = "Rust API demo";
  byId("retry").hidden = true;
  byId("movieTitle").textContent = "Loading show…";
  byId("venue").textContent = "";
  byId("price").textContent = "";
  byId("showDate").textContent = "";
  byId("showtimes").replaceChildren();
  statusMessage("Connecting to the Rust API…");
  try {
    const shows = await api("/api/shows");
    const show = shows[0];
    if (!show?.id || !Number.isSafeInteger(show.price_inr) || show.price_inr < 0) {
      throw new Error("No valid demo show available.");
    }
    byId("movieTitle").textContent = show.movie_title;
    byId("venue").textContent = show.theatre_name;
    byId("showDate").textContent = new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata"
    }).format(new Date(show.starts_at)) + " IST";
    displayShow(show);
    await loadSeats();
    statusMessage("Rust API connected. Demo only. No payments or real tickets.");
  } catch (error) {
    byId("movieTitle").textContent = "Booking API unavailable";
    unavailable(error.message + " Check the same-origin /api connection.");
  }
}

byId("continueBtn").addEventListener("click", async () => {
  if (busy || !selected.size || !activeShow) return;
  const seats = [...selected].sort();
  if (!useApi) {
    const total = byId("totalPrice").textContent;
    for (const id of seats) activeShow.booked.add(id);
    renderSeats(previewMap());
    statusMessage("Simulation complete · " + seats.join(", ") + " · " + total + ". No real tickets issued.");
    byId("reset").focus({ preventScroll: true });
    return;
  }

  busy = true;
  map.inert = true;
  summary();
  statusMessage("Submitting demo booking…");
  let message;
  let confirmed = false;
  try {
    const booking = await api("/api/bookings", { show_id: activeShow.id, seats });
    if (!booking.id || !Array.isArray(booking.seats) || !Number.isSafeInteger(booking.total_price_inr)) {
      throw new Error("Unknown booking outcome. Verify availability before trying again.");
    }
    message = "Demo booking " + booking.id + " confirmed · " + booking.seats.join(", ") + " · " + currency.format(booking.total_price_inr);
    confirmed = true;
  } catch (error) {
    message = error.message;
  }
  try {
    await loadSeats();
    statusMessage(message, !confirmed);
  } catch {
    unavailable(message + " Seat map refresh failed. Reconnect to check availability.");
  } finally {
    busy = false;
    map.inert = false;
    summary();
  }
});

byId("reset").addEventListener("click", () => {
  startPreview();
  statusMessage("All simulated showtimes reset.");
});
byId("retry").addEventListener("click", startApi);
if (useApi) startApi();
else startPreview();
