
const submarine = document.getElementById("submarine");
const gameContainer = document.getElementById("game-container");

if (!submarine || !gameContainer) {
  console.error("Game elements not found!");
} else {

// CONTROLS
const buttons = {
  up: document.getElementById("up-button"),
  down: document.getElementById("down-button"),
  left: document.getElementById("left-button"),
  right: document.getElementById("right-button")
};

let submarineX = 0;
let submarineY = 0;
const moveSpeed = 4;

const keysPressed = new Set();
const touchDirections = new Set();

const keyMap = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyW: "up",
  KeyS: "down",
  KeyA: "left",
  KeyD: "right"
};

gameContainer.tabIndex = 0;

gameContainer.addEventListener("pointerdown", () => {
  gameContainer.focus({ preventScroll: true });
});

document.addEventListener("keydown", event => {
  const direction = keyMap[event.code];
  if (!direction) return;
  event.preventDefault();
  keysPressed.add(direction);
}, true);

document.addEventListener("keyup", event => {
  const direction = keyMap[event.code];
  if (!direction) return;
  event.preventDefault();
  keysPressed.delete(direction);
}, true);

window.addEventListener("blur", () => {
  keysPressed.clear();
  touchDirections.clear();
});

// MOBILE BUTTONS
function setupTouchButton(button, direction) {
  if (!button) return;

  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    touchDirections.add(direction);
    button.setPointerCapture(event.pointerId);
  });

  function release(event) {
    event.preventDefault();
    touchDirections.delete(direction);
  }

  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);

  button.addEventListener("lostpointercapture", () => {
    touchDirections.delete(direction);
  });
}

setupTouchButton(buttons.up, "up");
setupTouchButton(buttons.down, "down");
setupTouchButton(buttons.left, "left");
setupTouchButton(buttons.right, "right");

// PHASE 7 + 8 STYLING
const gameStyle = document.createElement("style");

gameStyle.textContent = `
#gate-layer, #crystal-layer {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

#gate-layer { z-index: 3; }
#crystal-layer { z-index: 5; }

.underwater-gate {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 38px;
}

.gate-section {
  position: absolute;
  left: 0;
  width: 100%;
  background: linear-gradient(90deg,#102e46,#24728d,#102b43);
  border: 1px solid #43eaff;
  box-shadow: 0 0 12px #00cfff,
              inset 0 0 12px rgba(0,220,255,.3);
}

.gate-light {
  position: absolute;
  left: -5px;
  width: 48px;
  height: 4px;
  background: #b9fbff;
  box-shadow: 0 0 12px 4px #00dfff;
}

.gate-top .gate-light { bottom: 0; }
.gate-bottom .gate-light { top: 0; }

#gate-alert {
  position: absolute;
  z-index: 8;
  top: 22%;
  left: 50%;
  transform: translateX(-50%);
  color: #ffdc75;
  font: 600 13px "Segoe UI", Arial, sans-serif;
  letter-spacing: 3px;
  opacity: 0;
  pointer-events: none;
  white-space: nowrap;
  text-shadow: 0 0 12px #ff9d32;
}

#gate-alert.show { opacity: 1; }

#game-score {
  position: absolute;
  z-index: 7;
  top: 14px;
  right: 18px;
  color: #a8faff;
  font: bold 18px "Segoe UI", sans-serif;
  letter-spacing: 2px;
  text-shadow: 0 0 12px #00dfff;
  pointer-events: none;
}

.energy-crystal {
  position: absolute;
  width: 24px;
  height: 24px;
  transform: rotate(45deg);
  border: 2px solid #b9ffff;
  background: linear-gradient(135deg,#e4ffff,#00d9ff,#0875b9);
  box-shadow: 0 0 12px 4px #00dfff,
              inset 0 0 8px white;
  border-radius: 5px;
}

.energy-crystal::after {
  content: "";
  position: absolute;
  inset: 5px;
  background: white;
  opacity: .8;
  box-shadow: 0 0 10px white;
}

.crystal-collected {
  animation: crystalFlash .35s ease-out forwards;
}

@keyframes crystalFlash {
  from { opacity: 1; transform: scale(1) rotate(45deg); }
  to { opacity: 0; transform: scale(2.5) rotate(135deg); }
}
`;

document.head.appendChild(gameStyle);

// GAME LAYERS
const gateLayer = document.createElement("div");
gateLayer.id = "gate-layer";
gameContainer.appendChild(gateLayer);

const crystalLayer = document.createElement("div");
crystalLayer.id = "crystal-layer";
gameContainer.appendChild(crystalLayer);

const alertMessage = document.createElement("div");
alertMessage.id = "gate-alert";
alertMessage.textContent = "WARNING — GATE COLLISION";
gameContainer.appendChild(alertMessage);

const scoreDisplay = document.createElement("div");
scoreDisplay.id = "game-score";
scoreDisplay.textContent = "ENERGY: 0";
gameContainer.appendChild(scoreDisplay);

// GAME DATA
let score = 0;
let gates = [];
let crystals = [];

let lastGateTime = 0;
let lastCrystalTime = 0;
let lastFrameTime = 0;

const gateWidth = 38;
const gateGap = 205;
const gateSpeed = 150;
const gateInterval = 2800;

const crystalSpeed = 180;
const crystalInterval = 2200;

// CREATE GATES
function createGate() {
  const height = gameContainer.clientHeight;
  const safeMargin = 90;

  const availableSpace = Math.max(
    1,
    height - gateGap - safeMargin * 2
  );

  const gapTop = safeMargin +
    Math.random() * availableSpace;

  const gapBottom = gapTop + gateGap;

  const gate = document.createElement("div");
  gate.className = "underwater-gate";

  const topSection = document.createElement("div");
  topSection.className = "gate-section gate-top";
  topSection.style.height = gapTop + "px";

  const topLight = document.createElement("div");
  topLight.className = "gate-light";
  topSection.appendChild(topLight);

  const bottomSection = document.createElement("div");
  bottomSection.className = "gate-section gate-bottom";
  bottomSection.style.height = (height - gapBottom) + "px";

  const bottomLight = document.createElement("div");
  bottomLight.className = "gate-light";
  bottomSection.appendChild(bottomLight);

  gate.appendChild(topSection);
  gate.appendChild(bottomSection);

  gateLayer.appendChild(gate);

  gates.push({
    element: gate,
    x: gameContainer.clientWidth,
    gapTop,
    gapBottom
  });
}

// CREATE ENERGY CRYSTALS
function createCrystal() {
  const crystal = document.createElement("div");
  crystal.className = "energy-crystal";

  const height = gameContainer.clientHeight;
  const safeY = Math.max(30, height - 60);

  const y = 30 + Math.random() * (safeY - 30);

  crystalLayer.appendChild(crystal);

  crystals.push({
    element: crystal,
    x: gameContainer.clientWidth,
    y
  });

  crystal.style.left = gameContainer.clientWidth + "px";
  crystal.style.top = y + "px";
}

// SCORE
function updateScore() {
  scoreDisplay.textContent = "ENERGY: " + score;
}

// CRYSTAL COLLECTION
function updateCrystals(deltaTime) {
  const sub = submarine.getBoundingClientRect();

  for (let i = crystals.length - 1; i >= 0; i--) {
    const crystal = crystals[i];

    crystal.x -= crystalSpeed * deltaTime;
    crystal.element.style.left = crystal.x + "px";

    const rect = crystal.element.getBoundingClientRect();

    const collected =
      sub.right > rect.left &&
      sub.left < rect.right &&
      sub.bottom > rect.top &&
      sub.top < rect.bottom;

    if (collected) {
      score += 10;
      updateScore();

      crystal.element.classList.add("crystal-collected");

      setTimeout(() => crystal.element.remove(), 350);

      crystals.splice(i, 1);
      continue;
    }

    if (crystal.x + 24 < 0) {
      crystal.element.remove();
      crystals.splice(i, 1);
    }
  }
}

// GATE COLLISION
function checkCollision(gate) {
  const sub = submarine.getBoundingClientRect();
  const gateRect = gate.element.getBoundingClientRect();

  const horizontalOverlap =
    sub.right > gateRect.left &&
    sub.left < gateRect.right;

  if (!horizontalOverlap) return false;

  const fitsGap =
    sub.top >= gateRect.top + gate.gapTop &&
    sub.bottom <= gateRect.top + gate.gapBottom;

  return !fitsGap;
}

// ALERT
let alertTimeout;

function showAlert() {
  alertMessage.classList.add("show");

  clearTimeout(alertTimeout);

  alertTimeout = setTimeout(() => {
    alertMessage.classList.remove("show");
  }, 1100);
}

// SUBMARINE MOVEMENT
function moveSubmarine() {
  let horizontal = 0;
  let vertical = 0;

  if (keysPressed.has("left") || touchDirections.has("left")) horizontal--;
  if (keysPressed.has("right") || touchDirections.has("right")) horizontal++;
  if (keysPressed.has("up") || touchDirections.has("up")) vertical--;
  if (keysPressed.has("down") || touchDirections.has("down")) vertical++;

  if (horizontal && vertical) {
    horizontal *= Math.SQRT1_2;
    vertical *= Math.SQRT1_2;
  }

  submarineX += horizontal * moveSpeed;
  submarineY += vertical * moveSpeed;

  const bounds = gameContainer.getBoundingClientRect();

  const maxX = (bounds.width - submarine.offsetWidth) / 2;
  const maxY = (bounds.height - submarine.offsetHeight) / 2;

  submarineX = Math.max(-maxX, Math.min(maxX, submarineX));
  submarineY = Math.max(-maxY, Math.min(maxY, submarineY));

  submarine.style.left = `calc(50% + ${submarineX}px)`;
  submarine.style.top = `calc(57% + ${submarineY}px)`;
}

// UPDATE GATES
function updateGates(deltaTime) {
  for (let i = gates.length - 1; i >= 0; i--) {
    const gate = gates[i];

    gate.x -= gateSpeed * deltaTime;
    gate.element.style.left = gate.x + "px";

    if (checkCollision(gate)) {
      showAlert();

      submarineX = 0;
      submarineY = 0;

      submarine.style.left = "50%";
      submarine.style.top = "57%";

      gate.element.remove();
      gates.splice(i, 1);
      continue;
    }

    if (gate.x + gateWidth < 0) {
      gate.element.remove();
      gates.splice(i, 1);
    }
  }
}

// MAIN LOOP
function gameLoop(timestamp) {
  const deltaTime = lastFrameTime
    ? Math.min((timestamp - lastFrameTime) / 1000, 0.05)
    : 0;

  lastFrameTime = timestamp;

  moveSubmarine();

  if (timestamp - lastGateTime > gateInterval) {
    createGate();
    lastGateTime = timestamp;
  }

  if (timestamp - lastCrystalTime > crystalInterval) {
    createCrystal();
    lastCrystalTime = timestamp;
  }

  updateGates(deltaTime);
  updateCrystals(deltaTime);

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);

}
