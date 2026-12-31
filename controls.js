"use strict";

const settings = document.getElementById("settings");
const bindButtons = ["bind-soup", "bind-other"].map(id => document.getElementById(id));
const keyLabel = ["Soup", "Not Soup"];
const note = document.getElementById("binding-note");
const defaults = ["A", "D"];
const bindingStore = "soup-inspector.keys";
let keys = defaults.slice();
let listening = null;

try {
  const stored = localStorage.getItem(bindingStore);
  if (/^[A-Z0-9]{2}$/.test(stored) && stored[0] !== stored[1]) keys = stored.split("");
} catch {
  // Private and file-based browsers can disallow storage.
}

function drawControls(message = "") {
  document.querySelectorAll("[data-key]").forEach(cap => {
    cap.textContent = keys[cap.dataset.key];
  });
  document.getElementById("soup").setAttribute("aria-keyshortcuts", keys[0] + " ArrowLeft");
  document.getElementById("other").setAttribute("aria-keyshortcuts", keys[1] + " ArrowRight");
  bindButtons.forEach((button, i) => {
    button.textContent = listening === i ? "Press a key" : keys[i];
    button.setAttribute("aria-label", "Change " + keyLabel[i] + " key, currently " + keys[i]);
    button.setAttribute("aria-pressed", listening === i);
  });
  note.textContent = message;
}

function saveKeys() {
  listening = null;
  try {
    localStorage.setItem(bindingStore, keys.join(""));
    drawControls("Saved on this device.");
  } catch {
    drawControls("Updated for this session.");
  }
}

function openControls() {
  listening = null;
  drawControls();
  settings.showModal();
}

function stampFor(key) {
  if (key === "ArrowLeft" || key.toUpperCase() === keys[0]) return true;
  if (key === "ArrowRight" || key.toUpperCase() === keys[1]) return false;
  return null;
}

bindButtons.forEach((button, i) => {
  button.onclick = () => {
    listening = listening === i ? null : i;
    drawControls(listening === null ? "" : "Press a key for " + keyLabel[i] + ". Esc cancels.");
  };
});

settings.addEventListener("keydown", event => {
  if (listening === null || event.altKey || event.ctrlKey || event.metaKey || event.key === "Tab") return;
  if (event.key === "Escape") {
    event.preventDefault();
    listening = null;
    drawControls();
    return;
  }
  if (event.key === "Enter" || event.key === " ") return;
  event.preventDefault();
  if (event.repeat || event.key === "Shift") return;
  const key = event.key.toUpperCase();
  if (!/^[A-Z0-9]$/.test(key)) return drawControls("Choose A–Z or 0–9.");
  if (keys[1 - listening] === key) {
    return drawControls(key + " already stamps " + keyLabel[1 - listening] + ". Pick another key.");
  }
  keys[listening] = key;
  saveKeys();
});

document.getElementById("reset").onclick = () => {
  keys = defaults.slice();
  saveKeys();
};
document.getElementById("bindings").onclick = openControls;
document.getElementById("pause-keys").onclick = openControls;
document.getElementById("done").onclick = () => settings.close();
drawControls();
