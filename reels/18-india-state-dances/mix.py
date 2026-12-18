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

# Beat-synced Indian folk-fusion instrumental score (2.55s per state = 4 beats @ 94.118 BPM, 16th-note = 0.159375s)
BEAT = 2.55 / 4.0  # 0.6375s
EIGHTH = BEAT / 2.0
SIXTEENTH = BEAT / 4.0

music = np.zeros((N, 2), dtype=np.float32)
tt = np.arange(N, dtype=np.float32) / SR

# 1. Warm Tanpura-style drone (Sa=D2 73.42, Pa=A2 110.0, Sa=D3 146.83) with gentle breathing
drone_env = 0.65 + 0.35 * np.sin(2 * np.pi * 0.22 * tt)
drone = (
    0.50 * np.sin(2 * np.pi * 73.42 * tt)
    + 0.35 * np.sin(2 * np.pi * 110.00 * tt)
    + 0.25 * np.sin(2 * np.pi * 146.83 * tt)
    + 0.12 * np.sin(2 * np.pi * 220.00 * tt)
) * drone_env
music[:, 0] += 0.045 * drone
music[:, 1] += 0.045 * drone

# 2. Punchy Dhol / Tabla groove across all 80s
rng = np.random.default_rng(42)

def dhol_bass(freq=68.0, dur=0.22):
    t = sfx.t_(dur)
    pitch = freq * (1.0 + 0.95 * np.exp(-t / 0.018))
    phase = 2.0 * np.pi * np.cumsum(pitch) / SR
    body = np.sin(phase) * np.exp(-t / 0.085)
    snap = sfx.lp(rng.standard_normal(len(t)), 900) * np.exp(-t / 0.012) * 0.35
    return sfx.norm(body + snap, 1.0).astype(np.float32)

def tabla_na(freq=340.0, dur=0.14):
    t = sfx.t_(dur)
    tone = (
        0.7 * np.sin(2 * np.pi * freq * t)
        + 0.4 * np.sin(2 * np.pi * freq * 1.52 * t)
        + 0.2 * np.sin(2 * np.pi * freq * 2.03 * t)
    ) * np.exp(-t / 0.036)
    slap = sfx.bp(rng.standard_normal(len(t)), 1400, 4800) * np.exp(-t / 0.009) * 0.35
    return sfx.norm(tone + slap, 1.0).astype(np.float32)

def ghungroo_shake(dur=0.07):
    t = sfx.t_(dur)
    bells = sum(np.sin(2 * np.pi * f * t) for f in (4800, 6200, 7900, 9600)) * 0.15
    noise = sfx.hp(rng.standard_normal(len(t)), 5200) * 0.65
    return sfx.norm((bells + noise) * np.exp(-t / 0.016), 1.0).astype(np.float32)

def plucked_sitar(freq, dur=0.45):
    t = sfx.t_(dur)
    # Rich harmonic pluck with bright transient and resonant decay
    sig = (
        1.00 * np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.24)
        + 0.55 * np.sin(2 * np.pi * 2 * freq * t + 0.3) * np.exp(-t / 0.16)
        + 0.32 * np.sin(2 * np.pi * 3 * freq * t + 0.6) * np.exp(-t / 0.11)
        + 0.18 * np.sin(2 * np.pi * 4 * freq * t + 0.9) * np.exp(-t / 0.07)
        + 0.10 * np.sin(2 * np.pi * 5 * freq * t) * np.exp(-t / 0.04)
    )
    attack = 1.0 - np.exp(-t / 0.004)
    return sfx.norm(sig * attack, 1.0).astype(np.float32)

kick_samp = dhol_bass(66.0, 0.24)
baya_samp = dhol_bass(92.0, 0.18)
na_samp = tabla_na(350.0, 0.14)
tin_samp = tabla_na(440.0, 0.14)
shaker_samp = ghungroo_shake(0.07)

# Raga Bhupali / Desh-inspired joyful motifs (D4, E4, F#4, A4, B4, D5, E5, F#5)
MOTIFS = [
    [293.66, 329.63, 369.99, 440.00, 493.88, 587.33, 493.88, 440.00],
    [440.00, 493.88, 587.33, 659.25, 587.33, 493.88, 440.00, 369.99],
    [369.99, 440.00, 493.88, 440.00, 369.99, 329.63, 293.66, 329.63],
    [587.33, 493.88, 440.00, 493.88, 587.33, 659.25, 739.99, 587.33],
]

# Intro build (0.0 -> 3.5s)
for k in range(10):
    t_at = 0.35 * k
    sfx.add(music, shaker_samp, t_at, gain=0.05 + 0.01 * k, pan=(k % 2 - 0.5) * 0.4)
sfx.add(music, sfx.whoosh(0.45, 0.25), 3.05, gain=0.45, pan=0.0)

# Main groove (3.5s -> 74.9s, 28 bars of 4 beats = 112 beats)
num_bars = 28
for bar in range(num_bars):
    bar_t = 3.50 + bar * (4 * BEAT)
    motif = MOTIFS[bar % len(MOTIFS)]
    # 4 beats per state
    for b in range(4):
        bt = bar_t + b * BEAT
        if b in (0, 2):
            sfx.add(music, kick_samp, bt, gain=0.34 if b == 0 else 0.26, pan=0.0)
        if b == 1 or b == 3:
            sfx.add(music, na_samp, bt, gain=0.22, pan=-0.18 if b == 1 else 0.18)
        # Syncopated baya bounce on "2-and" and "4-and"
        if b in (1, 3):
            sfx.add(music, baya_samp, bt + EIGHTH, gain=0.17, pan=0.05)
        # Ghungroo / shaker eighth notes
        sfx.add(music, shaker_samp, bt, gain=0.07, pan=-0.25)
        sfx.add(music, shaker_samp, bt + EIGHTH, gain=0.10, pan=0.25)
        # Sitar / folk melodic notes (8 eighth-notes per bar)
        n1 = plucked_sitar(motif[b * 2], 0.42)
        n2 = plucked_sitar(motif[b * 2 + 1], 0.34)
        sfx.add(music, n1, bt, gain=0.16, pan=-0.15 if (b % 2 == 0) else 0.15)
        if b != 3 or (bar % 2 == 0):
            sfx.add(music, n2, bt + EIGHTH, gain=0.12, pan=0.20 if (b % 2 == 0) else -0.20)
    # Subtle warm bass note on beat 1 of every bar
    bass_f = 73.42 if bar % 4 in (0, 2) else (110.00 if bar % 4 == 1 else 98.00)
    bass_t = sfx.t_(1.2)
    bass_sig = np.sin(2 * np.pi * bass_f * bass_t) * np.exp(-bass_t / 0.45) * (1 - np.exp(-bass_t / 0.01))
    sfx.add(music, bass_sig.astype(np.float32), bar_t, gain=0.24, pan=0.0)

# Finale (74.9s -> 80.0s): celebratory resolve
for k in range(4):
    ft = 74.90 + k * BEAT
    sfx.add(music, kick_samp, ft, gain=0.28 * (1 - 0.15 * k), pan=0.0)
    sfx.add(music, plucked_sitar([587.33, 440.00, 369.99, 293.66][k], 0.8), ft, gain=0.18, pan=0.0)
sfx.add(music, sfx.ding(0.25), 74.90, gain=0.28, pan=0.0)

# 3. Procedural transition foley locked to window.EV
foley = np.zeros((N, 2), dtype=np.float32)
for e in EV:
    t_at = float(e["t"])
    kind = e["type"]
    if kind == "whoosh":
        sfx.add(foley, sfx.whoosh(0.26, 0.16), t_at, gain=0.65, pan=0.0)
    elif kind == "thump":
        sfx.add(foley, sfx.thump(0.22, 74), t_at, gain=0.70, pan=0.0)
    elif kind == "pop":
        sfx.add(foley, sfx.pop(0.14), t_at, gain=0.55, pan=0.1)
    elif kind == "ding":
        sfx.add(foley, sfx.ding(0.10), t_at, gain=0.45, pan=0.0)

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
