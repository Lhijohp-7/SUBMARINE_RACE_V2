
// PHASE 14 - CORAL REEF ENVIRONMENT

const gameContainer = document.getElementById("game-container");
const submarine = document.getElementById("submarine");

let keys = {}, score = 0, health = 3, oxygen = 100;
let level = 1, levelScore = 0, gameRunning = true;
let invulnerable = false, submarineX = 50, submarineY = 50;
let previousTime = 0;

const gameWidth = () => gameContainer.clientWidth;
const gameHeight = () => gameContainer.clientHeight;

const levelNames = [
 "Coral Reef","Sunken Ship","Dark Abyss","Volcanic Depths","Lost Atlantis"
];

// STYLES
const style = document.createElement("style");
style.textContent = `
#health-display,#oxygen-container,#game-alert,#game-score,#level-display {
 position:absolute;z-index:30;font-family:Arial;color:white;
}
#health-display{top:65px;left:20px;font-size:18px;font-weight:bold;text-shadow:0 0 8px cyan;}
#oxygen-container{top:100px;left:20px;width:155px;font-size:13px;font-weight:bold;}
#oxygen-bar{width:100%;height:12px;margin-top:5px;background:#18334b;border:1px solid #8beaff;border-radius:10px;overflow:hidden;}
#oxygen-fill{width:100%;height:100%;background:linear-gradient(90deg,#00e5ff,#42ffb0);}
#game-score{top:20px;right:20px;font-size:18px;font-weight:bold;}
#level-display{top:48px;right:20px;font-size:15px;font-weight:bold;text-align:right;text-shadow:0 0 8px cyan;}
#game-alert{top:42%;left:50%;transform:translate(-50%,-50%);font-size:25px;font-weight:bold;text-shadow:0 0 15px cyan;pointer-events:none;text-align:center;}
#game-over-screen{position:absolute;inset:0;z-index:100;background:rgba(0,10,30,.93);display:flex;flex-direction:column;justify-content:center;align-items:center;color:white;font-family:Arial;text-align:center;}
#game-over-screen h1{color:#ff405d;font-size:34px;}
#restart-game{padding:13px 25px;border:0;border-radius:8px;background:#00cfff;color:#00152b;font-size:17px;font-weight:bold;cursor:pointer;}
.underwater-gate{position:absolute;width:38px;background:linear-gradient(90deg,#075b85,#00cfff,#075b85);box-shadow:0 0 15px #00cfff;}
.submarine-hit{animation:hitFlash .12s alternate 8;}
@keyframes hitFlash{from{opacity:1;}to{opacity:.15;}}
.collision-ring{position:absolute;width:25px;height:25px;border:3px solid #00eaff;border-radius:50%;pointer-events:none;z-index:50;animation:collisionBurst .55s ease-out forwards;}
@keyframes collisionBurst{to{transform:scale(5);opacity:0;}}
.collision-spark{position:absolute;width:7px;height:7px;border-radius:50%;background:white;box-shadow:0 0 12px #00eaff;pointer-events:none;z-index:51;animation:sparkFly .5s ease-out forwards;}
@keyframes sparkFly{to{transform:translate(var(--dx),var(--dy)) scale(.1);opacity:0;}}
.underwater-mine{position:absolute;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff9b78,#d83232 55%,#681414);border:2px solid #ffb0a0;box-shadow:0 0 12px #ff3434,inset -5px -5px 8px #581010;display:flex;align-items:center;justify-content:center;color:white;font-size:19px;}
.underwater-mine::before{content:"";position:absolute;inset:-8px;border:2px dotted #ff7777;border-radius:50%;animation:mineSpin 5s linear infinite;}
@keyframes mineSpin{to{transform:rotate(360deg);}}
#reef-layer{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden;}
.reef-coral{position:absolute;bottom:0;font-size:55px;filter:drop-shadow(0 0 8px #ff6b9b);animation:coralSway 4s ease-in-out infinite alternate;}
@keyframes coralSway{from{transform:rotate(-5deg);}to{transform:rotate(5deg);}}
.reef-fish{position:absolute;font-size:27px;animation:reefSwim 12s linear infinite;}
@keyframes reefSwim{from{transform:translateX(110vw);}to{transform:translateX(-120px);}}
.reef-glow{position:absolute;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle,rgba(0,255,210,.14),transparent 70%);animation:reefPulse 5s ease-in-out infinite alternate;}
@keyframes reefPulse{to{transform:scale(1.5);opacity:.4;}}
#level-transition{position:absolute;inset:0;z-index:60;background:rgba(0,20,45,.7);display:flex;justify-content:center;align-items:center;flex-direction:column;color:white;font-family:Arial;text-align:center;pointer-events:none;animation:levelFade 2s forwards;}
#level-transition h1{color:#53eaff;text-shadow:0 0 20px cyan;font-size:34px;}
@keyframes levelFade{0%,70%{opacity:1;}100%{opacity:0;}}
`;
document.head.appendChild(style);

// CORAL REEF SCENERY
const reefLayer = document.createElement("div");
reefLayer.id = "reef-layer";
gameContainer.appendChild(reefLayer);

["🪸","🌿","🪸","🌱","🪸","🌿","🪸"].forEach((item,i)=>{
 const coral=document.createElement("div");
 coral.className="reef-coral";
 coral.textContent=item;
 coral.style.left=(i*15+2)+"%";
 coral.style.animationDelay=(i*.4)+"s";
 reefLayer.appendChild(coral);
});

["🐠","🐟","🐡","🐠"].forEach((item,i)=>{
 const fish=document.createElement("div");
 fish.className="reef-fish";
 fish.textContent=item;
 fish.style.top=(18+i*17)+"%";
 fish.style.animationDelay=(-i*3)+"s";
 reefLayer.appendChild(fish);
});

for(let i=0;i<4;i++){
 const glow=document.createElement("div");
 glow.className="reef-glow";
 glow.style.left=(i*28+5)+"%";
 glow.style.top=(i%2===0?"15%":"55%");
 reefLayer.appendChild(glow);
}

// HUD
const healthDisplay=document.createElement("div");
healthDisplay.id="health-display";
gameContainer.appendChild(healthDisplay);

const oxygenContainer=document.createElement("div");
oxygenContainer.id="oxygen-container";
oxygenContainer.innerHTML=`OXYGEN: <span id="oxygen-number">100%</span><div id="oxygen-bar"><div id="oxygen-fill"></div></div>`;
gameContainer.appendChild(oxygenContainer);

const scoreDisplay=document.createElement("div");
scoreDisplay.id="game-score";
scoreDisplay.textContent="ENERGY: 0";
gameContainer.appendChild(scoreDisplay);

const levelDisplay=document.createElement("div");
levelDisplay.id="level-display";
gameContainer.appendChild(levelDisplay);

const alertBox=document.createElement("div");
alertBox.id="game-alert";
gameContainer.appendChild(alertBox);

function updateHealth(){
 healthDisplay.innerHTML="HULL: "+"♥".repeat(health)+"<span style='color:#777'>"+"♥".repeat(3-health)+"</span>";
}
function updateOxygen(){
 document.getElementById("oxygen-number").textContent=Math.ceil(oxygen)+"%";
 const fill=document.getElementById("oxygen-fill");
 fill.style.width=oxygen+"%";
 fill.style.background=oxygen<=25?"#ff405d":"linear-gradient(90deg,#00e5ff,#42ffb0)";
}
function updateLevelDisplay(){
 levelDisplay.innerHTML="LEVEL "+level+"<br><span style='color:#72eaff'>"+levelNames[level-1]+"</span>";
}
function showAlert(message){
 alertBox.textContent=message;
 setTimeout(()=>{if(alertBox.textContent===message)alertBox.textContent="";},1200);
}
updateHealth();
updateOxygen();
updateLevelDisplay();

// LEVEL PROGRESSION
function nextLevel(){
 if(level>=5){
  gameOver("MISSION COMPLETE! You explored all five regions.");
  return;
 }
 level++;
 levelScore=0;
 updateLevelDisplay();

 gates.forEach(g=>{g.top.remove();g.bottom.remove();});
 crystals.forEach(c=>c.element.remove());
 mines.forEach(m=>m.element.remove());
 gates=[];crystals=[];mines=[];

 const transition=document.createElement("div");
 transition.id="level-transition";
 transition.innerHTML=`<h1>LEVEL ${level}</h1><h2>${levelNames[level-1]}</h2><p>New ocean region discovered!</p>`;
 gameContainer.appendChild(transition);
 setTimeout(()=>transition.remove(),2100);
 showAlert("NEW REGION DISCOVERED!");
}

// EFFECTS
function createCollisionEffect(x,y){
 const ring=document.createElement("div");
 ring.className="collision-ring";
 ring.style.left=x-12+"px";
 ring.style.top=y-12+"px";
 gameContainer.appendChild(ring);
 setTimeout(()=>ring.remove(),600);
 for(let i=0;i<8;i++){
  const spark=document.createElement("div");
  spark.className="collision-spark";
  spark.style.left=x+"px";spark.style.top=y+"px";
  const angle=Math.PI*2*i/8;
  spark.style.setProperty("--dx",Math.cos(angle)*65+"px");
  spark.style.setProperty("--dy",Math.sin(angle)*65+"px");
  gameContainer.appendChild(spark);
  setTimeout(()=>spark.remove(),550);
 }
}
function submarineEffect(){
 const r=submarine.getBoundingClientRect();
 const c=gameContainer.getBoundingClientRect();
 createCollisionEffect(r.left-c.left+r.width/2,r.top-c.top+r.height/2);
}

// GAME OVER
function gameOver(reason){
 if(!gameRunning)return;
 gameRunning=false;
 const screen=document.createElement("div");
 screen.id="game-over-screen";
 screen.innerHTML=`<h1>SUBMARINE MISSION</h1><p>${reason}</p><p>Final Energy: ${score}</p><button id="restart-game">RESTART</button>`;
 gameContainer.appendChild(screen);
 document.getElementById("restart-game").onclick=()=>location.reload();
}

// CONTROLS
document.addEventListener("keydown",event=>keys[event.code]=true);
document.addEventListener("keyup",event=>keys[event.code]=false);
const controls={up:"ArrowUp",down:"ArrowDown",left:"ArrowLeft",right:"ArrowRight"};
Object.keys(controls).forEach(direction=>{
 const button=document.getElementById(direction);
 if(!button)return;
 button.addEventListener("pointerdown",event=>{event.preventDefault();keys[controls[direction]]=true;});
 ["pointerup","pointerleave","pointercancel"].forEach(action=>{
  button.addEventListener(action,()=>keys[controls[direction]]=false);
 });
});

// GATES
const gateLayer=document.createElement("div");
gateLayer.style.cssText="position:absolute;inset:0;pointer-events:none;z-index:3;";
gameContainer.appendChild(gateLayer);
let gates=[],lastGateTime=0;

function createGate(){
 const gap=Math.max(145,205-level*10);
 const height=gameHeight();
 const topHeight=Math.random()*(height-gap-120)+60;
 const top=document.createElement("div");
 top.className="underwater-gate";
 top.style.left=gameWidth()+"px";top.style.top="0";top.style.height=topHeight+"px";
 const bottom=document.createElement("div");
 bottom.className="underwater-gate";
 bottom.style.left=gameWidth()+"px";bottom.style.top=topHeight+gap+"px";bottom.style.height=height-topHeight-gap+"px";
 gateLayer.append(top,bottom);
 gates.push({top,bottom,x:gameWidth(),hit:false});
}

// CRYSTALS
const crystalLayer=document.createElement("div");
crystalLayer.style.cssText="position:absolute;inset:0;pointer-events:none;z-index:5;";
gameContainer.appendChild(crystalLayer);
let crystals=[],lastCrystalTime=0;

function createCrystal(){
 const crystal=document.createElement("div");
 crystal.textContent="💎";
 crystal.style.cssText="position:absolute;left:"+gameWidth()+"px;top:"+(Math.random()*(gameHeight()-100)+50)+"px;font-size:25px;";
 crystalLayer.appendChild(crystal);
 crystals.push({element:crystal,x:gameWidth()});
}

// MINES
const mineLayer=document.createElement("div");
mineLayer.style.cssText="position:absolute;inset:0;pointer-events:none;z-index:6;";
gameContainer.appendChild(mineLayer);
let mines=[],lastMineTime=0;

function createMine(){
 const mine=document.createElement("div");
 mine.className="underwater-mine";mine.textContent="✹";
 const y=Math.random()*(gameHeight()-100)+50;
 mine.style.left=gameWidth()+"px";mine.style.top=y+"px";
 mineLayer.appendChild(mine);
 mines.push({element:mine,x:gameWidth(),y,phase:Math.random()*Math.PI*2,hit:false});
}

// COLLISION
function checkCollision(a,b){
 const r1=a.getBoundingClientRect(),r2=b.getBoundingClientRect();
 return !(r1.right<r2.left||r1.left>r2.right||r1.bottom<r2.top||r1.top>r2.bottom);
}
function damageSubmarine(){
 if(invulnerable||!gameRunning)return;
 health--;updateHealth();submarineEffect();
 submarine.classList.add("submarine-hit");
 showAlert("HULL DAMAGED!");
 invulnerable=true;
 setTimeout(()=>{submarine.classList.remove("submarine-hit");invulnerable=false;},1200);
 if(health<=0)gameOver("Your submarine ran out of health.");
}

// MAIN LOOP
function gameLoop(timestamp){
 if(!gameRunning)return;
 const delta=previousTime?Math.min((timestamp-previousTime)/1000,.05):0;
 previousTime=timestamp;

 oxygen=Math.max(0,oxygen-1.5*delta);
 updateOxygen();
 if(oxygen<=0){gameOver("Your submarine ran out of oxygen.");return;}

 const speed=220*delta;
 if(keys.ArrowUp||keys.KeyW)submarineY-=speed;
 if(keys.ArrowDown||keys.KeyS)submarineY+=speed;
 if(keys.ArrowLeft||keys.KeyA)submarineX-=speed;
 if(keys.ArrowRight||keys.KeyD)submarineX+=speed;
 submarineX=Math.max(0,Math.min(90,submarineX));
 submarineY=Math.max(5,Math.min(85,submarineY));
 submarine.style.left=submarineX+"%";
 submarine.style.top=submarineY+"%";

 if(levelScore>=100)nextLevel();

 const gateInterval=Math.max(1500,2800-level*180);
 if(timestamp-lastGateTime>gateInterval){createGate();lastGateTime=timestamp;}
 if(timestamp-lastCrystalTime>Math.max(1400,2200-level*100)){createCrystal();lastCrystalTime=timestamp;}
 if(timestamp-lastMineTime>Math.max(2400,4200-level*250)){createMine();lastMineTime=timestamp;}

 gates.forEach((gate,index)=>{
  gate.x-=(150+level*15)*delta;
  gate.top.style.left=gate.x+"px";gate.bottom.style.left=gate.x+"px";
  if(!gate.hit&&(checkCollision(submarine,gate.top)||checkCollision(submarine,gate.bottom))){
   gate.hit=true;damageSubmarine();gate.top.remove();gate.bottom.remove();
  }
  if(gate.x < -50){gate.top.remove();gate.bottom.remove();gates.splice(index,1);}
 });

 crystals.forEach((crystal,index)=>{
  crystal.x-=(180+level*10)*delta;
  crystal.element.style.left=crystal.x+"px";
  if(checkCollision(submarine,crystal.element)){
   submarineEffect();score+=10;levelScore+=10;
   scoreDisplay.textContent="ENERGY: "+score;
   crystal.element.remove();crystals.splice(index,1);
   showAlert("+10 ENERGY!");
  }else if(crystal.x < -40){crystal.element.remove();crystals.splice(index,1);}
 });

 mines.forEach((mine,index)=>{
  mine.x-=(125+level*12)*delta;
  mine.phase+=delta*2;
  mine.element.style.left=mine.x+"px";
  mine.element.style.top=mine.y+Math.sin(mine.phase)*22+"px";
  if(!mine.hit&&checkCollision(submarine,mine.element)){
   mine.hit=true;damageSubmarine();
   createCollisionEffect(mine.x+17,mine.y+17);
   mine.element.remove();
  }
  if(mine.x < -50){mine.element.remove();mines.splice(index,1);}
 });

 requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
