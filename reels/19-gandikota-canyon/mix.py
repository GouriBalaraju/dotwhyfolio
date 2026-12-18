import json
import os
import sys
import numpy as np
import soundfile as sf

LIB = os.environ.get("LIB", r"C:\Users\Shaik Abdul\Downloads\dotwhyfolio\dotwhyfolio\lemo-opuscar")
sys.path.insert(0, os.path.join(LIB, "core", "audio"))
import sfx

HERE = os.path.dirname(os.path.abspath(__file__))
SR = sfx.SR  # 48000

ev_data = json.load(open(os.path.join(HERE, "events.json")))
DUR = float(ev_data["dur"])
EV = ev_data.get("ev", [])
N = int(round(DUR * SR))

music = np.zeros((N, 2), dtype=np.float32)
tt = np.arange(N, dtype=np.float32) / SR

# 1. Warm atmospheric canyon drone + gentle breeze texture (D2 + A2 + D3 + subtle filtered wind)
swell = 0.55 + 0.45 * np.sin(2 * np.pi * 0.08 * tt - 0.6)
pad = (
    0.45 * np.sin(2 * np.pi * 73.42 * tt)
    + 0.35 * np.sin(2 * np.pi * 110.00 * tt)
    + 0.25 * np.sin(2 * np.pi * 146.83 * tt)
    + 0.14 * np.sin(2 * np.pi * 220.00 * tt)
    + 0.08 * np.sin(2 * np.pi * 293.66 * tt)
) * swell
music[:, 0] += 0.065 * pad
music[:, 1] += 0.065 * pad

rng = np.random.default_rng(1123)
wind = sfx.bp(rng.standard_normal(N), 240, 820, o=2) * (0.012 + 0.010 * np.sin(2 * np.pi * 0.13 * tt))
music[:, 0] += wind.astype(np.float32)
music[:, 1] += (wind * 0.92).astype(np.float32)

# 2. Cinematic plucked harp/santoor arpeggios + deep pulse at 75 BPM (0.80s beat)
BEAT = 0.80
NOTES = [293.66, 369.99, 440.00, 587.33, 659.25, 587.33, 440.00, 329.63]

def santoor_note(freq, dur=1.1):
    t = sfx.t_(dur)
    sig = (
        1.0 * np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.42)
        + 0.45 * np.sin(2 * np.pi * 2 * freq * t) * np.exp(-t / 0.24)
        + 0.20 * np.sin(2 * np.pi * 3 * freq * t) * np.exp(-t / 0.14)
    ) * (1.0 - np.exp(-t / 0.005))
    return sfx.norm(sig, 1.0).astype(np.float32)

for i in range(int(DUR / (BEAT * 0.5))):
    t_at = i * (BEAT * 0.5)
    f = NOTES[i % len(NOTES)]
    if i % 8 == 0:
        sfx.add(music, sfx.thump(0.32, 62), t_at, gain=0.22, pan=0.0)
    if i % 4 == 2:
        sfx.add(music, sfx.thump(0.18, 76), t_at, gain=0.14, pan=0.0)
    pan = -0.35 + 0.70 * ((i % 5) / 4.0)
    sfx.add(music, santoor_note(f, 0.95), t_at, gain=0.13 if (i % 2 == 0) else 0.09, pan=pan)

# 3. Shot transition foley locked to window.EV
foley = np.zeros((N, 2), dtype=np.float32)
for e in EV:
    t_at = float(e["t"])
    kind = e["type"]
    if kind == "whoosh":
        sfx.add(foley, sfx.whoosh(0.38, 0.18), t_at, gain=0.55, pan=0.0)
    elif kind == "thump":
        sfx.add(foley, sfx.thump(0.28, 66), t_at, gain=0.65, pan=0.0)
    elif kind == "ding":
        sfx.add(foley, sfx.ding(0.18), t_at, gain=0.40, pan=0.0)
    elif kind == "swell":
        sfx.add(foley, sfx.rumble(1.6, 0.18), t_at, gain=0.45, pan=0.0)

mix = music + foley
fade_n = int(1.0 * SR)
mix[-fade_n:, 0] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
mix[-fade_n:, 1] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
mix[:, 0] = sfx.limit(mix[:, 0], ceil=0.92)
mix[:, 1] = sfx.limit(mix[:, 1], ceil=0.92)

os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
out_wav = os.path.join(HERE, "out", "mix.wav")
sf.write(out_wav, mix, SR, subtype="PCM_16")
print("Wrote", out_wav, f"({len(mix)/SR:.2f}s)")
