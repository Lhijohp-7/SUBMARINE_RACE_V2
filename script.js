
// ==========================================
// SUBMARINE RACE - PHASE 26
// CRYSTAL COMBO & SCORE MULTIPLIER
// ==========================================

const gameContainer = document.getElementById("game-container");
const submarine = document.getElementById("submarine");

let health = 3, maxHealth = 3;
let oxygen = 100, maxOxygen = 100;
let score = 0, levelScore = 0, level = 1;

let submarineX = 15, submarineY = 50;
let gameOver = false, paused = false, invulnerable = false;
let shieldActive = false, speedActive = false;
let speedMultiplier = 1;

let healthUpgrade = 0, oxygenUpgrade = 0, movementUpgrade = 0;

let gates = [], crystals = [], mines = [], challenges = [];
let powerUps = [], treasures = [];
let keys = {};
let lastTime = 0;

let gateTimer = 0, crystalTimer = 0, mineTimer = 0;
let challengeTimer = 0, powerUpTimer = 0, oxygenTimer = 0;
let treasureTimer = 0, survivalTimer = 0, trailTimer = 0;

// Phase 26 combo system
let combo = 0;
let comboMultiplier = 1;
let comboTimer = 0;
let comboBest = 0;
let totalTreasures = 0;

const LEVEL_NAMES = [
  "Coral Reef", "Sunken Ship", "Dark Abyss",
  "Volcanic Depths", "Lost Atlantis"
];

// ==========================================
// STYLES
// ==========================================

const style = document.createElement("style");
style.textContent = `
#game-hud {
  position:absolute;top:10px;left:10px;z-index:100;
  color:white;font-family:Arial;font-weight:bold;
  text-shadow:0 2px 5px black;line-height:1.6;
  pointer-events:none;
}
.hud-bar {
  width:125px;height:9px;background:#263746;
  border-radius:10px;overflow:hidden;
}
.hud-fill {height:100%;border-radius:10px;transition:width .2s}
#health-fill {background:#ff4757}
#oxygen-fill {background:#00d2ff}
#powerup-message {
  position:absolute;top:18%;left:50%;
  transform:translateX(-50%);z-index:150;
  color:white;font:bold 18px Arial;
  text-shadow:0 2px 8px black;text-align:center;
  pointer-events:none;
}
#mission-panel {
  position:absolute;right:10px;top:10px;z-index:100;
  background:rgba(0,0,0,.55);color:white;
  padding:10px;border-radius:10px;
  font:12px Arial;max-width:155px;
  pointer-events:none;
}
#mission-title {font-weight:bold;color:#ffe66d;margin-bottom:5px}
#mission-progress {margin-top:5px;color:#7df9ff}
#upgrade-panel {
  position:absolute;right:10px;bottom:12px;
  z-index:130;display:flex;flex-direction:column;gap:5px;
}
.upgrade-button {
  border:1px solid #8be9ff;border-radius:8px;
  padding:7px 9px;background:rgba(0,25,55,.9);
  color:white;font-size:11px;font-weight:bold;
}
.upgrade-button:disabled {opacity:.45}
#skin-panel {
  position:absolute;left:10px;bottom:12px;
  z-index:140;background:rgba(0,15,40,.9);
  padding:9px;border:1px solid #65dfff;
  border-radius:10px;color:white;font:12px Arial;
  display:flex;flex-direction:column;gap:6px;
  max-width:145px;
}
.skin-button {
  border:1px solid #aaa;border-radius:6px;
  padding:6px;background:#17324b;color:white;
  font-weight:bold;text-align:left;
}
.skin-button.selected {border:2px solid #ffe66d}
.powerup {
  position:absolute;width:34px;height:34px;
  border-radius:50%;display:flex;align-items:center;
  justify-content:center;font-size:21px;z-index:8;
  animation:powerFloat 1.2s ease-in-out infinite alternate;
}
@keyframes powerFloat {
  from {transform:translateY(-5px)}
  to {transform:translateY(5px)}
}
.power-shield {background:#168cff}
.power-oxygen {background:#00bfa5}
.power-repair {background:#e84393}
.power-speed {background:#ff9f1a}
.treasure {
  position:absolute;width:42px;height:42px;
  display:flex;align-items:center;justify-content:center;
  font-size:34px;z-index:12;
  animation:treasureFloat 1s ease-in-out infinite alternate;
  filter:drop-shadow(0 0 9px gold);
}
@keyframes treasureFloat {
  from {transform:translateY(-6px) rotate(-5deg)}
  to {transform:translateY(6px) rotate(5deg)}
}
#combo-panel {
  position:absolute;top:125px;left:10px;z-index:110;
  color:#fff;font:bold 15px Arial;
  text-shadow:0 2px 6px black;
  background:rgba(0,0,0,.5);
  border:1px solid #ffe66d;border-radius:9px;
  padding:7px 10px;pointer-events:none;
}
#combo-value {color:#ffe66d;font-size:19px}
.combo-pop {
  position:absolute;z-index:180;color:#ffe66d;
  font:bold 22px Arial;text-shadow:0 2px 8px black;
  pointer-events:none;animation:comboPop .9s forwards;
}
@keyframes comboPop {
  to {transform:translateY(-45px) scale(1.4);opacity:0}
}
.collision-effect {
  position:absolute;width:25px;height:25px;
  border:3px solid white;border-radius:50%;
  pointer-events:none;z-index:20;
  animation:effectPop .45s forwards;
}
.treasure-effect {
  border-color:#ffe66d;box-shadow:0 0 15px gold;
}
@keyframes effectPop {
  to {transform:scale(2.5);opacity:0}
}
.custom-trail {
  position:absolute;width:9px;height:9px;
  border-radius:50%;pointer-events:none;
  z-index:5;animation:trailFade .7s forwards;
}
@keyframes trailFade {
  to {opacity:0;transform:scale(.2)}
}
#pause-button {
  position:absolute;top:12px;right:175px;z-index:160;
  padding:8px 13px;border:1px solid white;
  border-radius:8px;background:#073b5c;
  color:white;font-weight:bold;font-size:13px;
}
#pause-overlay {
  position:absolute;inset:0;z-index:190;
  background:rgba(0,0,0,.78);
  display:flex;flex-direction:column;
  align-items:center;justify-content:center;
  color:white;font-family:Arial;text-align:center;
}
.pause-action {
  padding:12px 25px;margin:7px;
  min-width:150px;border:0;border-radius:9px;
  background:#00bcd4;color:white;
  font-size:16px;font-weight:bold;
}
`;
document.getElementById("phase-style")?.remove();
style.id = "phase-style";
document.head.appendChild(style);

// ==========================================
// HUD
// ==========================================

const hud = document.createElement("div");
hud.id = "game-hud";
hud.innerHTML = `
  <div id="level-text"></div>
  <div>Score: <span id="score-text">0</span></div>
  <div>Health</div>
  <div class="hud-bar"><div id="health-fill" class="hud-fill"></div></div>
  <div>Oxygen</div>
  <div class="hud-bar"><div id="oxygen-fill" class="hud-fill"></div></div>
  <div>Crystals: <span id="crystal-text">0</span>/10</div>
  <div>💰 Treasures: <span id="treasure-text">0</span></div>
`;
gameContainer.appendChild(hud);

const comboPanel = document.createElement("div");
comboPanel.id = "combo-panel";
comboPanel.innerHTML = `
  🔥 COMBO: <span id="combo-value">0</span>
  <div id="combo-multiplier">Multiplier: x1</div>
`;
gameContainer.appendChild(comboPanel);

function updateComboHUD() {
  document.getElementById("combo-value").textContent = combo;
  document.getElementById("combo-multiplier").textContent =
    "Multiplier: x" + comboMultiplier;
}

let treasureCount = 0;

const missionPanel = document.createElement("div");
missionPanel.id = "mission-panel";
missionPanel.innerHTML = `
  <div id="mission-title">MISSION</div>
  <div id="mission-name"></div>
  <div id="mission-progress"></div>
`;
gameContainer.appendChild(missionPanel);

const message = document.createElement("div");
message.id = "powerup-message";
gameContainer.appendChild(message);

function showMessage(text) {
  message.textContent = text;
  clearTimeout(showMessage.timer);
  showMessage.timer = setTimeout(() => {
    if (!paused) message.textContent = "";
  },1600);
}

function updateHUD() {
  document.getElementById("score-text").textContent = score;
  document.getElementById("crystal-text").textContent = levelScore;
  document.getElementById("treasure-text").textContent = treasureCount;

  document.getElementById("health-fill").style.width =
    (health / maxHealth * 100) + "%";
  document.getElementById("oxygen-fill").style.width =
    (oxygen / maxOxygen * 100) + "%";

  document.getElementById("level-text").textContent =
    "LEVEL " + level + " - " + LEVEL_NAMES[level - 1].toUpperCase();
}

// ==========================================
// PHASE 26 - COMBO SYSTEM
// ==========================================

function addCombo() {
  combo++;
  comboTimer = 4000;

  if (combo >= 10) comboMultiplier = 3;
  else if (combo >= 5) comboMultiplier = 2;
  else comboMultiplier = 1;

  comboBest = Math.max(comboBest,combo);

  const bonus = 10 * comboMultiplier;
  score += bonus;

  updateComboHUD();
  updateHUD();
  updateUpgradeButtons();

  if (combo === 5 || combo === 10 || combo === 15) {
    showMessage("🔥 " + combo + " CRYSTAL COMBO! x" + comboMultiplier);
    createComboPop("x" + comboMultiplier + " BONUS!");
  }
}

function breakCombo() {
  if (combo > 0) {
    showMessage("COMBO LOST!");
  }

  combo = 0;
  comboMultiplier = 1;
  comboTimer = 0;
  updateComboHUD();
}

function createComboPop(text) {
  const pop = document.createElement("div");
  pop.className = "combo-pop";
  pop.textContent = text;
  pop.style.left = submarineX + "%";
  pop.style.top = submarineY + "%";
  gameContainer.appendChild(pop);
  setTimeout(() => pop.remove(),900);
}

// ==========================================
// PAUSE & RESUME
// ==========================================

const pauseButton = document.createElement("button");
pauseButton.id = "pause-button";
pauseButton.textContent = "⏸ PAUSE";
gameContainer.appendChild(pauseButton);

const pauseOverlay = document.createElement("div");
pauseOverlay.id = "pause-overlay";
pauseOverlay.style.display = "none";
pauseOverlay.innerHTML = `
  <h1>⏸ GAME PAUSED</h1>
  <p>Your underwater adventure is on hold.</p>
  <button class="pause-action" id="resume-game">▶ RESUME</button>
  <button class="pause-action" id="restart-paused-game">↻ RESTART</button>
`;
gameContainer.appendChild(pauseOverlay);

function pauseGame() {
  if (gameOver || paused) return;
  paused = true;
  keys = {};
  pauseOverlay.style.display = "flex";
  pauseButton.textContent = "▶ RESUME";
}

function resumeGame() {
  if (gameOver || !paused) return;
  paused = false;
  pauseOverlay.style.display = "none";
  pauseButton.textContent = "⏸ PAUSE";
  lastTime = 0;
}

function togglePause() {
  if (paused) resumeGame();
  else pauseGame();
}

pauseButton.onclick = togglePause;
document.getElementById("resume-game").onclick = resumeGame;
document.getElementById("restart-paused-game").onclick =
  () => location.reload();

// ==========================================
// CUSTOMIZATION
// ==========================================

const skins = [
  {name:"Classic Yellow",color:"#ffd43b",glow:"#fff176",price:0},
  {name:"Ocean Blue",color:"#2196f3",glow:"#80d8ff",price:50},
  {name:"Neon Green",color:"#39ff14",glow:"#b2ff59",price:100},
  {name:"Royal Purple",color:"#9c27b0",glow:"#ea80fc",price:150},
  {name:"Fire Red",color:"#ff3d00",glow:"#ffab91",price:200}
];

let selectedSkin = 0;
let unlockedSkins = [0];

const skinPanel = document.createElement("div");
skinPanel.id = "skin-panel";
skinPanel.innerHTML =
  `<strong>🚤 SUBMARINE SKINS</strong><div id="skin-options"></div>`;
gameContainer.appendChild(skinPanel);

function applySkin(index) {
  const skin = skins[index];
  submarine.style.filter = `drop-shadow(0 0 9px ${skin.glow})`;
  submarine.style.borderColor = skin.color;
  submarine.style.setProperty("--submarine-color",skin.color);
  submarine.style.outline = `2px solid ${skin.color}`;
  submarine.style.outlineOffset = "2px";
  selectedSkin = index;
  renderSkins();
  showMessage("🚤 " + skin.name + " SELECTED!");
}

function renderSkins() {
  const options = document.getElementById("skin-options");
  options.innerHTML = "";

  skins.forEach((skin,index) => {
    const button = document.createElement("button");
    button.className = "skin-button";
    if (selectedSkin === index) button.classList.add("selected");

    const unlocked = unlockedSkins.includes(index);
    button.textContent = unlocked
      ? (selectedSkin === index ? "✓ " : "") + skin.name
      : skin.name + " - " + skin.price + " pts";

    button.onclick = () => {
      if (paused || gameOver) return;

      if (unlocked) {
        applySkin(index);
        return;
      }

      if (score < skin.price) {
        showMessage("NOT ENOUGH SCORE!");
        return;
      }

      score -= skin.price;
      unlockedSkins.push(index);
      updateHUD();
      applySkin(index);
      updateUpgradeButtons();
    };

    options.appendChild(button);
  });
}

// ==========================================
// SUBMARINE TRAIL
// ==========================================

function createTrail(delta) {
  trailTimer += delta;
  if (trailTimer < 100) return;
  trailTimer = 0;

  const trail = document.createElement("div");
  trail.className = "custom-trail";
  trail.style.left = (submarineX - 1) + "%";
  trail.style.top = (submarineY + 2) + "%";
  trail.style.background = skins[selectedSkin].glow;
  gameContainer.appendChild(trail);
  setTimeout(() => trail.remove(),700);
}

// ==========================================
// UPGRADES
// ==========================================

const upgradePanel = document.createElement("div");
upgradePanel.id = "upgrade-panel";
upgradePanel.innerHTML = `
  <button class="upgrade-button" id="upgrade-health">❤️ Hull +1 (100)</button>
  <button class="upgrade-button" id="upgrade-oxygen">💧 Oxygen +25 (100)</button>
  <button class="upgrade-button" id="upgrade-speed">⚡ Speed +10% (100)</button>
`;
gameContainer.appendChild(upgradePanel);

function buyUpgrade(type) {
  if (paused || gameOver) return;
  if (score < 100) return showMessage("NOT ENOUGH SCORE!");

  if (type === "health") {
    if (healthUpgrade >= 2) return showMessage("MAX HEALTH!");
    score -= 100;
    healthUpgrade++;
    maxHealth++;
    health = maxHealth;
    showMessage("❤️ HULL UPGRADED!");
  }

  if (type === "oxygen") {
    if (oxygenUpgrade >= 2) return showMessage("MAX OXYGEN!");
    score -= 100;
    oxygenUpgrade++;
    maxOxygen += 25;
    oxygen = maxOxygen;
    showMessage("💧 OXYGEN UPGRADED!");
  }

  if (type === "speed") {
    if (movementUpgrade >= 2) return showMessage("MAX SPEED!");
    score -= 100;
    movementUpgrade++;
    showMessage("⚡ SPEED UPGRADED!");
  }

  updateHUD();
  updateUpgradeButtons();
}

function updateUpgradeButtons() {
  document.getElementById("upgrade-health").disabled =
    score < 100 || healthUpgrade >= 2;
  document.getElementById("upgrade-oxygen").disabled =
    score < 100 || oxygenUpgrade >= 2;
  document.getElementById("upgrade-speed").disabled =
    score < 100 || movementUpgrade >= 2;

  document.getElementById("upgrade-health").textContent =
    healthUpgrade >= 2 ? "❤️ Hull MAX" : "❤️ Hull +1 (100)";
  document.getElementById("upgrade-oxygen").textContent =
    oxygenUpgrade >= 2 ? "💧 Oxygen MAX" : "💧 Oxygen +25 (100)";
  document.getElementById("upgrade-speed").textContent =
    movementUpgrade >= 2 ? "⚡ Speed MAX" : "⚡ Speed +10% (100)";
}

document.getElementById("upgrade-health").onclick =
  () => buyUpgrade("health");
document.getElementById("upgrade-oxygen").onclick =
  () => buyUpgrade("oxygen");
document.getElementById("upgrade-speed").onclick =
  () => buyUpgrade("speed");

// ==========================================
// MISSIONS
// ==========================================

let missionIndex = 0, missionProgress = 0, missionCompleted = false;

const missions = [
  {name:"Collect 5 crystals",target:5,type:"crystal",reward:50},
  {name:"Pass 3 gates",target:3,type:"gate",reward:60},
  {name:"Collect 8 crystals",target:8,type:"crystal",reward:80},
  {name:"Survive for 30 seconds",target:30,type:"time",reward:100},
  {name:"Pass 5 gates",target:5,type:"gate",reward:120}
];

function updateMission() {
  const mission = missions[missionIndex];

  if (!mission) {
    document.getElementById("mission-name").textContent =
      "All missions completed!";
    document.getElementById("mission-progress").textContent = "🏆 Explorer!";
    return;
  }

  document.getElementById("mission-name").textContent = mission.name;
  document.getElementById("mission-progress").textContent =
    missionProgress + " / " + mission.target;
}

function progressMission(type,amount = 1) {
  if (missionCompleted) return;

  const mission = missions[missionIndex];
  if (!mission || mission.type !== type) return;

  missionProgress += amount;

  if (missionProgress >= mission.target) {
    missionCompleted = true;
    score += mission.reward;
    showMessage("🏆 MISSION COMPLETE! +" + mission.reward);
    updateHUD();

    setTimeout(() => {
      if (gameOver) return;
      missionIndex++;
      missionProgress = 0;
      missionCompleted = false;
      updateMission();
      updateUpgradeButtons();
      renderSkins();
      showMessage("NEW MISSION!");
    },1200);
  } else {
    updateMission();
  }
}

// ==========================================
// ENVIRONMENTS
// ==========================================

const environmentLayer = document.createElement("div");
environmentLayer.style.cssText =
  "position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1";
gameContainer.appendChild(environmentLayer);

function addDecoration(symbol,left,top,size) {
  const item = document.createElement("div");
  item.textContent = symbol;
  item.style.cssText =
    `position:absolute;left:${left};top:${top};font-size:${size}px;opacity:.7`;
  environmentLayer.appendChild(item);
}

function createEnvironment() {
  environmentLayer.innerHTML = "";

  const backgrounds = [
    ["#ff8c42","#087e8b"],
    ["#8b6b4a","#142c42"],
    ["#161b4a","#020617"],
    ["#ff5722","#401414"],
    ["#4b3f91","#061a40"]
  ];

  gameContainer.style.background =
    `linear-gradient(180deg,${backgrounds[level - 1][0]},${backgrounds[level - 1][1]})`;

  if (level === 1) {
    for (let i = 0; i < 8; i++) {
      addDecoration("🌿",i * 13 + "%","85%",30);
      addDecoration("🪸",i * 13 + "%","94%",28);
    }
    addDecoration("🐠","65%","25%",30);
    addDecoration("🐟","35%","40%",25);
  }

  if (level === 2) {
    addDecoration("🚢","65%","72%",75);
    addDecoration("⚓","80%","88%",35);
    addDecoration("🌿","15%","90%",35);
    addDecoration("📦","35%","85%",30);
  }

  if (level === 3) {
    addDecoration("🪼","65%","30%",40);
    addDecoration("🦑","85%","65%",40);
    addDecoration("🪨","20%","90%",35);
  }

  if (level === 4) {
    addDecoration("🌋","75%","85%",65);
    addDecoration("🔥","35%","70%",35);
    addDecoration("🪨","15%","92%",35);
  }

  if (level === 5) {
    addDecoration("🏛️","70%","78%",75);
    addDecoration("🗿","20%","85%",45);
    addDecoration("💎","45%","30%",30);
    addDecoration("🏛️","90%","90%",50);
  }
}

// ==========================================
// OBJECT LAYERS
// ==========================================

function createLayer(id) {
  const layer = document.createElement("div");
  layer.id = id;
  layer.style.cssText =
    "position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:10";
  gameContainer.appendChild(layer);
  return layer;
}

const gateLayer = createLayer("gate-layer");
const crystalLayer = createLayer("crystal-layer");
const mineLayer = createLayer("mine-layer");
const challengeLayer = createLayer("challenge-layer");
const powerUpLayer = createLayer("powerup-layer");
const treasureLayer = createLayer("treasure-layer");
const effectLayer = createLayer("effect-layer");

function createObject(layer,symbol,x,y,size) {
  const element = document.createElement("div");
  element.textContent = symbol;
  element.style.cssText =
    `position:absolute;font-size:${size}px;left:${x}%;top:${y}%;`;
  layer.appendChild(element);
  return {element,x,y};
}

function positionObject(object) {
  object.element.style.left = object.x + "%";
  object.element.style.top = object.y + "%";
}

// ==========================================
// POWER-UPS
// ==========================================

const POWER_TYPES = [
  {type:"shield",symbol:"🛡️",className:"power-shield"},
  {type:"oxygen",symbol:"💧",className:"power-oxygen"},
  {type:"repair",symbol:"❤️",className:"power-repair"},
  {type:"speed",symbol:"⚡",className:"power-speed"}
];

function createPowerUp() {
  if (powerUps.length >= 2) return;

  const selected =
    POWER_TYPES[Math.floor(Math.random() * POWER_TYPES.length)];

  const element = document.createElement("div");
  element.className = "powerup " + selected.className;
  element.textContent = selected.symbol;
  powerUpLayer.appendChild(element);

  powerUps.push({
    element,type:selected.type,
    x:105,y:15 + Math.random() * 70
  });
}

function collectPowerUp(power) {
  power.element.remove();

  if (power.type === "shield") {
    shieldActive = true;
    showMessage("🛡️ SHIELD ACTIVATED!");
    setTimeout(() => {
      shieldActive = false;
      if (!gameOver) showMessage("SHIELD EXPIRED");
    },6000);
  }

  if (power.type === "oxygen") {
    oxygen = Math.min(maxOxygen,oxygen + 35);
    showMessage("💧 OXYGEN REFILLED!");
  }

  if (power.type === "repair") {
    health = Math.min(maxHealth,health + 1);
    showMessage("❤️ HULL REPAIRED!");
  }

  if (power.type === "speed") {
    speedActive = true;
    speedMultiplier = 1.7;
    showMessage("⚡ SPEED BOOST!");
    setTimeout(() => {
      speedActive = false;
      speedMultiplier = 1;
      if (!gameOver) showMessage("SPEED NORMAL");
    },5000);
  }

  score += 15;
  updateHUD();
  updateUpgradeButtons();
}

// ==========================================
// TREASURE SYSTEM
// ==========================================

function createTreasure() {
  if (treasures.length >= 1) return;

  const element = document.createElement("div");
  element.className = "treasure";
  element.textContent = "🎁";
  treasureLayer.appendChild(element);

  treasures.push({
    element,x:105,y:15 + Math.random() * 70,reward:50
  });
}

function collectTreasure(treasure,index) {
  treasure.element.remove();
  treasures.splice(index,1);

  score += treasure.reward;
  treasureCount++;
  totalTreasures++;

  createEffect(submarineX,submarineY);
  effectLayer.lastChild?.classList.add("treasure-effect");

  showMessage("💰 TREASURE FOUND! +50 POINTS!");
  updateHUD();
  updateUpgradeButtons();
}

function updateTreasures(speed) {
  for (let i = treasures.length - 1; i >= 0; i--) {
    const treasure = treasures[i];
    treasure.x -= speed * .75;
    treasure.y += Math.sin(Date.now() / 350 + i) * .04;
    positionObject(treasure);

    if (isColliding(submarine,treasure.element)) {
      collectTreasure(treasure,i);
      continue;
    }

    if (treasure.x < -10) {
      treasure.element.remove();
      treasures.splice(i,1);
    }
  }
}

// ==========================================
// OBSTACLES
// ==========================================

function createGate() {
  const gap = Math.max(28,42 - level * 2);
  const gapY = 20 + Math.random() * (65 - gap / 2);

  const top = createObject(gateLayer,"",105,0,30);
  const bottom = createObject(gateLayer,"",105,gapY + gap,30);

  top.element.style.width = "28px";
  top.element.style.height = gapY + "%";
  top.element.style.background = "#16a34a";

  bottom.element.style.width = "28px";
  bottom.element.style.height = (100 - gapY - gap) + "%";
  bottom.element.style.background = "#16a34a";

  gates.push({top,bottom,x:105,gapY,gap,passed:false});
}

function createCrystal() {
  crystals.push(createObject(
    crystalLayer,"💎",105,15 + Math.random() * 70,25
  ));
}

function createMine() {
  mines.push(createObject(
    mineLayer,"💣",105,15 + Math.random() * 70,27
  ));
}

function createChallenge() {
  const symbols = ["🌿","🪵","🔮","🔥","⚡"];
  challenges.push(createObject(
    challengeLayer,symbols[level - 1],
    105,15 + Math.random() * 70,32
  ));
}

// ==========================================
// COLLISION & EFFECTS
// ==========================================

function isColliding(a,b) {
  const A = a.getBoundingClientRect();
  const B = b.getBoundingClientRect();

  return !(
    A.right < B.left || A.left > B.right ||
    A.bottom < B.top || A.top > B.bottom
  );
}

function createEffect(x,y) {
  const effect = document.createElement("div");
  effect.className = "collision-effect";
  effect.style.left = x + "%";
  effect.style.top = y + "%";
  effectLayer.appendChild(effect);
  setTimeout(() => effect.remove(),500);
}

function damagePlayer() {
  if (shieldActive) {
    shieldActive = false;
    showMessage("🛡️ SHIELD BLOCKED DAMAGE!");
    createEffect(submarineX,submarineY);
    breakCombo();
    return;
  }

  if (invulnerable || gameOver) return;

  health--;
  invulnerable = true;
  breakCombo();

  createEffect(submarineX,submarineY);
  updateHUD();
  submarine.style.opacity = ".4";

  setTimeout(() => {
    invulnerable = false;
    submarine.style.opacity = "1";
  },1200);

  if (health <= 0) endGame();
}

// ==========================================
// LEVEL PROGRESSION
// ==========================================

function nextLevel() {
  if (level >= 5) {
    endGame(true);
    return;
  }

  level++;
  levelScore = 0;
  breakCombo();

  gates.forEach(g => {
    g.top.element.remove();
    g.bottom.element.remove();
  });

  [crystals,mines,challenges,powerUps,treasures].forEach(array => {
    array.forEach(item => item.element.remove());
  });

  gates = [];
  crystals = [];
  mines = [];
  challenges = [];
  powerUps = [];
  treasures = [];

  [
    gateLayer,crystalLayer,mineLayer,
    challengeLayer,powerUpLayer,treasureLayer
  ].forEach(layer => layer.innerHTML = "");

  createEnvironment();
  showMessage("LEVEL " + level + " - " + LEVEL_NAMES[level - 1]);
  updateHUD();
}

// ==========================================
// GAME OVER
// ==========================================

function endGame(won = false) {
  if (gameOver) return;

  gameOver = true;
  paused = false;
  pauseOverlay.style.display = "none";
  pauseButton.style.display = "none";

  const screen = document.createElement("div");
  screen.style.cssText = `
    position:absolute;inset:0;z-index:200;
    background:rgba(0,0,0,.85);
    display:flex;flex-direction:column;
    align-items:center;justify-content:center;
    color:white;font-family:Arial;text-align:center;
  `;

  screen.innerHTML = `
    <h1>${won ? "🏆 OCEAN MASTER!" : "🚨 GAME OVER"}</h1>
    <h2>${won ? "All 5 levels completed!" : "Adventure ended!"}</h2>
    <h2>Final Score: ${score}</h2>
    <h3>💰 Treasures: ${treasureCount}</h3>
    <h3>🔥 Best Combo: ${comboBest}</h3>
    <button id="restart-game"
      style="padding:13px 28px;border:0;border-radius:10px;
      background:#00bcd4;color:white;font-size:18px;font-weight:bold;">
      PLAY AGAIN
    </button>
  `;

  gameContainer.appendChild(screen);
  document.getElementById("restart-game").onclick =
    () => location.reload();
}

// ==========================================
// CONTROLS
// ==========================================

document.addEventListener("keydown",event => {
  if (event.code === "KeyP" || event.code === "Escape") {
    event.preventDefault();
    if (!event.repeat) togglePause();
    return;
  }

  if (paused || gameOver) return;
  keys[event.code] = true;
});

document.addEventListener("keyup",event => {
  keys[event.code] = false;
});

function setupTouch(id,code) {
  const button = document.getElementById(id);
  if (!button) return;

  button.addEventListener("pointerdown",event => {
    if (paused || gameOver) return;
    event.preventDefault();
    keys[code] = true;
  });

  ["pointerup","pointerleave","pointercancel"].forEach(type => {
    button.addEventListener(type,() => keys[code] = false);
  });
}

setupTouch("up","ArrowUp");
setupTouch("down","ArrowDown");
setupTouch("left","ArrowLeft");
setupTouch("right","ArrowRight");

// ==========================================
// PLAYER MOVEMENT
// ==========================================

function movePlayer(delta) {
  const movement =
    .035 * delta * speedMultiplier * (1 + movementUpgrade * .1);

  if (keys.ArrowUp || keys.KeyW) submarineY -= movement;
  if (keys.ArrowDown || keys.KeyS) submarineY += movement;
  if (keys.ArrowLeft || keys.KeyA) submarineX -= movement;
  if (keys.ArrowRight || keys.KeyD) submarineX += movement;

  submarineX = Math.max(2,Math.min(85,submarineX));
  submarineY = Math.max(5,Math.min(88,submarineY));

  submarine.style.left = submarineX + "%";
  submarine.style.top = submarineY + "%";
}

// ==========================================
// UPDATE OBJECTS
// ==========================================

function updateObjects(delta) {
  const speed = (.018 + level * .004) * delta;

  for (let i = gates.length - 1; i >= 0; i--) {
    const gate = gates[i];
    gate.x -= speed;
    gate.top.element.style.left = gate.x + "%";
    gate.bottom.element.style.left = gate.x + "%";

    if (!gate.passed &&
        gate.x < submarineX + 5 &&
        gate.x > submarineX - 5) {
      gate.passed = true;

      const safe =
        submarineY > gate.gapY + 2 &&
        submarineY < gate.gapY + gate.gap - 5;

      if (!safe) {
        damagePlayer();
      } else {
        score += 10;
        progressMission("gate");
        updateHUD();
        updateUpgradeButtons();
      }
    }

    if (gate.x < -10) {
      gate.top.element.remove();
      gate.bottom.element.remove();
      gates.splice(i,1);
    }
  }

  for (let i = crystals.length - 1; i >= 0; i--) {
    const crystal = crystals[i];
    crystal.x -= speed;
    positionObject(crystal);

    if (isColliding(submarine,crystal.element)) {
      levelScore++;
      addCombo();
      progressMission("crystal");

      crystal.element.remove();
      crystals.splice(i,1);

      if (levelScore >= 10) {
        nextLevel();
        return;
      }
      continue;
    }

    if (crystal.x < -10) {
      crystal.element.remove();
      crystals.splice(i,1);
      breakCombo();
    }
  }

  for (let i = mines.length - 1; i >= 0; i--) {
    const mine = mines[i];
    mine.x -= speed;
    mine.y += Math.sin(Date.now() / 300 + i) * .08;
    positionObject(mine);

    if (isColliding(submarine,mine.element)) {
      damagePlayer();
      mine.element.remove();
      mines.splice(i,1);
      continue;
    }

    if (mine.x < -10) {
      mine.element.remove();
      mines.splice(i,1);
    }
  }

  for (let i = challenges.length - 1; i >= 0; i--) {
    const challenge = challenges[i];
    challenge.x -= speed * 1.1;
    challenge.y += Math.sin(Date.now() / 400 + i) * .07;
    positionObject(challenge);

    if (isColliding(submarine,challenge.element)) {
      damagePlayer();
      challenge.element.remove();
      challenges.splice(i,1);
      continue;
    }

    if (challenge.x < -10) {
      challenge.element.remove();
      challenges.splice(i,1);
    }
  }

  for (let i = powerUps.length - 1; i >= 0; i--) {
    const power = powerUps[i];
    power.x -= speed * .8;
    power.y += Math.sin(Date.now() / 350 + i) * .05;
    positionObject(power);

    if (isColliding(submarine,power.element)) {
      collectPowerUp(power);
      powerUps.splice(i,1);
      continue;
    }

    if (power.x < -10) {
      power.element.remove();
      powerUps.splice(i,1);
    }
  }

  updateTreasures(speed);
}

// ==========================================
// MAIN GAME LOOP
// ==========================================

function gameLoop(timestamp) {
  if (gameOver) return;

  if (paused) {
    lastTime = 0;
    requestAnimationFrame(gameLoop);
    return;
  }

  if (!lastTime) lastTime = timestamp;
  const delta = Math.min(timestamp - lastTime,40);
  lastTime = timestamp;

  movePlayer(delta);
  createTrail(delta);

  gateTimer += delta;
  crystalTimer += delta;
  mineTimer += delta;
  challengeTimer += delta;
  powerUpTimer += delta;
  treasureTimer += delta;
  oxygenTimer += delta;
  survivalTimer += delta;

  // Combo countdown
  if (combo > 0) {
    comboTimer -= delta;
    if (comboTimer <= 0) breakCombo();
  }

  if (gateTimer > Math.max(1800,3000 - level * 200)) {
    createGate();
    gateTimer = 0;
  }

  if (crystalTimer > 1800) {
    createCrystal();
    crystalTimer = 0;
  }

  if (mineTimer > Math.max(3500,5000 - level * 250)) {
    createMine();
    mineTimer = 0;
  }

  if (challengeTimer > 4500) {
    createChallenge();
    challengeTimer = 0;
  }

  if (powerUpTimer > 8500) {
    createPowerUp();
    powerUpTimer = 0;
  }

  if (treasureTimer > 12000) {
    createTreasure();
    treasureTimer = 0;
  }

  if (oxygenTimer > 1000) {
    oxygen = Math.max(0,oxygen - 1.5);
    oxygenTimer = 0;
    updateHUD();

    if (oxygen <= 0) {
      endGame();
      return;
    }
  }

  if (survivalTimer >= 1000) {
    progressMission("time");
    survivalTimer = 0;
  }

  updateObjects(delta);
  requestAnimationFrame(gameLoop);
}

// ==========================================
// START GAME
// ==========================================

createEnvironment();
updateHUD();
updateMission();
updateUpgradeButtons();
renderSkins();
updateComboHUD();
applySkin(0);

requestAnimationFrame(gameLoop);
// ==========================================
// PHASE 27 - HIGH SCORE SYSTEM
// ==========================================

let bestScore = Number(localStorage.getItem("submarineBestScore")) || 0;

// Add best score to HUD
const bestScoreDisplay = document.createElement("div");
bestScoreDisplay.id = "best-score-display";
bestScoreDisplay.innerHTML =
  `🏆 Best Score: <span id="best-score-value">${bestScore}</span>`;

hud.appendChild(bestScoreDisplay);

function updateBestScore() {
  if (score > bestScore) {
    bestScore = score;

    localStorage.setItem(
      "submarineBestScore",
      bestScore
    );

    document.getElementById("best-score-value").textContent =
      bestScore;
  }
}

// Watch score changes
const scoreObserver = new MutationObserver(() => {
  updateBestScore();
});

scoreObserver.observe(
  document.getElementById("score-text"),
  { childList: true, characterData: true, subtree: true }
);

// Save final score when the game ends
const originalEndGame = endGame;

endGame = function(won = false) {
  updateBestScore();
  originalEndGame(won);

  const resultHeading =
    gameContainer.querySelector("h1");

  if (resultHeading && bestScore > 0) {
    const record = document.createElement("h3");
    record.textContent = "🏆 All-Time Best: " + bestScore;
    resultHeading.parentElement.appendChild(record);
  }
};
// ==========================================
// PHASE 28 - ACHIEVEMENT & TROPHY SYSTEM
// ==========================================

let achievementStats = {
  crystals: 0,
  gates: 0,
  treasures: 0,
  combos: 0
};

let unlockedAchievements = JSON.parse(
  localStorage.getItem("submarineAchievements") || "[]"
);

const achievements = [
  {id:"first-crystal",name:"💎 First Crystal",desc:"Collect your first crystal",check:s=>s.crystals>=1},
  {id:"crystal-master",name:"💎 Crystal Master",desc:"Collect 10 crystals",check:s=>s.crystals>=10},
  {id:"gate-runner",name:"🚪 Gate Runner",desc:"Pass 5 gates",check:s=>s.gates>=5},
  {id:"treasure-hunter",name:"💰 Treasure Hunter",desc:"Find 3 treasures",check:s=>s.treasures>=3},
  {id:"combo-king",name:"🔥 Combo Master",desc:"Reach a 10 crystal combo",check:s=>s.combos>=10}
];

const achievementPanel = document.createElement("div");
achievementPanel.id = "achievement-panel";
achievementPanel.style.cssText = `
  position:absolute;right:10px;top:175px;z-index:120;
  background:rgba(0,0,0,.7);color:white;padding:9px;
  border-radius:9px;font:11px Arial;max-width:155px;
`;
achievementPanel.innerHTML = `
  <strong>🏆 ACHIEVEMENTS</strong>
  <div id="achievement-list"></div>
`;
gameContainer.appendChild(achievementPanel);

function renderAchievements() {
  const list = document.getElementById("achievement-list");

  list.innerHTML = achievements.map(a => `
    <div style="margin-top:7px;opacity:${
      unlockedAchievements.includes(a.id) ? "1" : ".45"
    }">
      ${unlockedAchievements.includes(a.id) ? "✓" : "🔒"}
      ${a.name}
    </div>
  `).join("");
}

function checkAchievements() {
  achievements.forEach(achievement => {
    if (
      !unlockedAchievements.includes(achievement.id) &&
      achievement.check(achievementStats)
    ) {
      unlockedAchievements.push(achievement.id);

      localStorage.setItem(
        "submarineAchievements",
        JSON.stringify(unlockedAchievements)
      );

      score += 25;
      showMessage("🏆 ACHIEVEMENT UNLOCKED! +25");
      updateHUD();
      updateUpgradeButtons();
      renderAchievements();
    }
  });
}

// Track crystal collections
const phase28AddCombo = addCombo;
addCombo = function() {
  achievementStats.crystals++;
  achievementStats.combos = Math.max(
    achievementStats.combos,
    combo + 1
  );

  phase28AddCombo();
  checkAchievements();
};

// Track successful gates
const phase28ProgressMission = progressMission;
progressMission = function(type, amount = 1) {
  if (type === "gate") {
    achievementStats.gates += amount;
  }

  phase28ProgressMission(type, amount);
  checkAchievements();
};

// Track treasures
const phase28CollectTreasure = collectTreasure;
collectTreasure = function(treasure, index) {
  phase28CollectTreasure(treasure, index);
  achievementStats.treasures++;
  checkAchievements();
};

renderAchievements();

console.log("Phase 28: Achievement System Activated!");

// Initial display
updateBestScore();

console.log("Phase 27: High Score System Activated!");
// ==========================================
// PHASE 29 - SOUND EFFECTS SYSTEM
// ==========================================

const audioContext = new (
  window.AudioContext || window.webkitAudioContext
)();

let soundEnabled = true;

function playGameSound(frequency, duration = 0.15, type = "sine") {
  if (!soundEnabled) return;

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(
    frequency,
    audioContext.currentTime
  );

  gain.gain.setValueAtTime(0.12, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audioContext.currentTime + duration
  );

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

const soundButton = document.createElement("button");
soundButton.textContent = "🔊 SOUND ON";
soundButton.style.cssText = `
  position:absolute;top:55px;right:175px;z-index:160;
  padding:7px 10px;border-radius:8px;
  background:#073b5c;color:white;
  border:1px solid white;font-weight:bold;
`;
gameContainer.appendChild(soundButton);

soundButton.onclick = () => {
  soundEnabled = !soundEnabled;
  soundButton.textContent =
    soundEnabled ? "🔊 SOUND ON" : "🔇 SOUND OFF";

  if (soundEnabled) playGameSound(600);
};

// Crystal collection sound
const phase29AddCombo = addCombo;
addCombo = function() {
  playGameSound(850, 0.12);
  phase29AddCombo();
};

// Damage sound
const phase29DamagePlayer = damagePlayer;
damagePlayer = function() {
  if (!invulnerable && !shieldActive && !gameOver) {
    playGameSound(140, 0.3, "sawtooth");
  }
  phase29DamagePlayer();
};

// Treasure sound
const phase29CollectTreasure = collectTreasure;
collectTreasure = function(treasure, index) {
  playGameSound(1100, 0.3);
  phase29CollectTreasure(treasure, index);
};

// Power-up sound
const phase29CollectPowerUp = collectPowerUp;
collectPowerUp = function(power) {
  playGameSound(700, 0.2);
  phase29CollectPowerUp(power);
};

console.log("Phase 29: Sound System Activated!");
// ==========================================
// PHASE 30 - FINAL GAMEPLAY POLISH
// ==========================================

// Smooth submarine movement
submarine.style.transition = "filter 0.2s, opacity 0.2s";

// Animated oxygen warning
const warningStyle = document.createElement("style");
warningStyle.textContent = `
  @keyframes oxygenWarning {
    0%,100% {opacity:1}
    50% {opacity:.35}
  }

  .low-oxygen {
    animation:oxygenWarning .6s infinite;
  }

  #game-hud {
    background:rgba(0,15,35,.35);
    padding:9px;
    border-radius:10px;
  }

  #best-score-display {
    color:#ffe66d;
    margin-top:5px;
  }
`;
document.head.appendChild(warningStyle);

// Low oxygen warning
const phase30UpdateHUD = updateHUD;

updateHUD = function() {
  phase30UpdateHUD();

  if (oxygen <= 25) {
    document.getElementById("oxygen-fill")
      .classList.add("low-oxygen");
  } else {
    document.getElementById("oxygen-fill")
      .classList.remove("low-oxygen");
  }
};

// Level completion notification
const phase30NextLevel = nextLevel;

nextLevel = function() {
  if (level < 5) {
    showMessage("🌊 LEVEL COMPLETE! ENTERING NEW ZONE!");
  }

  phase30NextLevel();
};

// Better restart feedback
const phase30EndGame = endGame;

endGame = function(won = false) {
  phase30EndGame(won);
  console.log(
    won ? "Congratulations! Ocean Master!" : "Game Over",
    "Final score:", score,
    "Best combo:", comboBest,
    "Treasures:", treasureCount
  );
};

// Final visual initialization
updateHUD();

console.log("Phase 30: Final Gameplay Polish Activated!");
console.log("🎉 All 30 development phases completed!");
