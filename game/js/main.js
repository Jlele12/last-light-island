// main.js — game loop, input, crafting, HUD wiring.
"use strict";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const keys = {};
let running = false, last = 0, raf = 0;

const RECIPES = {
  axe:     { name: "Stone Axe",  wood: 5,  stone: 3, once: "hasAxe",  msg: "Stone Axe — wood gathers twice as fast" },
  campfire:{ name: "Campfire",   wood: 8,  stone: 4, place: "fire",   msg: "Campfire lit — warmth and wolf-repelling light" },
  shelter: { name: "Shelter",    wood: 15, stone: 6, place: "shelter",msg: "Shelter built — rest here to stay warm at night" },
  spear:   { name: "Spear",      wood: 6,  stone: 2, once: "hasSpear",msg: "Spear — longer reach, deadlier hits" },
};

function toast(msg) {
  const el = document.createElement("div");
  el.className = "toast"; el.textContent = msg;
  document.getElementById("toasts").appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ---------- gathering ----------
let gatherHold = 0;
function updateGather(dt) {
  if (!keys["e"]) { gatherHold = 0; return; }
  gatherHold += dt;
  if (gatherHold < 0.35) return;
  gatherHold = 0;
  const p = player;
  const rate = p.hasAxe ? 2 : 1;
  const tree = nearestNode(world.trees.filter(t => t.wood > 0), p.x, p.y, 34);
  if (tree) { tree.wood -= rate; p.wood += rate; toast(`+${rate} wood`); return; }
  const rock = nearestNode(world.rocks.filter(r => r.stone > 0), p.x, p.y, 34);
  if (rock) { rock.stone -= 1; p.stone += 1; toast("+1 stone"); return; }
  const bush = nearestNode(world.bushes.filter(b => b.berries > 0), p.x, p.y, 30);
  if (bush) { bush.berries -= 1; p.berries += 1; toast("+1 berries"); return; }
  if (nearWater(p.x, p.y)) { p.water = Math.min(100, p.water + 25); toast("Drank from the pond +25 water"); return; }
}

// ---------- crafting ----------
function craft(id) {
  const p = player;
  if (id === "eat") {
    if (p.berries > 0) { p.berries--; p.food = Math.min(100, p.food + 18); toast("Ate berries +18 food"); }
    else if (p.meat > 0) { p.meat--; p.food = Math.min(100, p.food + 40); p.hp = Math.min(100, p.hp + 10); toast("Cooked meat +40 food +10 HP"); }
    else toast("Nothing to eat — forage berries or hunt wolves");
    return;
  }
  const r = RECIPES[id]; if (!r) return;
  if (r.once && p[r.once]) { toast("Already built: " + r.name); return; }
  if (r.place === "shelter" && p.shelterBuilt) { toast("Shelter already built"); return; }
  if (p.wood < r.wood || p.stone < r.stone) { toast(`Need ${r.wood} wood, ${r.stone} stone`); return; }
  p.wood -= r.wood; p.stone -= r.stone;
  if (r.once) p[r.once] = true;
  if (r.place === "fire") world.fires.push({ x: p.x, y: p.y, fuel: 45 });
  if (r.place === "shelter") { world.shelter = { x: p.x, y: p.y }; p.shelterBuilt = true; }
  toast(r.msg);
}

document.querySelectorAll("#craft button").forEach(b =>
  b.addEventListener("click", () => craft(b.dataset.recipe)));

// ---------- day/night hooks ----------
let nextNightSpawn = 0;
function onNightfall() {
  toast(`Night falls on day ${world.day} — wolves are coming`);
  nextNightSpawn = 2;
}
function onNewDay() {
  world.wolves = [];
  toast("Dawn — the wolves retreat");
  if (world.day > world.wolvesLeft) endGame(true);
}
function updateNightSpawns(dt) {
  if (!world.night) return;
  nextNightSpawn -= dt;
  if (nextNightSpawn <= 0 && world.wolves.length < 2 + world.day) {
    spawnWolf(); nextNightSpawn = 6;
  }
}

// ---------- HUD ----------
function updateHud() {
  const set = (id, v, max = 100) =>
    (document.getElementById(id).style.width = Math.max(0, Math.min(100, v / max * 100)) + "%");
  set("b-hp", player.hp); set("b-food", player.food);
  set("b-water", player.water); set("b-warm", player.warmth);
  document.getElementById("clock").textContent = clockLabel();
  document.getElementById("inv").textContent =
    `Wood ${player.wood} · Stone ${player.stone} · Berries ${player.berries} · Meat ${player.meat}` +
    (player.hasAxe ? " · 🪓" : "") + (player.hasSpear ? " · 🔱" : "") + (player.shelterBuilt ? " · ⛺" : "");
}

// ---------- game flow ----------
function endGame(won) {
  running = false;
  const ov = document.getElementById("overlay");
  document.getElementById("ov-title").textContent = won ? "Rescued! 🛟" : "You did not survive…";
  document.getElementById("ov-body").innerHTML = won
    ? `You endured ${world.wolvesLeft} nights on Last Light Island and a rescue boat spotted your campfire smoke.`
    : `You lasted until day ${world.day}. Tip: build the campfire before nightfall — it keeps wolves away and restores warmth.`;
  document.getElementById("start").textContent = "Play again";
  ov.classList.add("show");
}

function startGame() {
  genWorld(); resetPlayer();
  world.fires = []; world.wolves = [];
  document.getElementById("overlay").classList.remove("show");
  running = true; last = performance.now();
  toast("Gather wood and stone before dark");
}

document.getElementById("start").addEventListener("click", startGame);

addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;
  const ids = Object.keys(RECIPES); // 1-4 tools/places, 5 eat
  const n = "12345".indexOf(e.key);
  if (n >= 0) craft(ids[n]);
  if (e.key === " ") { playerAttack(); e.preventDefault(); }
});
addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });

function step(dt) {
  const s = player.speed * dt;
  if (keys["w"] || keys["arrowup"]) player.y -= s;
  if (keys["s"] || keys["arrowdown"]) player.y += s;
  if (keys["a"] || keys["arrowleft"]) player.x -= s;
  if (keys["d"] || keys["arrowright"]) player.x += s;
  player.x = Math.max(12, Math.min(W - 12, player.x));
  player.y = Math.max(12, Math.min(H - 12, player.y));
  for (const f of world.fires) if (f.fuel > 0) f.fuel -= dt;
  updateGather(dt); updateStats(dt); updateWolves(dt);
  updateNightSpawns(dt); advanceTime(dt);
  if (player.hp <= 0) endGame(false);
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (running) step(dt);
  ctx.clearRect(0, 0, W, H);
  drawScene(ctx);
  updateHud();
  raf = requestAnimationFrame(frame);
}

genWorld();
raf = requestAnimationFrame(frame);
