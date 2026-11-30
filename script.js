// The quiz runs entirely in the browser. No answers are sent or stored.
const STATEMENTS = [
  { axis: 0, dir: 1, label: "Recall · Review", text: "I remember lessons best when I test myself with flashcards and practice quizzes rather than just re-reading notes." },
  { axis: 1, dir: 1, label: "Study guidance", text: "When I get stuck on a tough topic, I want an AI tutor to guide me step by step with hints." },
  { axis: 2, dir: 1, label: "Multimedia · Text", text: "Audio summaries, visual diagrams, and gamified streaks keep me much more focused than plain text pages." },
  { axis: 3, dir: 1, label: "Free-first · Power features", text: "Having a generous free plan without strict paywalls is one of my top priorities when picking a study app." },
  { axis: 0, dir: -1, label: "Recall · Review", text: "Before answering practice questions, I prefer reading clean, structured summaries of the whole chapter." },
  { axis: 1, dir: -1, label: "Study guidance", text: "I prefer organizing my own study folders, schedules, and review sets without a chatbot telling me what to do." },
  { axis: 2, dir: -1, label: "Multimedia · Text", text: "I review fastest using concise written bullet points and structured text outlines without extra animations." },
  { axis: 3, dir: -1, label: "Free-first · Power features", text: "I don't mind using feature-packed all-in-one workspaces or freemium tools if they bundle quizzes, audio, and planners together." },
  { axis: 0, dir: 1, label: "Recall · Review", text: "Spaced repetition and rapid self-quizzing are essential parts of how I prepare for exams." },
  { axis: 1, dir: 1, label: "Study guidance", text: "Having personalized exam roadmaps or worked-out problem breakdowns helps me stay on track during exam week." },
];

const TOOLS = [
  { name: "Astra", code: "V-G-T-P", tagline: "Guided step-by-step AI tutor & exam prep", vec: [-0.4, 0.9, -0.3, -0.5], desc: "Turns your syllabi, notes, and exam dates into a personalized daily study plan with guided exercises and step-by-step tutoring.", tip: "Use step-by-step hints to see where your logic stalled, then re-solve a fresh problem on your own." },
  { name: "Gizmo", code: "R-S-M-F", tagline: "Gamified flashcards & active recall", vec: [0.9, -0.6, 0.8, 0.7], desc: "Converts notes and PDFs into spaced-repetition flashcards, XP streaks, and interactive quiz games.", tip: "Don't rush through cards just for streaks—pause on missed items and explain the idea in your own words." },
  { name: "Thea", code: "R-G-M-F", tagline: "Study guides, practice tests & spaced repetition", vec: [0.8, 0.5, 0.4, 0.9], desc: "A student-friendly study suite for study guides, adaptive practice tests, flashcards, and audio overviews.", tip: "Double-check generated practice tests against your syllabus to make sure every exam topic is covered." },
  { name: "Vaia", code: "V-S-T-F", tagline: "Structured summaries & organized study plans", vec: [-0.7, -0.8, -0.7, 0.6], desc: "Keeps courses organized with chapter summaries, shared study sets, planners, and text flashcards.", tip: "Compare shared notes with your official class slides so you don't miss course-specific definitions." },
  { name: "Studley", code: "V-G-M-P", tagline: "All-in-one study hub", vec: [-0.3, 0.4, 0.9, -0.7], desc: "An all-in-one study workspace that turns lectures and readings into quizzes, podcasts, flashcards, and visual study aids.", tip: "Listen to generated study podcasts as a warm-up, then test yourself with practice questions." },
  { name: "Bites", code: "R-S-T-F", tagline: "Bite-sized micro-learning & quick summaries", vec: [0.6, -0.7, 0.3, 0.6], desc: "Breaks class notes into quick micro-learning cards, short summaries, and short check-in quizzes.", tip: "Pair short micro-learning sessions with a full review before exam day so all concepts connect." },
  { name: "Gauth", code: "R-G-T-F", tagline: "Step-by-step math & STEM problem solver", vec: [0.4, 1, -0.5, 0.8], desc: "Provides line-by-line mathematical derivations and formula explanations for STEM problem sets.", tip: "Try the problem on paper first, check your steps, and solve a similar problem independently." },
];

const answers = Array(STATEMENTS.length).fill(null);
const questionsContainer = document.querySelector("#questions-container");
const sections = [...document.querySelectorAll(".step-section")];
let currentQuestion = 0;
let advanceTimer;

function cancelAdvance() {
  window.clearTimeout(advanceTimer);
  advanceTimer = undefined;
}

function goToStep(step) {
  cancelAdvance();
  sections.forEach((section) => section.classList.toggle("active", section.id === `step-${step}`));
  document.querySelector("#app-flow").scrollIntoView({ behavior: "smooth", block: "start" });
  if (step === 3) {
    renderQuestions();
  }
}

function renderQuestions() {
  cancelAdvance();
  const index = currentQuestion;
  const statement = STATEMENTS[index];
    const options = [1, 2, 3, 4, 5].map((value) => `
      <button
        class="scale-option"
        type="button"
        data-question="${index}"
        data-value="${value}"
        aria-label="Statement ${index + 1}: ${value} of 5"
        aria-pressed="${answers[index] === value}"
      >${value}</button>
    `).join("");

    questionsContainer.innerHTML = `
      <article class="question" id="question-${index}" aria-labelledby="question-text">
        <div class="question-meta"><span>Statement ${String(index + 1).padStart(2, "0")} / 10</span></div>
        <h2 class="question-text" id="question-text" tabindex="-1">${statement.text}</h2>
        <div class="scale-labels" aria-hidden="true"><span>Strongly disagree</span><span>Strongly agree</span></div>
        <div class="scale-options" role="group" aria-label="Rate statement ${index + 1} from strongly disagree to strongly agree">${options}</div>
      </article>
    `;
  document.querySelector("#previous-btn").hidden = index === 0;
  document.querySelector("#compute-btn").hidden = index !== STATEMENTS.length - 1 || answers[index] === null;
}

function updateProgress() {
  const count = answers.filter((answer) => answer !== null).length;
  const percent = Math.round((count / STATEMENTS.length) * 100);
  document.querySelector("#progress-label").textContent = `${count} of 10 answered`;
  document.querySelector("#progress-pct").textContent = `${percent}%`;
  document.querySelector("#progress-bar").style.width = `${percent}%`;
  document.querySelector(".progress-track").setAttribute("aria-valuenow", String(count));
  if (count === STATEMENTS.length) document.querySelector("#error-box").hidden = true;
}

function pickAnswer(questionIndex, value) {
  if (advanceTimer !== undefined || questionIndex !== currentQuestion) return;
  const question = document.querySelector(`#question-${questionIndex}`);
  answers[questionIndex] = value;
  question.querySelectorAll(".scale-option").forEach((button) => {
    button.setAttribute("aria-pressed", String(Number(button.dataset.value) === value));
  });
  updateProgress();
  if (currentQuestion < STATEMENTS.length - 1) {
    advanceTimer = window.setTimeout(() => {
      currentQuestion += 1;
      renderQuestions();
      document.querySelector("#question-text").focus({ preventScroll: true });
    }, 250);
  } else {
    document.querySelector("#compute-btn").hidden = false;
  }
}

function formatVector(vector) {
  return `(${vector.map((value) => `${value >= 0 ? "+" : ""}${value.toFixed(2)}`).join(", ")})`;
}

function computeMatch() {
  const missingIndex = answers.findIndex((answer) => answer === null);
  if (missingIndex !== -1) {
    currentQuestion = missingIndex;
    renderQuestions();
    document.querySelector("#error-box").hidden = false;
    document.querySelector(`#question-${missingIndex}`).scrollIntoView({ behavior: "smooth", block: "center" });
    document.querySelector(`#question-${missingIndex} .scale-option`).focus({ preventScroll: true });
    return;
  }

  const sums = [0, 0, 0, 0];
  const counts = [0, 0, 0, 0];
  STATEMENTS.forEach((statement, index) => {
    sums[statement.axis] += ((answers[index] - 3) / 2) * statement.dir;
    counts[statement.axis] += 1;
  });

  const userVector = sums.map((sum, axis) => sum / counts[axis]);
  if (Math.hypot(...userVector) === 0) userVector.fill(0.01);
  const userNorm = Math.hypot(...userVector);
  const userCode = [
    userVector[0] >= 0 ? "R" : "V",
    userVector[1] >= 0 ? "G" : "S",
    userVector[2] >= 0 ? "M" : "T",
    userVector[3] >= 0 ? "F" : "P",
  ].join("-");

  const ranked = TOOLS.map((tool) => {
    const dot = userVector.reduce((sum, value, axis) => sum + value * tool.vec[axis], 0);
    const toolNorm = Math.hypot(...tool.vec);
    const cosine = dot / (userNorm * toolNorm);
    return { ...tool, dot, toolNorm, cosine, percent: Math.round(((cosine + 1) / 2) * 100) };
  }).sort((a, b) => b.cosine - a.cosine);
  const best = ranked[0];

  document.querySelector("#match-card").innerHTML = `
    <div class="match-head">
      <div>
        <p class="match-kicker">Your study code · ${userCode} <span aria-hidden="true">/</span> Profile · ${best.code}</p>
        <h2 class="match-name">${best.name}</h2>
        <p class="match-tagline">${best.tagline}</p>
      </div>
      <div class="match-score">${best.percent}%<span class="visually-hidden"> cosine match</span></div>
    </div>
    <p class="match-copy">${best.desc}</p>
    <details class="math-details">
      <summary>The math behind this match</summary>
      <div class="formula">
        User vector U = ${formatVector(userVector)}<br>
        ${best.name} vector A = ${formatVector(best.vec)}<br>
        Dot product U · A = ${best.dot.toFixed(4)}<br>
        cos(θ) = ${best.dot.toFixed(4)} ÷ (${userNorm.toFixed(4)} × ${best.toolNorm.toFixed(4)}) = <strong>${best.cosine.toFixed(4)}</strong>
      </div>
      <p class="ranking"><strong>Tool ranking:</strong> ${ranked.map((tool, index) => `#${index + 1} ${tool.name} (${tool.percent}%)`).join(" · ")}</p>
      <p class="ranking">The percentage remaps cosine similarity from −1…1 to 0…100; it is a comparison score, not a probability.</p>
    </details>
  `;

  const panel = document.querySelector("#result-panel");
  panel.hidden = false;
  document.body.classList.add("results-open");
  document.querySelector("#result-title").focus({ preventScroll: true });
}

function resetTest() {
  cancelAdvance();
  currentQuestion = 0;
  answers.fill(null);
  renderQuestions();
  document.querySelector("#error-box").hidden = true;
  document.querySelector("#result-panel").hidden = true;
  document.body.classList.remove("results-open");
  updateProgress();
}

document.querySelectorAll("[data-next]").forEach((button) => button.addEventListener("click", () => goToStep(Number(button.dataset.next))));
questionsContainer.addEventListener("click", (event) => {
  const button = event.target.closest(".scale-option");
  if (button) pickAnswer(Number(button.dataset.question), Number(button.dataset.value));
});
document.querySelector("#compute-btn").addEventListener("click", computeMatch);
document.querySelector("#clear-btn").addEventListener("click", resetTest);
document.querySelector("#previous-btn").addEventListener("click", () => {
  currentQuestion = Math.max(0, currentQuestion - 1);
  renderQuestions();
  document.querySelector("#question-text").focus({ preventScroll: true });
});
document.querySelector("#retake-btn").addEventListener("click", () => {
  resetTest();
  goToStep(1);
});

document.querySelector("#result-edit").addEventListener("click", () => {
  document.querySelector("#result-panel").hidden = true;
  document.body.classList.remove("results-open");
  goToStep(3);
});
document.querySelector("#result-continue").addEventListener("click", () => {
  document.querySelector("#result-panel").hidden = true;
  document.body.classList.remove("results-open");
  goToStep(4);
});
document.querySelector("#return-to-results").addEventListener("click", () => {
  goToStep(3);
  document.querySelector("#result-panel").hidden = false;
  document.body.classList.add("results-open");
  document.querySelector("#result-title").focus({ preventScroll: true });
});

renderQuestions();
updateProgress();
