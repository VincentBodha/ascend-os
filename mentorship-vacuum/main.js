// Who Teaches Kai? — Sci-Fi Sitcom Toon, vertical 1080×1920. A Meditations of a Teacher short.
import { clamp, lerp, seg, ss, eo, ei, back, spring, hash, TAU } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, rr, rect, spline, dot, text, screenRect, S, reset, tx, noodle } from './toon.js';
import { kai, glitch, guru, wolf, podMic, subBtn, okafor, mug, phone, chair, hand, heart, PAL } from './chars.js';
import * as Wd from './worlds.js';
import { DUR, q, VO, SHOTS, shotAt, WIPES, TAGS, T, CUES } from './story.js';

init(document.getElementById('c'));
const J = async f => { try { const r = await fetch(f); if (r.ok) return await r.json(); } catch (e) { } return null; };
const LINES = await J('lines.json'), DURS = (await J('voices/dur.json')) || {}, LIPS = (await J('voices/lips.json')) || {};
const LINE = Object.fromEntries(LINES.map(l => [l.id, l]));
const vdur = id => DURS[id] ?? LINE[id].text.length * .07;

// —— lip sync (12 fps) ——
function talk(who, t) {
  const tq = q(t);
  for (const [id, t0] of Object.entries(VO)) {
    const L = LINE[id]; if (L.who !== who) continue;
    if (tq >= t0 && tq < t0 + vdur(id)) {
      const k = Math.floor((tq - t0) * 24), lp = LIPS[id];
      const o = lp ? (lp.o[k] ?? 0) : .5, b = lp ? (lp.b[k] ?? .5) : .5;
      return { o, w: .8 + .45 * b - .2 * o, talking: true };
    }
  }
  return { o: 0, w: 1, talking: false };
}
const blinkEvery = (t, seed, per = 26) => { const k = Math.floor(t * 12); return hash(Math.floor(k / per) * 7.1 + seed) > .35 && (k % per === 0 || k % per === 1); };

// —— camera: world point (cx, cy) at the frame centre ——
function cam(cx, cy, z, shake = 0, t = 0) {
  reset(); translate(W / 2, H / 2);
  if (shake) { const f = Math.floor(t * 24); translate((hash(f) - .5) * shake * 2, (hash(f + 77) - .5) * shake * 2); }
  scale(z); translate(-cx, -cy);
}
const popOpen = x => x <= 0 ? 0 : back(clamp(x / .3), 1.7);
const landSq = (t, tl) => { const u = t - tl; if (u < 0 || u > .5) return 1; return 1 - .22 * Math.exp(-u * 9) * Math.cos(u * 30); };

// —— readable text registry (for readcheck) ——
let TX = [];
const reg = (id, str, x0, y0, x1, y1, pass = false) => { const a = tx(x0, y0), b = tx(x1, y1); TX.push({ id, text: str, x0: Math.min(a[0], b[0]), y0: Math.min(a[1], b[1]), x1: Math.max(a[0], b[0]), y1: Math.max(a[1], b[1]), pass }); };

// —— default performers ——
function K(t, o = {}) {
  const m = talk('KAI', t), tq = q(t);
  return { x: 0, y: 0, s: 1, face: 1, t, nerv: .3, look: [0, 0], lid: .08, brow: .7, blink: blinkEvery(t, 1), mouth: { o: m.o * 1.15, w: m.w, sm: -.45 }, sq: 1 + .01 * Math.sin(tq * 2.6), headTilt: m.talking ? (m.o - .3) * .08 : 0, ...o };
}
function GL(t, o = {}) {
  const m = talk('GLITCH', t), tq = q(t);
  return { x: 0, y: 0, s: 1, t: tq, lid: .55, look: [0, 0], mouth: { o: m.o * .8, w: m.w, sm: -.15 }, sq: 1 + .03 * Math.sin(tq * 3), ...o };
}
const mentorMouth = (who, t, sm = .5) => { const m = talk(who, t); return { o: Math.min(1, m.o * 1.4), w: m.w, sm }; };

// ———————————— shots ————————————
const SH = {};
const KAI_X = 350;
SH.chairs = (t, tq) => {
  cam(lerp(-10, 40, ss(seg(t, 0, 3.5))), lerp(-430, -450, ss(seg(t, 0, 3.5))), lerp(1.0, 1.08, ss(seg(t, 0, 3.5))));
  Wd.room(t);
  for (const [lab, x] of [['DAD', -360], ['COACH', -130], ['TEACHER', 100]]) reg('chair-' + lab, lab, x - 72, -440, x + 72, -360);
  // Kai on the last chair, hood up, looking down the row of empty chairs; then at his phone
  const look = tq < T.kaiLook ? [-.9, 0] : [.2, .9];
  kai(K(t, { x: KAI_X, y: -2, face: -1, sit: true, look, holdR: 'phone', armR: { h: [100, 120], bend: 30 }, armL: { h: [80, 150], bend: -20 }, headTilt: tq < T.kaiLook ? .05 : -.12, brow: .9, nerv: .15 }));

};
SH.phone = (t, tq) => {
  const z = lerp(1.5, 1.85, eo(seg(t, 3.5, T.tear))), sh = t > T.tear && t < T.tear + .4 ? 16 * (1 - seg(t, T.tear, T.tear + .4)) : 0;
  cam(0, -720, z, sh, t);
  Wd.room(t, { wash: seg(t, T.tear, T.tear + .2) });
  screenRect('#0b0f20', .55);
  // Kai's two hands holding the phone (insert)
  const buzz = t > T.buzz[0] && t < T.buzz[1] ? (Math.floor(t * 48) % 2 ? 6 : -6) : 0;
  const bul = Math.sin(seg(t, T.bulge[0], T.bulge[1]) * Math.PI * .5) * (t < T.tear ? 1 : 0);
  shape(noodle([-330, -150], [-130, -600], 30, 150, 96), { fill: PAL.hood, lw: 7 });
  shape(noodle([330, -150], [130, -600], -30, 150, 96), { fill: PAL.hood, lw: 7 });
  phone(buzz, -720, 1.5, { bulge: bul * 2, t });
  hand(-118, -640, -.3, 34, PAL.kSkin, { fist: true }); hand(118, -640, Math.PI + .3, 34, PAL.kSkin, { fist: true });
  const op = t < T.tear ? 0 : popOpen(t - T.tear);
  Wd.portal(0, -720, 300, t, { open: op, sx: .8 });
  // GLITCH plops out toward the camera
  if (t >= T.plop) {
    const u = seg(t, T.plop, T.plopLand), y = lerp(-720, -880, eo(u)) - Math.sin(u * Math.PI) * 120;
    glitch(GL(t, { x: 0, y, s: lerp(.3, 1.25, eo(u)), sq: t < T.plopLand ? 1.2 - u * .2 : landSq(t, T.plopLand), lid: .55, look: [0, .2] }));
  }
};
SH.duo = (t, tq) => {
  const rz = ei(seg(t, T.rush[0], T.rush[1]));
  const PX = 20, PY = -820;
  cam(lerp(200, PX, rz), lerp(-600, PY, rz), lerp(1.3, 5, rz));
  Wd.room(t, { wash: .9 });
  Wd.portal(PX, PY, 250, t, { open: 1 });
  glitch(GL(t, { x: 110, y: -700 + Math.sin(tq * 3) * 10, s: 1.25, face: -1, look: [-.6, .3], arms: tq > VO.g1 && tq < VO.g1 + 1 ? .8 : 0 }));
  const shock = tq >= VO.g1 + .3;
  kai(K(t, { x: KAI_X, y: -2, face: -1, sit: true, look: [-.6, -.3], eyeS: shock ? 1.18 : 1, pupil: shock ? 3 : 4.5, holdR: 'phone', armR: { h: [100, 120], bend: 30 }, nerv: shock ? .7 : .4, brow: 1, mouth: { o: shock ? .25 : 0, sm: -.8 }, lean: shock ? -.06 : 0 }));
};
SH.guru = (t, tq) => {
  cam(lerp(-40, 0, seg(t, 7, 9)), -580, lerp(1.22, 1.3, seg(t, 7, 9)));
  Wd.yacht(t);
  const fl = ss(seg(tq, T.guruFlex, T.guruFlex + .3)) - .12 * Math.sin(seg(tq, T.guruFlex - .15, T.guruFlex) * Math.PI);
  const land = landSq(t, 7.12);
  guru({ x: 110, y: 0, s: 1, flex: fl + Math.sin(tq * 6) * .05 * (tq > 7.6 ? 1 : 0), mouth: mentorMouth('GURU', t, .6), sq: land, headTilt: Math.sin(tq * 2) * .05 });
  kai(K(t, { x: -300, s: .78, face: 1, look: [.7, -.8], nerv: .5, sq: landSq(t, 7.2), brow: 1, mouth: { o: 0, sm: -.6 } }));
};
SH.kaiA = (t, tq) => {
  cam(0, -505, 2.5);
  Wd.yacht(t);
  const gulp = seg(tq, T.kaiGulpA, T.kaiGulpA + .3);
  kai(K(t, { x: 0, face: 1, look: [.7, -.6], pupil: 3.2, nerv: .6, brow: 1.1, mouth: { o: 0, w: gulp > 0 && gulp < 1 ? .45 : .8, sm: -.7 }, sweat: seg(t, 9, 10) * .99, sq: 1 - Math.sin(gulp * Math.PI) * .03 }));
};
SH.wolf = (t, tq) => {
  cam(lerp(0, -30, seg(t, 10, 12.5)), -600, 1.2);
  Wd.chart(t);
  const cash = ss(seg(tq, T.cash, T.cash + .3)) - .1 * Math.sin(seg(tq, T.cash - .15, T.cash) * Math.PI);
  wolf({ x: 100, y: 0, s: 1, face: -1, t: tq, cash, mouth: mentorMouth('WOLF', t, .8), sq: landSq(t, 10.1), headTilt: Math.sin(tq * 2.4) * .04 });
  kai(K(t, { x: -300, s: .78, face: 1, look: [.7, -.7], nerv: .6, eyeS: tq > T.kaiBlinkB ? 1.15 : 1, blink: tq >= T.kaiBlinkB && tq < T.kaiBlinkB + .1, brow: 1, mouth: { o: 0, sm: -.7 }, sweat: t }));
};
const mgFrame = (t, k) => cam(0, -600, 1.2, k === 0 && t < 12.7 ? 10 : 0, t);
const mgKai = (t, k) => kai(K(t, { x: -340, s: .74, face: 1, look: [.8, -.6], nerv: .6 + k * .15, pupil: 3.5 - k * .5, eyeS: 1 + k * .08, brow: 1.1, mouth: { o: .1 + k * .12, sm: -.9 }, sweat: t }));
SH.flex = (t, tq) => { mgFrame(t, 0); Wd.gym(t); for (let i = 0; i < 2; i++) reg('gym' + i, 'GRIND', -300, -1400 + i * 260 - 80, 300, -1400 + i * 260 + 80, true);
  guru({ x: 120, y: 0, s: .95, flex: .6 + .4 * Math.abs(Math.sin(tq * 9)), skin: '#c97b4a', skinS: '#a85f33', top: '#e8392b', topS: '#b5281d', shorts: '#2c2c33', band: '#ffd23f', mouth: mentorMouth('FLEX', t, -.2), sq: landSq(t, 12.55) });
  mgKai(t, 0); };
SH.pod = (t, tq) => { mgFrame(t, 1); Wd.studio(t); reg('onair', 'ON AIR', -170, -1580, 170, -1470, true);
  podMic({ x: 130, y: 0, s: .85, mouth: mentorMouth('PODCAST', t, -.3), bob: Math.sin(tq * 10) * 8 });
  mgKai(t, 1); };
SH.thumb = (t, tq) => { mgFrame(t, 2); Wd.subs(t); reg('subbtn', 'SUBSCRIBE', -200, -600, 300, -400, true);
  subBtn({ x: 130, y: -330, s: .85, t: tq, mouth: mentorMouth('THUMB', t, -.6), sq: 1 + .05 * Math.sin(tq * 20) });
  mgKai(t, 2); };
SH.panic = (t, tq) => {
  const shake = t > T.shake[0] && t < T.shake[1] ? 14 : 0;
  const cut = t >= T.musicCut;
  const su = ss(seg(t, T.sucked[0] - .05, T.sucked[1] - .05));
  cam(0, lerp(-500, -380, su), lerp(2.7, 2.9, ss(seg(t, 15.5, T.musicCut))), shake, t);
  Wd.subs(t, { freeze: cut ? T.musicCut : -1 });
  // the portal sputters open behind him, failing
  if (t >= T.sputter) Wd.portal(0, -420, 260, t, { open: popOpen(t - T.sputter) * .85, sputter: 1, sx: 1 });
  const m = talk('KAI', t);
  const P = cut
    ? K(t, { look: [0, 0], pupil: 2.6, eyeS: 1.1, nerv: 0, brow: 1, mouth: { o: 0, sm: -.6 }, blink: false })
    : K(t, { look: [.2, -.1], nerv: .95, brow: 1.2, pupil: 3, mouth: { o: Math.min(1, m.o * 1.6), w: m.w, sm: -.9 }, sweat: t, eyeS: 1.08 });
  if (tq >= T.sputter + .35 && tq < T.sucked[0]) P.look = [0, .9];   // glances down at the portal
  if (su > 0) { P.s = 1 - su * .95; P.y = lerp(0, -420 + 300 * P.s, su); P.sq = 1 + su * .8; P.lean = su * .9; P.x = 0; }
  kai(P);
};
const OK_X = 215, DESK_Y = -440, KC_X = -215;
SH.class = (t, tq) => {
  cam(lerp(-30, -10, ss(seg(t, 19.4, 24.6))), lerp(-640, -660, ss(seg(t, 19.4, 24.6))), lerp(1.28, 1.42, ss(seg(t, 19.4, 24.6))));
  Wd.classroom(t);
  reg('board', 'OFFICE HOURS: ALWAYS', -340, -1150, 220, -980);
  chair(KC_X, 0, .95, '', { col: '#b88a5a', colS: '#9a7044' });
  // Okafor behind the desk
  const sip = seg(tq, T.mugSip[0], T.mugSip[1]), sipA = Math.sin(sip * Math.PI);
  okafor({ x: OK_X, y: -230, s: 1, face: -1, t: tq, look: [-.7, .1], lid: tq > 19.75 && tq < 20.2 ? .05 : .16, mouth: { ...mentorMouth('OKAFOR', t, .35), o: Math.min(.8, talk('OKAFOR', t).o) }, headTilt: tq > 20.3 ? -.06 : 0, blink: blinkEvery(t, 4, 30) });
  Wd.desk(OK_X, DESK_Y, 620);
  mug(OK_X - 150, DESK_Y - lerp(0, 120, sipA), 1, { steam: 1, t, a: sipA * .3 });
  reg('mug', "WORLD'S OKAYEST TEACHER", OK_X - 200, DESK_Y - 100, OK_X - 100, DESK_Y, true);
  hand(OK_X - 92, DESK_Y - 20 - lerp(0, 120, sipA), Math.PI + .2, 26, PAL.oSkin, { fist: true });
  // Kai drops in from above onto the chair
  const tl = T.land;
  let P = K(t, { x: KC_X, face: 1, sit: true, look: [.8, -.2], nerv: .5, brow: 1, mouth: { o: 0, sm: -.6 } });
  if (t < tl) { const u = seg(t, 19.4, tl); P = { ...P, y: lerp(-1500, -2, ei(u)), sq: 1.25, armR: { h: [60, -170], bend: 30 }, armL: { h: [-60, -170], bend: -30 } }; }
  else P.sq = landSq(t, tl);
  const soft = ss(seg(tq, T.kaiSoft, T.kaiSoft + .5));
  if (soft > 0) { P.brow = lerp(1, .45, soft); P.nerv = lerp(.5, 0, soft); P.lid = .08; P.pupil = lerp(4.5, 5.5, soft); P.mouth = { o: 0, sm: lerp(-.6, .6, soft) }; P.look = [.8, -.1]; P.headTilt = .06 * soft; }
  if (tq > 20.0 && tq < 20.4) P.look = [.2, .3];   // a glance around: where am I?
  kai(P);
};
SH.button = (t, tq) => {
  cam(0, -600, 2.3);
  Wd.classroom(t);
  Wd.desk(0, DESK_Y, 900);
  const off = tq >= T.screenOff;
  const up = ss(seg(tq, T.peek, T.peek + .35)) * (1 - ei(seg(t, T.screenOff - .12, T.screenOff)));
  glitch(GL(t, { x: 10, y: lerp(-560, -712, up), s: .62, look: [-.4, .2], lid: .62, badge: 0 }));
  phone(0, DESK_Y - 118, .9, { dark: off, a: 0 });
  // Okafor's mug in the corner of the insert, still steaming
  mug(-190, DESK_Y, .9, { steam: 1, t });
  reg('mug2', "WORLD'S OKAYEST TEACHER", -230, DESK_Y - 90, -150, DESK_Y, true);
};

// ———————————— screen layer ————————————
function wipe(t) {
  for (const [tc, hw] of WIPES) {
    const d = Math.abs(t - tc); if (d > hw) continue;
    const u = 1 - d / hw, R = 1500 * Math.pow(u, .6);
    reset(); Wd.portal(W / 2, H / 2, R, t, { open: 1, sx: 1, spin: 2.2 });
    if (d < .03) screenRect('#e6fdff', .7);
  }
}
function tag(t) {
  for (const [a, b, id, desc, bg, fg] of TAGS) {
    if (t < a || t >= b) continue;
    const u = t - a, n = Math.floor(u * (b - a < 1.5 ? 110 : 40)), s1 = id.slice(0, n), s2 = desc.slice(0, Math.max(0, n - id.length));
    reset();
    const pop_ = back(seg(t, a, a + .18), 2.2);
    g.setTransform(1, 0, 0, 1, 0, 0); g.font = '400 40px VT323'; const w1 = Math.max(330, g.measureText(desc).width + 60);
    push(); translate(56, 170); scale(pop_);
    shape(rr(0, 0, w1, 108, 12), { fill: bg, lw: 7 });
    text('▶ ' + s1 + (n < id.length && Math.floor(t * 6) % 2 ? '█' : ''), 22, 34, { font: '400 50px VT323', fill: fg, align: 'left' });
    text(s2, 24, 78, { font: '400 40px VT323', fill: fg, align: 'left' });
    pop();
    TX.push({ id: 'tag-' + id, text: id + ' ' + desc, x0: 56, y0: 170, x1: 56 + w1, y1: 278, pass: b - a < 1.5 });
  }
}
// Subtitles: rounded heavy white type, thick black outline, a speaker pill above (vertical frame)
const WHO = { KAI: ['KAI', PAL.hood], GLITCH: ['GLITCH', PAL.gl], GURU: ['YACHT GURU', '#ff3d8b'], WOLF: ['CRYPTO WOLF', '#5b2bd9'], FLEX: ['GRIND BRO', '#e8452c'], PODCAST: ['ALPHA PODCAST', '#14213d'], THUMB: ['THE BUTTON', '#e01e37'], OKAFOR: ['MR. OKAFOR', '#8a7a52'] };
const WORLD_CUTS = [3.5, 7.0, 10.0, 12.5, 13.5, 14.5, 15.5, 19.4, 24.6, 27.2];
const SILENCE = [[T.musicCut + 1.6, T.sputter]];   // a clean frame for the last part of the dead air
const SUBS = Object.entries(VO).map(([id, t0]) => {
  const L = LINE[id], text_ = L.sub || L.text, d = vdur(id);
  let t1 = t0 + Math.max(d + .35, .9 + text_.length / 17);
  if (id === 'k2') t1 = Math.min(t1, SILENCE[0][0]);
  const cut = WORLD_CUTS.find(c => c > t0 + .1); if (cut && t1 > cut) t1 = t0 + d < cut + .15 ? cut - .02 : t0 + d + .2;
  return { id, t0, t1, who: L.who, text: text_ };
});
function wrapSub(str) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = '800 60px "Baloo 2"';
  if (g.measureText(str).width < 900) return [str];
  const mid = str.length / 2; let best = -1;
  for (let i = 0; i < str.length; i++) if (str[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  return [str.slice(0, best), str.slice(best + 1)];
}
function subs(t) {
  const act = SUBS.filter(s => t >= s.t0 && t < s.t1).slice(-1);
  for (const s of act) {
    const lines = wrapSub(s.text), [name, col] = WHO[s.who];
    const pop_ = back(seg(t, s.t0, s.t0 + .12), 2);
    const y0 = 1430 - (lines.length - 1) * 72;
    g.setTransform(1, 0, 0, 1, 0, 0); g.font = '800 30px "Baloo 2"'; const nw = g.measureText(name).width + 40;
    reset(); push(); translate(W / 2, y0 - 78); scale(pop_);
    shape(rr(-nw / 2, -26, nw, 52, 16), { fill: col, lw: 5 });
    text(name, 0, 2, { font: '800 30px "Baloo 2"', fill: '#fff' });
    pop();
    reset();
    lines.forEach((l, k) => text(l, W / 2, y0 + k * 72, { font: '800 60px "Baloo 2"', fill: '#fff', outlineW: 13 }));
  }
}
function endCard(t) {
  const k = t - T.end;
  reset(); screenRect('#123a40');
  // an empty chair, spotlit flat, with a tag: YOU?
  cam(0, -760, 1.0);
  fillOnly(ell(0, 6, 300, 40, 30), '#0d2a2f', { boil: .5 });
  const cs = back(seg(q(t), T.end + .9, T.end + 1.2), 2);
  if (cs > 0) { push(); translate(0, 0); scale(cs); chair(0, 0, 1.25, k > 1.2 ? 'YOU?' : '', { col: '#f2a03d', colS: '#cf7f22' }); pop(); }
  if (k > 1.2) reg('you', 'YOU?', -95, -550, 95, -450);
  // title, line by line on 12 fps steps
  reset();
  const L = [['MEDITATIONS', 0], ['OF A', .25], ['TEACHER', .5]];
  L.forEach(([w, d], i) => {
    const s = back(seg(q(t), T.end + d, T.end + d + .25), 2.4); if (s <= 0) return;
    push(); translate(W / 2, 520 + i * 150); scale(s); rotate(-.03);
    const fs = i === 1 ? 84 : 118;
    text(w, 8, 10, { font: `400 ${fs}px "Titan One"`, fill: '#f2a03d', outlineW: 18, outlineCol: INK });
    text(w, 0, 0, { font: `400 ${fs}px "Titan One"`, fill: '#fff3d6', outlineW: 18, outlineCol: INK });
    pop();
  });
  if (k >= 0) TX.push({ id: 'title', text: 'MEDITATIONS OF A TEACHER', x0: 140, y0: 440, x1: 940, y1: 900 });
}

function render(t) {
  TX = [];
  frame(t);
  screenRect('#000');
  const [, , name] = shotAt(t), tq = q(t);
  if (name === 'end') endCard(t);
  else SH[name](t, tq);
  wipe(t);
  tag(t);
  subs(t);
}

// —— sound events (mix.py / score.py) ——
function events() {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  for (const [id, t0] of Object.entries(VO)) add('vo', t0, { id });
  for (const c of CUES) add('cue', c.t0, c);
  let cur = null;
  for (const [a, b, , w] of SHOTS) { if (cur && cur.w === w && Math.abs(cur.b - a) < .01) cur.b = b; else { if (cur) add('amb', cur.a, { w: cur.w, d: +(cur.b - cur.a).toFixed(3) }); cur = { a, b, w }; } }
  add('amb', cur.a, { w: cur.w, d: +(cur.b - cur.a).toFixed(3) });
  add('creak', T.creak);
  add('buzz', T.buzz[0], { d: T.buzz[1] - T.buzz[0] }); add('stretch', T.bulge[0]);
  add('portalOpen', T.tear); add('portalHum', T.tear + .1, { d: 7.0 - T.tear - .2 }); add('glorp', T.plop); add('boing', T.plopLand, { v: .6 });
  add('blip', VO.g1 - .15, { v: .8 }); add('sting', VO.g1 + .3, { v: .5 });
  add('whooshBig', T.rush[0]);
  for (const [tc] of WIPES) add('portalWhoosh', tc - .16);
  add('thud', 7.12, { v: .8 }); add('flex', T.guruFlex); add('ding', 7.4, { v: .6 });
  add('gulp', T.kaiGulpA);
  add('thud', 10.1, { v: .8 }); add('cash', T.cash); add('blip', T.kaiBlinkB, { v: .5 });
  add('flex', 12.6, { v: .8 }); add('clang', 12.9); add('pop', 13.55); add('ding', 14.6, { v: .7 }); add('bell', 14.75);
  add('rumble', T.shake[0], { d: T.shake[1] - T.shake[0] });
  add('sputter', T.sputter, { d: T.sucked[0] - T.sputter }); add('suck', T.sucked[0]);
  add('fall', 19.45, { d: T.land - 19.45 }); add('chairLand', T.land);
  add('sip', T.mugSip[0], { d: T.mugSip[1] - T.mugSip[0] }); add('mugSet', T.mugSip[1] + .1);
  add('peek', T.peek); add('screenOff', T.screenOff);
  add('titleHit', T.end); add('pop', T.end + .25, { v: .6 }); add('pop', T.end + .5, { v: .6 }); add('chairLand', T.end + 1.0, { v: .6 });
  for (const sb of SUBS) add('sub', sb.t0, { t1: +sb.t1.toFixed(3), text: sb.text, who: sb.who });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.EV = events(); window.SUBS = SUBS;
window.TEXTS = t => TX.filter(b => b.x1 > b.x0);
for (const f of ['800 60px "Baloo 2"', '400 60px "Titan One"', '400 40px VT323']) await document.fonts.load(f);
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '8'));
window.READY = true;
