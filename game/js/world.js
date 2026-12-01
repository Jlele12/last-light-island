// world.js — terrain generation, resource nodes, day/night state.
// Deterministic seeded RNG so the island layout is stable and testable.
"use strict";

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const W = 960, H = 600;
const DAY_LENGTH = 90;          // seconds per full day
const NIGHT_START = 0.72;       // fraction of the day when darkness falls

const world = {
  seed: 20261201,
  trees: [], rocks: [], bushes: [], pond: null, fires: [], shelter: null,
  time: 0.25,            // start mid-morning
  day: 1,
  night: false,
  nightFrac: 0,          // 0..1 darkness strength
  wolves: [],
  wolvesLeft: 5,         // nights to survive
};

function genWorld() {
  const rnd = mulberry32(world.seed);
  world.trees = []; world.rocks = []; world.bushes = []; world.fires = [];
  world.wolves = []; world.time = 0.25; world.day = 1; world.night = false;
  world.nightFrac = 0; world.shelter = null;
  // pond: a centered ellipse the player can drink at
  world.pond = { x: 620, y: 300, rx: 130, ry: 90 };
  const clearOfPond = (x, y) => {
    const dx = (x - world.pond.x) / (world.pond.rx + 40);
    const dy = (y - world.pond.y) / (world.pond.ry + 40);
    return dx * dx + dy * dy > 1;
  };
  const place = (n, arr, maker) => {
    let guard = 0;
    while (arr.length < n && guard++ < n * 40) {
      const x = 40 + rnd() * (W - 80), y = 40 + rnd() * (H - 80);
      if (!clearOfPond(x, y)) continue;
      arr.push(maker(x, y));
    }
  };
  place(46, world.trees, (x, y) => ({ x, y, wood: 4, r: 16 }));
  place(24, world.rocks, (x, y) => ({ x, y, stone: 4, r: 14 }));
  place(20, world.bushes, (x, y) => ({ x, y, berries: 3, r: 12 }));
}

function advanceTime(dt) {
  world.time += dt / DAY_LENGTH;
  if (world.time >= 1) { world.time -= 1; world.day++; onNewDay(); }
  const isNight = world.time > NIGHT_START || world.time < 0.08;
  if (isNight && !world.night) { world.night = true; onNightfall(); }
  if (!isNight && world.night) { world.night = false; }
  // darkness ramps in over the first 8% of the night window
  let target = 0;
  if (world.time > NIGHT_START) target = Math.min(1, (world.time - NIGHT_START) / 0.06);
  else if (world.time < 0.08) target = Math.max(0, 1 - world.time / 0.08);
  world.nightFrac += (target - world.nightFrac) * Math.min(1, dt * 2);
}

function clockLabel() {
  const h = Math.floor(world.time * 24), m = Math.floor((world.time * 24 - h) * 60);
  return `Day ${world.day} · ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}${world.night ? " 🌙" : ""}`;
}

function nearWater(x, y) {
  const dx = (x - world.pond.x) / (world.pond.rx + 30);
  const dy = (y - world.pond.y) / (world.pond.ry + 30);
  return dx * dx + dy * dy <= 1;
}

function nearestNode(arr, x, y, maxD) {
  let best = null, bd = maxD * maxD;
  for (const n of arr) {
    const d = (n.x - x) ** 2 + (n.y - y) ** 2;
    if (d < bd) { bd = d; best = n; }
  }
  return best;
}
