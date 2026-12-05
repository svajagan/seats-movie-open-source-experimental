const map = document.getElementById("seatMap");
const selectedSeats = new Set();
const occupied = new Set(["A3","A4","B6","C2","C7","D4","E5","F1","F8"]);
const rows = ["A","B","C","D","E","F"];
const priceByTime = {"10:30 AM":180,"1:45 PM":220,"6:15 PM":250};
let selectedTime = "10:30 AM";

rows.forEach((row, rowIndex) => {
  for (let col = 1; col <= 8; col++) {
    const id = row + col;
    const seat = document.createElement("button");
    seat.type = "button";
    seat.className = "seat" + (occupied.has(id) ? " occupied" : "");
    seat.textContent = id;
    seat.setAttribute("aria-label", "Seat " + id + (occupied.has(id) ? ", occupied" : ""));
    seat.disabled = occupied.has(id);
    seat.setAttribute("aria-pressed", "false");
    seat.addEventListener("click", () => {
      if (selectedSeats.has(id)) selectedSeats.delete(id);
      else selectedSeats.add(id);
      seat.classList.toggle("selected", selectedSeats.has(id));
      seat.setAttribute("aria-pressed", String(selectedSeats.has(id)));
      updateSummary();
    });
    map.appendChild(seat);
  }
});

document.querySelectorAll(".time").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector(".time.active")?.classList.remove("active");
    button.classList.add("active");
    selectedTime = button.dataset.time;
    updateSummary();
  });
});

function updateSummary() {
  const seats = [...selectedSeats].sort();
  document.getElementById("selectedSeats").textContent = seats.length ? seats.join(", ") : "No seats selected";
  document.getElementById("totalPrice").textContent = "₹" + (seats.length * priceByTime[selectedTime]).toLocaleString("en-IN");
  document.getElementById("continueBtn").disabled = seats.length === 0;
}

document.getElementById("continueBtn").addEventListener("click", () => {
  const seats = [...selectedSeats].sort().join(", ");
  const toast = document.getElementById("toast");
  toast.textContent = "Demo selection: " + seats + " · " + selectedTime + ". No ticket was booked.";
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 3600);
});
