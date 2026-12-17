const LIMIT = 15000;

// answer is the index of the correct option
const questions = [
  {
    q: "What does HTML stand for?",
    options: [
      "HyperText Markup Language",
      "HighText Machine Language",
      "Hyperlink and Text Management Language",
      "Home Tool Markup Language",
    ],
    answer: 0,
  },
  {
    q: "Which HTML element holds the largest heading?",
    options: ["<heading>", "<h6>", "<h1>", "<head>"],
    answer: 2,
  },
  {
    q: "Which CSS property changes text color?",
    options: ["font-color", "color", "text-style", "foreground"],
    answer: 1,
  },
  {
    q: "Which declaration makes an element a flex container?",
    options: ["position: flex", "float: flex", "align: flex", "display: flex"],
    answer: 3,
  },
  {
    q: "Which keyword declares a variable that cannot be reassigned?",
    options: ["var", "let", "const", "static"],
    answer: 2,
  },
  {
    q: "What does typeof null return?",
    options: ['"null"', '"object"', '"undefined"', '"number"'],
    answer: 1,
  },
  {
    q: "Which method attaches an event handler to an element?",
    options: ["addEventListener()", "attachHandler()", "onEvent()", "listen()"],
    answer: 0,
  },
  {
    q: "Which method returns the first element matching a CSS selector?",
    options: [
      "getElement()",
      "getElementsByClassName()",
      "querySelectorAll()",
      "querySelector()",
    ],
    answer: 3,
  },
];

const $ = (id) => document.getElementById(id);
let state, current, timerId, deadline;

// A question is locked once it is answered or its time runs out
const isLocked = (s) => s.choice !== null || s.left <= 0;
const getScore = () =>
  state.filter((s, i) => s.choice === questions[i].answer).length;

function startQuiz() {
  state = questions.map(() => ({ choice: null, left: LIMIT }));
  $("start").hidden = $("result").hidden = true;
  $("quiz").hidden = false;
  showQuestion(0);
}

function stopTimer() {
  if (!timerId) return;
  clearInterval(timerId);
  timerId = null;
  // Keep the remaining time so revisiting does not reset the clock
  state[current].left = Math.max(0, deadline - Date.now());
}

function showQuestion(index) {
  stopTimer();
  current = index;
  const s = state[current];
  $("question").textContent = questions[current].q;
  $("options").replaceChildren(
    ...questions[current].options.map((text, i) => {
      const btn = document.createElement("button");
      btn.className = "option";
      btn.textContent = `${i + 1}. ${text}`;
      btn.addEventListener("click", () => selectAnswer(i));
      return btn;
    }),
  );
  if (!isLocked(s)) {
    deadline = Date.now() + s.left;
    timerId = setInterval(tick, 100);
  }
  render();
}

function tick() {
  if (Date.now() >= deadline) {
    stopTimer();
    render();
  } else {
    renderTimer(deadline - Date.now());
  }
}

function renderTimer(ms) {
  $("bar").style.width = `${(ms / LIMIT) * 100}%`;
  $("time").textContent = `${Math.ceil(ms / 1000)}s`;
  document.querySelector(".timer").classList.toggle("low", ms <= 5000);
}

function selectAnswer(i) {
  if (isLocked(state[current])) return;
  stopTimer();
  // The clock may have expired between two ticks
  if (state[current].left > 0) state[current].choice = i;
  render();
}

function render() {
  const s = state[current];
  const { answer, options } = questions[current];
  const locked = isLocked(s);

  renderTimer(s.left);
  $("progress").textContent = `Question ${current + 1} of ${questions.length}`;
  $("score").textContent = `Score: ${getScore()}`;

  [...$("options").children].forEach((btn, i) => {
    btn.disabled = locked;
    btn.classList.toggle("correct", locked && i === answer);
    btn.classList.toggle("wrong", i === s.choice && i !== answer);
  });

  $("feedback").textContent = !locked
    ? ""
    : s.choice === answer
      ? "✓ Correct!"
      : `${s.choice === null ? "⏱ Time’s up." : "✗ Wrong."} The answer is ${options[answer]}.`;

  $("dots").replaceChildren(
    ...state.map((item, i) => {
      const dot = document.createElement("button");
      dot.className = "dot";
      if (isLocked(item))
        dot.classList.add(
          item.choice === questions[i].answer ? "right" : "miss",
        );
      if (i === current) dot.classList.add("current");
      dot.setAttribute("aria-label", `Go to question ${i + 1}`);
      dot.addEventListener("click", () => showQuestion(i));
      return dot;
    }),
  );

  $("prevBtn").disabled = current === 0;
  const allDone = state.every(isLocked);
  $("nextBtn").textContent = allDone ? "See result" : "Next";
  $("nextBtn").disabled = !allDone && current === questions.length - 1;
}

function showResult() {
  stopTimer();
  $("quiz").hidden = true;
  $("result").hidden = false;
  const score = getScore();
  const percent = Math.round((score / questions.length) * 100);
  $("final").textContent = `${score} / ${questions.length} (${percent}%)`;
  $("message").textContent =
    percent >= 80
      ? "Excellent work!"
      : percent >= 50
        ? "Good effort. Check the answers below."
        : "Review the answers below and try again.";
  $("review").replaceChildren(
    ...questions.map((item, i) => {
      const li = document.createElement("li");
      const picked =
        state[i].choice === null ? "No answer" : item.options[state[i].choice];
      li.textContent = `${item.q} Your answer: ${picked}. Correct answer: ${item.options[item.answer]}.`;
      return li;
    }),
  );
}

$("startBtn").addEventListener("click", startQuiz);
$("retryBtn").addEventListener("click", startQuiz);
$("prevBtn").addEventListener("click", () => showQuestion(current - 1));
$("nextBtn").addEventListener("click", () => {
  if (state.every(isLocked)) showResult();
  else showQuestion(current + 1);
});
document.addEventListener("keydown", (e) => {
  if (!$("quiz").hidden && ["1", "2", "3", "4"].includes(e.key))
    selectAnswer(Number(e.key) - 1);
});
