// scenes.js — procedural art for the three night-market scenes.
// One job: draw the world. Every scene is drawn from code (no images), and every
// difference element is drawn by differences.js, so the two panels share one base
// and only the listed differences vary. All coordinates are in panel space
// (560 x 400). Deterministic: the same seed draws the same sky every time.

import { PANEL_W, PANEL_H } from './config.js';

/** Tiny deterministic PRNG so stars and smoke never jump between panels. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

export function star(ctx, x, y, r, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i * Math.PI) / points - Math.PI / 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/** Dusk sky with a warm horizon band and deterministic stars. */
export function drawDuskSky(ctx, seed, horizonY = 250) {
  const g = ctx.createLinearGradient(0, 0, 0, horizonY);
  g.addColorStop(0, '#241a4d');
  g.addColorStop(0.55, '#6b2d5c');
  g.addColorStop(0.85, '#e2603f');
  g.addColorStop(1, '#ffb347');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, horizonY + 2);
  const rnd = mulberry32(seed);
  ctx.fillStyle = '#fff8d6';
  for (let i = 0; i < 42; i++) {
    const x = rnd() * PANEL_W;
    const y = rnd() * horizonY * 0.62;
    const r = 0.6 + rnd() * 1.5;
    ctx.globalAlpha = 0.35 + rnd() * 0.6;
    circle(ctx, x, y, r);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Cobble ground with a warm glow pool under the stall lights. */
export function drawGround(ctx, y, base = '#4a2c5a', glowX = 280) {
  ctx.fillStyle = base;
  ctx.fillRect(0, y, PANEL_W, PANEL_H - y);
  const g = ctx.createRadialGradient(glowX, y + 60, 10, glowX, y + 60, 260);
  g.addColorStop(0, 'rgba(255, 183, 3, 0.20)');
  g.addColorStop(1, 'rgba(255, 183, 3, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, y, PANEL_W, PANEL_H - y);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  for (let row = 0; row < 4; row++) {
    const yy = y + 22 + row * 34;
    ctx.beginPath();
    ctx.moveTo(0, yy);
    ctx.lineTo(PANEL_W, yy);
    ctx.stroke();
  }
}

/** A string of warm bulbs sagging between two poles. */
export function drawStringLights(ctx, x0, x1, y, sag, seed) {
  const rnd = mulberry32(seed);
  ctx.strokeStyle = '#2d1b3d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.quadraticCurveTo((x0 + x1) / 2, y + sag, x1, y);
  ctx.stroke();
  const bulbs = ['#ffd166', '#ff8fa3', '#8ecae6', '#ffd166', '#b5e48c'];
  for (let i = 0; i <= 9; i++) {
    const t = i / 9;
    const bx = x0 + (x1 - x0) * t;
    const by = y + sag * 2 * t * (1 - t) + 6;
    const c = bulbs[Math.floor(rnd() * bulbs.length)];
    ctx.fillStyle = c;
    ctx.globalAlpha = 0.35;
    circle(ctx, bx, by, 9);
    ctx.fill();
    ctx.globalAlpha = 1;
    circle(ctx, bx, by, 4);
    ctx.fill();
  }
}

/** A paper lantern: glowing body + cap + tassel. */
export function drawLantern(ctx, x, y, r, colour = '#ffbe0b', lit = true) {
  if (lit) {
    ctx.fillStyle = 'rgba(255, 190, 11, 0.28)';
    circle(ctx, x, y, r * 1.9);
    ctx.fill();
  }
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.72, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 40, 0, 0.55)';
  ctx.lineWidth = 1.2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.72, r * (0.55 + Math.abs(i) * 0.2), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#c1121f';
  ctx.fillRect(x - r * 0.3, y - r - 4, r * 0.6, 5);
  ctx.fillStyle = '#ffb703';
  ctx.fillRect(x - 1.5, y + r, 3, 10);
}

/** A sitting cat, drawn as simple warm shapes. */
export function drawCat(ctx, x, y, scale = 1, colour = '#2b2d42') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = colour;
  ctx.beginPath(); // body
  ctx.ellipse(0, -12, 13, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, 0, -32, 10); // head
  ctx.fill();
  ctx.beginPath(); // ears
  ctx.moveTo(-8, -38);
  ctx.lineTo(-11, -48);
  ctx.lineTo(-3, -41);
  ctx.closePath();
  ctx.moveTo(8, -38);
  ctx.lineTo(11, -48);
  ctx.lineTo(3, -41);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath(); // tail curling up
  ctx.moveTo(11, -2);
  ctx.quadraticCurveTo(24, -6, 20, -24);
  ctx.quadraticCurveTo(19, -30, 15, -28);
  ctx.quadraticCurveTo(17, -14, 7, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd166'; // eyes
  circle(ctx, -3.5, -33, 1.6);
  ctx.fill();
  circle(ctx, 3.5, -33, 1.6);
  ctx.fill();
  ctx.restore();
}

/** Wooden stall counter with planks and a front cloth. */
export function drawCounter(ctx, x, y, w, h) {
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(x, y, w, 10);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (w / 5) * i, y + 10);
    ctx.lineTo(x + (w / 5) * i, y + h);
    ctx.stroke();
  }
  ctx.fillStyle = '#e63946';
  rr(ctx, x + 8, y + h - 26, w - 16, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#fff7e8';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
}

/** Striped awning over a stall. */
export function drawAwning(ctx, x, y, w, h, stripeA = '#e63946', stripeB = '#fff7e8') {
  const n = 8;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i % 2 === 0 ? stripeA : stripeB;
    ctx.fillRect(x + (w / n) * i, y, w / n + 1, h);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(x, y + h - 6, w, 6);
  // scalloped edge
  ctx.fillStyle = stripeA;
  for (let i = 0; i < n; i++) {
    circle(ctx, x + (w / n) * (i + 0.5), y + h, w / n / 2);
    ctx.fill();
  }
}

/** A small bowl with contents. */
export function drawBowl(ctx, x, y, r, colour, food = '#f4a261') {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = food;
  ctx.beginPath();
  ctx.ellipse(x, y - 1, r * 0.85, r * 0.35, 0, Math.PI, 0);
  ctx.fill();
}

// ---------------------------------------------------------------------------
// Level bases. Each draws everything EXCEPT the difference elements — those
// are drawn by differences.js on top, in their A or B form.
// ---------------------------------------------------------------------------

export function drawBase(ctx, level) {
  if (level === 0) drawBaseL1(ctx);
  else if (level === 1) drawBaseL2(ctx);
  else drawBaseL3(ctx);
}

function drawBaseL1(ctx) {
  drawDuskSky(ctx, 11);
  // distant rooftops
  ctx.fillStyle = '#3a2350';
  ctx.beginPath();
  ctx.moveTo(0, 250);
  ctx.lineTo(0, 218);
  ctx.lineTo(70, 218);
  ctx.lineTo(70, 200);
  ctx.lineTo(150, 200);
  ctx.lineTo(150, 224);
  ctx.lineTo(430, 224);
  ctx.lineTo(430, 206);
  ctx.lineTo(500, 206);
  ctx.lineTo(500, 226);
  ctx.lineTo(560, 226);
  ctx.lineTo(560, 250);
  ctx.closePath();
  ctx.fill();
  drawGround(ctx, 250, '#4a2c5a', 220);
  drawStringLights(ctx, 16, 544, 34, 26, 7);

  // stall: poles, awning, counter
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(84, 168, 8, 120);
  ctx.fillRect(332, 168, 8, 120);
  drawAwning(ctx, 66, 158, 292, 34, '#e63946', '#fff7e8');
  drawCounter(ctx, 92, 262, 236, 96);

  // grill with charcoal glow on the counter
  ctx.fillStyle = '#2d2d2d';
  rr(ctx, 118, 236, 96, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#ff6b35';
  for (let i = 0; i < 5; i++) {
    circle(ctx, 130 + i * 16, 250, 3.5);
    ctx.fill();
  }
  // smoke wisps
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(140 + i * 22, 232);
    ctx.quadraticCurveTo(146 + i * 22, 214, 138 + i * 22, 200);
    ctx.stroke();
  }
  // jars and bowls on the counter
  drawBowl(ctx, 262, 258, 14, '#2a9d8f');
  drawBowl(ctx, 296, 258, 14, '#e76f51');
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  rr(ctx, 236, 232, 12, 24, 3);
  ctx.fill();
  // hanging sign (board only; star emblem is a difference)
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(398, 168, 3, 22);
  ctx.fillRect(468, 168, 3, 22);
  ctx.fillStyle = '#ffb703';
  rr(ctx, 386, 188, 98, 40, 6);
  ctx.fill();
  ctx.fillStyle = '#7f1d1d';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SATE', 435, 209);
  // basket of limes (basket only; limes are a difference)
  ctx.fillStyle = '#b08968';
  ctx.beginPath();
  ctx.moveTo(362, 336);
  ctx.lineTo(404, 336);
  ctx.lineTo(396, 360);
  ctx.lineTo(370, 360);
  ctx.closePath();
  ctx.fill();
  // stools
  ctx.fillStyle = '#7f4f24';
  ctx.fillRect(96, 372, 46, 8);
  ctx.fillRect(102, 380, 6, 18);
  ctx.fillRect(130, 380, 6, 18);
}

function drawBaseL2(ctx) {
  drawDuskSky(ctx, 23);
  ctx.fillStyle = '#33224a';
  ctx.beginPath();
  ctx.moveTo(0, 250);
  ctx.lineTo(0, 214);
  ctx.lineTo(120, 214);
  ctx.lineTo(120, 196);
  ctx.lineTo(260, 196);
  ctx.lineTo(260, 220);
  ctx.lineTo(560, 220);
  ctx.lineTo(560, 250);
  ctx.closePath();
  ctx.fill();
  drawGround(ctx, 250, '#3f2a52', 280);
  drawStringLights(ctx, 20, 540, 30, 22, 19);

  // big umbrella over the cart
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(276, 96, 6, 150);
  ctx.fillStyle = '#2a9d8f';
  ctx.beginPath();
  ctx.moveTo(150, 132);
  ctx.quadraticCurveTo(279, 62, 408, 132);
  ctx.quadraticCurveTo(279, 108, 150, 132);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath();
  ctx.moveTo(279, 66);
  ctx.lineTo(292, 92);
  ctx.lineTo(266, 92);
  ctx.closePath();
  ctx.fill();

  // cart body
  ctx.fillStyle = '#8b5a2b';
  rr(ctx, 120, 246, 320, 108, 10);
  ctx.fill();
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(120, 246, 320, 12);
  ctx.fillStyle = '#ffb703';
  rr(ctx, 140, 300, 120, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#7f1d1d';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BAKSO PAKDE', 200, 317);
  // wheels
  ctx.fillStyle = '#2d2d2d';
  circle(ctx, 168, 360, 18);
  ctx.fill();
  circle(ctx, 392, 360, 18);
  ctx.fill();
  ctx.fillStyle = '#adb5bd';
  circle(ctx, 168, 360, 7);
  ctx.fill();
  circle(ctx, 392, 360, 7);
  ctx.fill();
  // steam pot (pot only; steam puffs are a difference)
  ctx.fillStyle = '#9aa5b1';
  rr(ctx, 176, 210, 84, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#6c757d';
  ctx.fillRect(172, 204, 92, 8);
  // bowl stacks (base stack; height is a difference)
  for (let i = 0; i < 3; i++) drawBowl(ctx, 388, 244 - i * 9, 13, '#2a9d8f', '#f4d35e');
  // bottles (the red kecap bottle is a difference; drawn by differences.js)
  ctx.fillStyle = '#f4d35e';
  rr(ctx, 154, 222, 10, 24, 3);
  ctx.fill();
  // spoon jar (spoons are a difference)
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  rr(ctx, 300, 222, 18, 26, 3);
  ctx.fill();
  // menu board (board + text; price is a difference)
  ctx.fillStyle = '#5a3a22';
  rr(ctx, 452, 164, 92, 70, 6);
  ctx.fill();
  ctx.fillStyle = '#fff7e8';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MENU', 498, 188);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Bakso biasa', 498, 206);
  // stool
  ctx.fillStyle = '#7f4f24';
  ctx.fillRect(64, 330, 52, 8);
  ctx.fillRect(70, 338, 6, 20);
  ctx.fillRect(104, 338, 6, 20);
  // hanging lamp (glow is a difference)
  ctx.strokeStyle = '#2d1b3d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(470, 96);
  ctx.lineTo(470, 128);
  ctx.stroke();
  drawLantern(ctx, 470, 140, 12, '#ffd166', false);
  // tissue box (colour is a difference)
  ctx.fillStyle = '#2a9d8f';
  rr(ctx, 332, 232, 26, 16, 3);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(338, 228, 14, 5);
}

function drawBaseL3(ctx) {
  drawDuskSky(ctx, 37);
  // ferris wheel silhouette, right side
  ctx.strokeStyle = '#1d1533';
  ctx.lineWidth = 5;
  circle(ctx, 448, 132, 74);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(448, 132);
    ctx.lineTo(448 + Math.cos(a) * 74, 132 + Math.sin(a) * 74);
    ctx.stroke();
  }
  ctx.fillStyle = '#1d1533';
  ctx.fillRect(444, 132, 8, 118);
  ctx.fillRect(410, 246, 76, 6);
  drawGround(ctx, 250, '#452a58', 240);
  drawStringLights(ctx, 16, 544, 30, 24, 41);

  // left stall: sate again, smaller
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(52, 176, 7, 110);
  ctx.fillRect(196, 176, 7, 110);
  drawAwning(ctx, 40, 168, 172, 30, '#e63946', '#fff7e8');
  drawCounter(ctx, 58, 262, 138, 92);
  drawBowl(ctx, 96, 256, 12, '#2a9d8f');
  drawBowl(ctx, 128, 256, 12, '#e76f51');
  // sign
  ctx.fillStyle = '#ffb703';
  rr(ctx, 66, 206, 76, 30, 5);
  ctx.fill();
  ctx.fillStyle = '#7f1d1d';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SATE', 104, 221);

  // middle stall: es teh / drinks
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(252, 182, 7, 104);
  ctx.fillRect(380, 182, 7, 104);
  drawAwning(ctx, 240, 174, 156, 30, '#2a9d8f', '#fff7e8');
  drawCounter(ctx, 258, 262, 122, 92);
  ctx.fillStyle = '#ffb703';
  rr(ctx, 268, 212, 66, 28, 5);
  ctx.fill();
  ctx.fillStyle = '#7f1d1d';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('ES TEH', 301, 226);
  // drink cups on the counter (the 3rd cup is a difference; drawn by differences.js)
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = '#f4a261';
    rr(ctx, 268 + i * 30, 240, 16, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(274 + i * 30, 234, 4, 10);
  }
  // balloons bunch, top left (the 5th balloon is a difference; drawn by differences.js)
  const balloonCols = ['#ff6b6b', '#ffd166', '#8ecae6', '#b5e48c'];
  for (let i = 0; i < 4; i++) {
    const bx = 300 + (i - 2) * 16;
    const by = 84 + Math.abs(i - 2) * 10;
    ctx.fillStyle = balloonCols[i];
    ctx.beginPath();
    ctx.ellipse(bx, by, 11, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx, by + 14);
    ctx.quadraticCurveTo(bx + 4, by + 40, bx, by + 64);
    ctx.stroke();
  }
  // bunting flags across the middle
  const flagCols = ['#e63946', '#ffb703', '#2a9d8f', '#ff8fa3'];
  for (let i = 0; i < 12; i++) {
    const fx = 30 + i * 44;
    const fy = 108 + Math.sin(i * 0.7) * 6;
    ctx.fillStyle = flagCols[i % 4];
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + 18, fy);
    ctx.lineTo(fx + 9, fy + 16);
    ctx.closePath();
    ctx.fill();
  }
  // ice cart, bottom right
  ctx.fillStyle = '#8b5a2b';
  rr(ctx, 420, 300, 110, 56, 8);
  ctx.fill();
  ctx.fillStyle = '#e9c46a';
  rr(ctx, 430, 282, 90, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#7f1d1d';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ES CAMPUR', 475, 295);
  ctx.fillStyle = '#2d2d2d';
  circle(ctx, 440, 360, 12);
  ctx.fill();
  circle(ctx, 510, 360, 12);
  ctx.fill();
}
