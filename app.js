const API_BASE = document.querySelector('meta[name="booking-api-base"]')?.content?.replace(/\/$/, "") || "";
const map = document.getElementById("seatMap");
const selectedSeats = new Set();
let activeShow = null;
let priceInr = 0;
let bookingInProgress = false;

const byId = (id) => document.getElementById(id);
const apiUrl = (path) => API_BASE + path;

async function api(path, options = {}) {
  const response = await fetch(apiUrl(path), {
    ...options,
    headers: { Accept: "application/json", ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers }
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const error = payload?.error;
    throw new Error(error?.message || "The booking service returned HTTP " + response.status + ".");
  }
  return payload;
}

function showStatus(message, isError = false) {
  byId("apiStatus").textContent = message;
  byId("apiStatus").classList.toggle("error", isError);
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function updateSummary() {
  const seats = [...selectedSeats].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  byId("selectedSeats").textContent = seats.length ? seats.join(", ") : "No seats selected";
  byId("totalPrice").textContent = "₹" + (seats.length * priceInr).toLocaleString("en-IN");
  byId("continueBtn").disabled = !seats.length || bookingInProgress || !activeShow;
}

function renderSeatMap(seats) {
  map.replaceChildren();
  selectedSeats.clear();
  for (const item of seats) {
    const seat = document.createElement("button");
    seat.type = "button";
    seat.className = "seat" + (item.available ? "" : " occupied");
    seat.textContent = item.id;
    seat.disabled = !item.available;
    seat.setAttribute("aria-label", "Seat " + item.id + (item.available ? ", available" : ", booked"));
    seat.setAttribute("aria-pressed", "false");
    seat.addEventListener("click", () => {
      if (selectedSeats.has(item.id)) selectedSeats.delete(item.id);
      else selectedSeats.add(item.id);
      seat.classList.toggle("selected", selectedSeats.has(item.id));
      seat.setAttribute("aria-pressed", String(selectedSeats.has(item.id)));
      updateSummary();
    });
    map.appendChild(seat);
  }
  updateSummary();
}

async function loadSeats() {
  if (!activeShow) return;
  const data = await api("/api/shows/" + encodeURIComponent(activeShow.id) + "/seats");
  renderSeatMap(data.seats);
}

async function loadShows() {
  try {
    const shows = await api("/api/shows");
    if (!Array.isArray(shows) || shows.length === 0) throw new Error("No demo shows are currently configured.");
    activeShow = shows[0];
    priceInr = activeShow.price_inr;
    byId("movieTitle").textContent = activeShow.movie_title;
    byId("theatreName").textContent = activeShow.theatre_name + " · Select seats to see the server price";
    byId("showVenue").textContent = activeShow.theatre_name;
    byId("movieDate").textContent = formatDate(activeShow.starts_at);
    byId("showDate").textContent = formatDate(activeShow.starts_at);
    const date = new Date(activeShow.starts_at);
    byId("showTime").replaceChildren();
    const title = document.createElement("strong");
    title.textContent = Number.isNaN(date.getTime()) ? activeShow.starts_at : new Intl.DateTimeFormat("en-IN", { timeStyle: "short" }).format(date);
    const subtitle = document.createElement("small");
    subtitle.textContent = "₹" + priceInr.toLocaleString("en-IN") + " · API demo";
    byId("showTime").append(title, subtitle);
    await loadSeats();
    showStatus("Connected to the Rust booking API. Availability and prices are server-provided.");
  } catch (error) {
    activeShow = null;
    map.replaceChildren();
    byId("movieTitle").textContent = "Booking API unavailable";
    byId("theatreName").textContent = "The static site needs a Rust API routed at the same origin under /api.";
    byId("showVenue").textContent = "No live show data";
    byId("showTime").textContent = "API offline";
    showStatus(error.message + " GitHub Pages serves the frontend only; deploy the Rust API and configure a same-origin /api proxy.", true);
    updateSummary();
  }
}

byId("continueBtn").addEventListener("click", async () => {
  if (!activeShow || !selectedSeats.size || bookingInProgress) return;
  bookingInProgress = true;
  updateSummary();
  const seats = [...selectedSeats].sort();
  try {
    const booking = await api("/api/bookings", {
      method: "POST",
      body: JSON.stringify({ show_id: activeShow.id, seats })
    });
    const toast = byId("toast");
    toast.textContent = "Demo booking " + booking.id + " confirmed · " + booking.seats.join(", ") + " · ₹" + booking.total_price_inr.toLocaleString("en-IN");
    toast.classList.add("show");
    selectedSeats.clear();
    await loadSeats();
    showStatus("Booking accepted by the Rust API. Demo inventory updated in memory.");
    window.setTimeout(() => toast.classList.remove("show"), 4200);
  } catch (error) {
    showStatus(error.message + " Refreshing seat availability…", true);
    try { await loadSeats(); } catch { /* Keep the original booking error visible. */ }
  } finally {
    bookingInProgress = false;
    updateSummary();
  }
});

loadShows();
