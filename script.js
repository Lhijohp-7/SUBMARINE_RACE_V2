
// PHASE 10 - SUBMARINE OXYGEN SYSTEM

const gameContainer = document.getElementById("game-container");
const submarine = document.getElementById("submarine");

let keys = {};
let score = 0;
let health = 3;
let oxygen = 100;
let gameRunning = true;
let invulnerable = false;

let submarineX = 50;
let submarineY = 50;
let previousTime = 0;

const gameWidth = () => gameContainer.clientWidth;
const gameHeight = () => gameContainer.clientHeight;

// STYLES
const style = document.createElement("style");
style.textContent = `
#health-display {
  position:absolute;top:65px;left:20px;z-index:30;
  color:white;font-size:18px;font-weight:bold;
  font-family:Arial;text-shadow:0 0 8px cyan;
}
#oxygen-container {
  position:absolute;top:100px;left:20px;z-index:30;
  width:155px;color:white;font:bold 13px Arial;
}
#oxygen-bar {
  width:100%;height:12px;margin-top:5px;
  background:#18334b;border:1px solid #8beaff;
  border-radius:10px;overflow:hidden;
}
#oxygen-fill {
  width:100%;height:100%;
  background:linear-gradient(90deg,#00e5ff,#42ffb0);
  transition:width .2s;
}
#game-alert {
  position:absolute;top:42%;left:50%;
  transform:translate(-50%,-50%);z-index:40;
  color:white;font-size:25px;font-weight:bold;
  text-align:center;text-shadow:0 0 15px cyan;
  pointer-events:none;
}
#game-over-screen {
  position:absolute;inset:0;z-index:100;
  background:rgba(0,10,30,.92);
  display:flex;flex-direction:column;
  justify-content:center;align-items:center;
  color:white;font-family:Arial;text-align:center;
}
#game-over-screen h1 {color:#ff405d;font-size:34px;}
#restart-game {
  padding:13px 25px;border:0;border-radius:8px;
  background:#00cfff;color:#00152b;
  font-size:17px;font-weight:bold;cursor:pointer;
}
.submarine-hit {animation:hitFlash .2s alternate 5;}
@keyframes hitFlash {
  from {opacity:1;} to {opacity:.2;}
}
`;
document.head.appendChild(style);

// HEALTH DISPLAY
const healthDisplay = document.createElement("div");
healthDisplay.id = "health-display";
gameContainer.appendChild(healthDisplay);

function updateHealth() {
  healthDisplay.innerHTML =
    "HULL: " +
    "♥".repeat(health) +
    "<span style='color:#777'>" +
    "♥".repeat(3 - health) + "</span>";
}
updateHealth();

// OXYGEN DISPLAY
const oxygenContainer = document.createElement("div");
oxygenContainer.id = "oxygen-container";
oxygenContainer.innerHTML = `
  OXYGEN: <span id="oxygen-number">100%</span>
  <div id="oxygen-bar">
    <div id="oxygen-fill"></div>
  </div>
`;
gameContainer.appendChild(oxygenContainer);

function updateOxygen() {
  document.getElementById("oxygen-number").textContent =
    Math.ceil(oxygen) + "%";

  document.getElementById("oxygen-fill").style.width =
    oxygen + "%";

  if (oxygen <= 25) {
    document.getElementById("oxygen-fill").style.background =
      "#ff405d";
  }
}
updateOxygen();

// ALERT
const alertBox = document.createElement("div");
alertBox.id = "game-alert";
gameContainer.appendChild(alertBox);

function showAlert(message) {
  alertBox.textContent = message;
  setTimeout(() => {
    if (alertBox.textContent === message) {
      alertBox.textContent = "";
    }
  }, 1200);
}

// GAME OVER
function gameOver(reason) {
  if (!gameRunning) return;
  gameRunning = false;

  const screen = document.createElement("div");
  screen.id = "game-over-screen";
  screen.innerHTML = `
    <h1>SUBMARINE DISABLED</h1>
    <p>${reason}</p>
    <p>Energy collected: ${score}</p>
    <button id="restart-game">RESTART</button>
  `;
  gameContainer.appendChild(screen);

  document.getElementById("restart-game").addEventListener(
    "click", () => location.reload()
  );
}

// KEYBOARD CONTROLS
document.addEventListener("keydown", event => {
  keys[event.code] = true;
});

document.addEventListener("keyup", event => {
  keys[event.code] = false;
});

// TOUCH CONTROLS
const controls = {
  up: "ArrowUp",
  down: "ArrowDown",
  left: "ArrowLeft",
  right: "ArrowRight"
};

Object.keys(controls).forEach(direction => {
  const button = document.getElementById(direction);

  if (button) {
    button.addEventListener("pointerdown", event => {
      event.preventDefault();
      keys[controls[direction]] = true;
    });

    ["pointerup", "pointerleave", "pointercancel"].forEach(action => {
      button.addEventListener(action, () => {
        keys[controls[direction]] = false;
      });
    });
  }
});

// GATES
const gateLayer = document.createElement("div");
gateLayer.style.cssText =
  "position:absolute;inset:0;pointer-events:none;z-index:3;";
gameContainer.appendChild(gateLayer);

const gateStyle = document.createElement("style");
gateStyle.textContent = `
.underwater-gate {
  position:absolute;width:38px;
  background:linear-gradient(90deg,#075b85,#00cfff,#075b85);
  box-shadow:0 0 15px #00cfff;
}
`;
document.head.appendChild(gateStyle);

let gates = [];
let lastGateTime = 0;

function createGate() {
  const gap = 205;
  const height = gameHeight();
  const topHeight = Math.random() * (height - gap - 120) + 60;

  const top = document.createElement("div");
  top.className = "underwater-gate";
  top.style.left = gameWidth() + "px";
  top.style.top = "0";
  top.style.height = topHeight + "px";

  const bottom = document.createElement("div");
  bottom.className = "underwater-gate";
  bottom.style.left = gameWidth() + "px";
  bottom.style.top = topHeight + gap + "px";
  bottom.style.height = height - topHeight - gap + "px";

  gateLayer.append(top, bottom);
  gates.push({ top, bottom, x: gameWidth(), hit: false });
}

// CRYSTALS AND SCORE
const crystalLayer = document.createElement("div");
crystalLayer.style.cssText =
  "position:absolute;inset:0;pointer-events:none;z-index:5;";
gameContainer.appendChild(crystalLayer);

const scoreDisplay = document.createElement("div");
scoreDisplay.style.cssText =
  "position:absolute;top:20px;right:20px;z-index:30;color:white;font:bold 18px Arial;";
scoreDisplay.textContent = "ENERGY: 0";
gameContainer.appendChild(scoreDisplay);

let crystals = [];
let lastCrystalTime = 0;

function createCrystal() {
  const crystal = document.createElement("div");
  crystal.textContent = "💎";
  crystal.style.cssText =
    "position:absolute;left:" + gameWidth() +
    "px;top:" + (Math.random() * (gameHeight() - 100) + 50) +
    "px;font-size:25px;";
  crystalLayer.appendChild(crystal);
  crystals.push({ element: crystal, x: gameWidth() });
}

// COLLISION
function checkCollision(a, b) {
  const r1 = a.getBoundingClientRect();
  const r2 = b.getBoundingClientRect();

  return !(
    r1.right < r2.left ||
    r1.left > r2.right ||
    r1.bottom < r2.top ||
    r1.top > r2.bottom
  );
}

// DAMAGE SYSTEM
function damageSubmarine() {
  if (invulnerable || !gameRunning) return;

  health--;
  updateHealth();
  invulnerable = true;

  submarine.classList.add("submarine-hit");
  showAlert("HULL DAMAGED!");

  setTimeout(() => {
    submarine.classList.remove("submarine-hit");
    invulnerable = false;
  }, 1200);

  if (health <= 0) {
    gameOver("Your submarine ran out of health.");
  }
}

// MAIN GAME LOOP
function gameLoop(timestamp) {
  if (!gameRunning) return;

  const delta = previousTime
    ? Math.min((timestamp - previousTime) / 1000, 0.05)
    : 0;

  previousTime = timestamp;

  // OXYGEN DECREASES OVER TIME
  oxygen = Math.max(0, oxygen - 1.5 * delta);
  updateOxygen();

  if (oxygen <= 0) {
    gameOver("Your submarine ran out of oxygen.");
    return;
  }

  // SUBMARINE MOVEMENT
  const speed = 220 * delta;

  if (keys.ArrowUp || keys.KeyW) submarineY -= speed;
  if (keys.ArrowDown || keys.KeyS) submarineY += speed;
  if (keys.ArrowLeft || keys.KeyA) submarineX -= speed;
  if (keys.ArrowRight || keys.KeyD) submarineX += speed;

  submarineX = Math.max(0, Math.min(90, submarineX));
  submarineY = Math.max(5, Math.min(85, submarineY));

  submarine.style.left = submarineX + "%";
  submarine.style.top = submarineY + "%";

  // SPAWN GATES
  if (timestamp - lastGateTime > 2800) {
    createGate();
    lastGateTime = timestamp;
  }

  // SPAWN CRYSTALS
  if (timestamp - lastCrystalTime > 2200) {
    createCrystal();
    lastCrystalTime = timestamp;
  }

  // MOVE GATES
  gates.forEach((gate, index) => {
    gate.x -= 150 * delta;
    gate.top.style.left = gate.x + "px";
    gate.bottom.style.left = gate.x + "px";

    if (
      !gate.hit &&
      (checkCollision(submarine, gate.top) ||
       checkCollision(submarine, gate.bottom))
    ) {
      gate.hit = true;
      damageSubmarine();
      gate.top.remove();
      gate.bottom.remove();
    }

    if (gate.x < -50) {
      gate.top.remove();
      gate.bottom.remove();
      gates.splice(index, 1);
    }
  });

  // MOVE AND COLLECT CRYSTALS
  crystals.forEach((crystal, index) => {
    crystal.x -= 180 * delta;
    crystal.element.style.left = crystal.x + "px";

    if (checkCollision(submarine, crystal.element)) {
      score += 10;
      scoreDisplay.textContent = "ENERGY: " + score;
      crystal.element.remove();
      crystals.splice(index, 1);
    } else if (crystal.x < -40) {
      crystal.element.remove();
      crystals.splice(index, 1);
    }
  });

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
