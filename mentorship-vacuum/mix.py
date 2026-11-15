"""Mix: synthesized foley (events.json) + dialogue (voices/) + score (music/score.wav, ducked under dialogue) + one ambience bed per world -> mix.wav
Foley functions adapted from the Lemo-Opuscar scifi-toon demo (MIT). Usage: $LIB/.venv/bin/python mix.py (LIB set, after events.mjs, voice.py, music/score.py)"""
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.environ.get('LIB', '/root/lemo-opuscar'), 'core/audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, brown, click, clack, whoosh, pop, ding, thump, compress, limit, add
from scipy.ndimage import maximum_filter1d, uniform_filter1d
E = json.load(open(os.path.join(HERE, 'events.json'))); DUR = E['dur']; N = int(DUR * SR)
LINES = {l['id']: l for l in json.load(open(os.path.join(HERE, 'lines.json')))}
STORY = {e['name']: e for e in E['ev'] if e['type'] == 'cue'}
rng = np.random.default_rng(5)
def nz(d): return rng.standard_normal(int(round(d * SR)))
def brown_(d):
    w = np.cumsum(nz(d)); w -= np.linspace(w[0], w[-1], len(w)); return norm(hp(w, 20))
sfxb, vob, amb = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))
def sweep(f0, f1, d, curve=1.0):
    tt = t_(d); f = f0 * (f1 / f0) ** ((tt / d) ** curve); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def fade(x, a=.005, r=.02):
    n = len(x); x = x.copy(); A, R = min(n, int(a * SR)), min(n, int(r * SR)); x[:A] *= np.linspace(0, 1, A); x[n - R:] *= np.linspace(1, 0, R); return x
def bpsweep(x, f0, f1, q=.35):
    out = np.zeros_like(x); n = len(x)
    for i in range(0, n, 480):
        f = f0 * (f1 / f0) ** (i / n); s = bp(x[max(0, i - 2400):i + 480], f * (1 - q), min(f * (1 + q), 20000)); out[i:i + 480] = s[-len(out[i:i + 480]):]
    return out

# —— cartoon foley (all synthesized)——
def plip():
    d = .12; x = np.zeros(int(d * SR)); s = sweep(900, 2600, .05) * env_exp(.05, .02); x[:len(s)] += s; x += bp(nz(d), 2000, 6000) * env_exp(d, .01) * .2; return norm(x)
def squeak(): d = .09; tt = t_(d); return norm(np.sin(2 * np.pi * (2000 + 500 * np.sin(2 * np.pi * 30 * tt)) * tt) * np.sin(np.pi * tt / d))
def tic(): d = .04; return norm(np.sin(2 * np.pi * 3200 * t_(d)) * env_exp(d, .008))
def gulp(): d = .22; x = sweep(420, 110, d, .6) * env_exp(d, .07); x[:int(.01 * SR)] += bp(nz(.01), 500, 3000) * .8; return norm(lp(x, 1200))
def cloth(): d = .3; return norm(lp(nz(d), 1500) * np.sin(np.pi * t_(d) / d) ** 2)
def rclick(): x = click(.8); b = np.sin(2 * np.pi * 1320 * t_(.07)) * env_exp(.07, .03) * .5; y = np.zeros(int(.1 * SR)); y[:len(x)] += x; y[int(.02 * SR):int(.02 * SR) + len(b)] += b; return norm(y)
def portal_open():
    d = 1.5; tt = t_(d)
    boom = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-tt / .12)) / SR) * env_exp(d, .45)
    down = bpsweep(nz(d), 6000, 300, .4) * env_exp(d, .5)
    swirl = np.sin(2 * np.pi * np.cumsum(260 + 500 * (tt / d) + 120 * np.sin(2 * np.pi * 7 * tt)) / SR) * np.sin(np.pi * np.minimum(tt / d, 1)) * .35
    sp = hp(nz(d), 5000) * (rng.random(len(tt)) > .997) * 4
    return norm(boom * 1.0 + down * .7 + swirl + lp(sp, 12000) * .3)
def portal_hum(d):
    tt = t_(d); lfo = np.sin(2 * np.pi * .9 * tt)
    x = np.sin(2 * np.pi * 55 * tt + 2 * np.sin(2 * np.pi * 3 * tt)) * .6 + np.sin(2 * np.pi * 110.7 * tt) * .25 + bp(nz(d), 300, 900) * (.5 + .3 * lfo) * .5
    x += np.sin(2 * np.pi * np.cumsum(420 + 60 * lfo) / SR) * .08
    return fade(norm(x), .3, .4)
def portal_close(): d = .5; tt = t_(d); x = bpsweep(nz(d), 300, 3000, .4)[::-1] * np.linspace(0, 1, len(tt)) ** 2; x[-int(.12 * SR):] += thump(1, 60)[:int(.12 * SR)]; return norm(np.concatenate([x, thump(1, 55) * .8]))
def portal_whoosh(): d = .4; x = bpsweep(nz(d), 400, 4000, .3) * np.sin(np.pi * t_(d) / d) ** 2; return norm(x + np.sin(2 * np.pi * np.cumsum(np.linspace(200, 900, len(x))) / SR) * np.sin(np.pi * t_(d) / d) * .3)
def suck(): d = .35; x = bpsweep(nz(d), 3000, 250, .4) * np.linspace(.3, 1, int(d * SR)); return norm(np.concatenate([x, pop(.8)[:int(.12 * SR)] * .6]))
def whoosh_big(): return whoosh(.45)
def boing(): d = .7; tt = t_(d); f = 180 * (1 + .35 * np.sin(2 * np.pi * 16 * tt) * np.exp(-tt / .25)) * (1 + .6 * np.exp(-tt / .04)); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .22))
def thud(): return norm(thump(1, 70) + np.pad(lp(nz(.15), 1200) * env_exp(.15, .03), (0, int(.2 * SR))))
def bubble(f0=300, f1=900, d=.07): return sweep(f0, f1, d, .8) * np.sin(np.pi * t_(d) / d)
def gurgle():
    out = np.zeros(int(.8 * SR))
    for k in range(9): b = bubble(150 + rng.random() * 200, 400 + rng.random() * 400, .05 + rng.random() * .05); s = int(rng.random() * .7 * SR); out[s:s + len(b)] += b[:len(out) - s]
    return norm(lp(out, 2000))
def glorp():
    d = .5; tt = t_(d); f = 260 + 500 * np.sin(np.pi * tt / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + .6 * np.sin(2 * np.pi * 28 * tt)) * np.sin(np.pi * tt / d)
    return norm(lp(x, 1800) + gurgle()[:len(x)] * .5)
def slide(): d = .45; tt = t_(d); return norm(bp(nz(d), 500, 2500) * (.6 + .4 * np.sin(2 * np.pi * 22 * tt)) * np.sin(np.pi * tt / d))
def squish(): d = .18; return norm(bpsweep(nz(d), 600, 2500, .5) * env_exp(d, .05))
def wetblink(): d = .09; x = bp(nz(d), 700, 3000) * env_exp(d, .015); x[:int(.03 * SR)] += bubble(500, 1500, .03) * .6; return norm(x)
def slurp(d): tt = t_(d); am = (rng.random(len(tt)) > .9992).astype(float); am = uniform_filter1d(maximum_filter1d(am, int(.015 * SR)), int(.01 * SR)); return fade(norm(bp(nz(d), 900, 3200) * (.25 + am * 2) * np.sin(np.pi * tt / d) ** .5), .02, .05)
def page(): d = .22; tt = t_(d); return norm(hp(nz(d), 2500) * (rng.random(len(tt)) > .6) * np.sin(np.pi * tt / d))
def lick(): d = .3; return norm(bpsweep(nz(d), 1200, 400, .5) * np.sin(np.pi * t_(d) / d))
def chomp(): x = np.zeros(int(.3 * SR)); a = clack(1.4); b = clack(1.2); x[:len(a)] += a; x[int(.07 * SR):int(.07 * SR) + len(b)] += b; x[:int(.15 * SR)] += lp(nz(.15), 3000) * env_exp(.15, .03) * .5; return norm(x)
def coo():
    d = .75; tt = t_(d); f = 330 + 90 * np.sin(np.pi * np.minimum(tt / .5, 1)) - 60 * (tt > .5)
    return norm(lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + .4 * np.sin(2 * np.pi * 24 * tt)) * np.sin(np.pi * tt / d), 1200))
def swish(): d = .2; return norm(bp(nz(d), 1500, 6000) * np.sin(np.pi * t_(d) / d) ** 2)
def shopbell(): a = ding(1); y = np.zeros(len(a) + int(.14 * SR)); y[:len(a)] += a; y[int(.14 * SR):] += ding(.7); return norm(y)
def cupset(): return norm(thump(.8, 140)[:int(.15 * SR)] + np.pad(click(.6), (0, int(.15 * SR) - len(click(.6)))))
def bloop(): return norm(bubble(280, 950, .08))
def blip(): d = .05; return norm(np.sin(2 * np.pi * 1700 * t_(d)) * np.sin(np.pi * t_(d) / d))
def wheee(d):
    tt = t_(d); f = 900 + 700 * np.sin(np.pi * tt / d) + 50 * np.sin(2 * np.pi * 9 * tt)
    return fade(norm(np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * tt / d) ** .3, .02, .08)
def gulp_portal(): return norm(np.concatenate([gulp(), pop(.7)[:int(.1 * SR)]]))
def slam():
    d = 1.0; tt = t_(d)
    boom = np.sin(2 * np.pi * np.cumsum(40 + 90 * np.exp(-tt / .05)) / SR) * env_exp(d, .3)
    crack = bp(nz(d), 1000, 7000) * env_exp(d, .05)
    splat = lp(nz(d), 1500) * env_exp(d, .12) * (1 + .5 * np.sin(2 * np.pi * 30 * tt))
    return norm(boom + crack * .6 + splat * .5)

# —— this film's foley ——
def buzz(d): tt = t_(d); x = np.sign(np.sin(2 * np.pi * 150 * tt)) * (np.sin(2 * np.pi * 9 * tt) > -.2); return fade(norm(lp(x, 1800)), .005, .02)
def stretch(): d = .3; tt = t_(d); return norm(np.sin(2 * np.pi * np.cumsum(300 + 600 * tt / d) / SR) * (1 + .5 * np.sin(2 * np.pi * 30 * tt)) * np.sin(np.pi * tt / d))
def sting(): d = .35; tt = t_(d); f = 520 - 140 * (tt > .15); x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5 + np.sin(4 * np.pi * np.cumsum(f) / SR) * .3; return norm(bp(x, 300, 3000) * np.sin(np.pi * tt / d) ** .5)
def flex(): d = .35; tt = t_(d); return norm(np.sin(2 * np.pi * (1800 + 900 * np.sin(2 * np.pi * 20 * tt)) * tt) * np.sin(np.pi * tt / d) * .6 + lp(nz(d), 900) * env_exp(d, .05) * .5)
def cash(): a = ding(1); b = np.zeros(int(.5 * SR)); c = clack(.9); b[:len(c)] += c; b[int(.08 * SR):int(.08 * SR) + len(a)] += a[:len(b) - int(.08 * SR)]; return norm(b)
def clang(): d = .8; tt = t_(d); return norm(sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt / tau) for f, tau in [(520, .3), (1340, .15), (2710, .08)]) + hp(nz(d), 2000) * env_exp(d, .01))
def bell(): d = .45; tt = t_(d); return norm((np.sin(2 * np.pi * 1320 * tt) + .5 * np.sin(2 * np.pi * 1980 * tt)) * env_exp(d, .12))
def rumble_(d): return fade(norm(lp(brown_(d), 120)), .02, .1)
def sputter(d):
    tt = t_(d); x = portal_hum(d) * (np.sin(2 * np.pi * 7 * tt) > 0) ; return fade(norm(x + bp(nz(d), 200, 1200) * (rng.random(len(tt)) > .9) * .5), .01, .05)
def fall(d): tt = t_(d); return fade(norm(np.sin(2 * np.pi * np.cumsum(1400 - 1000 * tt / d) / SR) * .4 + whoosh(d) * .6), .01, .05)
def chair_land(): return norm(thud() + np.pad(creak(), (0, max(0, len(thud()) - len(creak()))))[:len(thud())] * .4)
def sip(d): return slurp(d)
def mug_set(): return norm(thump(.6, 160)[:int(.12 * SR)] + np.pad(click(.5), (0, int(.12 * SR) - len(click(.5)))))
def peek(): return norm(bubble(500, 1200, .1))
def screen_off(): x = np.zeros(int(.25 * SR)); c = click(1.1); x[:len(c)] += c; s = np.sin(2 * np.pi * np.cumsum(np.linspace(900, 80, int(.2 * SR))) / SR) * np.linspace(1, 0, int(.2 * SR)); x[int(.03 * SR):int(.03 * SR) + len(s)] += s * .5; return norm(x)
def title_hit(): return slam() * .7
from sfx import creak

FX = {'creak': (creak, .25), 'stretch': (stretch, .3), 'portalOpen': (portal_open, .7), 'glorp': (glorp, .5), 'boing': (boing, .4), 'blip': (blip, .3),
      'sting': (sting, .25), 'whooshBig': (whoosh_big, .45), 'portalWhoosh': (portal_whoosh, .45), 'thud': (thud, .5), 'flex': (flex, .3), 'ding': (lambda: ding(1), .25),
      'gulp': (gulp, .5), 'cash': (cash, .35), 'clang': (clang, .3), 'pop': (lambda: pop(1), .35), 'bell': (bell, .25), 'suck': (suck, .45), 'chairLand': (chair_land, .5),
      'mugSet': (mug_set, .35), 'peek': (peek, .4), 'screenOff': (screen_off, .45), 'titleHit': (title_hit, .55)}
for e in E['ev']:
    ty, t, v = e['type'], e['t'], e.get('v', 1.0)
    if ty in FX: f, gdb = FX[ty]; add(sfxb, f() * v, t, gdb, float(rng.uniform(-.2, .2)))
    elif ty == 'portalHum': add(sfxb, portal_hum(e['d']) * v, t, .16)
    elif ty == 'buzz': add(sfxb, buzz(e['d']) * v, t, .35)
    elif ty == 'rumble': add(sfxb, rumble_(e['d']) * v, t, .5)
    elif ty == 'sputter': add(sfxb, sputter(e['d']) * v, t, .3)
    elif ty == 'fall': add(sfxb, fall(e['d']) * v, t, .35)
    elif ty == 'sip': add(sfxb, sip(e['d']) * v, t, .3)

# —— ambience: one bed per world ——
def hum(d, f=120, a=.012):
    tt = t_(d); return (np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 2 * tt) + .25 * np.sin(2 * np.pi * f * 3 * tt)) * a
def ticks(d, gain=.06):
    x = np.zeros(int(d * SR))
    for k in range(int(d)):
        s = int(k * SR); tk = hp(nz(.025), 2500) * env_exp(.025, .003) * gain; x[s:s + len(tk)] += tk[:len(x) - s]
    return x
def amb_room(d): return hum(d, 60, .008) + lp(brown_(d), 250) * .03 + ticks(d, .05)
def amb_yacht(d):
    x = lp(brown_(d), 600) * .05
    for k in range(int(d * 1.2)): c = coo()[:int(.3 * SR)] * .03; s = int(rng.random() * (d - .4) * SR); x[s:s + len(c)] += c
    return x
def amb_chart(d):
    x = lp(brown_(d), 400) * .02
    for k in range(int(d * 6)): b = blip() * .03; s = int(rng.random() * (d - .1) * SR); x[s:s + len(b)] += b
    return x
def amb_feed(d):
    x = lp(brown_(d), 500) * .03
    for k in range(int(d * 3)): b = bell()[:int(.2 * SR)] * .025; s = int(rng.random() * (d - .25) * SR); x[s:s + len(b)] += b
    return x
def amb_class(d): return hum(d, 120, .01) + lp(brown_(d), 300) * .02 + ticks(d, .045)
for e in E['ev']:
    if e['type'] != 'amb': continue
    t, d, w = e['t'], e['d'], e['w']
    if w == 'room': add(amb, fade(amb_room(d), .05, .05), t, 1.0)
    elif w == 'yacht': add(amb, fade(amb_yacht(d), .03, .05), t, 1.0)
    elif w == 'chart': add(amb, fade(amb_chart(d), .03, .05), t, 1.0)
    elif w in ('gym', 'studio'): add(amb, fade(amb_feed(d), .02, .02), t, .8)
    elif w == 'subs':   # the feed noise stops dead with the music; only a hum is left in the dead air
        cut = STORY['panic']['t1']; add(amb, fade(amb_feed(cut - t), .02, .01), t, .8); add(amb, fade(hum(t + d - cut, 60, .01), .01, .05), cut, 1.0)
    elif w == 'class':   # J-cut: the classroom hum and clock arrive under the dead air, before the cut
        add(amb, fade(amb_class(d + .5), .3, .1), t - .5, 1.0)

# —— dialogue ——
PAN = {'KAI': -.1, 'GLITCH': .12, 'OKAFOR': .1}
for e in E['ev']:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(HERE, 'voices', e['id'] + '.wav'))
    y = compress(y / np.abs(y).max(), .28, 3.2)
    y = y / (np.sqrt((y ** 2).mean()) + 1e-9) * .12
    who = LINES[e['id']]['who']
    add(vob, y, e['t'], 1.0, PAN.get(who, .05))
from scipy.signal import fftconvolve
er = np.zeros(int(.09 * SR)); er[0] = 1
for dly, gdb in [(.011, .25), (.019, .18), (.031, .12), (.047, .08), (.067, .05)]: er[int(dly * SR)] += gdb
vob = np.stack([fftconvolve(vob[:, c], er)[:N] for c in range(2)], 1)

# —— score + ducking (~ -7 dB under dialogue) ——
mus, _ = sf.read(os.path.join(HERE, 'music', 'score.wav'))
mus = mus[:N] if len(mus) >= N else np.pad(mus, ((0, N - len(mus)), (0, 0)))
act = (np.abs(vob).max(1) > .01).astype(float)
duck = 1 - .55 * np.clip(uniform_filter1d(maximum_filter1d(act, int(.3 * SR)), int(.15 * SR)), 0, 1)
mix = mus * .42 * duck[:, None] + sfxb * .8 + vob * 1.0 + amb * .9
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
sf.write(os.path.join(HERE, 'mix.wav'), mix.astype(np.float32), SR)
def rms_db(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('mix peak %.3f  rms %.1f dB | voice %.1f  music %.1f  sfx %.1f  amb %.1f' % (np.abs(mix).max(), rms_db(mix), rms_db(vob), rms_db(mus * .42 * duck[:, None]), rms_db(sfxb * .8), rms_db(amb)))
