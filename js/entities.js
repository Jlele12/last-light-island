// entities.js — player, wolves, rendering of the island and its creatures.
"use strict";

const player = {
  x: 200, y: 460, vx: 0, vy: 0, speed: 130,
  hp: 100, food: 100, water: 100, warmth: 100,
  wood: 0, stone: 0, berries: 0, meat: 0,
  hasAxe: false, hasSpear: false,
  shelterBuilt: false, attackCd: 0, hurtCd: 0,
};

function resetPlayer() {
  Object.assign(player, {
    x: 200, y: 460, hp: 100, food: 100, water: 100, warmth: 100,
    wood: 0, stone: 0, berries: 0, meat: 0,
    hasAxe: false, hasSpear: false, shelterBuilt: false, attackCd: 0, hurtCd: 0,
  });
}

// ---------- wolves ----------
function spawnWolf() {
  const edge = Math.floor(Math.random() * 4);
  const p = [[Math.random() * W, -20], [Math.random() * W, H + 20],
             [-20, Math.random() * H], [W + 20, Math.random() * H]][edge];
  world.wolves.push({ x: p[0], y: p[1], hp: 30, speed: 95 + world.day * 8, cd: 0 });
}

function updateWolves(dt) {
  // wolves only hunt at night; near a lit campfire they keep distance
  for (const w of world.wolves) {
    w.cd = Math.max(0, w.cd - dt);
    let tx = player.x, ty = player.y;
    for (const f of world.fires) {
      if (f.fuel > 0 && Math.hypot(w.x - f.x, w.y - f.y) < 120) {
        // repelled: retreat from the fire
        tx = w.x + (w.x - f.x); ty = w.y + (w.y - f.y);
      }
    }
    const d = Math.hypot(tx - w.x, ty - w.y) || 1;
    w.x += ((tx - w.x) / d) * w.speed * dt;
    w.y += ((ty - w.y) / d) * w.speed * dt;
    const pd = Math.hypot(player.x - w.x, player.y - w.y);
    if (pd < 22 && w.cd <= 0) {
      const dmg = player.shelterBuilt && nearShelter(player.x, player.y) ? 4 : 9;
      player.hp -= dmg; player.hurtCd = 0.35; w.cd = 1.1;
      toast(player.shelterBuilt && nearShelter(player.x, player.y) ? "Shelter softens the bite" : "Wolf bite! −" + dmg + " HP");
    }
  }
  world.wolves = world.wolves.filter(w => w.hp > 0);
}

function nearShelter(x, y) { return world.shelter && Math.hypot(x - world.shelter.x, y - world.shelter.y) < 70; }

function playerAttack() {
  if (player.attackCd > 0) return;
  player.attackCd = 0.45;
  const range = player.hasSpear ? 60 : 38;
  let hit = false;
  for (const w of world.wolves) {
    if (Math.hypot(w.x - player.x, w.y - player.y) < range) {
      w.hp -= player.hasSpear ? 15 : 8; hit = true;
    }
  }
  if (hit) { player.meat += 1; toast("Wolf slain — +1 raw meat"); }
}

// ---------- survival stats ----------
function updateStats(dt) {
  player.food = Math.max(0, player.food - dt * (0.9 + world.night * 0.4));
  player.water = Math.max(0, player.water - dt * 1.2);
  const byFire = world.fires.some(f => f.fuel > 0 && Math.hypot(player.x - f.x, player.y - f.y) < 110);
  player.warmth = Math.max(0, Math.min(100,
    player.warmth + dt * (world.night ? (byFire ? 6 : -3) : 2)));
  if (player.food <= 0) player.hp -= dt * 2;
  if (player.water <= 0) player.hp -= dt * 3;
  if (player.warmth <= 0) player.hp -= dt * 2.5;
  if (player.shelterBuilt && world.night && nearShelter(player.x, player.y)) player.warmth = Math.min(100, player.warmth + dt * 3);
  player.hp = Math.min(100, player.hp);
  player.attackCd = Math.max(0, player.attackCd - dt);
  player.hurtCd = Math.max(0, player.hurtCd - dt);
}

// ---------- drawing ----------
function drawScene(ctx) {
  const t = world.time;
  // sky-tinted ground
  const dayGrass = ctx.createLinearGradient(0, 0, 0, H);
  dayGrass.addColorStop(0, "#3d7a3a"); dayGrass.addColorStop(1, "#2e5e2c");
  ctx.fillStyle = dayGrass; ctx.fillRect(0, 0, W, H);
  // pond
  ctx.fillStyle = "#2f6ea8";
  ctx.beginPath(); ctx.ellipse(world.pond.x, world.pond.y, world.pond.rx, world.pond.ry, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#4f92cf";
  ctx.beginPath(); ctx.ellipse(world.pond.x, world.pond.y, world.pond.rx * 0.75, world.pond.ry * 0.75, 0, 0, 7); ctx.fill();
  // nodes
  for (const r of world.rocks) {
    ctx.fillStyle = r.stone > 0 ? "#8d99a6" : "#5c6670";
    ctx.beginPath(); ctx.ellipse(r.x, r.y, 14, 10, 0, 0, 7); ctx.fill();
  }
  for (const b of world.bushes) {
    ctx.fillStyle = b.berries > 0 ? "#2f6d34" : "#565f4c";
    ctx.beginPath(); ctx.ellipse(b.x, b.y, 13, 10, 0, 0, 7); ctx.fill();
    if (b.berries > 0) { ctx.fillStyle = "#d33a5e"; for (let i = 0; i < 3; i++) ctx.fillRect(b.x - 6 + i * 6, b.y - 5, 3, 3); }
  }
  for (const tr of world.trees) {
    ctx.fillStyle = "#5a3d26"; ctx.fillRect(tr.x - 3, tr.y - 6, 6, 14);
    ctx.fillStyle = tr.wood > 0 ? "#2f6d34" : "#4d5a3e";
    ctx.beginPath(); ctx.ellipse(tr.x, tr.y - 16, 18, 16, 0, 0, 7); ctx.fill();
  }
  // shelter & fires
  if (world.shelter) {
    ctx.fillStyle = "#7a5a33";
    ctx.beginPath(); ctx.moveTo(world.shelter.x, world.shelter.y - 34);
    ctx.lineTo(world.shelter.x - 32, world.shelter.y + 12);
    ctx.lineTo(world.shelter.x + 32, world.shelter.y + 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#c9a227"; ctx.fillRect(world.shelter.x - 6, world.shelter.y - 6, 12, 18);
  }
  for (const f of world.fires) {
    ctx.fillStyle = "#555"; for (let i = 0; i < 5; i++) { const a = i * 1.26; ctx.fillRect(f.x + Math.cos(a) * 12 - 2, f.y + Math.sin(a) * 12 - 2, 5, 5); }
    if (f.fuel > 0) {
      const flick = 8 + Math.sin(performance.now() / 90) * 3;
      const g = ctx.createRadialGradient(f.x, f.y - 6, 2, f.x, f.y - 6, 60);
      g.addColorStop(0, "#ffd27a"); g.addColorStop(0.35, "#f28c28"); g.addColorStop(1, "#f28c2800");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y - 6, 60, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffdf8a";
      ctx.beginPath(); ctx.moveTo(f.x, f.y - 6 - flick); ctx.lineTo(f.x - 6, f.y); ctx.lineTo(f.x + 6, f.y); ctx.closePath(); ctx.fill();
    }
  }
  // wolves
  ctx.fillStyle = "#5a5f6e";
  for (const w of world.wolves) {
    ctx.beginPath(); ctx.ellipse(w.x, w.y, 14, 8, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(w.x + 12, w.y - 4, 5, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffd27a"; ctx.fillRect(w.x + 13, w.y - 5, 2, 2); ctx.fillStyle = "#5a5f6e";
  }
  // player
  const px = player.x, py = player.y;
  ctx.fillStyle = player.hurtCd > 0 ? "#ff8a7a" : "#e8c48a";
  ctx.beginPath(); ctx.arc(px, py - 14, 8, 0, 7); ctx.fill();
  ctx.fillStyle = "#3a6ea5"; ctx.fillRect(px - 7, py - 8, 14, 18);
  if (player.hasAxe) { ctx.strokeStyle = "#c9a227"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px + 8, py - 2); ctx.lineTo(px + 16, py - 12); ctx.stroke(); }
  if (player.hasSpear) { ctx.strokeStyle = "#9aa7b3"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px - 10, py + 4); ctx.lineTo(px - 24, py - 6); ctx.stroke(); }
  // night darkness
  if (world.nightFrac > 0.01) {
    ctx.fillStyle = `rgba(6,10,26,${0.82 * world.nightFrac})`;
    ctx.fillRect(0, 0, W, H);
    // cut warm light circles around lit fires
    ctx.globalCompositeOperation = "destination-out";
    for (const f of world.fires) {
      if (f.fuel <= 0) continue;
      const g = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, 150);
      g.addColorStop(0, "rgba(0,0,0,0.95)"); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, 150, 0, 7); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }
}
