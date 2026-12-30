"use strict";

const ITEM_TIME = 4000;
const LIVES = 3;
const POINTS = 10;
const byId = id => document.getElementById(id);
const screens = ["title", "shift", "result"];
const pauseDialog = byId("break");
const helpDialog = byId("help");

let state = "title";
let dishes, index, lives, correct;
let deadline, remaining, frame, nextDish;

function shuffle(items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function show(screen) {
  for (const id of screens) byId(id).hidden = id !== screen;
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

function startShift() {
  dishes = shuffle(ITEMS);
  lives = LIVES;
  correct = index = 0;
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
  byId("emoji").textContent = item.emoji;
  byId("name").textContent = item.name;
  byId("verdict").textContent = "Is it soup?";
  byId("verdict").className = "";
  byId("stamp").hidden = true;
  byId("pause").disabled = false;
  byId("shift").classList.remove("judged");
  runClock(ITEM_TIME);
  if (document.hidden) pause();
}

function runClock(duration) {
  state = "playing";
  deadline = performance.now() + duration;
  tick();
}

function tick() {
  const left = Math.max(0, deadline - performance.now());
  byId("fill").style.transform = "scaleX(" + left / ITEM_TIME + ")";
  byId("fill").classList.toggle("urgent", left <= 1000);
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
  if (right) correct++;
  else lives--;
  updateScore();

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
    index++;
    if (lives === 0 || index === dishes.length) finish();
    else serve();
  }, right ? 540 : 1100);
}

function finish() {
  state = "result";
  byId("outcome").textContent = lives ? "Shift passed!" : "Out of lives!";
  byId("outcome").className = lives ? "good" : "bad";
  byId("message").textContent = !lives ? "The ladle has been confiscated."
    : correct === dishes.length ? "Flawless. The broth is in good hands." : "You get to keep the ladle.";
  byId("correct").textContent = correct + " / " + index;
  byId("points").textContent = correct * POINTS;
  hearts(byId("left"), lives);
  show("result");
  byId("retry").focus({ preventScroll: true });
}

function pause() {
  if (state !== "playing") return;
  remaining = deadline - performance.now();
  if (remaining <= 0) return judge(null);
  state = "paused";
  cancelAnimationFrame(frame);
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
  byId("start").focus({ preventScroll: true });
}

byId("count").textContent = ITEMS.length;
byId("seconds").textContent = ITEM_TIME / 1000;
hearts(document.querySelector(".brief .hearts"), LIVES);
byId("start").onclick = byId("retry").onclick = startShift;
byId("home").onclick = byId("quit").onclick = mainMenu;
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
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
  if (state !== "playing") return;
  if (event.key === "Escape") {
    event.preventDefault();
    pause();
  } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    judge(event.key === "ArrowLeft");
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
