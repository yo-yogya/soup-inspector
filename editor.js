"use strict";

const input = id => document.getElementById(id);
const draft = Array.isArray(window.ADS) ? window.ADS.map(ad => ({ ...ad })) : [];
const options = [0, 1, 2].map(i => input("option" + i));
let current = 0;

function slotTitle(ad, index) {
  const title = ad.placeholder ? "Placeholder" : ad.title || ad.id;
  return (index + 1) + ". " + title + (ad.enabled ? "" : " (off)");
}

function preview() {
  const ad = draft[current];
  input("slot").options[current].text = slotTitle(ad, current);
  input("ad-status").textContent = ad.enabled ? "Card preview" : "Disabled · Preview only";
  adBreaks.render(ad, true);
}

function selectSlot(index) {
  current = index;
  const ad = draft[index];
  input("slot").replaceChildren(...draft.map((item, i) => new Option(slotTitle(item, i), i)));
  input("slot").selectedIndex = index;
  input("enabled").checked = !!ad.enabled;
  input("placeholder").checked = !!ad.placeholder;
  for (const key of ["title", "text", "question"]) input(key).value = ad[key] || "";
  input("image").value = (ad.image || "").replace(/^assets\/ads\//, "");
  options.forEach((field, i) => { field.value = ad.options?.[i] || ""; });
  input("answer").value = ad.answer ?? 0;
  preview();
}

function addSlot() {
  let n = draft.length + 1;
  while (draft.some(ad => ad.id === "slot-" + n)) n++;
  draft.push({ id: "slot-" + n, enabled: true, placeholder: true });
  selectSlot(draft.length - 1);
}

input("slot").onchange = () => selectSlot(input("slot").selectedIndex);
input("add").onclick = () => { addSlot(); input("title").focus(); };
input("form").onsubmit = event => event.preventDefault();
input("form").oninput = event => {
  const field = event.target.id;
  if (field === "slot") return;
  const ad = draft[current];
  if (["title", "text", "image"].includes(field)) input("placeholder").checked = false;
  ad.enabled = input("enabled").checked;
  ad.placeholder = input("placeholder").checked;
  ad.title = input("title").value.trim();
  ad.text = input("text").value.trim();
  const file = input("image").value.trim().replace(/^assets\/ads\//, "");
  ad.image = file ? "assets/ads/" + file : "";
  const question = input("question").value.trim();
  if (question || options.some(field => field.value.trim())) {
    ad.question = question;
    ad.options = options.map(field => field.value.trim());
    ad.answer = Number(input("answer").value);
  } else {
    delete ad.question;
    delete ad.options;
    delete ad.answer;
  }
  input("notice").textContent = "Your changes are in this tab. Download the file before leaving.";
  preview();
};

input("export").onclick = () => {
  const invalid = draft.findIndex(ad => !ad.placeholder && (ad.question || ad.options) &&
    (!ad.question || ad.options?.length !== 3 || !ad.options.every(Boolean) || ![0,1,2].includes(ad.answer)));
  if (invalid !== -1) {
    selectSlot(invalid);
    document.querySelector("details").open = true;
    input("notice").textContent = "Complete the question and all three choices, or clear all four fields.";
    input("question").focus();
    return;
  }
  const entries = draft.map(ad => {
    if (!ad.placeholder) return ad;
    const { question, options, answer, ...slot } = ad;
    return slot;
  });
  const instructions = [
    "/* Open edit-ads.html or copy an entry below and give it a unique id.",
    " * Set enabled to true and placeholder to false to show the ad.",
    " * Use a local assets/ads/ image or an empty string for text only.",
    " * Optional quiz answers use 0, 1 or 2. Preview with preview-ads.html. */",
  ];
  const file = instructions.join("\n") + "\nvar ADS = " + JSON.stringify(entries, null, 2) + ";\n";
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([file], { type: "text/javascript;charset=utf-8" }));
  link.download = "ads.js";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  input("notice").textContent = "Replace the ads.js in this phase with your download, then refresh the game.";
};

if (draft.length) selectSlot(0);
else addSlot();
