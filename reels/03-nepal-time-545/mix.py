import json
import os
import sys
import numpy as np
import soundfile as sf
import soxr

LIB = os.environ.get("LIB", "/Users/sekharmaaram/lemo-opuscar")
sys.path.insert(0, os.path.join(LIB, "core", "audio"))
import sfx

HERE = os.path.dirname(os.path.abspath(__file__))
SR = sfx.SR  # 48000

ev_data = json.load(open(os.path.join(HERE, "events.json")))
DUR = float(ev_data["dur"])
EV = ev_data.get("ev", [])
N = int(round(DUR * SR))

# 1. Load user's voiceover.wav & resample to 48kHz
vo_raw, vo_sr = sf.read(os.path.join(HERE, "assets", "voiceover.wav"), dtype="float32")
if vo_raw.ndim > 1:
    vo_raw = vo_raw.mean(axis=1)
if vo_sr != SR:
    vo_raw = soxr.resample(vo_raw, vo_sr, SR).astype(np.float32)

vo = np.zeros(N, dtype=np.float32)
copy_n = min(len(vo_raw), N)
vo[:copy_n] = vo_raw[:copy_n]
# Cleanly end voiceover at 138.55s (before legacy brand CTA), leaving music + ding for DotWhyFolio end card
cut_a, cut_b = int(138.48 * SR), int(138.60 * SR)
if cut_b < len(vo):
    vo[cut_a:cut_b] *= np.linspace(1.0, 0.0, cut_b - cut_a, dtype=np.float32)
    vo[cut_b:] = 0.0
vo = sfx.hp(vo, 85)
vo = sfx.compress(vo, thr=0.14, ratio=2.8, att=0.008, rel=0.09)
vo = sfx.norm(vo, 0.72)

# 2. Compute smooth voice-activity ducking envelope (for music)
win = int(0.08 * SR)
rms = np.sqrt(np.convolve(vo ** 2, np.ones(win) / win, mode="same") + 1e-9)
speech_gate = np.clip((rms - 0.015) / 0.05, 0.0, 1.0)
duck = 1.0 - 0.62 * speech_gate

# 3. Synthesize subtle documentary underscore (stereo, 104 BPM, warm pulse + low pedal)
music = np.zeros((N, 2), dtype=np.float32)
tt = np.arange(N, dtype=np.float32) / SR
pedal = (
    0.55 * np.sin(2 * np.pi * 146.83 * tt)
    + 0.28 * np.sin(2 * np.pi * 293.66 * tt)
    + 0.14 * np.sin(2 * np.pi * 440.00 * tt)
)
music[:, 0] += 0.024 * pedal
music[:, 1] += 0.024 * pedal

beat_s = 60.0 / 104.0
notes = [293.66, 329.63, 440.00, 392.00, 293.66, 349.23, 440.00, 523.25]
for i in range(int(DUR / beat_s)):
    t_at = i * beat_s
    if (118.9 <= t_at <= 119.8) or (130.0 <= t_at <= 130.9):
        continue
    f0 = notes[i % len(notes)]
    d = 0.28
    nt = sfx.t_(d)
    tone = (np.sin(2 * np.pi * f0 * nt) + 0.35 * np.sin(2 * np.pi * 2 * f0 * nt)) * np.exp(-nt / 0.075)
    pan = -0.20 if (i % 2 == 0) else 0.20
    sfx.add(music, tone * 0.028, t_at, gain=1.0, pan=pan)

music[:, 0] = sfx.lp(music[:, 0], 2800) * duck
music[:, 1] = sfx.lp(music[:, 1], 2800) * duck

# 4. Procedural foley locked to window.EV
foley = np.zeros((N, 2), dtype=np.float32)
for e in EV:
    t_at = float(e["t"])
    kind = e["type"]
    if kind == "flip":
        sfx.add(foley, sfx.click(1.05, 0.18), t_at)
    elif kind == "tick":
        sfx.add(foley, sfx.click(1.45, 0.13), t_at)
    elif kind == "whoosh":
        sfx.add(foley, sfx.whoosh(0.30, 0.12), t_at)
    elif kind == "thump":
        sfx.add(foley, sfx.thump(0.16, 76), t_at)
    elif kind == "ding":
        sfx.add(foley, sfx.ding(0.08), t_at)

# 5. Sum centered mono voice + stereo underscore/foley & soft limit
mix = np.column_stack([vo, vo]).astype(np.float32) + music + foley
fade_n = int(0.6 * SR)
mix[-fade_n:, 0] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
mix[-fade_n:, 1] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
mix[:, 0] = sfx.limit(mix[:, 0], ceil=0.92)
mix[:, 1] = sfx.limit(mix[:, 1], ceil=0.92)

os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
out_wav = os.path.join(HERE, "out", "mix.wav")
sf.write(out_wav, mix, SR, subtype="PCM_16")
print("Wrote", out_wav, f"({len(mix)/SR:.2f}s)")
