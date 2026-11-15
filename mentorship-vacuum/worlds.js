// worlds.js — one function per world + the portal (the feed). Floor at y = 0, x centred on 0.
// Palettes: room (night blue, muted) → yacht (hot pink + gold) → chart (ultraviolet + lime) → gym (red + orange)
// → studio (navy + yellow) → subscribe (white + red) → classroom (deliberately bland beige + brown).
// Cyan glow belongs to the portal only.
import { clamp, lerp, hash, vnoise, TAU } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text, bands, noodle } from './toon.js';
import { chair, heart, PAL } from './chars.js';

const BIG = 4000;
const floor = (y, col, colS) => { fillOnly(rect(-BIG, y, BIG * 2, BIG), col, { boil: 0 }); stroke([[-BIG, y], [BIG, y]], 7); if (colS) fillOnly(rect(-BIG, y + 60, BIG * 2, 30), colS, { boil: 0 }); };

// —— the portal: the phone's feed torn open ——
export function portal(cx, cy, r, t, { open = 1, sx = .78, spin = 1, sputter = 0 } = {}) {
  if (open <= .001) return;
  const R = r * open * (1 - sputter * .25 * (Math.floor(t * 12) % 2));
  push(); translate(cx, cy); scale(sx, 1);
  fillOnly(ell(0, 0, R * 1.55, R * 1.45, 48), 'rgba(25,211,255,.14)', { boil: .6 });
  fillOnly(ell(0, 0, R * 1.28, R * 1.22, 48), 'rgba(25,211,255,.18)', { boil: .6 });
  const rim = []; const N = 22;
  for (let i = 0; i < N; i++) { const a = i / N * TAU, k = 1 + .09 * (vnoise(i * 1.7 + t * 3) - .5) * 2 + .05 * Math.sin(a * 5 + t * 6); rim.push([Math.cos(a) * R * k, Math.sin(a) * R * k]); }
  shape(spline(rim), {
    fill: PAL.glowRim, lw: 8, shade: () => {
      fillOnly(ell(0, 0, R * .9, R * .9, 40), '#5fe3ff', { boil: .3 });
      for (let k = 0; k < 5; k++) {
        const pts = [], pts2 = [];
        for (let j = 0; j <= 22; j++) {
          const u = j / 22, rr_ = R * (1 - u) * .95, a = k / 5 * TAU + u * 3.6 + t * 2.6 * spin;
          pts.push([Math.cos(a) * rr_, Math.sin(a) * rr_]);
          const a2 = a + .55 * (1 - u * .7); pts2.push([Math.cos(a2) * rr_, Math.sin(a2) * rr_]);
        }
        fillOnly([...pts, ...pts2.reverse()], k % 2 ? PAL.glowA : PAL.glowB, { boil: .4 });
      }
      fillOnly(ell(0, 0, R * .3, R * .3, 24), PAL.glowCore, { boil: .5 });
      fillOnly(ell(0, 0, R * .14, R * .14, 16), '#ffffff', { boil: .5 });
    }
  });
  // sparks = notification icons orbiting: little hearts and red dots
  for (let i = 0; i < 10; i++) {
    const a = hash(i) * TAU + t * (1.5 + hash(i + 4) * 2), d = R * (1.05 + .25 * ((t * .8 + hash(i + 9)) % 1));
    const x = Math.cos(a) * d, y = Math.sin(a) * d;
    if (i % 3 === 0) heart(x, y, 10 + hash(i + 2) * 6, '#ff5c8a', 4); else dot(x, y, 6 + hash(i + 2) * 4, i % 3 === 1 ? '#ff2d55' : '#ffffff');
  }
  if (open > .6) for (let i = 0; i < 3; i++) {
    const u = (t * .9 + i / 3) % 1, x = (-.4 + i * .4) * R, y0 = R * .92;
    shape(spline([[x - 10, y0], [x + 10, y0], [x + 7, y0 + 20 + u * 40], [x, y0 + 32 + u * 50], [x - 7, y0 + 20 + u * 40]]), { fill: PAL.glowRim, lw: 6 });
  }
  pop();
}

// —— Kai's room at night: three empty chairs and the boy at the end of the row ——
export function room(t, { wash = 0 } = {}) {
  bands(['#2a3352', '#323c5e', '#3a456a'], -1600, 0);
  // window with a flat moon
  shape(rr(-470, -1080, 300, 360, 10), { fill: '#141a33', lw: 7, shade: () => { fillOnly(ell(-260, -980, 46, 46, 24), '#f3eccb', { boil: .4 }); fillOnly(ell(-244, -990, 40, 40, 20), '#141a33', { boil: .4 }); for (let i = 0; i < 6; i++) dot(-450 + hash(i) * 260, -1060 + hash(i + 3) * 300, 3, '#f3eccb'); } });
  stroke([[-320, -1080], [-320, -720]], 6); stroke([[-470, -900], [-170, -900]], 6);
  // a poster: a dumbbell, half peeled off
  push(); translate(300, -980); rotate(.06);
  shape(rect(-90, -120, 180, 240), { fill: '#59628a', lw: 6 }); stroke([[-50, 0], [50, 0]], 10, { line: '#2a3352' }); for (const sx of [-1, 1]) shape(rr(sx * 60 - 14, -34, 28, 68, 6), { fill: '#2a3352', lw: 5 });
  fillOnly([[60, 90], [90, 70], [90, 120]], '#3a456a', { boil: .2 });
  pop();
  floor(0, '#20263f', '#1b2036');
  // rug
  fillOnly(ell(0, 40, 520, 50, 40), '#3b2f55', { boil: .5 });
  chair(-360, 0, .95, 'DAD', { col: '#6c7aa8', colS: '#56628a' });
  chair(-130, 0, .95, 'COACH', { col: '#6c7aa8', colS: '#56628a' });
  chair(100, 0, .95, 'TEACHER', { col: '#6c7aa8', colS: '#56628a' });
  chair(350, 0, .95, '', { col: '#6c7aa8', colS: '#56628a' });
  if (wash) { fillOnly(rect(-BIG, -BIG, BIG * 2, BIG * 2), `rgba(25,211,255,${.18 * wash})`, { boil: 0 }); }
}

// —— FEED://01 yacht mindset: hot pink sky, gold sun, a gold-railed deck ——
export function yacht(t) {
  bands(['#ff2f7d', '#ff4f92', '#ff74aa', '#ff9cc4'], -1800, -260);
  shape(ell(260, -1060, 170, 170, 40), { fill: '#ffd23f', lw: 7, shade: () => { for (let k = 0; k < 4; k++) fillOnly(rect(60, -1000 + k * 48, 400, 16), '#ff9cc4', { boil: .2 }); } });
  bands(['#b0125b', '#8f0d4a'], -260, 0);
  for (let i = 0; i < 6; i++) { const x = -500 + i * 200 + Math.sin(t * 2 + i) * 20; stroke(arc(x, -150 + (i % 2) * 60, 40, 12, Math.PI * 1.1, Math.PI * 1.9, 8), 5, { line: '#ff74aa' }); }
  // deck
  fillOnly(rect(-BIG, -10, BIG * 2, BIG), '#fff4e0', { boil: 0 });
  for (let k = 0; k < 8; k++) stroke([[-BIG, 30 + k * 50], [BIG, 30 + k * 50]], 4, { line: '#e8d4b0' });
  stroke([[-BIG, -10], [BIG, -10]], 7);
  // gold railing
  stroke([[-BIG, -170], [BIG, -170]], 12, { line: '#c79a12' });
  for (let x = -700; x <= 700; x += 140) stroke([[x, -170], [x, -10]], 8, { line: '#c79a12' });
  // money coins stacked
  for (let i = 0; i < 5; i++) shape(ell(-360, -20 - i * 22, 46, 14, 20), { fill: '#ffd23f', lw: 5 });
}

// —— FEED://02 passive income: ultraviolet, a lime stock arrow ripping through the sky ——
export function chart(t) {
  bands(['#2a0f78', '#3a1a9c', '#4b27b8'], -1800, 0);
  // the arrow (a zig-zag that only goes up)
  const pts = [[-700, -300], [-400, -520], [-250, -420], [0, -800], [120, -700], [400, -1250]];
  stroke(pts, 40, { line: INK }); stroke(pts, 26, { line: '#d7ff3a' });
  shape([[400, -1340], [470, -1200], [330, -1220]], { fill: '#d7ff3a', lw: 7 });
  // candlesticks
  for (let i = 0; i < 6; i++) { const x = -480 + i * 190, h = 120 + hash(i * 3) * 220, y = -200 - hash(i) * 400; stroke([[x, y - 40], [x, y + h + 40]], 5, { line: '#9b86ff' }); shape(rect(x - 22, y, 44, h), { fill: i % 2 ? '#d7ff3a' : '#7a5cff', lw: 5 }); }
  floor(0, '#1b0a52');
  for (let k = -6; k <= 6; k++) stroke([[k * 90, 0], [k * 260, 900]], 4, { line: '#5b2bd9' });
}

// —— FEED://03 grindset gym ——
export function gym(t) {
  bands(['#e8452c', '#f2683a', '#ff8c42'], -1800, 0);
  for (let i = 0; i < 4; i++) { const y = -1400 + i * 260; text('GRIND', 0, y, { font: '400 170px "Titan One"', fill: 'rgba(120,20,10,.22)' }); }
  floor(0, '#8a2a14', '#741f0e');
  for (const x of [-380, 380]) { stroke([[x - 90, -60], [x + 90, -60]], 14); for (const sx of [-1, 1]) shape(rr(x + sx * 80 - 18, -110, 36, 100, 8), { fill: '#2c2c33', lw: 5 }); }
}

// —— FEED://04 alpha podcast studio ——
export function studio(t) {
  bands(['#14213d', '#1b2a4e', '#22345f'], -1800, 0);
  for (let i = 0; i < 7; i++) for (let j = 0; j < 9; j++) shape(rr(-520 + i * 150, -1700 + j * 150, 120, 120, 10), { fill: (i + j) % 2 ? '#1b2a4e' : '#22345f', lw: 4, boil: .5 });   // foam panels
  shape(rr(-170, -1580, 340, 110, 16), { fill: '#ffd23f', lw: 7 }); text('ON AIR', 0, -1522, { font: '400 74px "Titan One"', fill: '#14213d' });
  floor(0, '#0d1529');
}

// —— FEED://05 smash that button: white, red stripes, falling thumbs & hearts ——
export function subs(t, { freeze = -1 } = {}) {
  const tt = freeze >= 0 ? freeze : t;
  fillOnly(rect(-BIG, -BIG, BIG * 2, BIG * 2), '#ffffff', { boil: 0 });
  for (let k = -12; k < 12; k++) { push(); translate(k * 220, 0); rotate(.35); fillOnly(rect(-50, -3000, 100, 6000), '#ffe0e5', { boil: 0 }); pop(); }
  for (let i = 0; i < 14; i++) { const x = -560 + hash(i) * 1120, y = -1900 + ((tt * (200 + hash(i + 5) * 260) + hash(i + 9) * 2200) % 2200); if (i % 2) heart(x, y, 22, '#ff2d55', 5); else { shape(ell(x, y, 26, 26, 16), { fill: '#e01e37', lw: 5 }); text('▶', x + 2, y + 1, { font: '800 22px "Baloo 2"', fill: '#fff' }); } }
  floor(0, '#f1d3d8');
}

// —— Room 2.14 after school: suspiciously normal ——
export function classroom(t) {
  bands(['#efe0c2', '#f1e3c6'], -1800, 0);
  // chalkboard
  shape(rect(-480, -1250, 960, 470), { fill: '#5e6b5a', lw: 8, shade: () => fillOnly(rect(300, -1260, 200, 490), '#56624f', { boil: .3 }) });
  stroke([[-480, -770], [480, -770]], 14, { line: '#a88a62' });
  text('OFFICE HOURS:', -60, -1110, { font: '400 64px "Titan One"', fill: 'rgba(255,255,255,.85)' });
  text('ALWAYS', -60, -1020, { font: '400 74px "Titan One"', fill: 'rgba(255,255,255,.85)' });
  stroke(spline([[-260, -960], [-60, -948], [160, -962]], false), 5, { line: 'rgba(255,255,255,.7)' });
  // wall clock
  shape(ell(380, -1420, 70, 70, 30), { fill: '#fffaf0', lw: 7 });
  const ang = t * .5; stroke([[380, -1420], [380 + Math.sin(ang) * 50, -1420 - Math.cos(ang) * 50]], 5); stroke([[380, -1420], [380 + 30, -1420 + 12]], 6);
  // a plant on the sill
  shape(rr(-460, -720, 80, 90, 12), { fill: '#c9612f', lw: 6 }); for (const a of [-.5, 0, .5]) shape(spline([[-420, -720], [-420 + Math.sin(a) * 60, -800], [-420 + Math.sin(a) * 90, -860], [-420 + Math.sin(a) * 40, -790]]), { fill: '#8a9a5b', lw: 5 });
  floor(0, '#b08a62', '#9c7752');
}
export function desk(x, y, w = 760) {
  shape(rect(x - w / 2, y, w, 40), { fill: '#a0743f', lw: 7 });
  shape(rect(x - w / 2 + 30, y + 40, w - 60, 400), { fill: '#8a6233', lw: 7, shade: () => fillOnly(rect(x + w / 2 - 160, y + 30, 140, 420), '#73501f', { boil: .3 }) });
  stroke([[x - w / 2 + 60, y + 140], [x + w / 2 - 60, y + 140]], 5);
}
