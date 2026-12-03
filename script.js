
"use strict";

// ============================================
// SUBMARINE RACE - PHASE 33
// FIVE WORLDS • GATES • SWITCHES • EVOLUTIONS
// ============================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const $ = id => document.getElementById(id);

let W = 900, H = 500, dpr = 1;
let running = false;
let paused = false;
let ended = false;
let levelComplete = false;
let animationId = null;
let lastTime = 0;

let level = 1;
let score = 0;
let energy = 100;
let timeLeft = 90;
let gatesPassed = 0;
let switchesActivated = 0;

let gates = [];
let switches = [];
let mines = [];
let particles = [];
let bubbles = [];
let keys = new Set();

let worldOffset = 0;
let mineTimer = 2;
let switchTimer = 0;
let gateTimer = 0;
let messageTimer = 0;
let transformTimer = 0;
let audioContext = null;
let backgroundStars = [];

const levels = [
  { name: "CORAL REEF", gates: 3, switches: 1, time: 90, speed: 145, gap: 158, mines: 2, mineRate: 3.5 },
  { name: "SUNKEN SHIP", gates: 4, switches: 2, time: 85, speed: 165, gap: 145, mines: 3, mineRate: 3.0 },
  { name: "DARK ABYSS", gates: 5, switches: 2, time: 80, speed: 185, gap: 132, mines: 4, mineRate: 2.6 },
  { name: "VOLCANIC DEPTHS", gates: 6, switches: 3, time: 75, speed: 205, gap: 120, mines: 5, mineRate: 2.2 },
  { name: "LOST ATLANTIS", gates: 7, switches: 3, time: 70, speed: 225, gap: 110, mines: 6, mineRate: 1.9 }
];

const player = {
  x: 130,
  y: 200,
  speed: 245,
  invulnerable: 0,
  tilt: 0
};

const rand = (min, max) => Math.random() * (max - min) + min;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const setting = () => levels[level - 1];

// --------------------------------------------
// CANVAS SIZE
// --------------------------------------------

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  W = Math.max(320, rect.width);
  H = Math.max(300, rect.height);
  dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  player.x = clamp(player.x, 35, W - 45);
  player.y = clamp(player.y, 35, H - 65);

  createBackgroundDetails();
  draw();
}

window.addEventListener("resize", resizeCanvas);

// --------------------------------------------
// BACKGROUND DETAILS
// --------------------------------------------

function createBackgroundDetails() {
  bubbles = Array.from({ length: 38 }, () => ({
    x: rand(0, W),
    y: rand(0, H),
    radius: rand(1.5, 4),
    speed: rand(9, 29),
    drift: rand(-8, 8)
  }));

  backgroundStars = Array.from({ length: 45 }, () => ({
    x: rand(0, W),
    y: rand(0, H),
    size: rand(1, 3),
    phase: rand(0, 6)
  }));
}

// --------------------------------------------
// AUDIO
// --------------------------------------------

function playTone(frequency, duration = 0.12, type = "sine", volume = 0.07) {
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(40, frequency * 0.65),
      now + duration
    );

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + duration);
  } catch (_) {}
}

function playSwitchSound() {
  playTone(700, 0.12, "sine", 0.06);
  setTimeout(() => playTone(1050, 0.16, "sine", 0.05), 75);
}

function playLevelSound() {
  playTone(520, 0.2, "triangle");
  setTimeout(() => playTone(760, 0.2, "triangle"), 140);
  setTimeout(() => playTone(1050, 0.3, "triangle"), 280);
}

function playTransformSound() {
  playTone(250, 0.2, "sawtooth", 0.035);
  setTimeout(() => playTone(500, 0.22, "triangle"), 130);
  setTimeout(() => playTone(900, 0.28, "sine"), 260);
}

// --------------------------------------------
// HUD
// --------------------------------------------

function updateHUD() {
  $("level").textContent = level;
  $("score").textContent = score;
  $("time").textContent = Math.max(0, Math.ceil(timeLeft));
  $("energy").textContent = Math.max(0, Math.ceil(energy));
  $("gates").textContent = `${gatesPassed}/${setting().gates}`;
  $("switches").textContent =
    `${switchesActivated}/${setting().switches}`;

  $("time").classList.toggle("warning", timeLeft <= 15);
  $("energy").classList.toggle("low", energy <= 30);

  const missionNames = [
    "Activate the switch and pass every gate!",
    "Find both switches and cross every gate!",
    "Navigate the dark abyss and complete all gates!",
    "Survive the volcanic passage and activate every switch!",
    "Conquer Atlantis and complete the ultimate mission!"
  ];

  $("missionText").textContent =
    `Level ${level} — ${setting().name}: ${missionNames[level - 1]}`;
}

// --------------------------------------------
// LEVEL SETUP AND SPAWNING
// --------------------------------------------

function resetLevel() {
  gates = [];
  switches = [];
  mines = [];
  particles = [];

  gatesPassed = 0;
  switchesActivated = 0;
  timeLeft = setting().time;

  worldOffset = 0;
  mineTimer = 2.3;
  switchTimer = 0;
  gateTimer = 0;
  messageTimer = 2.5;
  transformTimer = 0;

  player.x = Math.min(130, W * 0.2);
  player.y = H * 0.46;
  player.invulnerable = 1.8;
  player.tilt = 0;

  // Place the first gate and switch ahead of the submarine.
  spawnGate(W + 220);
  spawnSwitch(W + 75);

  for (let i = 0; i < Math.min(2, setting().mines); i++) {
    spawnMine(W + 430 + i * 270);
  }

  updateHUD();
}

function spawnGate(x = W + 100) {
  const cfg = setting();
  const safeTop = 85;
  const safeBottom = H - 105;

  gates.push({
    x,
    y: rand(safeTop + cfg.gap / 2, safeBottom - cfg.gap / 2),
    gap: cfg.gap,
    passed: false,
    color: rand(0, 1) > 0.5 ? "#27efff" : "#ffe66d",
    pulse: rand(0, 6)
  });
}

function spawnSwitch(x = W + 100) {
  switches.push({
    x,
    y: rand(75, H - 115),
    pulse: rand(0, 6),
    active: false
  });
}

function spawnMine(x = W + 100) {
  mines.push({
    x,
    y: rand(65, H - 100),
    radius: 15,
    pulse: rand(0, 6)
  });
}

function maintainObjectives(dt) {
  const cfg = setting();

  // Always keep enough gates in the world to finish the target.
  if (gatesPassed + gates.length < cfg.gates) {
    gateTimer -= dt;

    if (gateTimer <= 0) {
      const lastGate = gates[gates.length - 1];
      const x = lastGate
        ? Math.max(W + 160, lastGate.x + Math.max(310, W * 0.58))
        : W + 180;

      spawnGate(x);
      gateTimer = 0.45;
    }
  }

  // Missed switches are replaced. The player cannot soft-lock a level.
  if (switchesActivated + switches.length < cfg.switches) {
    switchTimer -= dt;

    if (switchTimer <= 0) {
      const lastSwitch = switches[switches.length - 1];
      const x = lastSwitch
        ? Math.max(W + 140, lastSwitch.x + 300)
        : W + 150;

      spawnSwitch(x);
      switchTimer = 0.55;
    }
  }
}

// --------------------------------------------
// PARTICLES
// --------------------------------------------

function particlesAt(x, y, color, count = 14, power = 110) {
  for (let i = 0; i < count && particles.length < 180; i++) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(power * 0.3, power);

    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: rand(0.35, 0.9),
      maxLife: 0.9,
      color,
      size: rand(2, 5)
    });
  }
}

function updateParticles(dt) {
  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.98;
    p.vy *= 0.98;
    p.life -= dt;
  }

  particles = particles.filter(p => p.life > 0);
}

// --------------------------------------------
// SUBMARINE EVOLUTION
// --------------------------------------------

function submarineTier() {
  if (score >= 5000) return 3;
  if (score >= 2500) return 2;
  if (score >= 1000) return 1;
  return 0;
}

let lastTier = 0;

function checkEvolution() {
  const tier = submarineTier();

  if (tier > lastTier) {
    lastTier = tier;
    transformTimer = 1.8;
    particlesAt(player.x, player.y, tier === 3 ? "#d889ff" : "#56f6ff", 34, 150);
    playTransformSound();
  }
}

function drawSubmarine() {
  const tier = submarineTier();
  const blink = player.invulnerable > 0 &&
    Math.floor(performance.now() / 90) % 2 === 0;

  if (blink) ctx.globalAlpha = 0.35;

  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.tilt);

  const bodyColors = [
    ["#fff27c", "#ffb900", "#df7000"],
    ["#fff8b0", "#e6ad35", "#95601c"],
    ["#d9ffff", "#36bde4", "#14528c"],
    ["#ffe6a0", "#c58bff", "#7135bc"]
  ][tier];

  const glowColors = ["#ffe84e", "#4feaff", "#55caff", "#d27bff"];
  const glow = glowColors[tier];

  // Evolution trail.
  if (tier >= 1) {
    ctx.globalAlpha *= 0.75;
    ctx.shadowBlur = 18;
    ctx.shadowColor = glow;
    ctx.fillStyle = glow;

    ctx.beginPath();
    ctx.moveTo(-25, -5);
    ctx.lineTo(-48 - tier * 5, 0);
    ctx.lineTo(-25, 5);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = blink ? 0.35 : 1;
  }

  // Tail.
  ctx.fillStyle = bodyColors[1];
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.lineTo(-37, -13);
  ctx.lineTo(-33, 0);
  ctx.lineTo(-37, 13);
  ctx.closePath();
  ctx.fill();

  // Top fin.
  ctx.beginPath();
  ctx.moveTo(-7, -10);
  ctx.lineTo(0, -21);
  ctx.lineTo(10, -10);
  ctx.closePath();
  ctx.fill();

  // Main body.
  const body = ctx.createLinearGradient(0, -16, 0, 16);
  body.addColorStop(0, bodyColors[0]);
  body.addColorStop(0.52, bodyColors[1]);
  body.addColorStop(1, bodyColors[2]);

  ctx.shadowBlur = tier === 0 ? 13 : 23;
  ctx.shadowColor = glow;
  ctx.fillStyle = body;

  ctx.beginPath();
  ctx.ellipse(0, 0, 25, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Armour rings for higher upgrades.
  if (tier >= 2) {
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#e8ffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-3, 0, 18, 12, 0, -1.1, 1.1);
    ctx.stroke();

    ctx.fillStyle = "#a5faff";
    ctx.fillRect(-5, -15, 4, 3);
    ctx.fillRect(-5, 12, 4, 3);
  }

  // Cockpit.
  ctx.shadowBlur = 0;
  ctx.fillStyle = tier >= 2 ? "#c8ffff" : "#8cefff";
  ctx.beginPath();
  ctx.arc(9, -3, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Front lamp.
  ctx.shadowBlur = 13;
  ctx.shadowColor = "#ffffff";
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(23, 1, 3, 0, Math.PI * 2);
  ctx.fill();

  if (tier === 3) {
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#d98aff";
    ctx.strokeStyle = "#f2c7ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 19, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
  ctx.globalAlpha = 1;

  if (transformTimer > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, transformTimer);
    ctx.strokeStyle = glow;
    ctx.lineWidth = 3;
    ctx.shadowBlur = 22;
    ctx.shadowColor = glow;
    ctx.beginPath();
    ctx.arc(player.x, player.y, 35 + (1.8 - transformTimer) * 25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

// --------------------------------------------
// DAMAGE
// --------------------------------------------

function damage(amount = 20) {
  if (player.invulnerable > 0 || ended || levelComplete) return;

  energy = Math.max(0, energy - amount);
  player.invulnerable = 1.35;

  particlesAt(player.x, player.y, "#ff547d", 22, 130);
  playTone(145, 0.2, "sawtooth", 0.055);
  updateHUD();

  if (energy <= 0) {
    endGame(false, "Your submarine ran out of energy.");
  }
}

// --------------------------------------------
// CONTROLS
// --------------------------------------------

function movePlayer(dt) {
  let dx = 0;
  let dy = 0;

  if (keys.has("arrowup") || keys.has("w")) dy--;
  if (keys.has("arrowdown") || keys.has("s")) dy++;
  if (keys.has("arrowleft") || keys.has("a")) dx--;
  if (keys.has("arrowright") || keys.has("d")) dx++;

  const length = Math.hypot(dx, dy) || 1;
  dx /= length;
  dy /= length;

  player.x += dx * player.speed * dt;
  player.y += dy * player.speed * dt;
  player.tilt += ((dy * 0.18) - player.tilt) * Math.min(1, dt * 7);

  player.x = clamp(player.x, 28, W - 35);
  player.y = clamp(player.y, 27, H - 65);
}

window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();

  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
    event.preventDefault();
  }

  keys.add(key);
});

window.addEventListener("keyup", event => {
  keys.delete(event.key.toLowerCase());
});

window.addEventListener("blur", () => keys.clear());

document.querySelectorAll(".touch[data-key]").forEach(button => {
  const key = button.dataset.key.toLowerCase();

  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    keys.add(key);

    try {
      button.setPointerCapture(event.pointerId);
    } catch (_) {}
  });

  const release = event => {
    event.preventDefault();
    keys.delete(key);
  };

  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", () => keys.delete(key));
});

// --------------------------------------------
// GAME UPDATE
// --------------------------------------------

function update(dt) {
  if (!running || paused || ended || levelComplete) return;

  const cfg = setting();

  timeLeft -= dt;

  if (timeLeft <= 0) {
    timeLeft = 0;
    updateHUD();
    endGame(false, "Time ran out before all objectives were completed.");
    return;
  }

  movePlayer(dt);

  if (player.invulnerable > 0) player.invulnerable -= dt;
  if (transformTimer > 0) transformTimer -= dt;
  if (messageTimer > 0) messageTimer -= dt;

  worldOffset += cfg.speed * dt;

  // Gates move toward the submarine.
  for (const gate of gates) {
    gate.x -= cfg.speed * dt;
    gate.pulse += dt * 3;

    if (!gate.passed && gate.x <= player.x + 24) {
      gate.passed = true;
      gatesPassed++;

      const safeGap = gate.gap / 2 - 19;
      const passedCorrectly = Math.abs(player.y - gate.y) < safeGap;

      if (passedCorrectly) {
        score += 100;
        particlesAt(gate.x, player.y, "#51faff", 20, 125);
        playTone(720, 0.12, "triangle");
      } else {
        damage();
      }

      checkEvolution();
      updateHUD();
    }
  }

  // Switches: collect or replace when missed.
  for (const sw of switches) {
    sw.x -= cfg.speed * dt;
    sw.pulse += dt * 4;

    if (!sw.active) {
      const distance = Math.hypot(player.x - sw.x, player.y - sw.y);

      if (distance < 34) {
        sw.active = true;
        switchesActivated++;
        score += 150;

        particlesAt(sw.x, sw.y, "#ffe45b", 28, 145);
        playSwitchSound();
        checkEvolution();
        updateHUD();
      }
    }
  }

  // Purple mines.
  for (const mine of mines) {
    mine.x -= cfg.speed * dt;
    mine.pulse += dt * 4;

    const distance = Math.hypot(player.x - mine.x, player.y - mine.y);

    if (distance < mine.radius + 17) {
      mine.x = -200;
      particlesAt(mine.x, mine.y, "#d95aff", 10);
      damage();
    }
  }

  // Coral seabed collision.
  if (player.y + 15 > H - 48) {
    player.y = H - 64;
    damage();
  }

  // Remove objects that have left the play area.
  gates = gates.filter(g => g.x > -70);
  switches = switches.filter(s => s.x > player.x - 45 && !s.active);
  mines = mines.filter(m => m.x > -70);

  // Keep the mission objectives coming until all are completed.
  maintainObjectives(dt);

  // Mines spawn throughout the level.
  mineTimer -= dt;

  if (mineTimer <= 0 && mines.length < 10) {
    spawnMine(W + rand(80, 230));
    mineTimer = cfg.mineRate;
  }

  updateParticles(dt);

  // Ambient bubbles.
  for (const b of bubbles) {
    b.y -= b.speed * dt;
    b.x += b.drift * dt - cfg.speed * dt * 0.035;

    if (b.y < -10) {
      b.y = H + 10;
      b.x = rand(0, W);
    }
    if (b.x < -10) b.x = W + 10;
  }

  updateHUD();

  if (
    gatesPassed >= cfg.gates &&
    switchesActivated >= cfg.switches
  ) {
    completeLevel();
  }
}

// --------------------------------------------
// LEVEL FLOW
// --------------------------------------------

function completeLevel() {
  if (levelComplete || ended) return;

  levelComplete = true;
  running = false;
  keys.clear();

  playLevelSound();

  if (level === 5) {
    $("levelTitle").textContent = "🏆 ALL LEVELS COMPLETED!";
    $("levelMessage").textContent =
      `You conquered all five underwater worlds! Final score: ${score}`;
    $("nextLevelBtn").textContent = "CLAIM VICTORY";
  } else {
    $("levelTitle").textContent = `🌟 LEVEL ${level} COMPLETED!`;
    $("levelMessage").textContent =
      `${setting().name} conquered! Your score is ${score}. Get ready for the next underwater world.`;
    $("nextLevelBtn").textContent = "NEXT LEVEL";
  }

  $("levelOverlay").classList.remove("hidden");
  $("pauseOverlay").classList.add("hidden");
}

function nextLevel() {
  if (!levelComplete) return;

  $("levelOverlay").classList.add("hidden");

  if (level >= 5) {
    endGame(true, "You completed every level and became the legendary submarine captain!");
    return;
  }

  level++;
  levelComplete = false;
  resetLevel();

  running = true;
  paused = false;
  lastTime = performance.now();
  scheduleLoop();
}

function endGame(won, reason = "") {
  if (ended) return;

  ended = true;
  running = false;
  paused = false;
  levelComplete = false;
  keys.clear();

  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  $("pauseOverlay").classList.add("hidden");
  $("levelOverlay").classList.add("hidden");

  $("endTitle").textContent = won ? "🏆 MISSION COMPLETED!" : "💥 MISSION FAILED!";
  $("endMessage").textContent =
    `${reason} Final score: ${score}.`;

  $("endOverlay").classList.remove("hidden");

  if (won) {
    playLevelSound();
  } else {
    playTone(180, 0.45, "sawtooth", 0.06);
  }
}

// --------------------------------------------
// START / PAUSE / RESTART
// --------------------------------------------

function startGame() {
  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  level = 1;
  score = 0;
  energy = 100;
  timeLeft = setting().time;

  lastTier = 0;
  running = true;
  paused = false;
  ended = false;
  levelComplete = false;

  keys.clear();

  $("startOverlay").classList.add("hidden");
  $("pauseOverlay").classList.add("hidden");
  $("levelOverlay").classList.add("hidden");
  $("endOverlay").classList.add("hidden");

  $("nextLevelBtn").textContent = "NEXT LEVEL";

  resetLevel();

  lastTime = performance.now();
  scheduleLoop();
}

function pauseGame() {
  if (!running || ended || levelComplete) return;

  paused = !paused;
  keys.clear();

  $("pauseOverlay").classList.toggle("hidden", !paused);

  if (!paused) {
    lastTime = performance.now();
    scheduleLoop();
  } else if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
}

// --------------------------------------------
// DRAW BACKGROUNDS FOR FIVE WORLDS
// --------------------------------------------

function drawBackground() {
  const palettes = [
    ["#087eaa", "#07547d", "#032d50"],
    ["#126b8b", "#06405e", "#041f3c"],
    ["#102c5c", "#081b42", "#030b24"],
    ["#5c3153", "#34234b", "#11152e"],
    ["#126c83", "#123c70", "#101d4a"]
  ];

  const colors = palettes[level - 1];
  const gradient = ctx.createLinearGradient(0, 0, 0, H);

  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(0.55, colors[1]);
  gradient.addColorStop(1, colors[2]);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  if (level === 1) drawReefBackground();
  if (level === 2) drawShipBackground();
  if (level === 3) drawAbyssBackground();
  if (level === 4) drawVolcanoBackground();
  if (level === 5) drawAtlantisBackground();

  // Floating bubbles and tiny lights.
  for (const b of bubbles) {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(170,245,255,0.48)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  for (const star of backgroundStars) {
    const alpha = 0.25 + (Math.sin(star.phase + worldOffset * 0.01) + 1) * 0.2;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = level === 3 ? "#a9caff" : "#a4f9ff";
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Soft underwater light beams.
  for (let i = 0; i < 5; i++) {
    const x = ((i * 220 - worldOffset * 0.08) % (W + 250) + W + 250) % (W + 250) - 100;

    ctx.fillStyle = "rgba(160,245,255,0.035)";
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 50, 0);
    ctx.lineTo(x + 190, H);
    ctx.lineTo(x + 95, H);
    ctx.closePath();
    ctx.fill();
  }
}

function drawReefBackground() {
  // Distant coral shapes.
  for (let i = 0; i < 12; i++) {
    const x = ((i * 110 - worldOffset * 0.16) % (W + 150) + W + 150) % (W + 150) - 60;
    const height = 35 + (i % 4) * 13;

    ctx.fillStyle = i % 2 ? "#ed699d55" : "#ffb05b55";
    ctx.beginPath();
    ctx.moveTo(x - 22, H);
    ctx.lineTo(x - 13, H - height);
    ctx.lineTo(x, H - height - 12);
    ctx.lineTo(x + 13, H - height);
    ctx.lineTo(x + 24, H);
    ctx.closePath();
    ctx.fill();
  }

  // Sea plants.
  for (let i = 0; i < 8; i++) {
    const x = ((i * 145 - worldOffset * 0.12) % (W + 150) + W + 150) % (W + 150);
    ctx.strokeStyle = "#42d6a477";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, H - 15);
    ctx.quadraticCurveTo(x - 20, H - 85, x + 5, H - 125);
    ctx.stroke();
  }
}

function drawShipBackground() {
  // Sunken ship silhouette.
  const x = W * 0.64 - (worldOffset * 0.12 % (W + 450));

  ctx.save();
  ctx.translate(x, H * 0.53);
  ctx.fillStyle = "#172e42";
  ctx.strokeStyle = "#648b9a";
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(-160, -12);
  ctx.lineTo(145, -12);
  ctx.lineTo(115, 65);
  ctx.lineTo(-110, 65);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillRect(-80, -65, 120, 53);
  ctx.strokeRect(-80, -65, 120, 53);

  ctx.fillStyle = "#8fc4d055";
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(-65 + i * 28, -52, 13, 19);
  }

  ctx.strokeStyle = "#a4d1d477";
  ctx.beginPath();
  ctx.moveTo(-20, -65);
  ctx.lineTo(-20, -130);
  ctx.lineTo(55, -65);
  ctx.stroke();

  ctx.restore();

  // Old anchors and debris.
  ctx.strokeStyle = "#9ab6c466";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(W * 0.15, H - 40);
  ctx.lineTo(W * 0.2, H - 85);
  ctx.lineTo(W * 0.25, H - 40);
  ctx.moveTo(W * 0.2, H - 65);
  ctx.lineTo(W * 0.2, H - 20);
  ctx.stroke();
}

function drawAbyssBackground() {
  // Distant glowing abyssal ridges.
  ctx.fillStyle = "#101b46";
  ctx.beginPath();
  ctx.moveTo(0, H);

  for (let x = 0; x <= W + 30; x += 30) {
    const y = H - 45 - Math.sin((x + worldOffset * 0.08) * 0.018) * 30;
    ctx.lineTo(x, y);
  }

  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  // Bioluminescent spots.
  for (let i = 0; i < 10; i++) {
    const x = ((i * 107 - worldOffset * 0.07) % (W + 100) + W + 100) % (W + 100);
    const y = 100 + (i % 4) * 75;

    ctx.shadowBlur = 18;
    ctx.shadowColor = "#5b8cff";
    ctx.fillStyle = "#9d9cff88";
    ctx.beginPath();
    ctx.arc(x, y, 4 + Math.sin(worldOffset * 0.02 + i) * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.shadowBlur = 0;
}

function drawVolcanoBackground() {
  // Volcanic mountain silhouettes.
  for (let i = 0; i < 3; i++) {
    const x = W * (0.2 + i * 0.34) - (worldOffset * 0.09 % (W + 300));

    ctx.fillStyle = i % 2 ? "#271d3e" : "#3a2444";
    ctx.beginPath();
    ctx.moveTo(x - 150, H);
    ctx.lineTo(x - 70, H - 150 - i * 12);
    ctx.lineTo(x, H - 105);
    ctx.lineTo(x + 65, H - 180 - i * 8);
    ctx.lineTo(x + 155, H);
    ctx.closePath();
    ctx.fill();
  }

  // Lava glow near the bottom.
  const lava = ctx.createLinearGradient(0, H - 110, 0, H);
  lava.addColorStop(0, "#ff6b3544");
  lava.addColorStop(1, "#ff2e1844");
  ctx.fillStyle = lava;
  ctx.fillRect(0, H - 110, W, 110);

  for (let i = 0; i < 12; i++) {
    const x = ((i * 87 - worldOffset * 0.2) % (W + 100) + W + 100) % (W + 100);
    const y = H - 35 - ((worldOffset * 0.14 + i * 41) % 100);

    ctx.fillStyle = "#ff9a4b88";
    ctx.beginPath();
    ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawAtlantisBackground() {
  // Ancient underwater city.
  for (let i = 0; i < 6; i++) {
    const x = ((i * 180 - worldOffset * 0.11) % (W + 220) + W + 220) % (W + 220) - 70;
    const base = H - 35;
    const height = 135 + (i % 3) * 25;

    ctx.fillStyle = "#244b78aa";
    ctx.fillRect(x, base - height, 42, height);

    ctx.fillStyle = "#5edbdb66";
    ctx.fillRect(x - 7, base - height - 10, 56, 12);
    ctx.fillRect(x - 5, base - 5, 52, 9);

    ctx.fillStyle = "#162f60";
    ctx.beginPath();
    ctx.moveTo(x - 5, base - height);
    ctx.lineTo(x + 21, base - height - 32);
    ctx.lineTo(x + 47, base - height);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#a9e8ff77";
    ctx.fillRect(x + 13, base - height + 30, 14, 22);
  }

  // Ancient glowing runes.
  for (let i = 0; i < 8; i++) {
    const x = ((i * 130 - worldOffset * 0.08) % (W + 120) + W + 120) % (W + 120);
    const y = 80 + (i % 3) * 80;

    ctx.strokeStyle = "#5fffe077";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.moveTo(x - 5, y);
    ctx.lineTo(x + 5, y);
    ctx.moveTo(x, y - 5);
    ctx.lineTo(x, y + 5);
    ctx.stroke();
  }
}

// --------------------------------------------
// GATE DRAWING
// --------------------------------------------

function drawGate(gate) {
  const top = gate.y - gate.gap / 2;
  const bottom = gate.y + gate.gap / 2;
  const color = gate.color;

  ctx.save();

  // Gate glow.
  ctx.shadowBlur = 16;
  ctx.shadowColor = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 8;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(gate.x, 0);
  ctx.lineTo(gate.x, top);
  ctx.moveTo(gate.x, bottom);
  ctx.lineTo(gate.x, H - 45);
  ctx.stroke();

  // Metal centre.
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#d8ffff";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(gate.x - 4, 0);
  ctx.lineTo(gate.x - 4, top);
  ctx.moveTo(gate.x - 4, bottom);
  ctx.lineTo(gate.x - 4, H - 45);
  ctx.stroke();

  // Reinforced gate plates.
  ctx.fillStyle = "#193e59";
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;

  ctx.fillRect(gate.x - 12, top - 13, 24, 13);
  ctx.strokeRect(gate.x - 12, top - 13, 24, 13);
  ctx.fillRect(gate.x - 12, bottom, 24, 13);
  ctx.strokeRect(gate.x - 12, bottom, 24, 13);

  // Opening guide lights.
  const blink = 0.65 + Math.sin(gate.pulse * 2) * 0.25;
  ctx.globalAlpha = blink;
  ctx.fillStyle = "#aaffff";
  ctx.shadowBlur = 15;
  ctx.shadowColor = "#00ffff";
  ctx.fillRect(gate.x - 9, gate.y - 3, 18, 6);

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 10px Arial";
  ctx.textAlign = "center";
  ctx.fillText("PASS", gate.x, gate.y - 13);

  ctx.restore();
}

// --------------------------------------------
// SWITCH DRAWING
// --------------------------------------------

function drawSwitch(sw) {
  const pulse = Math.sin(sw.pulse) * 3;
  const radius = 14 + pulse;

  ctx.save();
  ctx.shadowBlur = 24;
  ctx.shadowColor = sw.active ? "#8bff67" : "#ffe34e";

  ctx.fillStyle = sw.active ? "#9dff63" : "#ffc928";
  ctx.strokeStyle = sw.active ? "#edffd0" : "#fff4a6";
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.arc(sw.x, sw.y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#4d3a00";
  ctx.font = "bold 15px Arial";
  ctx.textAlign = "center";
  ctx.fillText(sw.active ? "✓" : "!", sw.x, sw.y + 5);

  ctx.restore();
}

// --------------------------------------------
// MINE DRAWING
// --------------------------------------------

function drawMine(mine) {
  ctx.save();
  ctx.translate(mine.x, mine.y);
  ctx.rotate(mine.pulse * 0.12);

  ctx.shadowBlur = 18;
  ctx.shadowColor = "#e45aff";
  ctx.fillStyle = "#c64be8";

  for (let i = 0; i < 10; i++) {
    ctx.save();
    ctx.rotate(i * Math.PI * 2 / 10);
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(-6, -24);
    ctx.lineTo(6, -24);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = "#9c2dc5";
  ctx.strokeStyle = "#f2b8ff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 13 + Math.sin(mine.pulse) * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fff0ff";
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// --------------------------------------------
// CORAL DRAWING
// --------------------------------------------

function drawCoral() {
  const base = H - 5;

  for (let x = -10; x < W + 40; x += 42) {
    const offset = Math.sin((x + worldOffset * 0.3) * 0.04) * 6;

    ctx.save();
    ctx.strokeStyle = level === 4 ? "#ff9465" : "#ff8cbd";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.lineTo(x + offset, base - 38);
    ctx.moveTo(x + 12, base);
    ctx.lineTo(x + 23 + offset, base - 26);
    ctx.moveTo(x + 23, base);
    ctx.lineTo(x + 35 + offset, base - 42);
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = level === 4 ? "#f77d54" : "#f77caf";
  ctx.fillRect(0, H - 5, W, 5);
}

// --------------------------------------------
// PARTICLE DRAWING
// --------------------------------------------

function drawParticles() {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// --------------------------------------------
// MAIN DRAW
// --------------------------------------------

function draw() {
  if (!ctx) return;

  drawBackground();

  for (const gate of gates) drawGate(gate);
  for (const sw of switches) drawSwitch(sw);
  for (const mine of mines) drawMine(mine);

  drawCoral();
  drawParticles();
  drawSubmarine();

  // World name banner.
  ctx.save();
  ctx.fillStyle = "rgba(0,12,35,0.42)";
  ctx.fillRect(12, 12, 185, 31);
  ctx.fillStyle = "#d7fbff";
  ctx.font = "bold 13px Arial";
  ctx.textAlign = "left";
  ctx.fillText(`WORLD ${level}: ${setting().name}`, 23, 32);
  ctx.restore();

  if (messageTimer > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, messageTimer);
    ctx.fillStyle = "#fff58c";
    ctx.font = "bold 30px Arial";
    ctx.textAlign = "center";
    ctx.shadowBlur = 18;
    ctx.shadowColor = "#ffe45b";
    ctx.fillText(`LEVEL ${level}`, W / 2, 75);
    ctx.restore();
  }

  if (transformTimer > 0) {
    const labels = [
      "",
      "GOLDEN SUBMARINE!",
      "ADVANCED ARMOUR!",
      "LEGENDARY SUBMARINE!"
    ];

    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "bold 18px Arial";
    ctx.fillStyle = "#fff5a3";
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#ffe45b";
    ctx.fillText(labels[submarineTier()], W / 2, H - 75);
    ctx.restore();
  }
}

// --------------------------------------------
// STABLE ANIMATION LOOP
// --------------------------------------------

function scheduleLoop() {
  if (animationId === null && running && !paused && !ended && !levelComplete) {
    animationId = requestAnimationFrame(gameLoop);
  }
}

function gameLoop(timestamp) {
  if (!running || paused || ended || levelComplete) {
    animationId = null;
    return;
  }

  const dt = Math.min(Math.max((timestamp - lastTime) / 1000, 0), 0.04);
  lastTime = timestamp;

  update(dt);
  draw();

  if (running && !paused && !ended && !levelComplete) {
    animationId = requestAnimationFrame(gameLoop);
  } else {
    animationId = null;
  }
}

// --------------------------------------------
// BUTTON EVENTS
// --------------------------------------------

$("startBtn").addEventListener("click", startGame);
$("restartBtn").addEventListener("click", startGame);
$("restartGameBtn").addEventListener("click", startGame);
$("pauseBtn").addEventListener("click", pauseGame);
$("resumeBtn").addEventListener("click", pauseGame);
$("nextLevelBtn").addEventListener("click", nextLevel);

// --------------------------------------------
// INITIALISE
// --------------------------------------------

createBackgroundDetails();
resizeCanvas();
resetLevel();
draw();
