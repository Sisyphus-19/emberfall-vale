// main.js — Emberfall Vale game loop: movement, vehicle, shard quest, win state.
import { WORLD, LANDMARKS, buildScenery } from './world.js';
import { drawWorld, drawHero, drawVehicle, drawShard, drawHud, drawMinimap, drawObjectiveArrow, roundRect, formatTime } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scenery = buildScenery();
const SHARD_SITES = LANDMARKS.slice(0, 5); // harbor, windmill, castle, cave, volcano
const SHRINE = LANDMARKS[5];

const state = {
  mode: 'title', time: 0, shards: 0, riding: false, mapOpen: false,
  p: { x: 560, y: 1980, face: 1, moving: false },
  cart: { x: 720, y: 1900 },
  taken: SHARD_SITES.map(() => false),
  toast: '', toastUntil: 0, clickTarget: null, won: false,
};
const keys = new Set();
let view = { w: 1280, h: 720 };

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  view = { w: window.innerWidth, h: window.innerHeight };
  canvas.width = view.w * dpr; canvas.height = view.h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize); resize();

export function currentTarget() {
  const i = state.taken.findIndex((t) => !t);
  return i === -1 ? SHRINE : SHARD_SITES[i];
}
export function objectiveText() {
  if (state.won) return 'Quest complete — the vale is lit again!';
  const i = state.taken.findIndex((t) => !t);
  if (i === -1) return 'TASK: Carry 5 Ember Shards to the SUMMIT SHRINE';
  return `TASK: Collect the Ember Shard at ${SHARD_SITES[i].name} (${state.shards}/5)`;
}

export function startGame() {
  state.mode = 'play'; state.time = 0; state.shards = 0; state.won = false;
  state.taken = SHARD_SITES.map(() => false);
  state.p = { x: 560, y: 1980, face: 1, moving: false };
  state.cart = { x: 720, y: 1900 }; state.riding = false; state.clickTarget = null;
  toast('FOLLOW THE GOLDEN ROUTE!');
}
function toast(msg) { state.toast = msg; state.toastUntil = performance.now() + 2600; }

export function interact() {
  const i = state.taken.findIndex((t) => !t);
  if (i !== -1 && dist(state.p, SHARD_SITES[i]) < 190) {
    state.taken[i] = true; state.shards++;
    toast(state.shards >= 5 ? 'ALL 5 SHARDS! TO THE SUMMIT SHRINE!' : `SHARD ${state.shards}/5 COLLECTED!`);
    return true;
  }
  if (state.shards >= 5 && dist(state.p, SHRINE) < 210) {
    state.won = true; state.mode = 'win'; toast('THE VALE IS LIT AGAIN!');
    return true;
  }
  return false;
}
export function toggleCart() {
  if (state.riding) {
    state.riding = false;
    state.p.x = state.cart.x + 90; state.p.y = state.cart.y + 30;
    toast('ON FOOT');
  } else if (dist(state.p, state.cart) < 200) {
    state.riding = true; toast('RIDING THE SAIL CART — FAST!');
  }
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function update(dt) {
  if (state.mode !== 'play') return;
  state.time += dt;
  let dx = 0, dy = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) dx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) dx += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) dy -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) dy += 1;
  if ((dx || dy)) state.clickTarget = null;
  else if (state.clickTarget) {
    const d = dist(state.p, state.clickTarget);
    if (d < 14) state.clickTarget = null;
    else { dx = (state.clickTarget.x - state.p.x) / d; dy = (state.clickTarget.y - state.p.y) / d; }
  }
  const len = Math.hypot(dx, dy);
  state.p.moving = len > 0;
  if (len > 0) {
    const run = keys.has('ShiftLeft') || keys.has('ShiftRight');
    const speed = state.riding ? 560 : run ? 380 : 245;
    state.p.x += dx / len * speed * dt;
    state.p.y += dy / len * speed * dt;
    if (dx) state.p.face = dx > 0 ? 1 : -1;
    state.p.x = Math.max(60, Math.min(WORLD.w - 60, state.p.x));
    state.p.y = Math.max(90, Math.min(WORLD.h - 60, state.p.y));
    if (state.riding) { state.cart.x = state.p.x; state.cart.y = state.p.y + 26; }
  }
  // walking into a shard / shrine also works, E is the explicit verb
  interact();
}

const ZOOM = 0.8; // pull the camera back so landmarks and horizon read at a glance
function camera() {
  const vw = view.w / ZOOM, vh = view.h / ZOOM;
  return {
    x: Math.max(0, Math.min(WORLD.w - vw, state.p.x - vw / 2)),
    y: Math.max(0, Math.min(WORLD.h - vh, state.p.y - vh / 2)),
    vw, vh,
  };
}

function draw(t) {
  const cam = camera();
  ctx.save(); ctx.scale(ZOOM, ZOOM); ctx.translate(-cam.x, -cam.y);
  drawWorld(ctx, cam, { w: cam.vw, h: cam.vh }, scenery, t);
  SHARD_SITES.forEach((lm, i) => drawShard(ctx, lm.x + 120, lm.y + 30, t, state.taken[i]));
  if (state.clickTarget) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(state.clickTarget.x, state.clickTarget.y, 20 + Math.sin(t * 6) * 5, 0, 7); ctx.stroke();
  }
  drawVehicle(ctx, state.cart, t, state.riding);
  drawHero(ctx, state.riding ? { ...state.p, y: state.p.y - 34 } : state.p, t);
  ctx.restore();
  const target = currentTarget();
  if (state.mode === 'play') drawObjectiveArrow(ctx, view, state.p, target, t);
  drawHud(ctx, view, {
    objective: objectiveText(), shards: state.shards, time: state.time,
    riding: state.riding, toast: performance.now() < state.toastUntil ? state.toast : '',
  });
  drawMinimap(ctx, view, { p: state.p, target }, state.mapOpen);
  if (state.mode === 'title') drawTitle();
  if (state.mode === 'win') drawWin();
}
function panel(w, h) {
  const x = (view.w - w) / 2, y = (view.h - h) / 2;
  ctx.fillStyle = 'rgba(6,24,40,.9)'; roundRect(ctx, x, y, w, h, 26);
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x, y, w, h, 26); ctx.stroke();
  return { x, y };
}
function drawTitle() {
  const w = Math.min(760, view.w - 40), { x, y } = panel(w, 380);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f'; ctx.font = `900 ${view.w < 640 ? 40 : 58}px Verdana`;
  ctx.fillText('EMBERFALL VALE', view.w / 2, y + 92);
  ctx.fillStyle = '#4cc9f0'; ctx.font = '900 27px Verdana';
  ctx.fillText('OPEN WORLD EXPEDITION', view.w / 2, y + 138);
  ctx.fillStyle = '#ffffff'; ctx.font = '700 22px Verdana';
  ctx.fillText('Cross the vale on foot or by sail cart.', view.w / 2, y + 192);
  ctx.fillText('Collect 5 Ember Shards, light the Summit Shrine.', view.w / 2, y + 226);
  ctx.fillStyle = '#ff8500'; roundRect(ctx, view.w / 2 - 150, y + 262, 300, 72, 18);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 36px Verdana';
  ctx.fillText('▶  PLAY', view.w / 2, y + 310);
}
function drawWin() {
  const w = Math.min(760, view.w - 40), { y } = panel(w, 400);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f'; ctx.font = `900 ${view.w < 640 ? 42 : 60}px Verdana`;
  ctx.fillText('★ VALE LIT! ★', view.w / 2, y + 96);
  ctx.fillStyle = '#ffffff'; ctx.font = '700 26px Verdana';
  ctx.fillText('All 5 Ember Shards delivered to the Summit Shrine.', view.w / 2, y + 152);
  ctx.fillText(`Expedition time  ${formatTime(state.time)}`, view.w / 2, y + 200);
  ctx.fillStyle = '#4cc9f0'; ctx.font = '900 24px Verdana';
  ctx.fillText('Harbor → Windmill → Castle → Cave → Volcano → Shrine', view.w / 2, y + 252);
  ctx.fillStyle = '#ff8500'; roundRect(ctx, view.w / 2 - 170, y + 286, 340, 68, 18);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 32px Verdana';
  ctx.fillText('PLAY AGAIN', view.w / 2, y + 330);
}

window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  keys.add(e.code);
  if (e.code === 'Enter' || e.code === 'Space') { if (state.mode !== 'play') startGame(); }
  if (e.code === 'KeyE') interact();
  if (e.code === 'KeyF') toggleCart();
  if (e.code === 'KeyM') state.mapOpen = !state.mapOpen;
});
window.addEventListener('keyup', (e) => keys.delete(e.code));

function pointerToWorld(e) {
  const cam = camera();
  return { x: e.clientX / ZOOM + cam.x, y: e.clientY / ZOOM + cam.y };
}
canvas.addEventListener('pointerdown', (e) => {
  if (state.mode !== 'play') { startGame(); return; }
  if (state.mapOpen) { state.mapOpen = false; return; }
  state.clickTarget = pointerToWorld(e);
});
let dragging = false;
canvas.addEventListener('pointermove', (e) => { if (e.buttons) { dragging = true; state.clickTarget = pointerToWorld(e); } });
canvas.addEventListener('pointerup', () => { dragging = false; });

// Deterministic screenshot states for the dossier (real renders of the game).
const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  startGame();
  if (shot === 'play') { // hero + castle + route + minimap + task
    state.p.x = 1580; state.p.y = 1080; state.shards = 2;
    state.taken = [true, true, false, false, false]; state.time = 74;
    state.cart.x = 1430; state.cart.y = 1190; toast('SHARD 2/5 COLLECTED!');
  } else if (shot === 'cart') { // riding the sail cart past the windmill
    state.p.x = 880; state.p.y = 1700; state.shards = 1;
    state.taken = [true, false, false, false, false]; state.time = 41;
    state.riding = true; state.cart.x = state.p.x; state.cart.y = state.p.y + 26;
    toast('RIDING THE SAIL CART — FAST!');
  } else if (shot === 'crystal') { // crystal cave biome
    state.p.x = 2520; state.p.y = 1760; state.shards = 3;
    state.taken = [true, true, true, false, false]; state.time = 128;
    state.cart.x = 2400; state.cart.y = 1860;
  } else if (shot === 'win') {
    state.shards = 5; state.taken = [true, true, true, true, true];
    state.p.x = 2050; state.p.y = 470; state.time = 214; state.won = true; state.mode = 'win';
    state.cart.x = 1880; state.cart.y = 560; state.toastUntil = 0;
  } else if (shot === 'title') {
    state.mode = 'title'; state.p.x = 1680; state.p.y = 1120;
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  update(dt); draw(now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hooks for automated playthroughs.
window.__emberfall = { state, startGame, update, interact, toggleCart, currentTarget, keys };
