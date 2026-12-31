"use strict";

const LIVES = 3;
const POINTS = 10;
const COUNTDOWN = 2200;
const MEMO_AFTER = 5;
const RECORD_KEYS = {
  endless: "soup-inspector.endless-best-with-quiz",
  hard: "soup-inspector.hard-best-with-quiz",
};
const byId = id => document.getElementById(id);
const pauseDialog = byId("break");
const helpDialog = byId("help");
const endlessRules = {
  title: "Endless challenge",
  soup: "Named soups, anything in broth, gazpacho and borscht all count.",
  other: "Skip dry dishes, sauces, gravy, cereal in milk, drinks and desserts.",
};
let state = "title";
let mode, level, dishes, index, lives, correct, judged, timeLimit, memo;
let deck, deadline, remaining, frame, nextDish;
const best = { endless: 0, hard: 0 };
for (const key of Object.keys(RECORD_KEYS)) {
  try {
    best[key] = Number(localStorage.getItem(RECORD_KEYS[key])) || 0;
  } catch {}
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
  if (round <= SHIFTS.length) {
    const normal = SHIFTS[round - 1].time;
    return mode === "hard" ? Math.round(normal * 0.6) : normal;
  }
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

function updateMenu() {
  const hard = byId("hard-toggle").getAttribute("aria-checked") === "true";
  byId("switch-word").textContent = hard ? "On" : "Off";
  byId("start-title").textContent = hard ? "Start hard mode" : "Classic shifts";
  byId("start-detail").textContent = hard ? "3 shifts · Memo after dish 5" : "3 shifts · 30 dishes · Final quiz";
  byId("hard-detail").textContent = best.hard ? "40% less time · Best " + best.hard : "40% less time · New rules";
  byId("record").textContent = best.endless ? "Best score · " + best.endless : "Faster every 10 dishes";
}

function startRun(selectedMode) {
  adBreaks.resetRun();
  mode = selectedMode;
  level = 1;
  lives = LIVES;
  correct = judged = 0;
  deck = [];
  prepareRound();
}

function dealHard(shift, extra, change) {
  const pool = shuffle(shift.items.concat(extra));
  const affected = pool.filter(item => item.tag === change.tag);
  const others = pool.filter(item => item.tag !== change.tag);
  const same = others.filter(item => item.isSoup === affected[0].isSoup);
  const opposite = others.filter(item => item.isSoup !== affected[0].isSoup);

  const before = shuffle([affected[0], same[0], same[1], opposite[0], opposite[1]]);
  const after = shuffle([affected[1], affected[2], same[2], same[3], opposite[2]]);
  return before.concat(after);
}

function memoActive() {
  return memo !== null && index >= MEMO_AFTER;
}

function currentRules() {
  if (mode === "endless") return endlessRules;
  if (memoActive()) return memo;
  return SHIFTS[level - 1];
}

function prepareRound() {
  timeLimit = timeFor(level);
  memo = null;
  index = 0;
  if (mode === "hard") {
    const { extra, memos } = HARD_SHIFTS[level - 1];
    memo = memos[Math.floor(Math.random() * memos.length)];
    dishes = dealHard(SHIFTS[level - 1], extra, memo);
  } else if (level <= SHIFTS.length) {
    dishes = shuffle(SHIFTS[level - 1].items);
  } else {
    if (!deck.length) {
      deck = shuffle(ITEMS);
      if (deck[0] === dishes.at(-1)) [deck[0], deck[1]] = [deck[1], deck[0]];
    }
    dishes = deck.splice(0, 10);
  }
  const endless = mode === "endless";
  if (endless && level > 1) return promote();
  const rules = currentRules();
  state = "book";
  const chapter = memo ? "Hard mode" : "Rulebook";
  byId("chapter").textContent = endless ? "Endless rulebook" : chapter + " · Shift " + level + " of " + SHIFTS.length;
  byId("chapter-title").textContent = rules.title;
  byId("memo-warning").hidden = !memo;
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
  kitchen.play("clear");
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
  const endless = mode === "endless";
  byId("unit").textContent = endless ? "Level" : "Shift";
  byId("level").textContent = endless ? level : level + "/" + SHIFTS.length;
  byId("checks").replaceChildren(...dishes.map(() => document.createElement("span")));
  byId("desk-rule").hidden = !memo;
  byId("desk-rule").textContent = memo ? "Hard mode · Memo after dish 5" : "";
  byId("desk-rule").classList.remove("active");
  show("shift");
  updateScore();
  serve();
}

function showMemo() {
  state = "memo";
  kitchen.play("memo");
  byId("memo-number").textContent = "Shift " + level + " · Dishes 6–10";
  byId("memo-title").textContent = memo.notice;
  byId("memo-soup").textContent = memo.soup;
  byId("memo-other").textContent = memo.other;
  show("memo");
  byId("accept-memo").focus({ preventScroll: true });
}

function acceptMemo() {
  if (state !== "memo" || document.hidden) return;
  byId("desk-rule").textContent = memo.notice;
  byId("desk-rule").classList.add("active");
  show("shift");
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
  drawDish(item);
  byId("fill").classList.remove("urgent");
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
  if (left > 0 && left <= Math.min(1000, timeLimit * .4) && !byId("fill").classList.contains("urgent")) {
    byId("fill").classList.add("urgent");
    kitchen.play("warning");
  }
  byId("clock").textContent = (Math.ceil(left / 100) / 10).toFixed(1) + "s";
  if (left === 0) judge(null);
  else frame = requestAnimationFrame(tick);
}

function judge(choice) {
  if (state !== "playing") return;
  state = "feedback";
  cancelAnimationFrame(frame);
  const expired = choice === null || performance.now() >= deadline;
  const item = dishes[index];
  const changed = memoActive() && item.tag === memo.tag;
  const answer = changed ? !item.isSoup : item.isSoup;
  const right = !expired && choice === answer;
  kitchen.play(expired ? "timeout" : right ? "correct" : "wrong");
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
    : (changed ? "Memo" : expired ? "Time’s up" : "Wrong") + " · " + (answer ? "It’s soup" : "It’s not soup") + " · −1 life";
  byId("pause").disabled = true;
  byId("shift").classList.add("judged");

  nextDish = setTimeout(() => {
    if (lives === 0) return finish();
    index++;
    if (memo && index === MEMO_AFTER) return showMemo();
    if (index < dishes.length) return serve();
    if (mode === "endless" || !adBreaks.enabled) return completeRound();
    state = "ad";
    kitchen.play("clear");
    byId("ad-shift").textContent = "Shift " + level + " cleared";
    byId("ad-score").textContent = correct * POINTS + " pts";
    hearts(byId("ad-lives"), lives);
    byId("ad-next").textContent = level === SHIFTS.length ? "Next up · Final quiz" : "Next up · Shift " + (level + 1);
    show("commercial");
    adBreaks.play(completeRound);
  }, right ? (mode === "endless" ? 390 : 520) : 1000);
}

function completeRound() {
  if (mode !== "endless" && level === SHIFTS.length) return finish();
  level++;
  prepareRound();
}

function finish() {
  state = "quiz";
  show("quiz");
  startQuiz(adBreaks.seen, correct * POINTS, finalScore);
}

function finalScore(quizCorrect) {
  state = "result";
  kitchen.play("score");
  const total = correct * POINTS + quizCorrect * QUIZ_POINTS;
  const hard = mode === "hard";
  byId("rank").textContent = rankFor(total, hard);
  const label = hard ? "Hard mode" : "Classic";
  byId("outcome").textContent = mode === "endless" ? "Endless · Level " + level + " · Out of lives"
    : label + (lives ? " · All three shifts passed!" : " · Out of lives in shift " + level);
  byId("correct").textContent = correct + " / " + judged;
  byId("stamp-points").textContent = correct * POINTS;
  byId("quiz-correct").textContent = quizCorrect + " / " + QUIZ_LENGTH;
  byId("quiz-points").textContent = "+" + quizCorrect * QUIZ_POINTS;
  byId("points").textContent = total;
  byId("best").hidden = !RECORD_KEYS[mode];
  if (RECORD_KEYS[mode]) {
    const record = total > best[mode];
    if (record) {
      best[mode] = total;
      try { localStorage.setItem(RECORD_KEYS[mode], String(total)); } catch {}
      updateMenu();
    }
    byId("best").textContent = (record ? "New best" : "Personal best") + " · " + best[mode] + " pts";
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
  const rules = currentRules();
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
  byId(mode === "endless" ? "endless" : "start").focus({ preventScroll: true });
}

const hardToggle = byId("hard-toggle");
hardToggle.onclick = () => {
  hardToggle.setAttribute("aria-checked", hardToggle.getAttribute("aria-checked") !== "true");
  updateMenu();
};
updateMenu();
byId("start").onclick = () => startRun(hardToggle.getAttribute("aria-checked") === "true" ? "hard" : "classic");
byId("endless").onclick = () => startRun("endless");
byId("retry").onclick = () => startRun(mode);
byId("accept-memo").onclick = acceptMemo;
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
