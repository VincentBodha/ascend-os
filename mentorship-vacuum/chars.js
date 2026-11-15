// chars.js — original cast: Kai (nervous lead), GLITCH (the feed, deadpan lead), five feed-mentors, Mr. Okafor (the teacher) + props
// Origin at the feet (y down, so the body goes into negative y). face = 1 looks right, -1 mirrors.
// Face helpers (eye, mouth, hand) adapted from the Lemo-Opuscar scifi-toon demo (MIT).
import { clamp, lerp, hash, TAU } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, quad, dot, text, S, tx, zoom } from './toon.js';

export const PAL = {
  white: '#ffffff', mouthIn: '#4a1a2a', tongue: '#e8637a', skinV: '#c68a5e',
  kSkin: '#c68a5e', kSkinS: '#a46c43', hood: '#f2a03d', hoodS: '#cf7f22', hoodIn: '#7a3f12', jeans: '#3a4f8c', jeansS: '#2b3b6e', shoe: '#f4f1ea', shoeS: '#c9c2b2', sole: '#e8392b', hair: '#2b1d16',
  gl: '#5a54d6', glS: '#423cb0', badge: '#ff2d55',
  oSkin: '#7a4a2e', oSkinS: '#5e3720', card: '#8a7a52', cardS: '#6d5f3c', oShirt: '#efe4cc', oHair: '#cfc9c0',
  glowRim: '#19d3ff', glowA: '#8ff3ff', glowB: '#0a8fd6', glowCore: '#e6fdff',
};
// Eyes: big white eye + small pupil; lid = fraction covered by the upper eyelid; closed = contented closed eye (arc)
export function eye(cx, cy, rx, ry, { lid = 0, look = [0, 0], pupil = 4.5, skin = PAL.skinV, closed = false, lw = 6, jitter = 0, lower = 0 } = {}) {
  if (closed) { stroke(arc(cx, cy + ry * .15, rx * .8, ry * .45, Math.PI * .1, Math.PI * .9, 14), lw); return; }
  const E = ell(cx, cy, rx, ry, 36);
  shape(E, {
    fill: PAL.white, lw, shade: () => {
      const px = cx + look[0] * rx * .55 + jitter, py = cy + look[1] * ry * .5;
      dot(px, py, pupil);
      if (lid > 0) {   // upper eyelid
        const yl = cy - ry + lid * 2 * ry;
        fillOnly([[cx - rx * 1.3, cy - ry * 1.4], [cx + rx * 1.3, cy - ry * 1.4], [cx + rx * 1.3, yl], [cx - rx * 1.3, yl + ry * .08]], skin, { boil: .5 });
        stroke([[cx - rx * 1.2, yl + ry * .08], [cx + rx * 1.2, yl]], lw);
      }
      if (lower > 0) { const yb = cy + ry - lower * 2 * ry; fillOnly([[cx - rx * 1.3, yb], [cx + rx * 1.3, yb], [cx + rx * 1.3, cy + ry * 1.4], [cx - rx * 1.3, cy + ry * 1.4]], skin, { boil: .5 }); stroke([[cx - rx * 1.2, yb], [cx + rx * 1.2, yb]], lw * .8); }
    }
  });
}
// Mouth: o open 0..1, w width multiplier, sm mouth corners (+ smile, − frown), skew lopsided mouth
export function mouth(cx, cy, mw, { o = 0, w = 1, sm = 0, skew = 0, lw = 6, teeth = true, tongue = true } = {}) {
  const hw = mw * w / 2, k = mw * .22, lc = [cx - hw, cy - sm * k + skew * k], rc = [cx + hw, cy - sm * k - skew * k];
  if (o < .07) {
    stroke(quad(lc, [cx, cy + sm * k * 1.2], rc, 12), lw);
    stroke([[lc[0] - 4, lc[1] - 5 * Math.sign(sm || 1)], [lc[0] + 3, lc[1] + 3]], lw * .7);
    return;
  }
  const h = o * mw * .62;
  const up = quad(lc, [cx, cy - h * .25 + sm * k * .4], rc, 12), dn = quad(rc, [cx, cy + h + sm * k * .6], lc, 14);
  const P = [...up, ...dn];
  shape(P, {
    fill: PAL.mouthIn, lw, shade: () => {
      if (teeth && o > .22) fillOnly(rect(cx - hw * 1.2, cy - h, hw * 2.4, h * .32 + (cy - Math.min(lc[1], rc[1])) * .2 + 6), PAL.white, { boil: .3 });
      if (tongue) fillOnly(ell(cx + hw * .15, cy + h * .95, hw * .6, h * .45, 20), PAL.tongue, { boil: .3 });
    }
  });
}
export function hand(x, y, ang, r = 21, col = PAL.skinV, { fist = false, lw = 6 } = {}) {
  push(); translate(x, y); rotate(ang);
  const pts = fist ? spline([[-r * .6, -r * .8], [r * .7, -r * .9], [r * 1.1, -r * .1], [r * .8, r * .8], [-r * .5, r * .9], [-r * .9, 0]])
    : spline([[-r * .5, -r * .85], [r * .5, -r * 1.05], [r * 1.35, -r * .75], [r * 1.05, -r * .3], [r * 1.5, -r * .1], [r * 1.1, r * .3], [r * 1.35, r * .7], [r * .6, r * .95], [-r * .6, r * .8], [-r * .95, 0]]);
  shape(pts, { fill: col, lw });
  stroke([[r * .2, -r * .15], [r * .75, -r * .45]], lw * .6);   // thumb crease
  pop();
}
export const sweat = (x, y, s = 1) => shape(spline([[x, y - 16 * s], [x + 9 * s, y + 4 * s], [x, y + 12 * s], [x - 9 * s, y + 4 * s]]), { fill: "#bfe9ff", lw: 5 });

// —— small helpers ——
const shoe = (ax, ay, lace = false, col = PAL.shoe) => {
  shape(spline([[ax - 34, ay + 24], [ax - 30, ay - 6], [ax + 10, ay - 12], [ax + 58, ay + 2], [ax + 62, ay + 24]]), { fill: col, lw: 7, shade: () => fillOnly(rect(ax - 50, ay + 14, 130, 20), PAL.sole, { boil: .3 }) });
  if (lace) { stroke(spline([[ax + 6, ay - 8], [ax + 26, ay + 10], [ax + 14, ay + 30], [ax + 34, ay + 40]], false), 4); stroke(spline([[ax + 2, ay - 8], [ax - 18, ay + 14], [ax - 4, ay + 34]], false), 4); }
};
export const heart = (x, y, r, col = '#ff5c8a', lw = 5) => shape(spline([[x, y + r], [x - r * 1.1, y - r * .1], [x - r * .8, y - r * .85], [x - r * .2, y - r * .7], [x, y - r * .35], [x + r * .2, y - r * .7], [x + r * .8, y - r * .85], [x + r * 1.1, y - r * .1]]), { fill: col, lw });

// —— Kai: 16, lost inside an oversized mustard hoodie, hood up; one giant sneaker untied ——
// P: {x,y,s,face,sit,look,lid,brow,mouth:{o,w,sm},blink,nerv,t,armR,armL,holdR,lean,sq,pupil,sweat,headTilt,eyeS}
export function kai(P) {
  const f = P.face ?? 1, ner = P.nerv ?? 0, tq = P.t || 0;
  const jit = ner ? (hash(Math.floor(tq * 12) * 3.3) - .5) * 8 * ner : 0;
  push(); translate(P.x + jit, P.y + (P.bob || 0)); scale((P.s ?? 1) * f, (P.s ?? 1) * (P.sq ?? 1));
  // legs
  for (const [sx, lace] of [[-1, false], [1, true]]) {
    const hip = [sx * 24, -205];
    if (P.sit) {
      const knee = [sx * 14 + 112, -214], ank = [knee[0] + 8, -28];
      shape(noodle(knee, ank, 0, 44, 38), { fill: PAL.jeans, lw: 7 });
      shape(noodle(hip, knee, sx * 4, 50, 46), { fill: PAL.jeans, lw: 7, shade: () => fillOnly(rect(-200, -200, 400, 30), PAL.jeansS, { boil: .3 }) });
      shoe(ank[0], ank[1], lace);
    } else {
      const lg = (sx < 0 ? P.legL : P.legR) || [0, 0], ank = [sx * 30 + lg[0], -28 + lg[1]];
      shape(noodle(hip, ank, sx * -4, 50, 42), { fill: PAL.jeans, lw: 7, shade: () => fillOnly(rect(sx > 0 ? 10 : -200, -210, 200, 200), PAL.jeansS, { boil: .3 }) });
      shoe(ank[0], ank[1], lace);
    }
  }
  push(); rotate(P.lean ?? 0);
  const shB = [-78, -372], shF = [78, -372];
  const drawArm = (sh, arm, hold) => {
    const hp = [sh[0] + arm.h[0], sh[1] + arm.h[1]], ang = Math.atan2(hp[1] - sh[1], hp[0] - sh[0]);
    shape(noodle(sh, hp, arm.bend ?? 0, 50, 44), { fill: PAL.hood, lw: 7 });
    shape(ell(hp[0] - Math.cos(ang) * 6, hp[1] - Math.sin(ang) * 6, 24, 24, 20), { fill: PAL.hoodS, lw: 6 });
    if (hold === 'phone') { hand(hp[0], hp[1], ang, 19, PAL.kSkin, { fist: true }); phone(hp[0] + 6, hp[1] - 40, .5, { a: -.1 }); return; }
    hand(hp[0], hp[1], ang, 19, PAL.kSkin, { fist: !!arm.fist });
  };
  drawArm(shB, P.armL || { h: [-24, 160], bend: -16 });
  // oversized hoodie body
  const body = spline([[0, -402], [80, -390], [108, -300], [118, -190], [0, -176], [-118, -190], [-108, -300], [-80, -390]]);
  shape(body, {
    fill: PAL.hood, lw: 7, shade: () => {
      fillOnly(spline([[40, -410], [130, -380], [140, -170], [70, -170], [86, -300]]), PAL.hoodS, { boil: .4 });
      fillOnly(rect(-140, -214, 280, 40), PAL.hoodS, { boil: .3 });   // ribbed hem
    }
  });
  shape(spline([[-66, -282], [66, -282], [80, -222], [-80, -222]]), { fill: PAL.hood, lw: 6 });   // kangaroo pocket
  // drawstrings
  stroke(spline([[-26, -404], [-30, -360], [-24, -330]], false), 5); stroke(spline([[30, -404], [36, -352], [30, -318]], false), 5);
  dot(-24, -326, 6, '#f4f1ea'); dot(30, -314, 6, '#f4f1ea');
  // head + hood
  push(); translate(4, -505); rotate(P.headTilt ?? 0);
  kaiHead(P, ner, tq);
  pop();
  drawArm(shF, P.armR || { h: [24, 160], bend: 16 }, P.holdR);
  pop();
  if (P.sweat != null) { const u = P.sweat % 1; sweat(-118, -560 + u * 40, 1.2); sweat(126, -540 + ((u + .5) % 1) * 40, 1); }
  pop();
}
function kaiHead(P, ner, tq) {
  // hood: far too big
  shape(spline([[0, -150], [96, -126], [146, -40], [140, 60], [96, 120], [-96, 120], [-140, 60], [-146, -40], [-96, -126]]), { fill: PAL.hood, lw: 7, shade: () => fillOnly(spline([[60, -170], [170, -60], [160, 130], [90, 130], [118, 0]]), PAL.hoodS, { boil: .4 }) });
  shape(ell(4, 4, 104, 108, 48), { fill: PAL.hoodIn, lw: 6 });
  // face
  const lx = (P.look || [0, 0])[0] * 6;
  shape(spline([[4, -86], [62, -70], [84, -10], [76, 52], [40, 88], [4, 94], [-34, 86], [-68, 50], [-76, -10], [-56, -70]]), { fill: PAL.kSkin, lw: 7, shade: () => fillOnly(ell(70, 30, 34, 70, 20), PAL.kSkinS, { boil: .3 }) });
  // hair poking out under the hood
  shape(spline([[-60, -64], [-40, -96], [-6, -88], [20, -100], [52, -84], [66, -58], [30, -66], [8, -50], [-18, -66], [-40, -48]]), { fill: PAL.hair, lw: 6 });
  // eyes
  const look = P.look || [0, 0], shake = ner ? (hash(Math.floor(tq * 24) * 1.7) - .5) * 3 * ner : 0, es = P.eyeS ?? 1;
  const lid = P.blink ? 1 : (P.lid ?? .05);
  eye(-26 + lx, -2, 31 * es, 37 * es, { lid, look, pupil: P.pupil ?? 4.5, skin: PAL.kSkin, jitter: shake, lw: 6 });
  eye(36 + lx, -2, 29 * es, 35 * es, { lid, look, pupil: P.pupil ?? 4.5, skin: PAL.kSkin, jitter: shake, lw: 6 });
  // brows: br 1 worried (inner ends up), -1 angry
  const br = P.brow ?? .6;
  stroke([[-56 + lx, -44 + br * 2], [-12 + lx, -50 - br * 12]], 7); stroke([[68 + lx, -46 + br * 2], [22 + lx, -52 - br * 12]], 7);
  // nose
  stroke(spline([[8 + lx, 26], [18 + lx, 42], [6 + lx, 46]], false), 5);
  const m = P.mouth || {};
  mouth(8 + lx, 64, 44, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? -.4, skew: m.skew || 0, lw: 5 });
}

// —— GLITCH: the feed. A floating phone-shaped blob, one heavy-lidded eye, a 'like' heart antenna, a 99+ badge ——
// origin at the centre of the body. P: {x,y,s,t,lid,look,mouth,blink,arms,badge,squash,face}
export function glitch(P) {
  const t = P.t || 0, s = P.s ?? 1, f = P.face ?? 1;
  push(); translate(P.x, P.y); scale(s * f * (P.sqx ?? 1), s * (P.sq ?? 1)); rotate(P.rot || 0);
  // antenna with a like-heart
  const sw = Math.sin(t * 5) * 6;
  stroke(spline([[0, -112], [6 + sw * .3, -140], [14 + sw, -166]], false), 6);
  heart(14 + sw, -182, 18);
  // little arms
  const a = P.arms ?? 0, wv = Math.sin(t * 12) * 10 * a;
  shape(noodle([-76, 10], [-118, 46 - a * 70 + wv], -10, 18, 14), { fill: PAL.gl, lw: 6 });
  shape(noodle([76, 10], [118, 46 - (P.armsR ?? 0) * 70], 10, 18, 14), { fill: PAL.gl, lw: 6 });
  // body
  shape(rr(-82, -112, 164, 224, 62), { fill: PAL.gl, lw: 7, shade: () => { fillOnly(rect(36, -130, 80, 260), PAL.glS, { boil: .3 }); fillOnly(rr(-64, -92, 128, 168, 40), '#2c2777', { boil: .4 }); } });
  // the eye (one, deadpan)
  const look = P.look || [0, 0];
  eye(0, -22, 44, 48, { lid: P.blink ? 1 : (P.lid ?? .52), look, pupil: 5, skin: '#2c2777', lw: 6 });
  stroke(arc(0, 36, 30, 8, Math.PI * .15, Math.PI * .85, 8), 4, { line: '#8a84ff' });   // eye bag
  const m = P.mouth || {};
  mouth(0, 64, 34, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? -.15, lw: 5, teeth: false });
  // home-bar line at the bottom (it IS a phone)
  stroke([[-24, 98], [24, 98]], 5, { line: '#8a84ff' });
  // notification badge
  if ((P.badge ?? 1) > 0) { push(); translate(72, -100); scale(P.badge ?? 1); shape(ell(0, 0, 32, 26, 20), { fill: PAL.badge, lw: 6 }); text('99+', 0, 2, { font: '800 26px "Baloo 2"', fill: '#fff' }); pop(); }
  // notification drips falling off the bottom
  for (let i = 0; i < 2; i++) { const u = (t * .8 + i * .5) % 1, x = -30 + i * 54, y = 112 + u * 60; shape(ell(x, y, 9 * (1 - u * .4), 11 * (1 - u * .4), 12), { fill: PAL.badge, lw: 4, alpha: 1 - u * .6 }); }
  pop();
}

// —— Phone prop (in Kai's hand / on the desk) ——
export function phone(x, y, s = 1, { a = 0, bulge = 0, dark = false, crack = 0, t = 0 } = {}) {
  push(); translate(x, y); rotate(a); scale(s * (1 + bulge * .08), s * (1 + bulge * .05));
  shape(rr(-70, -130, 140, 260, 26), { fill: '#24212b', lw: 7 });
  shape(rr(-58, -112, 116, 222, 16), { fill: dark ? '#14121a' : '#5a54d6', lw: 4, shade: () => {
    if (!dark) { fillOnly(rr(-44, -96, 88, 26, 10), '#7e78ff', { boil: .3 }); fillOnly(rr(-44, -60, 88, 26, 10), '#7e78ff', { boil: .3 }); fillOnly(rr(-44, -24, 88, 26, 10), '#7e78ff', { boil: .3 }); }
  } });
  if (!dark) { push(); translate(44, -112); shape(ell(0, 0, 20, 16, 16), { fill: PAL.badge, lw: 5 }); text('99+', 0, 1, { font: '800 16px "Baloo 2"', fill: '#fff' }); pop(); }
  if (bulge > .2) for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + .4; stroke([[Math.cos(an) * 30 * bulge, Math.sin(an) * 50 * bulge], [Math.cos(an) * 70 * bulge, Math.sin(an) * 110 * bulge]], 4, { line: '#e6fdff' }); }
  pop();
}

// —— school chair with a paper name tag taped to the back ——
export function chair(x, y, s = 1, label = '', { tilt = 0, col = '#c9612f', colS = '#9f4620' } = {}) {
  push(); translate(x, y); scale(s); rotate(tilt);
  for (const lx of [-70, 70]) shape(rr(lx - 8, -210, 16, 210, 6), { fill: '#8d96a3', lw: 6 });
  shape(rr(-90, -232, 180, 34, 12), { fill: col, lw: 7, shade: () => fillOnly(rect(-100, -214, 200, 20), colS, { boil: .3 }) });   // seat
  for (const lx of [-70, 70]) shape(rr(lx - 8, -420, 16, 200, 6), { fill: '#8d96a3', lw: 6 });
  shape(rr(-92, -440, 184, 110, 22), { fill: col, lw: 7, shade: () => fillOnly(rect(-100, -360, 200, 40), colS, { boil: .3 }) });   // backrest
  if (label) {
    push(); translate(0, -386); rotate(-.06);
    shape(rect(-76, -30, 152, 60), { fill: '#fdf8e8', lw: 5 });
    fillOnly(rect(-90, -38, 34, 14), 'rgba(255,240,170,.85)', { boil: .2 }); fillOnly(rect(56, -38, 34, 14), 'rgba(255,240,170,.85)', { boil: .2 });
    text(label, 0, 3, { font: `400 ${label.length > 5 ? 30 : 38}px "Titan One"`, fill: INK });
    pop();
  }
  pop();
}

// —— feed-mentor #1, the Yacht Guru: enormous torso, tiny head, sunglasses, gold chain ——
export function guru(P) {
  const fl = P.flex ?? 0, sk = P.skin || '#e0a070', skS = P.skinS || '#c07d4c', top = P.top || '#ffffff', topS = P.topS || '#d9d4e8';
  push(); translate(P.x, P.y + (P.bob || 0)); scale((P.s ?? 1) * (P.face ?? 1), (P.s ?? 1) * (P.sq ?? 1));
  for (const sx of [-1, 1]) { shape(noodle([sx * 52, -190], [sx * 58, -30], 0, 62, 54), { fill: sk, lw: 7 }); shoe(sx * 58 - 6, -28, false, P.shoe || '#ffd23f'); }
  shape(spline([[-90, -230], [90, -230], [86, -150], [-86, -150]]), { fill: P.shorts || '#ff3d8b', lw: 7 });
  const torso = spline([[0, -540], [150, -530], [210, -480], [150, -330], [90, -210], [-90, -210], [-150, -330], [-210, -480], [-150, -530]]);
  const arm = sx => {
    const sh = [sx * 185, -480], el = [sx * lerp(240, 300, fl), lerp(-330, -440, fl)], hd = [sx * lerp(230, 250, fl), lerp(-200, -600, fl)];
    shape(noodle(sh, el, sx * 20, 110, 80), { fill: sk, lw: 7, shade: () => fillOnly(ell(sx * 280, -420, 50, 30, 16), skS, { boil: .3 }) });
    shape(noodle(el, hd, -sx * 10, 74, 56), { fill: sk, lw: 7 });
    hand(hd[0], hd[1], Math.atan2(hd[1] - el[1], hd[0] - el[0]), 28, sk, { fist: true });
  };
  arm(-1);
  shape(torso, { fill: sk, lw: 7, shade: () => {
    fillOnly(spline([[-150, -470], [150, -470], [100, -200], [-100, -200]]), top, { boil: .3 });
    fillOnly(spline([[60, -480], [160, -470], [100, -200], [40, -200]]), topS, { boil: .3 });
    fillOnly(ell(-60, -520, 50, 16, 14), skS, { boil: .3 }); fillOnly(ell(60, -520, 50, 16, 14), skS, { boil: .3 });
  } });
  stroke(spline([[-60, -360], [0, -340], [60, -360]], false), 4);   // pec line
  // gold chain + pendant
  stroke(spline([[-70, -530], [-40, -460], [0, -440], [40, -460], [70, -530]], false), 9, { line: '#c79a12' });
  shape(rr(-16, -446, 32, 36, 6), { fill: '#ffd23f', lw: 5 }); text('$', 0, -427, { font: '800 26px "Baloo 2"', fill: INK });
  // neck + tiny head
  shape(noodle([0, -530], [0, -580], 0, 90, 80), { fill: sk, lw: 7 });
  push(); translate(0, -620); rotate(P.headTilt ?? 0);
  shape(ell(0, 0, 46, 50, 30), { fill: sk, lw: 7 });
  if (P.band) shape(rect(-50, -34, 100, 18), { fill: P.band, lw: 5 });
  shape(rr(-40, -16, 80, 26, 8), { fill: '#141018', lw: 5 });   // sunglasses
  stroke([[-30, -10], [-10, -10]], 3, { line: '#ffffff' });
  const m = P.mouth || {};
  mouth(0, 28, 32, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? .6, lw: 5 });
  pop();
  arm(1);
  pop();
}

// —— feed-mentor #2, the Crypto Wolf: wolf head on a suit, chart-arrow tie, a fan of cash ——
export function wolf(P) {
  const t = P.t || 0;
  push(); translate(P.x, P.y + (P.bob || 0)); scale((P.s ?? 1) * (P.face ?? 1), P.s ?? 1);
  for (const sx of [-1, 1]) { shape(noodle([sx * 40, -230], [sx * 44, -30], 0, 56, 50), { fill: '#1d2a5c', lw: 7 }); shape(spline([[sx * 44 - 36, -6], [sx * 44 - 30, -34], [sx * 44 + 50, -30], [sx * 44 + 56, -6]]), { fill: '#141018', lw: 6 }); }
  const body = spline([[0, -520], [110, -500], [130, -360], [110, -220], [0, -210], [-110, -220], [-130, -360], [-110, -500]]);
  shape(body, { fill: '#1d2a5c', lw: 7, shade: () => {
    fillOnly([[-36, -520], [36, -520], [0, -400]], '#ffffff', { boil: .3 });
    fillOnly(spline([[60, -520], [150, -480], [150, -210], [80, -210]]), '#141d44', { boil: .3 });
  } });
  // tie = a lime stock chart arrow
  shape([[-12, -508], [12, -508], [16, -470], [4, -440], [24, -400], [8, -350], [-14, -344], [0, -400], [-16, -440]], { fill: '#d7ff3a', lw: 5 });
  stroke([[-20, -520], [0, -400]], 5); stroke([[20, -520], [0, -400]], 5);
  // arm with cash fan
  const up = P.cash ?? 0, sh = [100, -480], hd = [170 + up * 40, lerp(-330, -560, up)];
  shape(noodle(sh, hd, 16, 50, 42), { fill: '#1d2a5c', lw: 7 });
  if (up > .1) for (let i = 0; i < 5; i++) { push(); translate(hd[0], hd[1] - 10); rotate(-.6 + i * .3 + Math.sin(t * 8) * .05); shape(rr(-14, -90, 28, 90, 4), { fill: '#7ccf6a', lw: 4 }); text('$', 0, -60, { font: '800 22px "Baloo 2"', fill: '#2c6b2a' }); pop(); }
  hand(hd[0], hd[1], -1.2, 22, '#8d93a6', { fist: true });
  shape(noodle([-100, -480], [-130, -280], -10, 50, 42), { fill: '#1d2a5c', lw: 7 }); hand(-130, -280, 1.6, 22, '#8d93a6');
  // wolf head
  push(); translate(10, -600); rotate(P.headTilt ?? 0);
  for (const ex of [-56, 50]) shape([[ex - 26, -40], [ex, -120], [ex + 26, -40]], { fill: '#8d93a6', lw: 6, shade: () => fillOnly([[ex - 12, -48], [ex, -96], [ex + 12, -48]], '#e8a0b0', { boil: .3 }) });
  shape(spline([[-80, -40], [-40, -78], [40, -78], [86, -40], [96, 20], [70, 70], [-60, 70], [-90, 20]]), { fill: '#8d93a6', lw: 7, shade: () => fillOnly(spline([[-60, 30], [60, 30], [70, 80], [-60, 80]]), '#c9ccd6', { boil: .3 }) });
  // snout
  shape(spline([[20, 0], [120, 10], [150, 40], [130, 70], [30, 66]]), { fill: '#c9ccd6', lw: 7 });
  shape(ell(146, 30, 14, 11, 12), { fill: '#141018', lw: 5 });
  shape(rr(-50, -30, 110, 30, 8), { fill: '#141018', lw: 5 });   // sunglasses
  const m = P.mouth || {};
  mouth(90, 60, 56, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? .8, lw: 5, tongue: false });
  for (const fx of [70, 110]) shape([[fx - 6, 52], [fx + 6, 52], [fx, 70]], { fill: '#fff', lw: 3 });   // fangs
  pop();
  pop();
}

// —— feed-mentor #4, the Podcast Mic: a giant microphone with a beard, headphones and sunglasses ——
export function podMic(P) {
  push(); translate(P.x, P.y + (P.bob || 0)); scale(P.s ?? 1);
  shape(rr(-12, -420, 24, 420, 8), { fill: '#3a3f4a', lw: 6 });
  shape(ell(0, 0, 140, 26, 30), { fill: '#3a3f4a', lw: 6 });
  shape(rr(-50, -470, 100, 70, 16), { fill: '#3a3f4a', lw: 6 });
  shape(rr(-140, -900, 280, 460, 140), { fill: '#c7cbd6', lw: 8, shade: () => {
    for (let k = 0; k < 9; k++) stroke([[-160, -860 + k * 40], [160, -860 + k * 40]], 3, { line: '#9aa0ad' });
    fillOnly(rect(60, -920, 120, 500), '#a7adba', { boil: .3 });
  } });
  shape(rr(-150, -560, 300, 40, 14), { fill: '#3a3f4a', lw: 6 });   // band
  // beard (below the face) + mouth
  shape(spline([[-130, -700], [-120, -580], [-60, -500], [0, -480], [60, -500], [120, -580], [130, -700], [60, -660], [0, -650], [-60, -660]]), { fill: '#6b4226', lw: 7 });
  const m = P.mouth || {};
  mouth(0, -630, 70, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? -.2, lw: 6 });
  shape(rr(-110, -790, 220, 56, 14), { fill: '#141018', lw: 6 });   // sunglasses
  stroke([[-90, -778], [-50, -778]], 4, { line: '#fff' });
  // headphones
  stroke(arc(0, -760, 170, 200, Math.PI * 1.05, Math.PI * 1.95, 30), 22);
  stroke(arc(0, -760, 170, 200, Math.PI * 1.05, Math.PI * 1.95, 30), 12, { line: '#e8392b' });
  for (const sx of [-1, 1]) shape(rr(sx * 170 - 30, -800, 60, 110, 24), { fill: '#e8392b', lw: 7 });
  pop();
}

// —— feed-mentor #5, the Subscribe Button: a big red button with a shouting face ——
export function subBtn(P) {
  const t = P.t || 0;
  push(); translate(P.x, P.y + (P.bob || 0)); scale((P.s ?? 1) * (P.sq ?? 1), (P.s ?? 1) / (P.sq ?? 1));
  shape(rr(-230, -360, 460, 320, 90), { fill: '#e01e37', lw: 8, shade: () => fillOnly(rect(100, -380, 200, 360), '#b3122a', { boil: .3 }) });
  text('SUBSCRIBE', 0, -128, { font: '400 74px "Titan One"', fill: '#ffffff' });
  // angry eyes on the top of the button
  for (const ex of [-80, 80]) eye(ex, -270, 40, 34, { lid: 0, look: [0, .2], pupil: 6, skin: '#e01e37', lw: 6 });
  stroke([[-130, -320], [-40, -296]], 8); stroke([[130, -320], [40, -296]], 8);
  const m = P.mouth || {};
  mouth(0, -200, 90, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? -.6, lw: 6 });
  pop();
}

// —— Mr. Okafor: round, cardigan, half-moon glasses, a chipped mug. Origin at the seat; draw the desk in front of him ——
export function okafor(P) {
  const t = P.t || 0;
  push(); translate(P.x, P.y + (P.bob || 0)); scale((P.s ?? 1) * (P.face ?? 1), (P.s ?? 1) * (P.sq ?? 1));
  const body = spline([[0, -330], [110, -300], [150, -180], [140, -40], [0, 0], [-140, -40], [-150, -180], [-110, -300]]);
  shape(body, { fill: PAL.card, lw: 7, shade: () => {
    fillOnly([[-50, -330], [50, -330], [0, -170]], PAL.oShirt, { boil: .3 });
    fillOnly(spline([[70, -320], [170, -200], [160, 0], [90, 0], [110, -180]]), PAL.cardS, { boil: .3 });
  } });
  stroke([[-50, -326], [0, -170], [0, -10]], 5); stroke([[50, -326], [0, -170]], 5);
  for (let k = 0; k < 3; k++) dot(12, -140 + k * 44, 7, '#5a4c2c');
  // head
  push(); translate(0, -420); rotate(P.headTilt ?? 0);
  shape(ell(-90, 10, 18, 26, 16), { fill: PAL.oSkin, lw: 6 }); shape(ell(90, 10, 18, 26, 16), { fill: PAL.oSkin, lw: 6 });
  shape(spline([[0, -100], [70, -86], [96, -20], [90, 50], [56, 96], [0, 108], [-56, 96], [-90, 50], [-96, -20], [-70, -86]]), { fill: PAL.oSkin, lw: 7, shade: () => fillOnly(ell(70, 20, 40, 90, 20), PAL.oSkinS, { boil: .3 }) });
  shape(spline([[-92, -30], [-80, -86], [-30, -108], [30, -108], [80, -86], [92, -30], [70, -60], [0, -76], [-70, -60]]), { fill: PAL.oHair, lw: 6 });   // short grey hair
  shape(spline([[-80, 40], [-60, 96], [0, 120], [60, 96], [80, 40], [40, 70], [0, 76], [-40, 70]]), { fill: PAL.oHair, lw: 6 });   // short grey beard
  // eyes looking over half-moon glasses
  const look = P.look || [0, 0];
  eye(-34, -14, 22, 24, { lid: P.blink ? 1 : (P.lid ?? .3), look, pupil: 4.5, skin: PAL.oSkin, lw: 5 });
  eye(34, -14, 22, 24, { lid: P.blink ? 1 : (P.lid ?? .3), look, pupil: 4.5, skin: PAL.oSkin, lw: 5 });
  const br = P.brow ?? .3;   // kind: a gentle lift
  stroke(arc(-34, -46 - br * 6, 24, 8, Math.PI * 1.1, Math.PI * 1.9, 8), 6, { line: '#e8e2d8' }); stroke(arc(34, -46 - br * 6, 24, 8, Math.PI * 1.1, Math.PI * 1.9, 8), 6, { line: '#e8e2d8' });
  for (const gx of [-34, 34]) shape(arc(gx, 4, 26, 18, 0, Math.PI, 14).concat([[gx - 26, 4]]), { fill: 'rgba(220,240,255,.35)', lw: 5 });
  stroke([[-8, 6], [8, 6]], 5);
  shape(ell(4, 30, 14, 10, 12), { fill: PAL.oSkinS, lw: 5 });
  const m = P.mouth || {};
  mouth(0, 64, 44, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? .35, lw: 5 });
  pop();
  // arms resting forward on the desk
  for (const sx of [-1, 1]) { shape(noodle([sx * 120, -280], [sx * 90, -60], sx * 30, 56, 50), { fill: PAL.card, lw: 7 }); }
  pop();
}
export function mug(x, y, s = 1, { a = 0, steam = 0, t = 0 } = {}) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(spline([[40, -70], [78, -66], [80, -20], [40, -16]], false).concat([[40, -26], [64, -28], [64, -58], [40, -58]]), { fill: '#f4ecd8', lw: 6 });
  shape(rr(-48, -96, 96, 100, 12), { fill: '#f4ecd8', lw: 6, shade: () => { fillOnly(rect(18, -100, 40, 110), '#ddd2b8', { boil: .3 }); fillOnly([[-48, -96], [-34, -96], [-42, -84]], '#b8a888', { boil: 0 }); } });
  text("WORLD'S", 0, -64, { font: '800 15px "Baloo 2"', fill: '#8a6a3a' }); text('OKAYEST', 0, -46, { font: '800 15px "Baloo 2"', fill: '#8a6a3a' }); text('TEACHER', 0, -28, { font: '800 15px "Baloo 2"', fill: '#8a6a3a' });
  if (steam) for (let k = 0; k < 2; k++) { const ph = t * 1.2 + k * .5, y0 = -110 - (ph % 1) * 40, x0 = -14 + k * 28; stroke(spline([[x0, y0], [x0 + 8, y0 - 16], [x0 - 6, y0 - 32]], false), 5, { line: `rgba(255,255,255,${.8 * steam * (1 - ph % 1)})` }); }
  pop();
}
