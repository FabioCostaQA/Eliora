"""Trilha sonora do vídeo, gerada 100% em código (numpy), sincronizada com os cortes.
Uso: python3 scripts/trilha.py public/trilha.wav"""
import sys, wave
import numpy as np

SR = 48000
FPS = 30
DUR = 810 / FPS
N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(11)

def at(frame): return int(frame / FPS * SR)
def env(n, a, d):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
    return e
def onepole(x, cutoff):
    # passa-baixa simples; cutoff pode ser array
    c = np.broadcast_to(np.asarray(cutoff, float), x.shape)
    a = np.exp(-2 * np.pi * c / SR)
    y = np.zeros_like(x); s = 0.0
    for i in range(len(x)):
        s = (1 - a[i]) * x[i] + a[i] * s; y[i] = s
    return y
def add(sig, start, gain=1.0, pan=0.0):
    s = max(0, start); e = min(N, start + len(sig))
    if e <= s: return
    seg = sig[s - start:e - start] * gain
    L[s:e] += seg * (1 - pan) ** 0.5 if pan > 0 else seg
    R[s:e] += seg * (1 + pan) ** 0.5 if pan < 0 else seg

def kick(g=1.0):
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7) * g
def boom():
    n = int(2.2 * SR); t = np.arange(n) / SR
    f = 32 + 90 * np.exp(-t * 6)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
    nz = onepole(rng.standard_normal(n), 900) * np.exp(-t * 5) * 1.6
    return sub + nz
def hat(g=0.18):
    n = int(0.06 * SR); x = rng.standard_normal(n)
    x = x - onepole(x, 6000)
    return x * env(n, 0.001, 0.018) * g
def tick():
    n = int(0.08 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1800 * t) * 0.5 + rng.standard_normal(n) * 0.4) * np.exp(-t * 60)
def whoosh(dur=0.55, up=True):
    n = int(dur * SR); t = np.linspace(0, 1, n)
    cut = 300 + 5000 * (t if up else 1 - t) ** 2
    x = onepole(rng.standard_normal(n), cut)
    return x * np.sin(np.pi * t) ** 2 * 2.2
def riser(dur):
    n = int(dur * SR); t = np.linspace(0, 1, n)
    x = onepole(rng.standard_normal(n), 200 + 7000 * t ** 2.2) * t ** 2 * 1.6
    f = 110 * 2 ** (t * 2)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * t ** 3 * 0.25
    return x + tone
def pluck(freq, g=0.16, d=0.22):
    n = int(0.6 * SR); t = np.arange(n) / SR
    saw = 2 * ((freq * t) % 1) - 1
    y = onepole(saw, 600 + 4000 * np.exp(-t * 14))
    return y * env(n, 0.002, d) * g
def pad(freqs, dur, g=0.06):
    n = int(dur * SR); t = np.arange(n) / SR
    y = np.zeros(n)
    for fr in freqs:
        for det in (-0.25, 0.25):
            y += 2 * ((fr * (1 + det / 100) * t) % 1) - 1
    y = onepole(y, 900)
    fade = np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.8)
    return y * fade * g
def chime(freqs, g=0.12):
    n = int(3.0 * SR); t = np.arange(n) / SR
    y = sum(np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.01 * t) for f in freqs)
    return y * env(n, 0.005, 0.9) * g

A = 55.0
def note(semi, base=220.0): return base * 2 ** (semi / 12)

# GANCHO: pancada logo no frame 0, ticks nas palavras, riser até o "FILME"
add(boom(), 0, 0.9)
for f in (0, 6, 12, 18): add(tick(), at(f), 0.5)
add(whoosh(0.35), at(24), 0.6)
for b in range(4): add(kick(0.7), at(b * 15 + 3))
add(riser(2.3), at(66 + 14) - int(2.3 * SR) + int(0.05 * SR), 0.45)
# FILME
add(whoosh(0.4), at(64), 0.7)
add(boom(), at(80), 1.0)
add(riser(1.6), at(138) - int(1.6 * SR), 0.5)
add(boom(), at(138), 0.8)

# GROOVE 120 bpm (15 frames por tempo) dos sites até o fim dos serviços
beat = 15
start = 138
end = 552
for i, f in enumerate(range(start, end, beat)):
    add(kick(0.75), at(f))
    add(hat(0.16), at(f + beat // 2), pan=0.3)
    add(hat(0.08), at(f + beat // 4), pan=-0.3)
# baixo e arpejo (Lá menor: Am - F - C - G)
prog = [(0, [0, 3, 7, 12]), (-4, [0, 4, 7, 12]), (3, [0, 4, 7, 12]), (-2, [0, 4, 7, 12])]
step = beat / 2
k = 0
f = start
while f < end:
    root, chord = prog[int((f - start) // (beat * 4)) % 4]
    bass_f = A * 2 ** (root / 12)
    if k % 2 == 0:
        n = int(0.28 * SR); t = np.arange(n) / SR
        add(np.sin(2 * np.pi * bass_f * t) * env(n, 0.005, 0.15) * 0.35, at(f))
    add(pluck(note(root + chord[k % 4], 440)), at(f), pan=(0.35 if k % 2 else -0.35))
    k += 1; f += step
for c in range(int((end - start) / (beat * 4)) + 1):
    root, chord = prog[c % 4]
    add(pad([note(root + x, 220) for x in chord[:3]], 2.1, 0.035), at(start + c * beat * 4))

# serviços: whoosh a cada troca
for i in range(1, 5): add(whoosh(0.4, up=False), at(342 + 42 * i) - int(0.12 * SR), 0.55)
add(whoosh(0.45), at(342) - int(0.2 * SR), 0.6)

# MARCA: as luzes se juntam (riser) e o logo acende (acorde de sino)
add(riser(1.5), at(552), 0.35)
add(chime([note(x, 440) for x in (0, 3, 7, 10)]), at(552 + 44), 0.9)
add(boom(), at(552 + 44), 0.5)
add(pad([note(x, 110) for x in (0, 7, 12, 15)], 8.5, 0.05), at(560))

# CHAMADA FINAL
add(whoosh(0.4), at(642) - int(0.15 * SR), 0.5)
for f in (646, 652): add(tick(), at(f), 0.45)
add(kick(0.9), at(664)); add(chime([note(x, 880) for x in (0, 7)], 0.08), at(664))
for f in range(664, 790, 30): add(kick(0.45), at(f))

mix = np.stack([L, R], 1)
# fade final e normalização
fo = int(1.2 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
mix = np.tanh(mix * 1.1)
mix = mix / np.max(np.abs(mix)) * 0.89
out = (mix * 32767).astype(np.int16)
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
print("ok", DUR, "s")
