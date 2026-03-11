/* ——— Elements ——— */
const game = document.querySelector(".game");
const ring = document.querySelector(".ring");
const dot = document.querySelector(".center-dot");
const reactionEl = document.getElementById("reaction");
const bestEl = document.getElementById("best");
const startScreen = document.querySelector(".start-screen");

/* ——— State ——— */
let holding = false;
let startTime = 0;
let shrinkDuration = 0;
let streak = 0;

let best = Number(localStorage.getItem("focus-best")) || null;
bestEl.textContent = best ? "Best: " + best + " ms" : "Best: —";

/* Difficulty scaling */
let ringSize = 240;       // starting ring diameter
let dotSize = 34;         // starting dot diameter
const minRing = 100;      // softened minimum
const minDot = 16;        // softened minimum
const ringStep = 8;       // gentler ramp
const dotStep = 1.5;      // gentler ramp

/* Speed scaling */
let baseSpeed = 1900;     // starting shrink duration
const minSpeed = 1100;    // softened minimum
const speedStep = 60;     // gentler ramp

/* ——— Start game ——— */
function begin() {
  startScreen.classList.add("hidden");
  startNextRound();
}

/* ——— Apply size + color ——— */
function applyVisuals() {
  /* Ring size */
  const r = ringSize / 2;
  ring.style.width = ringSize + "px";
  ring.style.height = ringSize + "px";
  ring.style.left = `calc(50% - ${r}px)`;
  ring.style.top = `calc(50% - ${r}px)`;

  /* Dot size */
  const d = dotSize / 2;
  dot.style.width = dotSize + "px";
  dot.style.height = dotSize + "px";
  dot.style.left = `calc(50% - ${d}px)`;
  dot.style.top = `calc(50% - ${d}px)`;

  /* Dot color shift */
  const ratio = (dotSize - minDot) / (34 - minDot); // 1 → 0
  const green = Math.round(255 * ratio);
  dot.style.background = `rgb(124, ${green}, 180)`;

  /* Streak halo */
  if (streak >= 3) {
    dot.style.boxShadow = "0 0 12px rgba(120,255,180,0.45)";
  } else {
    dot.style.boxShadow = "none";
  }
}

/* ——— Start a new round ——— */
function startNextRound() {
  reactionEl.style.opacity = "0"; // HUD fade
  setTimeout(() => {
    reactionEl.textContent = "—";
    reactionEl.className = "";
    reactionEl.style.opacity = "1";
  }, 120);

  applyVisuals();

  /* Reset ring visuals */
  ring.style.opacity = "0";
  ring.style.transition = "none";
  ring.style.transform = "scale(1)";

  /* Human-paced shrink duration */
  shrinkDuration = baseSpeed + Math.random() * 400;
}

/* ——— Hold start ——— */
function startHold() {
  if (holding) return;
  holding = true;
  startTime = performance.now();

  /* Pre-shrink pulse */
  ring.style.opacity = "1";
  ring.style.transition = "transform 120ms ease-out";
  ring.style.transform = "scale(1.03)";

  setTimeout(() => {
    /* Ease-in shrink */
    ring.style.transition = `transform ${shrinkDuration}ms cubic-bezier(0.55, 0.06, 0.68, 0.19)`;
    ring.style.transform = "scale(0)";
  }, 120);
}

/* ——— Release ——— */
function releaseHold() {
  if (!holding) return;
  holding = false;

  const elapsed = performance.now() - startTime;
  const diff = Math.round(Math.abs(elapsed - shrinkDuration));

  /* Human-friendly windows */
  const perfectWindow = 220; // ±220ms
  const greatWindow = 420;   // ±420ms

  let success = false;

  /* Release ripple */
  dot.style.transition = "transform 200ms ease-out, opacity 200ms ease-out";
  dot.style.transform = "scale(1.15)";
  dot.style.opacity = "0.85";
  setTimeout(() => {
    dot.style.transform = "scale(1)";
    dot.style.opacity = "1";
  }, 200);

  if (diff <= perfectWindow) {
    reactionEl.textContent = "Perfect";
    game.classList.add("perfect");
    setTimeout(() => game.classList.remove("perfect"), 300);

    streak++;

    success = true;

    if (!best || diff < best) {
      best = diff;
      bestEl.textContent = "Best: " + best + " ms";
      localStorage.setItem("focus-best", best);
    }

  } else if (diff <= greatWindow) {
    reactionEl.textContent = diff + " ms";
    reactionEl.classList.remove("early", "late");

    streak++;
    success = true;

  } else if (elapsed < shrinkDuration) {
    reactionEl.textContent = "Early";
    reactionEl.classList.add("early");
    streak = 0;

  } else {
    reactionEl.textContent = "Late";
    reactionEl.classList.add("late");
    streak = 0;
  }

  /* Difficulty only increases on success */
  if (success) {
    if (ringSize > minRing) ringSize -= ringStep;
    if (dotSize > minDot) dotSize -= dotStep;
    if (baseSpeed > minSpeed) baseSpeed -= speedStep;
  }

  setTimeout(startNextRound, 700);
}

/* ——— Input ——— */
game.addEventListener("mousedown", () => {
  if (startScreen.classList.contains("hidden")) {
    startHold();
  } else {
    begin();
  }
});

game.addEventListener("mouseup", releaseHold);

/* Touch support */
game.addEventListener("touchstart", (e) => {
  e.preventDefault();
  if (startScreen.classList.contains("hidden")) {
    startHold();
  } else {
    begin();
  }
});

game.addEventListener("touchend", releaseHold);