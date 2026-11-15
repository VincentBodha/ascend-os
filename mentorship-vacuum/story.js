// story.js — the single timeline: picture, subtitles, foley and music cues all read these numbers
export const DUR = 31.2;
export const ANIM_FPS = 12;
export const q = t => Math.floor(t * ANIM_FPS + 1e-6) / ANIM_FPS;
export const BEAT = .5;   // 120 bpm; each music cue's first beat is its cut

// Dialogue start times (text, speaker and voice come from lines.json)
export const VO = { k1: .25, g1: 5.75, m1: 7.25, m2: 10.15, m3: 12.6, m4: 13.53, m5: 14.55, k2: 15.65, o1: 20.4, g2: 24.8 };

// Shots [start, end, name, world]
export const SHOTS = [
  [0, 3.5, 'chairs', 'room'],
  [3.5, 5.5, 'phone', 'room'],
  [5.5, 7.0, 'duo', 'room'],
  [7.0, 9.0, 'guru', 'yacht'],
  [9.0, 10.0, 'kaiA', 'yacht'],
  [10.0, 12.5, 'wolf', 'chart'],
  [12.5, 13.5, 'flex', 'gym'],
  [13.5, 14.5, 'pod', 'studio'],
  [14.5, 15.5, 'thumb', 'subs'],
  [15.5, 19.4, 'panic', 'subs'],
  [19.4, 24.6, 'class', 'class'],
  [24.6, 27.2, 'button', 'class'],
  [27.2, DUR, 'end', 'end'],
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];

// Portal swirl wipes: [time the vortex covers the frame, half-width]
export const WIPES = [[7.0, .2], [10.0, .18], [12.5, .14], [13.5, .12], [14.5, .12], [19.4, .2]];

// World readout (top-left terminal tag): [start, end, code, description, bg, fg]
export const TAGS = [
  [7.05, 9.98, 'FEED 1', 'YACHT MINDSET', '#ff3d8b', '#fff'],
  [10.05, 12.48, 'FEED 2', 'GET RICH', '#5b2bd9', '#d7ff3a'],
  [12.55, 13.47, 'FEED 3', 'GRINDSET', '#e8452c', '#fff'],
  [13.55, 14.47, 'FEED 4', 'ALPHA PODCAST', '#14213d', '#ffd23f'],
  [14.55, 15.47, 'FEED 5', 'SMASH THAT BUTTON', '#ffffff', '#e01e37'],
  [19.9, 24.5, 'OFFLINE', 'ROOM 2.14 · AFTER SCHOOL', '#a88a62', '#fff'],
];

// Key moments
export const T = {
  creak: 1.9, kaiLook: 2.3,
  buzz: [3.6, 3.85], bulge: [3.8, 4.0], tear: 4.0, plop: 4.6, plopLand: 4.95,
  rush: [6.7, 7.0],
  guruFlex: 7.2, kaiGulpA: 9.35,
  cash: 10.9, kaiBlinkB: 11.9,
  stings: [12.5, 13.5, 14.5],
  shake: [16.3, 16.75], musicCut: 17.05,
  sputter: 18.6, sucked: [19.0, 19.4],
  land: 19.75, mugSip: [23.4, 23.9], kaiSoft: 22.9,
  peek: 24.75, screenOff: 27.0,
  end: 27.2,
};

// Music cues for music/score.py: t0 is the cue's first beat
export const CUES = [
  { name: 'riser', t0: 3.5, t1: 4.0 },
  { name: 'theme', t0: 4.0, t1: 7.0 },
  { name: 'surf', t0: 7.0, t1: 10.0 },
  { name: 'money', t0: 10.0, t1: 12.5 },
  { name: 'mg', t0: 12.5, t1: 15.5, hits: [12.5, 13.5, 14.5] },
  { name: 'panic', t0: 15.5, t1: 17.05 },
  { name: 'bossa', t0: 20.0, t1: 27.0 },
  { name: 'finale', t0: 27.2, t1: DUR },
];
