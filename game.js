"use strict";

const LIVES = 3;
const POINTS = 10;
const COUNTDOWN = 2200;
const BEST_KEY = "soup-inspector.endless-best";
const byId = id => document.getElementById(id);
const pauseDialog = byId("break");
const helpDialog = byId("help");
const endlessRules = {
  title: "Endless challenge",
  soup: "Named soups, anything in broth, gazpacho and borscht all count.",
  other: "Skip dry dishes, sauces, gravy, cereal in milk, drinks and desserts.",
};
let state = "title";
let endless, level, dishes, index, lives, correct, judged, timeLimit;
let deck, deadline, remaining, frame, nextDish;
let best = 0;
try {
  best = Number(localStorage.getItem(BEST_KEY)) || 0;
} catch {
  // Keep a session record when local storage is unavailable.
}

function shuffle(items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function timeFor(round) {
  if (round <= SHIFTS.length) return SHIFTS[round - 1].time;
  // Approach one second per dish without ever running the clock down to zero.
  return 1000 + 2000 / (1 + 0.2 * (round - SHIFTS.length));
}

function seconds(time) {
  return Number((time / 1000).toFixed(2)) + "s";
}

function show(screen) {
  for (const section of document.querySelectorAll("main > section")) {
    section.hidden = section.id !== screen;
  }
}

function hearts(element, count) {
  element.setAttribute("aria-label", count + (count === 1 ? " life" : " lives"));
  element.replaceChildren();
  for (let i = 0; i < LIVES; i++) {
    const heart = document.createElement("span");
    heart.className = i < count ? "heart" : "heart empty";
    element.append(heart);
  }
}

function updateRecord() {
  byId("record").textContent = best ? "Best score · " + best : "Faster every 10 dishes";
}

function startRun(isEndless) {
  adBreaks.resetRun();
  endless = isEndless;
  level = 1;
  lives = LIVES;
  correct = judged = 0;
  deck = [];
  prepareRound();
}

function prepareRound() {
  timeLimit = timeFor(level);
  if (level <= SHIFTS.length) {
    dishes = shuffle(SHIFTS[level - 1].items);
  } else {
    // Deal every dish once per 30, avoiding a repeat across two shuffles.
    if (!deck.length) {
      deck = shuffle(ITEMS);
      if (deck[0] === dishes.at(-1)) [deck[0], deck[1]] = [deck[1], deck[0]];
    }
    dishes = deck.splice(0, 10);
  }
  index = 0;
  if (endless && level > 1) return promote();
  const rules = endless ? endlessRules : SHIFTS[level - 1];
  state = "book";
  byId("chapter").textContent = endless ? "Endless rulebook" : "Rulebook · Shift " + level + " of " + SHIFTS.length;
  byId("chapter-title").textContent = rules.title;
  byId("batch").textContent = endless ? "10 per level" : dishes.length + " dishes";
  byId("speed").textContent = seconds(timeLimit) + (endless ? " to start" : " each");
  hearts(byId("available"), lives);
  byId("yes-rule").textContent = rules.soup;
  byId("no-rule").textContent = rules.other;
  byId("begin-label").textContent = endless ? "Start level 1" : "Start shift " + level;
  byId("back").textContent = level === 1 ? "Main menu" : "End run";
  show("book");
  byId("begin").focus({ preventScroll: true });
}

function promote() {
  state = "advance";
  byId("cleared").textContent = "Level " + (level - 1) + " cleared";
  byId("next-level").textContent = "Level " + level;
  byId("pace").textContent = seconds(timeLimit) + " per dish · " + correct * POINTS + " points";
  byId("hint").textContent = level === 2 ? "Look for broth. Sauce and gravy don’t count."
    : level === 3 ? "Gazpacho and borscht count as soup."
    : "All three menus are in play.";
  hearts(byId("carry"), lives);
  show("advance");
  byId("skip").focus({ preventScroll: true });
  deadline = performance.now() + COUNTDOWN;
  function countdown() {
    const left = Math.max(0, deadline - performance.now());
    byId("countdown").style.transform = "scaleX(" + left / COUNTDOWN + ")";
    if (left === 0) beginRound();
    else frame = requestAnimationFrame(countdown);
  }
  countdown();
}

function beginRound() {
  if (state !== "book" && state !== "advance") return;
  cancelAnimationFrame(frame);
  byId("unit").textContent = endless ? "Level" : "Shift";
  byId("level").textContent = endless ? level : level + "/" + SHIFTS.length;
  byId("checks").replaceChildren(...dishes.map(() => document.createElement("span")));
  show("shift");
  updateScore();
  serve();
}

function updateScore() {
  byId("score").textContent = correct * POINTS;
  hearts(byId("lives"), lives);
}

function serve() {
  const item = dishes[index];
  byId("number").textContent = (index + 1) + " / " + dishes.length;
  byId("checks").children[index].className = "current";
  byId("emoji").textContent = item.emoji;
  byId("name").textContent = item.name;
  byId("verdict").textContent = "Is it soup?";
  byId("verdict").className = "";
  byId("stamp").hidden = true;
  byId("pause").disabled = false;
  byId("shift").classList.remove("judged");
  runClock(timeLimit);
  if (document.hidden) pause();
}

function runClock(duration) {
  state = "playing";
  deadline = performance.now() + duration;
  tick();
}

function tick() {
  const left = Math.max(0, deadline - performance.now());
  byId("fill").style.transform = "scaleX(" + left / timeLimit + ")";
  byId("fill").classList.toggle("urgent", left <= Math.min(1000, timeLimit * .4));
  byId("clock").textContent = (Math.ceil(left / 100) / 10).toFixed(1) + "s";
  if (left === 0) judge(null);
  else frame = requestAnimationFrame(tick);
}

function judge(choice) {
  if (state !== "playing") return;
  state = "feedback";
  cancelAnimationFrame(frame);
  const expired = choice === null || performance.now() >= deadline;
  const answer = dishes[index].isSoup;
  const right = !expired && choice === answer;
  judged++;
  if (right) correct++;
  else lives--;
  updateScore();

  const mark = byId("checks").children[index];
  mark.className = right ? "hit" : "miss";
  mark.textContent = right ? "✓" : "×";
  const stamp = byId("stamp");
  stamp.textContent = right ? "Correct!" : expired ? "Time’s up!" : "Wrong!";
  stamp.className = right ? "good" : "bad";
  stamp.hidden = false;
  byId("verdict").className = stamp.className;
  byId("verdict").textContent = right
    ? "Correct! +" + POINTS + " points"
    : (expired ? "Time’s up" : "Wrong") + " · " + (answer ? "It’s soup" : "It’s not soup") + " · −1 life";
  byId("pause").disabled = true;
  byId("shift").classList.add("judged");

  nextDish = setTimeout(() => {
    if (lives === 0) return finish();
    index++;
    if (index < dishes.length) return serve();
    if (endless || !adBreaks.enabled) return completeRound();
    state = "ad";
    byId("ad-shift").textContent = "Shift " + level + " cleared";
    byId("ad-score").textContent = correct * POINTS + " pts";
    hearts(byId("ad-lives"), lives);
    byId("ad-next").textContent = level === SHIFTS.length ? "Next up · Shift report" : "Next up · Shift " + (level + 1);
    show("commercial");
    adBreaks.play(completeRound);
  }, right ? (endless ? 390 : 520) : 1000);
}

function completeRound() {
  if (!endless && level === SHIFTS.length) return finish();
  level++;
  prepareRound();
}

function finish() {
  state = "result";
  const total = correct * POINTS;
  byId("report").textContent = endless ? "Endless · Level " + level : "Shift " + level + " of " + SHIFTS.length;
  byId("outcome").textContent = lives ? "All shifts passed!" : "Out of lives!";
  byId("outcome").className = lives ? "good" : "bad";
  byId("correct").textContent = correct + " / " + judged;
  byId("points").textContent = total;
  const last = byId("last-value");
  last.className = "";
  last.removeAttribute("role");
  last.removeAttribute("aria-label");
  if (endless) {
    const record = total > best;
    if (record) {
      best = total;
      try { localStorage.setItem(BEST_KEY, String(best)); } catch {}
      updateRecord();
    }
    byId("message").textContent = record ? "New best! You’ve earned the golden ladle." : "The broth waits for no one.";
    byId("last-label").textContent = "Best";
    last.textContent = best;
  } else {
    byId("message").textContent = !lives ? "The ladle has been confiscated."
      : correct === ITEMS.length ? "Flawless. The broth is in good hands." : "You get to keep the ladle.";
    byId("last-label").textContent = "Lives";
    last.className = "hearts";
    last.setAttribute("role", "img");
    hearts(last, lives);
  }
  show("result");
  byId("retry").focus({ preventScroll: true });
}

function pause() {
  if (state !== "playing") return;
  remaining = deadline - performance.now();
  if (remaining <= 0) return judge(null);
  state = "paused";
  cancelAnimationFrame(frame);
  const rules = endless ? endlessRules : SHIFTS[level - 1];
  byId("reminder").textContent = rules.soup + " " + rules.other;
  pauseDialog.showModal();
}

function resume() {
  if (state !== "paused") return;
  pauseDialog.close();
  runClock(remaining);
}

function mainMenu() {
  clearTimeout(nextDish);
  cancelAnimationFrame(frame);
  state = "title";
  pauseDialog.close();
  show("title");
  byId(endless ? "endless" : "start").focus({ preventScroll: true });
}

updateRecord();
byId("start").onclick = () => startRun(false);
byId("endless").onclick = () => startRun(true);
byId("retry").onclick = () => startRun(endless);
byId("begin").onclick = byId("skip").onclick = beginRound;
byId("home").onclick = byId("quit").onclick = byId("back").onclick = mainMenu;
byId("instructions").onclick = () => helpDialog.showModal();
byId("got-it").onclick = () => helpDialog.close();
byId("soup").onclick = () => judge(true);
byId("other").onclick = () => judge(false);
byId("pause").onclick = pause;
byId("resume").onclick = resume;
pauseDialog.oncancel = event => {
  event.preventDefault();
  resume();
};

document.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || event.isComposing) return;
  if (state !== "playing") return;
  const choice = stampFor(event.key);
  if (event.key === "Escape") {
    event.preventDefault();
    pause();
  } else if (choice !== null) {
    event.preventDefault();
    judge(choice);
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});

if (new URLSearchParams(location.search).has("ads")) {
  state = "preview";
  show("commercial");
  adBreaks.preview();
}
