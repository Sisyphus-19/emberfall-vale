// render.js — draws terrain, landmarks, hero, vehicle, HUD and the minimap.
import { WORLD, LANDMARKS, ROUTE } from './world.js';

const BIOME_FILL = { sea: '#0aa6c2', snow: '#eef6ff', crystal: '#5a189a', desert: '#f4a259', lava: '#6a040f', meadow: '#38b000' };

export function drawWorld(ctx, cam, view, scenery, t) {
  // base meadow + biome regions (big soft shapes, readable at a glance)
  ctx.fillStyle = BIOME_FILL.meadow; ctx.fillRect(0, 0, WORLD.w, WORLD.h);
  blob(ctx, 0, 1650, 820, 950, BIOME_FILL.sea);
  blob(ctx, 1450, -80, 2400, 720, BIOME_FILL.snow);
  blob(ctx, 2350, 1150, 1550, 1500, BIOME_FILL.crystal);
  blob(ctx, 1450, 1450, 1050, 1200, BIOME_FILL.desert);
  blob(ctx, 2750, -60, 1150, 1120, BIOME_FILL.lava);
  // sea sparkle
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < 60; i++) {
    const x = (i * 173 + Math.sin(t * 2 + i) * 14) % 760, y = 1720 + (i * 97) % 820;
    ctx.fillRect(x, y, 34, 5);
  }
  // golden route across the world
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 34; traceRoute(ctx);
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 24; traceRoute(ctx);
  ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 6; ctx.setLineDash([26, 22]); traceRoute(ctx); ctx.setLineDash([]);
  drawScenery(ctx, cam, view, scenery);
  for (const lm of LANDMARKS) drawLandmark(ctx, lm, t);
}
function blob(ctx, x, y, w, h, color) {
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(x, y + h * .18);
  ctx.bezierCurveTo(x + w * .3, y - 40, x + w * .72, y + h * .1, x + w, y + h * .3);
  ctx.bezierCurveTo(x + w * 1.04, y + h * .72, x + w * .7, y + h, x + w * .4, y + h);
  ctx.bezierCurveTo(x + w * .12, y + h, x - 30, y + h * .66, x, y + h * .18);
  ctx.fill();
}
function traceRoute(ctx) {
  ctx.beginPath(); ctx.moveTo(ROUTE[0][0], ROUTE[0][1]);
  for (let i = 1; i < ROUTE.length; i++) ctx.lineTo(ROUTE[i][0], ROUTE[i][1]);
  ctx.stroke();
}
const inView = (cam, view, x, y, m = 140) => x > cam.x - m && x < cam.x + view.w + m && y > cam.y - m && y < cam.y + view.h + m;

function drawScenery(ctx, cam, view, s) {
  for (const f of s.flowers) if (inView(cam, view, f.x, f.y, 20)) { ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x, f.y, 5, 0, 7); ctx.fill(); }
  for (const r of s.rocks) if (inView(cam, view, r.x, r.y)) {
    ctx.fillStyle = '#8d99ae'; ctx.beginPath();
    ctx.moveTo(r.x - 22 * r.s, r.y + 14 * r.s); ctx.lineTo(r.x - 8 * r.s, r.y - 20 * r.s);
    ctx.lineTo(r.x + 18 * r.s, r.y - 12 * r.s); ctx.lineTo(r.x + 26 * r.s, r.y + 14 * r.s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(r.x - 4 * r.s, r.y - 10 * r.s, 7 * r.s, 0, 7); ctx.fill();
  }
  for (const c of s.crystals) if (inView(cam, view, c.x, c.y)) {
    ctx.fillStyle = '#e0aaff'; spike(ctx, c.x, c.y, 16 * c.s, 74 * c.s);
    ctx.fillStyle = '#9d4edd'; spike(ctx, c.x + 22 * c.s, c.y + 8, 12 * c.s, 50 * c.s);
  }
  for (const c of s.cacti) if (inView(cam, view, c.x, c.y)) {
    ctx.fillStyle = '#2d6a4f'; roundRect(ctx, c.x - 9 * c.s, c.y - 52 * c.s, 18 * c.s, 58 * c.s, 9 * c.s);
    roundRect(ctx, c.x - 30 * c.s, c.y - 38 * c.s, 12 * c.s, 26 * c.s, 6 * c.s);
    roundRect(ctx, c.x + 18 * c.s, c.y - 46 * c.s, 12 * c.s, 30 * c.s, 6 * c.s);
  }
  for (const p of s.pines) if (inView(cam, view, p.x, p.y)) pine(ctx, p.x, p.y, p.s);
  for (const tr of s.trees) if (inView(cam, view, tr.x, tr.y)) {
    ctx.fillStyle = '#7f4f24'; ctx.fillRect(tr.x - 6 * tr.s, tr.y, 12 * tr.s, 30 * tr.s);
    ctx.fillStyle = tr.hue > .5 ? '#1b7a43' : '#2fbf71';
    ctx.beginPath(); ctx.arc(tr.x, tr.y - 26 * tr.s, 34 * tr.s, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.arc(tr.x - 12 * tr.s, tr.y - 38 * tr.s, 13 * tr.s, 0, 7); ctx.fill();
  }
}
function spike(ctx, x, y, w, h) { ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x, y - h); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill(); }
function pine(ctx, x, y, s) {
  ctx.fillStyle = '#5f370e'; ctx.fillRect(x - 5 * s, y, 10 * s, 22 * s);
  ctx.fillStyle = '#14532d'; spike(ctx, x, y + 4, 30 * s, 66 * s);
  ctx.fillStyle = '#ffffff'; spike(ctx, x, y - 34 * s, 14 * s, 30 * s);
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}

export function drawLandmark(ctx, lm, t) {
  const { x, y } = lm;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y + 66, 96, 22, 0, 0, 7); ctx.fill();
  if (lm.kind === 'lighthouse') {
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#e63946' : '#ffffff'; ctx.fillRect(x - 34 + i * 3, y + 50 - i * 44, 68 - i * 6, 44); }
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(x, y - 190, 30 + Math.sin(t * 4) * 4, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,210,63,.35)'; ctx.beginPath(); ctx.moveTo(x, y - 190); ctx.lineTo(x + 330, y - 260); ctx.lineTo(x + 330, y - 110); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1d3557'; spike(ctx, x, y - 214, 44, 52);
  } else if (lm.kind === 'windmill') {
    ctx.fillStyle = '#f1fa8c'; ctx.beginPath(); ctx.moveTo(x - 56, y + 60); ctx.lineTo(x - 30, y - 130); ctx.lineTo(x + 30, y - 130); ctx.lineTo(x + 56, y + 60); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e63946'; spike(ctx, x, y - 128, 52, 58);
    ctx.save(); ctx.translate(x, y - 108); ctx.rotate(t * .9);
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-9, -138, 18, 138); ctx.fillRect(-9, -138, 44, 34); }
    ctx.restore();
    ctx.fillStyle = '#1d3557'; ctx.beginPath(); ctx.arc(x, y - 108, 15, 0, 7); ctx.fill();
  } else if (lm.kind === 'castle') {
    ctx.fillStyle = '#adb5bd'; ctx.fillRect(x - 110, y - 90, 220, 150);
    for (const dx of [-110, 62]) { ctx.fillRect(x + dx, y - 190, 48, 250); ctx.fillStyle = '#7209b7'; spike(ctx, x + dx + 24, y - 188, 40, 74); ctx.fillStyle = '#adb5bd'; }
    ctx.fillStyle = '#7209b7'; spike(ctx, x, y - 88, 84, 96);
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - 5, y - 226, 10, 46);
    ctx.fillStyle = '#ff5d8f'; ctx.beginPath(); ctx.moveTo(x + 5, y - 226); ctx.lineTo(x + 62, y - 210); ctx.lineTo(x + 5, y - 194); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a0ca3'; roundRect(ctx, x - 30, y - 6, 60, 66, 26);
    ctx.fillStyle = '#ffe66d'; for (const dx of [-74, 62]) ctx.fillRect(x + dx, y - 56, 20, 30);
  } else if (lm.kind === 'crystal') {
    ctx.fillStyle = '#3c096c'; ctx.beginPath(); ctx.ellipse(x, y + 30, 130, 84, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#10002b'; ctx.beginPath(); ctx.ellipse(x, y + 34, 72, 62, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#e0aaff'; spike(ctx, x - 118, y + 46, 30, 168); spike(ctx, x + 118, y + 46, 26, 138);
    ctx.fillStyle = '#c77dff'; spike(ctx, x - 70, y + 50, 22, 108); spike(ctx, x + 74, y + 50, 20, 92);
  } else if (lm.kind === 'volcano') {
    ctx.fillStyle = '#495057'; ctx.beginPath(); ctx.moveTo(x - 230, y + 80); ctx.lineTo(x - 58, y - 230); ctx.lineTo(x + 58, y - 230); ctx.lineTo(x + 230, y + 80); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff4d00'; ctx.beginPath(); ctx.ellipse(x, y - 230, 62, 22, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ff8500'; ctx.lineWidth = 20; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 18, y - 218); ctx.quadraticCurveTo(x - 70, y - 60, x - 128, y + 74); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 30, y - 216); ctx.quadraticCurveTo(x + 92, y - 40, x + 150, y + 76); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + Math.sin(t + i) * 26, y - 286 - i * 42, 30 + i * 9, 0, 7); ctx.fill(); }
  } else if (lm.kind === 'shrine') {
    ctx.fillStyle = '#caf0f8'; ctx.fillRect(x - 120, y + 34, 240, 30);
    ctx.fillRect(x - 92, y + 4, 184, 30);
    for (const dx of [-78, 52]) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + dx, y - 150, 26, 156); }
    ctx.fillStyle = '#0077b6'; ctx.beginPath(); ctx.moveTo(x - 126, y - 148); ctx.lineTo(x, y - 226); ctx.lineTo(x + 126, y - 148); ctx.closePath(); ctx.fill();
    const pulse = 26 + Math.sin(t * 5) * 5;
    ctx.fillStyle = '#4cc9f0'; ctx.beginPath(); ctx.arc(x, y - 84, pulse, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y - 84, 12, 0, 7); ctx.fill();
  }
  // huge landmark label with outline
  ctx.font = '900 40px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(6,24,40,.92)';
  ctx.strokeText(lm.name, x, y + 128);
  ctx.fillStyle = lm.color; ctx.fillText(lm.name, x, y + 128);
}

export function drawShard(ctx, x, y, t, taken) {
  if (taken) return;
  const bob = Math.sin(t * 4 + x) * 10;
  ctx.fillStyle = 'rgba(255,170,0,.4)'; ctx.beginPath(); ctx.arc(x, y - 56 + bob, 52, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff8500'; spike(ctx, x, y - 6 + bob, 30, 104);
  ctx.fillStyle = '#ffd23f'; spike(ctx, x, y - 18 + bob, 17, 72);
  ctx.font = '900 30px Verdana'; ctx.textAlign = 'center';
  ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(6,24,40,.9)'; ctx.strokeText('EMBER SHARD', x, y + 44);
  ctx.fillStyle = '#ffd23f'; ctx.fillText('EMBER SHARD', x, y + 44);
}

export function drawHero(ctx, p, t) {
  const { x, y } = p, bob = p.moving ? Math.abs(Math.sin(t * 11)) * 8 : Math.sin(t * 2.4) * 2;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x, y + 40, 40, 13, 0, 0, 7); ctx.fill();
  // cape
  ctx.fillStyle = '#d00000'; ctx.beginPath();
  ctx.moveTo(x - 26, y - 34 - bob); ctx.quadraticCurveTo(x - p.face * 62, y + 6, x - 18, y + 38);
  ctx.lineTo(x + 24, y + 38); ctx.quadraticCurveTo(x + 30, y - 8, x + 26, y - 34 - bob); ctx.closePath(); ctx.fill();
  // legs
  ctx.fillStyle = '#1d3557';
  const step = p.moving ? Math.sin(t * 11) * 15 : 0;
  roundRect(ctx, x - 22 + step * .4, y + 12 - bob, 17, 30, 7);
  roundRect(ctx, x + 6 - step * .4, y + 12 - bob, 17, 30, 7);
  // tunic + belt
  ctx.fillStyle = '#0077b6'; roundRect(ctx, x - 30, y - 42 - bob, 60, 62, 16);
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - 30, y + 2 - bob, 60, 10);
  // arms + torch
  ctx.fillStyle = '#f4a261';
  ctx.beginPath(); ctx.arc(x - 38, y - 14 - bob + step * .3, 13, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 40, y - 26 - bob, 13, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7f4f24'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 40, y - 24 - bob); ctx.lineTo(x + 56, y - 66 - bob); ctx.stroke();
  ctx.fillStyle = '#ff8500'; ctx.beginPath(); ctx.arc(x + 58, y - 80 - bob, 20 + Math.sin(t * 9) * 4, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(x + 58, y - 82 - bob, 10, 0, 7); ctx.fill();
  // head + explorer hat
  ctx.fillStyle = '#ffcf9f'; ctx.beginPath(); ctx.arc(x, y - 66 - bob, 27, 0, 7); ctx.fill();
  ctx.fillStyle = '#14213d';
  ctx.beginPath(); ctx.arc(x - 9 + p.face * 4, y - 68 - bob, 4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 10 + p.face * 4, y - 68 - bob, 4, 0, 7); ctx.fill();
  ctx.fillStyle = '#e09f3e'; ctx.beginPath(); ctx.ellipse(x, y - 88 - bob, 42, 12, 0, 0, 7); ctx.fill();
  roundRect(ctx, x - 26, y - 116 - bob, 52, 32, 12);
  ctx.fillStyle = '#9e2a2b'; ctx.fillRect(x - 26, y - 94 - bob, 52, 9);
}

export function drawVehicle(ctx, v, t, occupied) {
  const { x, y } = v;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x, y + 38, 78, 17, 0, 0, 7); ctx.fill();
  // sail cart: hull, mast, big striped sail, wheels
  ctx.fillStyle = '#9c6644'; ctx.beginPath();
  ctx.moveTo(x - 82, y + 4); ctx.lineTo(x + 82, y + 4); ctx.lineTo(x + 54, y + 40); ctx.lineTo(x - 54, y + 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e63946'; ctx.fillRect(x - 82, y - 8, 164, 14);
  ctx.strokeStyle = '#5f370e'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 168); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath();
  ctx.moveTo(x + 6, y - 164); ctx.quadraticCurveTo(x + 104, y - 96, x + 8, y - 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff8500'; ctx.beginPath();
  ctx.moveTo(x + 6, y - 120); ctx.quadraticCurveTo(x + 72, y - 82, x + 8, y - 48); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(x, y - 168); ctx.lineTo(x + 52, y - 152); ctx.lineTo(x, y - 136); ctx.closePath(); ctx.fill();
  for (const dx of [-52, 52]) {
    ctx.fillStyle = '#343a40'; ctx.beginPath(); ctx.arc(x + dx, y + 42, 21, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(x + dx, y + 42, 8, 0, 7); ctx.fill();
  }
  ctx.font = '900 27px Verdana'; ctx.textAlign = 'center';
  ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(6,24,40,.9)';
  const label = occupied ? 'SAIL CART — F TO EXIT' : 'SAIL CART — F TO RIDE';
  ctx.strokeText(label, x, y + 96); ctx.fillStyle = '#ffffff'; ctx.fillText(label, x, y + 96);
}

export function drawObjectiveArrow(ctx, view, p, target, t) {
  const ang = Math.atan2(target.y - p.y, target.x - p.x);
  const cx = view.w / 2 + Math.cos(ang) * Math.min(view.w, view.h) * .34;
  const cy = view.h / 2 + Math.sin(ang) * Math.min(view.w, view.h) * .34;
  ctx.save(); ctx.translate(cx, cy + Math.sin(t * 5) * 6); ctx.rotate(ang);
  ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#7f4f00'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(38, 0); ctx.lineTo(-22, -24); ctx.lineTo(-10, 0); ctx.lineTo(-22, 24); ctx.closePath();
  ctx.fill(); ctx.stroke(); ctx.restore();
}

export function drawHud(ctx, view, s) {
  const small = view.w < 640;
  // title + task panel (top-left)
  ctx.fillStyle = 'rgba(6,24,40,.88)'; roundRect(ctx, 14, 14, small ? view.w - 28 : 560, small ? 132 : 146, 18);
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(14, 14, small ? view.w - 28 : 560, small ? 132 : 146, 18); ctx.stroke();
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd23f';
  ctx.font = `900 ${small ? 27 : 34}px Verdana`;
  ctx.fillText('EMBERFALL VALE', 32, 56);
  ctx.fillStyle = '#ffffff'; ctx.font = `700 ${small ? 19 : 23}px Verdana`;
  wrapText(ctx, s.objective, 32, 92, small ? view.w - 64 : 520, 28);
  // shards + timer (bottom-left)
  ctx.fillStyle = 'rgba(6,24,40,.88)'; roundRect(ctx, 14, view.h - 92, 330, 78, 16);
  ctx.fillStyle = '#ff8500'; spike(ctx, 48, view.h - 34, 15, 46);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 32px Verdana';
  ctx.fillText(`SHARDS ${s.shards}/5`, 76, view.h - 50);
  ctx.font = '700 21px Verdana'; ctx.fillStyle = '#caf0f8';
  ctx.fillText(`TIME ${formatTime(s.time)} · ${s.riding ? 'RIDING' : 'ON FOOT'}`, 76, view.h - 24);
  // controls (bottom-center, desktop)
  if (!small) {
    ctx.fillStyle = 'rgba(6,24,40,.78)'; roundRect(ctx, view.w / 2 - 330, view.h - 62, 660, 48, 14);
    ctx.fillStyle = '#ffffff'; ctx.font = '700 20px Verdana'; ctx.textAlign = 'center';
    ctx.fillText('WASD / CLICK move · SHIFT run · E collect · F ride cart · M map', view.w / 2, view.h - 30);
  }
  if (s.toast) {
    ctx.font = '900 34px Verdana'; ctx.textAlign = 'center';
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(6,24,40,.92)';
    ctx.strokeText(s.toast, view.w / 2, 196);
    ctx.fillStyle = '#ffd23f'; ctx.fillText(s.toast, view.w / 2, 196);
  }
}
function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) { ctx.fillText(line, x, yy); yy += lh; line = ''; }
    line += w + ' ';
  }
  ctx.fillText(line.trim(), x, yy);
}
export function formatTime(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function drawMinimap(ctx, view, s, big = false) {
  const w = big ? Math.min(view.w - 60, 900) : Math.min(330, view.w * .42);
  const h = w * WORLD.h / WORLD.w;
  const x0 = big ? (view.w - w) / 2 : view.w - w - 14;
  const y0 = big ? (view.h - h) / 2 : 14;
  ctx.fillStyle = 'rgba(6,24,40,.92)'; roundRect(ctx, x0 - 8, y0 - 8, w + 16, h + 44, 16);
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x0 - 8, y0 - 8, w + 16, h + 44, 16); ctx.stroke();
  const sx = (x) => x0 + x / WORLD.w * w, sy = (y) => y0 + y / WORLD.h * h;
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
  ctx.fillStyle = '#38b000'; ctx.fillRect(x0, y0, w, h);
  ctx.fillStyle = '#0aa6c2'; ctx.fillRect(x0, sy(1650), sx(760) - x0, h);
  ctx.fillStyle = '#eef6ff'; ctx.fillRect(sx(1450), y0, w, sy(640) - y0);
  ctx.fillStyle = '#5a189a'; ctx.fillRect(sx(2350), sy(1150), w, h);
  ctx.fillStyle = '#f4a259'; ctx.fillRect(sx(1450), sy(1450), sx(2450) - sx(1450), h);
  ctx.fillStyle = '#6a040f'; ctx.fillRect(sx(2750), y0, w, sy(1050) - y0);
  // route
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = big ? 6 : 4; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(sx(ROUTE[0][0]), sy(ROUTE[0][1]));
  for (const [x, y] of ROUTE.slice(1)) ctx.lineTo(sx(x), sy(y));
  ctx.stroke();
  // objective line
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.setLineDash([8, 7]);
  ctx.beginPath(); ctx.moveTo(sx(s.p.x), sy(s.p.y)); ctx.lineTo(sx(s.target.x), sy(s.target.y)); ctx.stroke();
  ctx.setLineDash([]);
  for (const lm of LANDMARKS) {
    ctx.fillStyle = lm.color; ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), big ? 11 : 8, 0, 7); ctx.fill();
    ctx.strokeStyle = '#06182a'; ctx.lineWidth = 3; ctx.stroke();
    if (big) {
      ctx.font = '900 19px Verdana'; ctx.textAlign = 'center';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(6,24,40,.9)';
      ctx.strokeText(lm.name, sx(lm.x), sy(lm.y) - 18);
      ctx.fillStyle = '#ffffff'; ctx.fillText(lm.name, sx(lm.x), sy(lm.y) - 18);
    }
  }
  // player marker
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(sx(s.p.x), sy(s.p.y), big ? 12 : 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#d00000'; ctx.beginPath(); ctx.arc(sx(s.p.x), sy(s.p.y), big ? 7 : 5, 0, 7); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffd23f'; ctx.font = `900 ${big ? 26 : 20}px Verdana`; ctx.textAlign = 'center';
  ctx.fillText(big ? 'EMBERFALL VALE — WORLD MAP (M TO CLOSE)' : 'WORLD MAP', x0 + w / 2, y0 + h + 30);
}
