"use strict";

const ideaText = document.querySelector("#ideaText");
const ideaStatus = document.querySelector("#ideaStatus");
const shareIdea = document.querySelector("#shareIdea");
document.querySelector("#ideaEditor").hidden = false;
shareIdea.hidden = typeof navigator.share !== "function";

function readIdea() {
  const text = ideaText.value.trim();
  ideaStatus.textContent = text ? "" : "Write an idea first.";
  if (!text) ideaText.focus();
  return text;
}

shareIdea.addEventListener("click", async () => {
  const text = readIdea();
  if (!text) return;
  try {
    await navigator.share({ title: "Seats Movie idea", text: "Seats Movie idea\n\n" + text });
  } catch (error) {
    if (error.name !== "AbortError") ideaStatus.textContent = "Sharing is unavailable. Copy your idea instead.";
  }
});

document.querySelector("#copyIdea").addEventListener("click", async () => {
  const text = readIdea();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    ideaStatus.textContent = "Idea copied. Paste it into the message you want to send.";
  } catch {
    ideaText.focus();
    ideaText.select();
    ideaStatus.textContent = "Text selected. Use your device’s Copy command.";
  }
});
