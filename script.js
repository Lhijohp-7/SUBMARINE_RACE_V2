// PHASE 20 - SUBMARINE POWER-UP SYSTEM

const gameContainer = document.getElementById("game-container");
const submarine = document.getElementById("submarine");

let keys = {};
let score = 0, health = 3, oxygen = 100;
let level = 1, levelScore = 0;
let submarineX = 50, submarineY = 50;
let invulnerable = false, shieldActive = false;
let gameRunning = true, previousTime = 0;

const levelNames = [
  "Coral Reef", "Sunken Ship", "Dark Abyss",
  "Volcanic Depths", "Lost Atlantis"
];

const style = document.createElement("style");
style.textContent = `
#reef-layer,#ship-layer,#abyss-layer,#volcano-layer,#atlantis-layer,
#gate-layer,#crystal-layer,#mine-layer,#challenge-layer,#powerup-layer{
 position:absolute;inset:0;pointer-events:none;overflow:hidden
}
#reef-layer,#ship-layer,#abyss-layer,#volcano-layer,#atlantis-layer{z-index:2}
#ship-layer,#abyss-layer,#volcano-layer,#atlantis-layer{display:none}
#gate-layer{z-index:3}
#crystal-layer{z-index:5}
#mine-layer{z-index:6}
#challenge-layer{z-index:7}
#powerup-layer{z-index:8}

.reef-coral,.ship-seaweed,.abyss-rock,.volcano-rock{
 position:absolute;bottom:0;font-size:48px
}
.reef-coral,.ship-seaweed{animation:sway 3s infinite alternate}
@keyframes sway{to{transform:rotate(8deg)}}
.reef-fish,.ship-fish{
 position:absolute;font-size:25px;animation:swim 14s linear infinite
}
@keyframes swim{from{transform:translateX(110vw)}to{transform:translateX(-120px)}}

.ship-wreck{
 position:absolute;bottom:5%;left:25%;width:52%;height:120px;
 background:linear-gradient(#806448,#30251f);
 clip-path:polygon(0 0,100% 0,88% 75%,72% 100%,18% 100%,8% 65%)
}
.ship-mast{position:absolute;bottom:15%;left:50%;height:170px;width:8px;background:#69533b;transform:rotate(8deg)}
.ship-chest{position:absolute;bottom:8%;right:12%;font-size:45px}

#abyss-layer{background:linear-gradient(180deg,rgba(0,0,10,.8),rgba(0,8,35,.5),rgba(0,0,10,.9))}
.abyss-glow,.volcano-glow{
 position:absolute;width:220px;height:220px;border-radius:50%;
 background:radial-gradient(circle,rgba(65,80,255,.25),transparent 70%);
 animation:glowPulse 5s infinite alternate
}
@keyframes glowPulse{to{transform:scale(1.5);opacity:.35}}
.abyss-creature{position:absolute;font-size:35px;filter:drop-shadow(0 0 12px #a58cff);animation:abyssFloat 7s ease-in-out infinite alternate}
@keyframes abyssFloat{to{transform:translateY(-35px) translateX(20px)}}

#volcano-layer{background:linear-gradient(180deg,rgba(20,4,10,.4),rgba(70,10,0,.4),rgba(15,3,0,.75))}
.volcano-glow{background:radial-gradient(circle,rgba(255,75,0,.3),transparent 70%)}
.volcano-rock{filter:drop-shadow(0 0 9px #ff4b13)}
.volcano-crack{position:absolute;bottom:0;width:5px;height:110px;background:linear-gradient(transparent,#ff4a0b,#ffd15a);box-shadow:0 0 14px #ff4a0b;transform:rotate(18deg)}
.lava-bubble{position:absolute;bottom:-25px;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle,#ffe36a,#ff4b0b 65%,transparent);box-shadow:0 0 12px #ff4b0b;animation:lavaRise 7s linear infinite}
@keyframes lavaRise{to{transform:translateY(-110vh) scale(.3);opacity:0}}
.volcano-vent{position:absolute;bottom:0;width:75px;height:35px;border-radius:50% 50% 0 0;background:linear-gradient(#ff9a25,#a52209);box-shadow:0 0 25px #ff4b0b}
.volcano-vent:after{content:"";position:absolute;left:30px;top:-12px;width:15px;height:15px;border-radius:50%;background:#ffd45b;box-shadow:0 0 20px #ff7b00;animation:ventGlow .8s infinite alternate}
@keyframes ventGlow{to{transform:scale(1.5);opacity:.5}}

#atlantis-layer{
 background:linear-gradient(180deg,rgba(0,25,65,.45),rgba(0,65,90,.35),rgba(0,10,45,.8))
}
.atlantis-glow{
 position:absolute;width:240px;height:240px;border-radius:50%;
 background:radial-gradient(circle,rgba(0,238,255,.3),transparent 70%);
 animation:atlantisPulse 4s ease-in-out infinite alternate
}
@keyframes atlantisPulse{to{transform:scale(1.5);opacity:.45}}
.atlantis-temple{
 position:absolute;bottom:9%;left:29%;width:43%;height:155px;
 background:linear-gradient(90deg,#176b7a,#55c6c1,#176b7a);
 clip-path:polygon(0 100%,0 35%,50% 0,100% 35%,100% 100%);
 filter:drop-shadow(0 0 15px #00eaff)
}
.atlantis-column{
 position:absolute;bottom:8%;width:22px;height:115px;
 background:linear-gradient(90deg,#176d7b,#8be9d9,#176d7b);
 border-radius:5px 5px 0 0;box-shadow:0 0 12px rgba(0,255,255,.5)
}
.atlantis-arch{
 position:absolute;bottom:8%;left:42%;width:16%;height:100px;
 border:12px solid #53c8c1;border-bottom:0;border-radius:90px 90px 0 0;
 box-shadow:0 0 20px #00eaff
}
.atlantis-statue{position:absolute;bottom:8%;font-size:65px;filter:drop-shadow(0 0 12px #00eaff);animation:statueGlow 3s infinite alternate}
@keyframes statueGlow{to{filter:drop-shadow(0 0 22px #72ffff)}}
.atlantis-crystal{position:absolute;font-size:28px;filter:drop-shadow(0 0 15px #5fffff);animation:crystalFloat 3s infinite alternate}
@keyframes crystalFloat{to{transform:translateY(-18px) scale(1.15)}}
.atlantis-fish{position:absolute;font-size:27px;animation:swim 12s linear infinite}
.atlantis-bubble{position:absolute;bottom:-20px;width:8px;height:8px;border:1px solid #9cffff;border-radius:50%;animation:atlantisBubble 8s linear infinite}
@keyframes atlantisBubble{to{transform:translateY(-110vh);opacity:0}}

#health-display,#oxygen-container,#game-score,#level-display,#game-alert,#powerup-status{
 position:absolute;z-index:30;color:white;font-family:Arial;text-shadow:0 0 8px cyan
}
#health-display{top:65px;left:20px;font-weight:bold}
#oxygen-container{top:100px;left:20px;width:155px;font-size:13px}
#oxygen-bar{height:12px;background:#18334b;border:1px solid #8beaff;border-radius:10px;overflow:hidden;margin-top:5px}
#oxygen-fill{height:100%;width:100%;background:linear-gradient(90deg,#00e5ff,#42ffb0)}
#game-score{top:20px;right:20px;font-size:18px}
#level-display{top:48px;right:20px;text-align:right;font-size:14px}
#game-alert{top:42%;left:50%;transform:translate(-50%,-50%);font-size:23px;pointer-events:none;text-align:center}
#powerup-status{top:135px;left:20px;font-size:13px;color:#ffe76b}

.underwater-gate{position:absolute;width:38px;background:linear-gradient(90deg,#075b85,#00cfff,#075b85);box-shadow:0 0 15px #00cfff}
.underwater-mine{position:absolute;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff9b78,#d83232 55%,#681414);border:2px solid #ffb0a0;box-shadow:0 0 12px red;display:flex;align-items:center;justify-content:center;color:white}

.level-hazard{position:absolute;display:flex;align-items:center;justify-content:center;font-size:38px;width:55px;height:55px;filter:drop-shadow(0 0 12px cyan)}
.hazard-seaweed{filter:drop-shadow(0 0 10px #54ff8b)}
.hazard-debris{filter:drop-shadow(0 0 10px #c69b68)}
.hazard-orb{border-radius:50%;background:radial-gradient(circle,#fff,#a58cff 35%,rgba(90,40,255,.1) 75%);font-size:0;box-shadow:0 0 22px #a58cff}
.hazard-heat{border-radius:50%;background:radial-gradient(circle,#fff6a0,#ff6a00 45%,rgba(255,30,0,.1) 75%);font-size:0;box-shadow:0 0 25px #ff4b13}
.hazard-barrier{width:22px;height:125px;border-radius:12px;background:linear-gradient(90deg,transparent,#68ffff,#fff,#68ffff,transparent);box-shadow:0 0 20px #00eaff}

.powerup{
 position:absolute;width:43px;height:43px;border-radius:50%;
 display:flex;align-items:center;justify-content:center;
 font-size:27px;background:rgba(0,30,65,.8);
 border:2px solid #fff;box-shadow:0 0 18px cyan;
 animation:powerupFloat 1.3s infinite alternate
}
@keyframes powerupFloat{to{transform:translateY(-9px) scale(1.12)}}
.shielded{filter:drop-shadow(0 0 14px #ffe75c);outline:2px solid #ffe75c;outline-offset:4px;border-radius:50%}
.collision-ring{position:absolute;width:25px;height:25px;border:3px solid cyan;border-radius:50%;z-index:50;pointer-events:none;animation:ring .55s forwards}
@keyframes ring{to{transform:scale(5);opacity:0}}
.submarine-hit{animation:hitFlash .12s alternate 8}
@keyframes hitFlash{to{opacity:.15}}

#level-transition,#game-over-screen{
 position:absolute;inset:0;z-index:100;display:flex;
 flex-direction:column;align-items:center;justify-content:center;
 text-align:center;font-family:Arial;color:white
}
#level-transition{background:rgba(0,10,35,.8);animation:fade 2s forwards;pointer-events:none}
#level-transition h1{color:#63eaff;text-shadow:0 0 18px cyan}
@keyframes fade{0%,70%{opacity:1}100%{opacity:0}}
#game-over-screen{background:rgba(0,5,25,.95)}
#game-over-screen h1{color:#ff506c}
#restart-game{padding:13px 25px;background:#00cfff;border:0;border-radius:8px;font-weight:bold}
`;
document.head.appendChild(style);

// LAYER CREATION
function makeLayer(id){
 const layer=document.createElement("div");
 layer.id=id;
 gameContainer.appendChild(layer);
 return layer;
}

const reefLayer=makeLayer("reef-layer");
const shipLayer=makeLayer("ship-layer");
const abyssLayer=makeLayer("abyss-layer");
const volcanoLayer=makeLayer("volcano-layer");
const atlantisLayer=makeLayer("atlantis-layer");

// CORAL REEF
["🪸","🌿","🪸","🌱","🪸","🌿"].forEach((emoji,i)=>{
 const el=document.createElement("div");
 el.className="reef-coral";el.textContent=emoji;
 el.style.left=i*17+"%";reefLayer.appendChild(el);
});
["🐠","🐟","🐡"].forEach((emoji,i)=>{
 const el=document.createElement("div");
 el.className="reef-fish";el.textContent=emoji;
 el.style.top=20+i*22+"%";el.style.animationDelay=-i*4+"s";
 reefLayer.appendChild(el);
});

// SUNKEN SHIP
["ship-wreck","ship-mast"].forEach(name=>{
 const el=document.createElement("div");
 el.className=name;shipLayer.appendChild(el);
});
const chest=document.createElement("div");
chest.className="ship-chest";chest.textContent="🧰";
shipLayer.appendChild(chest);

["🌿","🌱","🌿","🪸"].forEach((emoji,i)=>{
 const el=document.createElement("div");
 el.className="ship-seaweed";el.textContent=emoji;
 el.style.left=i*25+"%";shipLayer.appendChild(el);
});
["🐟","🐠"].forEach((emoji,i)=>{
 const el=document.createElement("div");
 el.className="ship-fish";el.textContent=emoji;
 el.style.top=25+i*30+"%";shipLayer.appendChild(el);
});

// DARK ABYSS
for(let i=0;i<7;i++){
 const glow=document.createElement("div");
 glow.className="abyss-glow";
 glow.style.left=(i*16-5)+"%";
 glow.style.top=i%2===0?"10%":"55%";
 abyssLayer.appendChild(glow);
}
["🪼","🦑","🐙","🪼","✨","🪼"].forEach((emoji,i)=>{
 const el=document.createElement("div");
 el.className="abyss-creature";el.textContent=emoji;
 el.style.left=(i*17+5)+"%";
 el.style.top=(15+(i%3)*24)+"%";
 el.style.animationDelay=-i+"s";
 abyssLayer.appendChild(el);
});
["🪨","🪸","🪨","🌿","🪨"].forEach((emoji,i)=>{
 const el=document.createElement("div");
 el.className="abyss-rock";el.textContent=emoji;
 el.style.left=i*22+"%";abyssLayer.appendChild(el);
});

// VOLCANIC DEPTHS
for(let i=0;i<6;i++){
 const glow=document.createElement("div");
 glow.className="volcano-glow";
 glow.style.left=(i*19-5)+"%";
 glow.style.top=i%2===0?"15%":"55%";
 volcanoLayer.appendChild(glow);
}
["🪨","🌋","🪨","🌋","🪨","🌋"].forEach((emoji,i)=>{
 const rock=document.createElement("div");
 rock.className="volcano-rock";rock.textContent=emoji;
 rock.style.left=i*18+"%";volcanoLayer.appendChild(rock);
});
[12,35,61,82].forEach((position,i)=>{
 const crack=document.createElement("div");
 crack.className="volcano-crack";
 crack.style.left=position+"%";
 crack.style.height=(75+i*17)+"px";
 volcanoLayer.appendChild(crack);
});
[8,29,52,75].forEach(position=>{
 const vent=document.createElement("div");
 vent.className="volcano-vent";
 vent.style.left=position+"%";volcanoLayer.appendChild(vent);
});
for(let i=0;i<18;i++){
 const bubble=document.createElement("div");
 bubble.className="lava-bubble";
 bubble.style.left=Math.random()*100+"%";
 bubble.style.animationDelay=-Math.random()*7+"s";
 bubble.style.animationDuration=5+Math.random()*5+"s";
 volcanoLayer.appendChild(bubble);
}

// LOST ATLANTIS
for(let i=0;i<7;i++){
 const glow=document.createElement("div");
 glow.className="atlantis-glow";
 glow.style.left=(i*16-5)+"%";
 glow.style.top=i%2===0?"8%":"50%";
 atlantisLayer.appendChild(glow);
}
const temple=document.createElement("div");
temple.className="atlantis-temple";atlantisLayer.appendChild(temple);
const arch=document.createElement("div");
arch.className="atlantis-arch";atlantisLayer.appendChild(arch);

[30,37,63,70].forEach(position=>{
 const column=document.createElement("div");
 column.className="atlantis-column";
 column.style.left=position+"%";atlantisLayer.appendChild(column);
});
["🗿","🗿"].forEach((emoji,i)=>{
 const statue=document.createElement("div");
 statue.className="atlantis-statue";
 statue.textContent=emoji;statue.style.left=(12+i*75)+"%";
 atlantisLayer.appendChild(statue);
});
["💎","🔮","✨","💎","🔮","✨"].forEach((emoji,i)=>{
 const crystal=document.createElement("div");
 crystal.className="atlantis-crystal";
 crystal.textContent=emoji;
 crystal.style.left=(i*16+5)+"%";
 crystal.style.top=(15+(i%3)*22)+"%";
 crystal.style.animationDelay=-i*.5+"s";
 atlantisLayer.appendChild(crystal);
});
["🐠","🐟","🐬","🐠"].forEach((emoji,i)=>{
 const fish=document.createElement("div");
 fish.className="atlantis-fish";fish.textContent=emoji;
 fish.style.top=(20+i*16)+"%";
 fish.style.animationDelay=-i*3+"s";
 atlantisLayer.appendChild(fish);
});
for(let i=0;i<16;i++){
 const bubble=document.createElement("div");
 bubble.className="atlantis-bubble";
 bubble.style.left=Math.random()*100+"%";
 bubble.style.animationDelay=-Math.random()*8+"s";
 bubble.style.animationDuration=6+Math.random()*5+"s";
 atlantisLayer.appendChild(bubble);
}

function updateEnvironment(){
 reefLayer.style.display=level===1?"block":"none";
 shipLayer.style.display=level===2?"block":"none";
 abyssLayer.style.display=level===3?"block":"none";
 volcanoLayer.style.display=level===4?"block":"none";
 atlantisLayer.style.display=level===5?"block":"none";
}

// HUD
function makeElement(id){
 const el=document.createElement("div");
 el.id=id;gameContainer.appendChild(el);
 return el;
}

const healthDisplay=makeElement("health-display");
const oxygenContainer=makeElement("oxygen-container");
oxygenContainer.innerHTML='OXYGEN: <span id="oxygen-number">100%</span><div id="oxygen-bar"><div id="oxygen-fill"></div></div>';
const scoreDisplay=makeElement("game-score");
const levelDisplay=makeElement("level-display");
const alertBox=makeElement("game-alert");
const powerupStatus=makeElement("powerup-status");

function updateHUD(){
 healthDisplay.innerHTML="HULL: "+"♥".repeat(health)+
  "<span style='color:#777'>"+"♥".repeat(3-health)+"</span>";

 document.getElementById("oxygen-number").textContent=Math.ceil(oxygen)+"%";
 document.getElementById("oxygen-fill").style.width=oxygen+"%";
 document.getElementById("oxygen-fill").style.background=
  oxygen<=25?"#ff405d":"linear-gradient(90deg,#00e5ff,#42ffb0)";

 scoreDisplay.textContent="ENERGY: "+score;
 levelDisplay.innerHTML="LEVEL "+level+"<br><span style='color:#72eaff'>"+levelNames[level-1]+"</span>";
 powerupStatus.textContent=shieldActive?"🛡️ SHIELD ACTIVE":"";
}

function showAlert(message){
 alertBox.textContent=message;
 setTimeout(()=>{
  if(alertBox.textContent===message)alertBox.textContent="";
 },1200);
}

// GAME OBJECT LAYERS
const gateLayer=makeLayer("gate-layer");
const crystalLayer=makeLayer("crystal-layer");
const mineLayer=makeLayer("mine-layer");
const challengeLayer=makeLayer("challenge-layer");
const powerupLayer=makeLayer("powerup-layer");

let gates=[],crystals=[],mines=[],challenges=[],powerups=[];
let lastGateTime=0,lastCrystalTime=0,lastMineTime=0;
let lastChallengeTime=0,lastPowerupTime=0;

function clearObjects(){
 gates.forEach(g=>{g.top.remove();g.bottom.remove();});
 crystals.forEach(c=>c.element.remove());
 mines.forEach(m=>m.element.remove());
 challenges.forEach(h=>h.element.remove());
 powerups.forEach(p=>p.element.remove());

 gates=[];crystals=[];mines=[];challenges=[];powerups=[];
}

function nextLevel(){
 if(level>=5){
  gameOver("MISSION COMPLETE! You discovered Lost Atlantis and completed the expedition!");
  return;
 }

 level++;
 levelScore=0;
 clearObjects();
 updateEnvironment();
 updateHUD();

 const transition=makeElement("level-transition");
 transition.innerHTML="<h1>LEVEL "+level+"</h1><h2>"+levelNames[level-1]+"</h2><p>New ocean region discovered!</p>";
 setTimeout(()=>transition.remove(),2100);
 showAlert(level===5?"LOST ATLANTIS DISCOVERED!":"NEW REGION DISCOVERED!");
}

// COLLISION EFFECTS
function collisionEffect(x,y){
 const ring=document.createElement("div");
 ring.className="collision-ring";
 ring.style.left=x+"px";ring.style.top=y+"px";
 gameContainer.appendChild(ring);
 setTimeout(()=>ring.remove(),600);
}

function submarineEffect(){
 const r=submarine.getBoundingClientRect();
 const c=gameContainer.getBoundingClientRect();
 collisionEffect(r.left-c.left+r.width/2,r.top-c.top+r.height/2);
}

// GAME OVER
function gameOver(reason){
 if(!gameRunning)return;
 gameRunning=false;

 const screen=makeElement("game-over-screen");
 screen.innerHTML="<h1>SUBMARINE MISSION</h1><p>"+reason+"</p><p>Final Energy: "+score+"</p><button id='restart-game'>RESTART</button>";
 document.getElementById("restart-game").onclick=()=>location.reload();
}

// CONTROLS
document.addEventListener("keydown",e=>keys[e.code]=true);
document.addEventListener("keyup",e=>keys[e.code]=false);

const controlKeys={
 up:"ArrowUp",down:"ArrowDown",left:"ArrowLeft",right:"ArrowRight"
};

Object.keys(controlKeys).forEach(direction=>{
 const button=document.getElementById(direction);
 if(!button)return;

 button.addEventListener("pointerdown",e=>{
  e.preventDefault();
  keys[controlKeys[direction]]=true;
 });

 ["pointerup","pointerleave","pointercancel"].forEach(action=>{
  button.addEventListener(action,()=>{
   keys[controlKeys[direction]]=false;
  });
 });
});

// SPAWNING
function createGate(){
 const gap=Math.max(145,205-level*10);
 const h=gameContainer.clientHeight;
 const topHeight=Math.random()*(h-gap-120)+60;

 const top=document.createElement("div");
 top.className="underwater-gate";
 top.style.cssText=`left:${gameContainer.clientWidth}px;top:0;height:${topHeight}px`;

 const bottom=document.createElement("div");
 bottom.className="underwater-gate";
 bottom.style.cssText=`left:${gameContainer.clientWidth}px;top:${topHeight+gap}px;height:${h-topHeight-gap}px`;

 gateLayer.append(top,bottom);
 gates.push({top,bottom,x:gameContainer.clientWidth});
}

function createCrystal(){
 const el=document.createElement("div");
 el.textContent="💎";
 el.style.cssText=`position:absolute;left:${gameContainer.clientWidth}px;top:${Math.random()*(gameContainer.clientHeight-100)+50}px;font-size:26px`;
 crystalLayer.appendChild(el);
 crystals.push({element:el,x:gameContainer.clientWidth});
}

function createMine(){
 const el=document.createElement("div");
 el.className="underwater-mine";el.textContent="✹";
 const y=Math.random()*(gameContainer.clientHeight-100)+50;
 el.style.cssText=`left:${gameContainer.clientWidth}px;top:${y}px`;
 mineLayer.appendChild(el);
 mines.push({element:el,x:gameContainer.clientWidth,y,phase:Math.random()*6});
}

// LEVEL-SPECIFIC CHALLENGES
function createChallenge(){
 const settings={
  1:{emoji:"🌿",className:"hazard-seaweed"},
  2:{emoji:"🪵",className:"hazard-debris"},
  3:{emoji:"",className:"hazard-orb"},
  4:{emoji:"",className:"hazard-heat"},
  5:{emoji:"",className:"hazard-barrier"}
 };

 const setting=settings[level];
 const el=document.createElement("div");
 el.className="level-hazard "+setting.className;
 el.textContent=setting.emoji;

 const y=Math.random()*(gameContainer.clientHeight-150)+65;
 el.style.left=gameContainer.clientWidth+"px";
 el.style.top=y+"px";
 challengeLayer.appendChild(el);

 challenges.push({
  element:el,x:gameContainer.clientWidth,
  y:y,phase:Math.random()*6
 });
}

// PHASE 20 - POWER-UP CREATION
function createPowerup(){
 const types=[
  {type:"repair",emoji:"❤️"},
  {type:"oxygen",emoji:"🫧"},
  {type:"shield",emoji:"🛡️"}
 ];

 const selected=types[Math.floor(Math.random()*types.length)];
 const el=document.createElement("div");
 el.className="powerup";
 el.textContent=selected.emoji;

 const y=Math.random()*(gameContainer.clientHeight-130)+65;
 el.style.left=gameContainer.clientWidth+"px";
 el.style.top=y+"px";

 powerupLayer.appendChild(el);

 powerups.push({
  element:el,
  type:selected.type,
  x:gameContainer.clientWidth,
  y:y
 });
}

function collectPowerup(powerup){
 if(powerup.type==="repair"){
  if(health<3){
   health=Math.min(3,health+1);
   showAlert("❤️ HULL REPAIRED!");
  }else{
   score+=10;
   showAlert("❤️ BONUS ENERGY +10!");
  }
 }

 if(powerup.type==="oxygen"){
  oxygen=Math.min(100,oxygen+25);
  showAlert("🫧 OXYGEN RESTORED!");
 }

 if(powerup.type==="shield"){
  shieldActive=true;
  submarine.classList.add("shielded");
  showAlert("🛡️ SHIELD ACTIVATED!");
 }

 updateHUD();
}

// COLLISION CHECK
function checkCollision(a,b){
 const x=a.getBoundingClientRect();
 const y=b.getBoundingClientRect();
 return !(x.right<y.left||x.left>y.right||x.bottom<y.top||x.top>y.bottom);
}

function damageSubmarine(){
 if(invulnerable||!gameRunning)return;

 if(shieldActive){
  shieldActive=false;
  submarine.classList.remove("shielded");
  updateHUD();
  submarineEffect();
  showAlert("🛡️ SHIELD BLOCKED DAMAGE!");
  return;
 }

 health--;
 updateHUD();
 submarineEffect();
 submarine.classList.add("submarine-hit");
 invulnerable=true;
 showAlert("HULL DAMAGED!");

 setTimeout(()=>{
  submarine.classList.remove("submarine-hit");
  invulnerable=false;
 },1200);

 if(health<=0)gameOver("Your submarine ran out of health.");
}

// MAIN GAME LOOP
function gameLoop(timestamp){
 if(!gameRunning)return;

 const delta=previousTime?Math.min((timestamp-previousTime)/1000,.05):0;
 previousTime=timestamp;

 oxygen=Math.max(0,oxygen-1.5*delta);
 updateHUD();

 if(oxygen<=0){
  gameOver("Your submarine ran out of oxygen.");
  return;
 }

 const speed=220*delta;

 if(keys.ArrowUp||keys.KeyW)submarineY-=speed;
 if(keys.ArrowDown||keys.KeyS)submarineY+=speed;
 if(keys.ArrowLeft||keys.KeyA)submarineX-=speed;
 if(keys.ArrowRight||keys.KeyD)submarineX+=speed;

 submarineX=Math.max(0,Math.min(90,submarineX));
 submarineY=Math.max(5,Math.min(85,submarineY));

 submarine.style.left=submarineX+"%";
 submarine.style.top=submarineY+"%";

 if(levelScore>=100){
  nextLevel();
  if(!gameRunning)return;
 }

 if(timestamp-lastGateTime>Math.max(1500,2800-level*180)){
  createGate();lastGateTime=timestamp;
 }

 if(timestamp-lastCrystalTime>Math.max(1400,2200-level*100)){
  createCrystal();lastCrystalTime=timestamp;
 }

 if(timestamp-lastMineTime>Math.max(2400,4200-level*250)){
  createMine();lastMineTime=timestamp;
 }

 if(timestamp-lastChallengeTime>Math.max(2600,4300-level*250)){
  createChallenge();lastChallengeTime=timestamp;
 }

 // POWER-UP SPAWNING
 if(timestamp-lastPowerupTime>8500){
  createPowerup();
  lastPowerupTime=timestamp;
 }

 // GATES
 for(let i=gates.length-1;i>=0;i--){
  const g=gates[i];
  g.x-=(150+level*15)*delta;
  g.top.style.left=g.x+"px";
  g.bottom.style.left=g.x+"px";

  if(checkCollision(submarine,g.top)||checkCollision(submarine,g.bottom)){
   damageSubmarine();
   g.top.remove();g.bottom.remove();
   gates.splice(i,1);
  }else if(g.x<-50){
   g.top.remove();g.bottom.remove();
   gates.splice(i,1);
  }
 }

 // CRYSTALS
 for(let i=crystals.length-1;i>=0;i--){
  const c=crystals[i];
  c.x-=(180+level*10)*delta;
  c.element.style.left=c.x+"px";

  if(checkCollision(submarine,c.element)){
   score+=10;levelScore+=10;
   updateHUD();submarineEffect();
   showAlert("+10 ENERGY!");
   c.element.remove();
   crystals.splice(i,1);
  }else if(c.x<-40){
   c.element.remove();
   crystals.splice(i,1);
  }
 }

 // MINES
 for(let i=mines.length-1;i>=0;i--){
  const m=mines[i];
  m.x-=(125+level*12)*delta;
  m.phase+=delta*2;
  m.element.style.left=m.x+"px";
  m.element.style.top=m.y+Math.sin(m.phase)*22+"px";

  if(checkCollision(submarine,m.element)){
   damageSubmarine();
   m.element.remove();
   mines.splice(i,1);
  }else if(m.x<-50){
   m.element.remove();
   mines.splice(i,1);
  }
 }

 // LEVEL-SPECIFIC CHALLENGES
 for(let i=challenges.length-1;i>=0;i--){
  const h=challenges[i];

  h.x-=(135+level*17)*delta;
  h.phase+=delta*2.5;

  let verticalMovement=Math.sin(h.phase)*18;
  if(level===2)verticalMovement=Math.sin(h.phase)*35;
  if(level===3)verticalMovement=Math.cos(h.phase)*45;
  if(level===4)verticalMovement=Math.sin(h.phase*1.5)*25;

  h.element.style.left=h.x+"px";
  h.element.style.top=(h.y+verticalMovement)+"px";

  if(checkCollision(submarine,h.element)){
   damageSubmarine();
   h.element.remove();
   challenges.splice(i,1);
  }else if(h.x<-80){
   h.element.remove();
   challenges.splice(i,1);
  }
 }

 // POWER-UP MOVEMENT AND COLLECTION
 for(let i=powerups.length-1;i>=0;i--){
  const p=powerups[i];

  p.x-=(155+level*12)*delta;
  p.element.style.left=p.x+"px";

  if(checkCollision(submarine,p.element)){
   collectPowerup(p);
   p.element.remove();
   powerups.splice(i,1);
  }else if(p.x<-60){
   p.element.remove();
   powerups.splice(i,1);
  }
 }

 requestAnimationFrame(gameLoop);
}

updateEnvironment();
updateHUD();
requestAnimationFrame(gameLoop);
