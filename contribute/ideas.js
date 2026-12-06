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

const submitIdea = document.querySelector("#sendIdea");
const displayName = document.querySelector("#ideaName");
const consent = document.querySelector("#publicConsent");

submitIdea.addEventListener("click", async () => {
  if (submitIdea.disabled) return;
  const name = displayName.value.trim();
  const text = readIdea();
  if (!text) return;
  if (!name || text.length < 12 || !consent.checked) {
    ideaStatus.textContent = "Add a display name, write at least 12 characters and confirm public sharing.";
    (!name ? displayName : text.length < 12 ? ideaText : consent).focus();
    return;
  }
  submitIdea.disabled = displayName.disabled = ideaText.disabled = consent.disabled = true;
  ideaStatus.textContent = "Sending your idea…";
  try {
    const response = await fetch("https://seats-movie-ideas.insightfulbottle32.chatgpt.site/ideas", {
      method: "POST", credentials: "omit", redirect: "error", referrerPolicy: "no-referrer",
      headers: { "Content-Type": "text/plain;charset=UTF-8" }, signal: AbortSignal.timeout(15000),
      body: JSON.stringify({ name, text, consent: true, website: document.querySelector("#website").value })
    });
    const result = await response.json();
    if (response.status !== 202 || !/^[a-f0-9-]{36}$/.test(result.id)) {
      ideaStatus.textContent = result.error || "Submission was not confirmed. Please try again later.";
      return;
    }
    ideaStatus.textContent = "Queued for GitHub. Look for reference " + result.id.slice(0, 8) + " in the issue title after processing.";
    ideaText.value = "";
    displayName.value = "";
    consent.checked = false;
  } catch {
    ideaStatus.textContent = "Could not confirm delivery. Your draft is still here. Check GitHub before retrying.";
  } finally {
    submitIdea.disabled = displayName.disabled = ideaText.disabled = consent.disabled = false;
  }
});
