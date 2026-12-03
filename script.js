// ==========================================
// SUBMARINE RACE - FINAL VERSION
// ==========================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const $ = id => document.getElementById(id);

const worlds = [
  { name: "CORAL REEF", top: "#087eaa", bottom: "#03334e", decoration: "coral" },
  { name: "SUNKEN SHIP", top: "#45647a", bottom: "#101f38", decoration: "ship" },
  { name: "DARK ABYSS", top: "#28265e", bottom: "#080d24", decoration: "abyss" },
  { name: "VOLCANIC DEPTHS", top: "#873e35", bottom: "#260d19", decoration: "volcano" },
  { name: "LOST ATLANTIS", top: "#554a9b", bottom: "#10254d", decoration: "atlantis" }
];

let W = 900;
let H = 550;
let running = false;
let paused = false;
let ended = false;
let lastTime = 0;
let animationId = null;

let score = 0;
let bestScore = Number(localStorage.getItem("submarineBestScore")) || 0;
let health = 3;
let maxHealth = 3;
let oxygen = 100;
let level = 1;
let crystals = 0;
let treasures = 0;
let combo = 0;
let bestCombo = 0;
let comboTimer = 0;
let multiplier = 1;

let player = { x: 130, y: 275, width: 65, height: 35, speed: 260 };
let objects = [];
let particles = [];
let bubbles = [];
let keys = {};
let spawnTimers = { crystal: 0, hazard: 0, treasure: 0, power: 0 };
let missionTarget = 5;
let missionProgress = 0;
let soundEnabled = true;
let audioContext = null;
let invulnerable = 0;
let shield = 0;
let speedBoost = 0;
let oxygenTimer = 0;
let backgroundOffset = 0;

const touchButtons = document.querySelectorAll("[data-key]");

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const oldW = W;
  const oldH = H;

  W = Math.max(320, rect.width);
  H = Math.max(350, rect.height);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (oldW && oldH && player) {
    player.x = player.x / oldW * W;
    player.y = player.y / oldH * H;
  } else {
    player.x = W * .17;
    player.y = H * .5;
  }
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function playTone(frequency = 500, duration = .12, type = "sine") {
  if (!soundEnabled) return;

  try {
    audioContext ||= new (
      window.AudioContext || window.webkitAudioContext
    )();

    if (audioContext.state === "suspended") audioContext.resume();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.09, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      .001,
      audioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  } catch (error) {
    // Audio is optional; gameplay continues without it.
  }
}

function showMessage(text) {
  $("message").textContent = text;
  clearTimeout(showMessage.timeout);
  showMessage.timeout = setTimeout(() => {
    $("message").textContent = "";
  }, 1500);
}

function updateHUD() {
  $("score").textContent = score;
  $("bestScore").textContent = bestScore;
  $("healthText").textContent = `${health}/${maxHealth}`;
  $("oxygenText").textContent = Math.ceil(oxygen) + "%";
  $("crystals").textContent = crystals;
  $("treasures").textContent = treasures;
  $("combo").textContent = combo;
  $("multiplier").textContent = "x" + multiplier;
  $("levelName").textContent =
    `LEVEL ${level} · ${worlds[level - 1].name}`;

  $("healthBar").style.width = (health / maxHealth * 100) + "%";
  $("oxygenBar").style.width = oxygen + "%";

  $("missionText").textContent =
    `Collect ${missionTarget} crystals (${missionProgress}/${missionTarget})`;

  $("missionBar").style.width =
    Math.min(100, missionProgress / missionTarget * 100) + "%";

  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("submarineBestScore", bestScore);
    $("bestScore").textContent = bestScore;
  }
}

function resetGame() {
  score = 0;
  health = 3;
  maxHealth = 3;
  oxygen = 100;
  level = 1;
  crystals = 0;
  treasures = 0;
  combo = 0;
  bestCombo = 0;
  comboTimer = 0;
  multiplier = 1;

  objects = [];
  particles = [];
  bubbles = [];

  player.x = W * .17;
  player.y = H * .5;

  spawnTimers = { crystal: 0, hazard: 0, treasure: 0, power: 0 };
  missionTarget = 5;
  missionProgress = 0;

  invulnerable = 0;
  shield = 0;
  speedBoost = 0;
  oxygenTimer = 0;
  backgroundOffset = 0;

  updateHUD();
}

function startGame() {
  resetGame();
  running = true;
  paused = false;
  ended = false;

  $("startScreen").classList.add("hidden");
  $("pauseScreen").classList.add("hidden");
  $("endScreen").classList.add("hidden");
  $("pauseBtn").textContent = "⏸ Pause";

  lastTime = 0;
  cancelAnimationFrame(animationId);
  animationId = requestAnimationFrame(gameLoop);

  playTone(650);
}

function pauseGame() {
  if (!running || ended) return;
  paused = true;
  running = false;
  keys = {};
  $("pauseScreen").classList.remove("hidden");
  $("pauseBtn").textContent = "▶ Resume";
}

function resumeGame() {
  if (ended || !paused) return;
  paused = false;
  running = true;
  $("pauseScreen").classList.add("hidden");
  $("pauseBtn").textContent = "⏸ Pause";
  lastTime = 0;
  animationId = requestAnimationFrame(gameLoop);
}

function togglePause() {
  if (paused) resumeGame();
  else pauseGame();
}

function endGame(won = false) {
  if (ended) return;

  ended = true;
  running = false;
  paused = false;
  keys = {};

  $("pauseScreen").classList.add("hidden");
  $("endScreen").classList.remove("hidden");

  $("endIcon").textContent = won ? "🏆" : "🚨";
  $("endTitle").textContent = won ? "OCEAN MASTER!" : "ADVENTURE OVER";
  $("endDescription").textContent = won
    ? "You conquered all five underwater worlds!"
    : "The ocean adventure has come to an end.";

  $("finalScore").textContent = score;
  $("finalCrystals").textContent = crystals;
  $("finalTreasures").textContent = treasures;
  $("finalCombo").textContent = bestCombo;

  playTone(won ? 900 : 150, .35, won ? "sine" : "triangle");
}

function nextLevel() {
  if (level >= 5) {
    endGame(true);
    return;
  }

  level++;
  crystals = 0;
  objects = [];
  missionProgress = 0;
  oxygen = Math.min(100, oxygen + 20);
  combo = 0;
  multiplier = 1;

  showMessage("🌊 " + worlds[level - 1].name + "!");
  playTone(750, .3);
  updateHUD();
}

function addScore(amount) {
  score += amount * multiplier;
  updateHUD();
}

function addCombo() {
  combo++;
  comboTimer = 4;
  bestCombo = Math.max(bestCombo, combo);

  multiplier = combo >= 10 ? 3 : combo >= 5 ? 2 : 1;

  addScore(10);

  if (combo === 5 || combo === 10 || combo === 15) {
    showMessage(`🔥 ${combo} COMBO! x${multiplier}`);
    playTone(1000, .2);
  }
}

function breakCombo() {
  combo = 0;
  multiplier = 1;
  comboTimer = 0;
  updateHUD();
}

function createObject(type) {
  const y = 75 + Math.random() * (H - 150);
  const size = type === "treasure" ? 25 : 20;

  objects.push({
    type,
    x: W + 35,
    y,
    size,
    phase: Math.random() * 6,
    passed: false
  });
}

function createParticles(x, y, color, count = 12) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 150;

    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: .5 + Math.random() * .5,
      color,
      size: 2 + Math.random() * 4
    });
  }
}

function damagePlayer() {
  if (invulnerable > 0) return;

  if (shield > 0) {
    shield = 0;
    showMessage("🛡️ SHIELD BLOCKED DAMAGE!");
    createParticles(player.x, player.y, "#5de5ff");
    breakCombo();
    return;
  }

  health--;
  invulnerable = 1.3;
  breakCombo();

  createParticles(player.x, player.y, "#ff6478");
  playTone(130, .25, "sawtooth");
  showMessage("⚠️ HULL DAMAGED!");

  updateHUD();

  if (health <= 0) endGame(false);
}

function collectObject(object) {
  if (object.type === "crystal") {
    crystals++;
    missionProgress++;
    addCombo();
    createParticles(object.x, object.y, "#7ef5ff");
    playTone(850);

    if (missionProgress >= missionTarget) {
      addScore(50);
      missionProgress = 0;
      showMessage("🏆 MISSION COMPLETE! +50");
      missionTarget = Math.min(10, missionTarget + 1);
    }

    if (crystals >= 10) {
      addScore(100);
      nextLevel();
      return;
    }
  }

  if (object.type === "treasure") {
    treasures++;
    addScore(50);
    createParticles(object.x, object.y, "#ffdb62", 20);
    showMessage("💰 TREASURE FOUND! +50");
    playTone(1100, .3);
  }

  if (object.type === "mine" || object.type === "hazard") {
    damagePlayer();
  }

  if (object.type === "shield") {
    shield = 6;
    showMessage("🛡️ SHIELD ACTIVATED!");
    playTone(700);
  }

  if (object.type === "oxygen") {
    oxygen = Math.min(100, oxygen + 30);
    showMessage("💧 OXYGEN REFILLED!");
    playTone(700);
  }

  if (object.type === "repair") {
    health = Math.min(maxHealth, health + 1);
    showMessage("❤️ HULL REPAIRED!");
    playTone(700);
  }

  updateHUD();
}

function circleCollision(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const radius = a.size + b.size;
  return dx * dx + dy * dy < radius * radius;
}

function updatePlayer(delta) {
  let dx = 0;
  let dy = 0;

  if (keys.ArrowLeft || keys.KeyA) dx--;
  if (keys.ArrowRight || keys.KeyD) dx++;
  if (keys.ArrowUp || keys.KeyW) dy--;
  if (keys.ArrowDown || keys.KeyS) dy++;

  const length = Math.hypot(dx, dy) || 1;
  const boost = speedBoost > 0 ? 1.45 : 1;
  const movement = player.speed * boost * delta;

  player.x += dx / length * movement;
  player.y += dy / length * movement;

  player.x = Math.max(45, Math.min(W - 50, player.x));
  player.y = Math.max(65, Math.min(H - 35, player.y));

  if (invulnerable > 0) invulnerable -= delta;
  if (shield > 0) shield -= delta;
  if (speedBoost > 0) speedBoost -= delta;
}

function updateObjects(delta) {
  const speed = 190 + level * 25;

  for (let i = objects.length - 1; i >= 0; i--) {
    const object = objects[i];

    object.x -= speed * delta;
    object.y += Math.sin(performance.now() / 300 + object.phase) * 18 * delta;

    if (circleCollision(
      { x: player.x, y: player.y, size: 25 },
      { x: object.x, y: object.y, size: object.size }
    )) {
      collectObject(object);
      objects.splice(i, 1);
      if (ended || level > 5) return;
      continue;
    }

    if (object.x < -40) {
      if (object.type === "crystal") breakCombo();
      objects.splice(i, 1);
    }
  }
}

function updateParticles(delta) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    p.x += p.vx * delta;
    p.y += p.vy * delta;
    p.life -= delta;
    p.vx *= .98;
    p.vy *= .98;

    if (p.life <= 0) particles.splice(i, 1);
  }
}

function updateBubbles(delta) {
  if (Math.random() < .12) {
    bubbles.push({
      x: Math.random() * W,
      y: H + 10,
      size: 2 + Math.random() * 5,
      speed: 20 + Math.random() * 35
    });
  }

  bubbles.forEach(b => {
    b.y -= b.speed * delta;
    b.x += Math.sin(b.y / 30) * 8 * delta;
  });

  bubbles = bubbles.filter(b => b.y > -10);
}

function updateGame(delta) {
  updatePlayer(delta);
  updateObjects(delta);
  updateParticles(delta);
  updateBubbles(delta);

  backgroundOffset += delta * (25 + level * 8);

  oxygenTimer += delta;
  if (oxygenTimer >= 1) {
    oxygenTimer = 0;
    oxygen = Math.max(0, oxygen - .8);

    if (oxygen <= 0) {
      endGame(false);
      return;
    }
    updateHUD();
  }

  if (combo > 0) {
    comboTimer -= delta;
    if (comboTimer <= 0) breakCombo();
  }

  spawnTimers.crystal += delta;
  spawnTimers.hazard += delta;
  spawnTimers.treasure += delta;
  spawnTimers.power += delta;

  if (spawnTimers.crystal > 1.35) {
    createObject("crystal");
    spawnTimers.crystal = 0;
  }

  if (spawnTimers.hazard > Math.max(1.4, 2.7 - level * .2)) {
    createObject(Math.random() > .5 ? "mine" : "hazard");
    spawnTimers.hazard = 0;
  }

  if (spawnTimers.treasure > 12) {
    createObject("treasure");
    spawnTimers.treasure = 0;
  }

  if (spawnTimers.power > 9) {
    const powerTypes = ["shield", "oxygen", "repair"];
    createObject(powerTypes[Math.floor(Math.random() * powerTypes.length)]);
    spawnTimers.power = 0;
  }
}

// ==========================================
// DRAWING
// ==========================================

function drawBackground() {
  const world = worlds[level - 1];
  const gradient = ctx.createLinearGradient(0, 0, 0, H);

  gradient.addColorStop(0, world.top);
  gradient.addColorStop(1, world.bottom);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  // Moving light rays
  ctx.save();
  ctx.globalAlpha = .08;
  ctx.fillStyle = "#ffffff";

  for (let i = 0; i < 7; i++) {
    const x = ((i * 170 - backgroundOffset * .5) % (W + 180) + W + 180) % (W + 180);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 65, 0);
    ctx.lineTo(x + 170, H);
    ctx.lineTo(x + 90, H);
    ctx.fill();
  }

  ctx.restore();

  // Seabed
  ctx.fillStyle = "#071e32";
  ctx.fillRect(0, H - 25, W, 25);

  if (world.decoration === "coral") {
    drawDecoration("🪸", W * .1, H - 45, 34);
    drawDecoration("🌿", W * .8, H - 43, 35);
    drawDecoration("🐠", W * .7, H * .28, 25);
  } else if (world.decoration === "ship") {
    drawDecoration("🚢", W * .77, H - 95, 65);
    drawDecoration("⚓", W * .2, H - 45, 30);
  } else if (world.decoration === "abyss") {
    drawDecoration("🪼", W * .76, H * .3, 35);
    drawDecoration("🦑", W * .17, H * .7, 35);
  } else if (world.decoration === "volcano") {
    drawDecoration("🌋", W * .8, H - 80, 60);
    drawDecoration("🔥", W * .25, H * .72, 30);
  } else {
    drawDecoration("🏛️", W * .78, H - 85, 65);
    drawDecoration("💎", W * .2, H * .25, 30);
  }

  bubbles.forEach(b => {
    ctx.beginPath();
    ctx.strokeStyle = "#c4f5ff88";
    ctx.lineWidth = 1.5;
    ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
    ctx.stroke();
  });
}

function drawDecoration(symbol, x, y, size) {
  ctx.font = `${size}px Arial`;
  ctx.textAlign = "center";
  ctx.fillText(symbol, x, y);
}

function drawSubmarine() {
  ctx.save();
  ctx.translate(player.x, player.y);

  if (invulnerable > 0 && Math.floor(performance.now() / 100) % 2 === 0) {
    ctx.globalAlpha = .35;
  }

  // Submarine body
  ctx.fillStyle = "#ffd43b";
  ctx.strokeStyle = "#fff0a1";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.ellipse(0, 0, 32, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Front window
  ctx.fillStyle = "#2bd9ff";
  ctx.beginPath();
  ctx.ellipse(17, -2, 8, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Top cabin
  ctx.fillStyle = "#f4b928";
  ctx.fillRect(-10, -22, 17, 8);
  ctx.fillRect(-4, -28, 5, 7);

  // Tail
  ctx.fillStyle = "#e99b1c";
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  ctx.lineTo(-42, -12);
  ctx.lineTo(-39, 12);
  ctx.closePath();
  ctx.fill();

  // Propeller
  ctx.strokeStyle = "#d6f7ff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-43, -8);
  ctx.lineTo(-43, 8);
  ctx.stroke();

  // Shield ring
  if (shield > 0) {
    ctx.strokeStyle = "#58eaff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 42, 27, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawObjects() {
  objects.forEach(object => {
    ctx.save();
    ctx.translate(object.x, object.y);

    const symbols = {
      crystal: "💎",
      mine: "💣",
      hazard: level === 1 ? "🌿" : level === 2 ? "🪵" : level === 3 ? "🪨" : level === 4 ? "🔥" : "⚡",
      treasure: "🎁",
      shield: "🛡️",
      oxygen: "💧",
      repair: "❤️"
    };

    ctx.font = `${object.type === "treasure" ? 32 : 27}px Arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(symbols[object.type], 0, 0);

    ctx.restore();
  });
}

function drawParticles() {
  particles.forEach(p => {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.globalAlpha = 1;
}

function drawGame() {
  drawBackground();
  drawObjects();
  drawParticles();
  drawSubmarine();
}

function gameLoop(timestamp) {
  if (!running || paused || ended) return;

  if (!lastTime) lastTime = timestamp;

  const delta = Math.min((timestamp - lastTime) / 1000, .04);
  lastTime = timestamp;

  updateGame(delta);
  drawGame();

  if (running && !ended) {
    animationId = requestAnimationFrame(gameLoop);
  }
}

// ==========================================
// CONTROLS
// ==========================================

document.addEventListener("keydown", event => {
  const code = event.code;

  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
    event.preventDefault();
  }

  if (code === "KeyP" || code === "Escape") {
    if (!event.repeat) togglePause();
    return;
  }

  if (code === "KeyR" && ended) {
    startGame();
    return;
  }

  keys[code] = true;
});

document.addEventListener("keyup", event => {
  keys[event.code] = false;
});

function releaseTouchKeys() {
  keys = {};
}

touchButtons.forEach(button => {
  const code = button.dataset.key;

  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    if (!running || paused) return;
    keys[code] = true;
    button.setPointerCapture?.(event.pointerId);
  });

  ["pointerup", "pointercancel", "lostpointercapture"].forEach(type => {
    button.addEventListener(type, () => {
      keys[code] = false;
    });
  });
});

window.addEventListener("blur", releaseTouchKeys);

// ==========================================
// BUTTONS
// ==========================================

$("startBtn").addEventListener("click", startGame);
$("playAgainBtn").addEventListener("click", startGame);
$("pauseBtn").addEventListener("click", togglePause);
$("resumeBtn").addEventListener("click", resumeGame);
$("pauseRestartBtn").addEventListener("click", startGame);

$("soundBtn").addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  $("soundBtn").textContent = soundEnabled ? "🔊 Sound" : "🔇 Muted";
  if (soundEnabled) playTone(650);
});

// ==========================================
// INITIALIZE
// ==========================================

function initialRender() {
  updateHUD();
  drawGame();
}

initialRender();

console.log("🌊 Submarine Race - Final Version Ready!");
