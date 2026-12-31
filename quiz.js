"use strict";

const QUIZ_LENGTH = 5;
const QUIZ_POINTS = 20;
const BACKUP = [
  { question: "Which soup is usually served chilled?", options: ["Gazpacho", "Chicken noodle", "French onion"], answer: 0 },
  { question: "Which utensil is made for serving soup from a pot?", options: ["Whisk", "Ladle", "Tongs"], answer: 1 },
  { question: "What gives classic red borscht its color?", options: ["Carrots", "Beets", "Potatoes"], answer: 1 },
  { question: "Which topping adds a bread crunch to soup?", options: ["Chives", "Sour cream", "Croutons"], answer: 2 },
  { question: "Which soup often comes with melted cheese on toast?", options: ["French onion", "Miso", "Egg drop"], answer: 0 },
  { question: "What gives miso soup its name?", options: ["A noodle", "A fish", "A fermented paste"], answer: 2 },
  { question: "Which ingredient makes the ribbons in egg drop soup?", options: ["Shredded cheese", "Beaten eggs", "Rice noodles"], answer: 1 },
  { question: "What would you use to purée a chunky soup?", options: ["A blender", "A rolling pin", "A peeler"], answer: 0 },
  { question: "Which soup is filled with thin noodles in broth?", options: ["Tomato bisque", "Corn chowder", "Chicken noodle"], answer: 2 },
  { question: "What does it mean to simmer a soup?", options: ["Bubble gently", "Freeze solid", "Boil vigorously"], answer: 0 },
  { question: "Which ingredient belongs in clam chowder?", options: ["Peaches", "Clams", "Walnuts"], answer: 1 },
  { question: "Which of these is an Italian vegetable soup?", options: ["Minestrone", "Miso", "Gazpacho"], answer: 0 },
];

function buildQuiz(seen) {
  const questions = [];
  const ids = new Set();
  const prompts = new Set();
  const normalize = text => text.trim().toLowerCase().replace(/\s+/g, " ");
  const hasText = value => typeof value === "string" && value.trim().length > 0;

  for (const ad of seen) {
    if (!ad.enabled || ad.placeholder || !hasText(ad.question)) continue;
    const prompt = normalize(ad.question);
    const id = hasText(ad.id) ? normalize(ad.id) : prompt;
    if (ids.has(id) || prompts.has(prompt)) continue;
    if (!Array.isArray(ad.options) || ad.options.length !== 3 ||
        ![0, 1, 2].every(i => hasText(ad.options[i])) || new Set(ad.options.map(normalize)).size !== 3 ||
        ![0, 1, 2].includes(ad.answer)) continue;
    ids.add(id);
    prompts.add(prompt);
    questions.push({ question: ad.question, options: ad.options.slice(), answer: ad.answer, ad: true });
    if (questions.length === QUIZ_LENGTH) return questions;
  }
  for (const item of shuffle(BACKUP)) {
    if (prompts.has(normalize(item.question))) continue;
    questions.push(item);
    if (questions.length === QUIZ_LENGTH) break;
  }
  return questions;
}

function startQuiz(seen, baseScore, onFinish) {
  const questions = buildQuiz(seen);
  const progress = byId("q-progress");
  const next = byId("next-question");
  const answers = byId("answers");
  const feedback = byId("q-feedback");
  let position = 0;
  let score = 0;
  let answered = false;
  progress.replaceChildren(...questions.map(() => document.createElement("span")));

  function drawQuestion() {
    answered = false;
    const item = questions[position];
    byId("q-number").textContent = "Q " + (position + 1) + " / " + questions.length;
    byId("q-score").textContent = (baseScore + score * QUIZ_POINTS) + " pts";
    progress.children[position].className = "current";
    byId("q-source").textContent = item.ad ? "Ad recall" : "Soup trivia";
    byId("q-source").className = item.ad ? "recall" : "";
    byId("question").textContent = item.question;
    answers.replaceChildren();
    item.options.forEach((option, i) => {
      const button = document.createElement("button");
      const key = document.createElement("kbd");
      const label = document.createElement("span");
      key.textContent = i + 1;
      key.setAttribute("aria-hidden", "true");
      button.setAttribute("aria-keyshortcuts", String(i + 1));
      label.textContent = option;
      button.append(key, label);
      button.onclick = () => choose(i);
      answers.append(button);
    });
    feedback.className = "";
    feedback.textContent = "Choose one answer · +20 pts if correct";
    next.hidden = true;
    byId("question").focus({ preventScroll: true });
  }

  function choose(i) {
    if (answered) return;
    answered = true;
    const answer = questions[position].answer;
    const right = i === answer;
    kitchen.play(right ? "correct" : "wrong");
    if (right) score++;
    const mark = progress.children[position];
    mark.className = right ? "hit" : "miss";
    mark.textContent = right ? "✓" : "×";
    for (const button of answers.children) button.disabled = true;
    answers.children[answer].classList.add("right");
    if (!right) answers.children[i].classList.add("wrong");
    feedback.className = right ? "good" : "bad";
    feedback.textContent = right ? "Correct! +20 points" : "Answer " + (answer + 1) + " was correct.";
    byId("q-score").textContent = (baseScore + score * QUIZ_POINTS) + " pts";
    byId("next-label").textContent = position + 1 === questions.length ? "See results" : "Next question";
    next.hidden = false;
    next.focus({ preventScroll: true });
  }

  function onKey(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing || event.repeat) return;
    if (["1", "2", "3"].includes(event.key)) {
      event.preventDefault();
      choose(Number(event.key) - 1);
    }
  }
  next.onclick = () => {
    if (!answered) return;
    position++;
    if (position < questions.length) return drawQuestion();
    document.removeEventListener("keydown", onKey);
    next.onclick = null;
    onFinish(score);
  };
  document.addEventListener("keydown", onKey);
  drawQuestion();
}

function rankFor(total, hard = false) {
  if (hard && total === 400) return "Supreme Soup Justice";
  if (hard && total >= 350) return "Minister of Memos";
  if (total >= 400) return "Lord of the Ladle";
  if (total >= 350) return "Soup-erintendent";
  if (total >= 300) return "Chief Broth Officer";
  if (total >= 200) return "Bisque Detective";
  if (total >= 100) return "Crouton Cadet";
  return "Fork Intern";
}
