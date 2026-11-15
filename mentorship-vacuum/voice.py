"""Voice post-processing: out/raw/<id>.wav (core/tts/tts.py, 24 kHz) -> voices/<id>.wav (48 kHz, per-character colour)
+ voices/dur.json + voices/lips.json (mouth openness o and brightness b at 24 Hz, for lip sync).
GLITCH: deadpan gravel (saturation + 180 Hz bump). KAI: presence boost. Feed mentors: hard, "podcast mic" compression + mid push.
OKAFOR: warm low-mid, untouched highs. Usage: python voice.py"""
import json, os, numpy as np, soundfile as sf
from scipy.signal import resample_poly, lfilter, stft
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
L = json.load(open(os.path.join(HERE, 'lines.json')))
os.makedirs(os.path.join(HERE, 'voices'), exist_ok=True)
def peq(x, f, gain_db, q=1.0):
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q)
    b = [1 + al * A, -2 * np.cos(w), 1 - al * A]; a = [1 + al / A, -2 * np.cos(w), 1 - al / A]
    return lfilter(np.array(b) / a[0], np.array(a) / a[0], x)
MENTORS = {'GURU', 'WOLF', 'FLEX', 'PODCAST', 'THUMB'}
dur, lips = {}, {}
for l in L:
    y, sr = sf.read(os.path.join(HERE, 'out/raw', l['id'] + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    y = resample_poly(y, SR, sr)
    y = y / (np.abs(y).max() + 1e-9) * .9
    w = l['who']
    if w == 'GLITCH':
        sat = np.tanh(y * 2.6) / np.tanh(2.6); y = .7 * y + .3 * sat; y = peq(y, 180, 3, .8); y = peq(y, 2800, -1.5)
    elif w == 'KAI':
        y = peq(y, 3200, 2.5, .9)
    elif w in MENTORS:
        y = np.tanh(y * 3) / np.tanh(3); y = peq(y, 1500, 3, .7); y = peq(y, 120, 2, .7)
    elif w == 'OKAFOR':
        y = peq(y, 250, 2, .7)
    y = y / (np.abs(y).max() + 1e-9) * .9
    sf.write(os.path.join(HERE, 'voices', l['id'] + '.wav'), y.astype(np.float32), SR)
    dur[l['id']] = round(len(y) / SR, 3)
    hop = SR // 24
    f, _, Z = stft(y, SR, nperseg=2400, noverlap=2400 - hop, nfft=4096, boundary='even', padded=True)
    S = np.abs(Z); rms = np.sqrt((S ** 2).mean(0)); p = np.percentile(rms, 95) + 1e-9
    cen = (S * f[:, None]).sum(0) / (S.sum(0) + 1e-9)
    o = [round(float(np.clip((r / p - .1) / .8, 0, 1)), 2) for r in rms]
    b = [round(float(np.clip((c - 1200) / 2600, 0, 1)), 2) for c in cen]
    lips[l['id']] = {'o': o, 'b': b}
    print(l['id'], dur[l['id']])
json.dump(dur, open(os.path.join(HERE, 'voices/dur.json'), 'w'), indent=0)
json.dump(lips, open(os.path.join(HERE, 'voices/lips.json'), 'w'))
