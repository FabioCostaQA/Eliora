"""Trilha synthwave / cyberpunk do vídeo, composta e sintetizada 100% em código.

Sem samples e sem bateria (pedido do Fabio): baixo, pads, arpejo e melodia são osciladores filtrados.
120 bpm = 1 tempo a cada 15 frames (30 fps), então a música bate com os cortes.
Efeitos sonoros (whoosh, impactos) ficam baixos, só para marcar as transições.

Uso: python3 scripts/trilha.py public/trilha.wav
Requer: numpy, scipy
"""
import sys
import wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
FPS = 30
TOTAL_FRAMES = 747
N = int(SR * TOTAL_FRAMES / FPS)
BEAT = 15  # frames por tempo
rng = np.random.default_rng(7)

L = np.zeros(N)
R = np.zeros(N)


def at(frame):
    return int(round(frame / FPS * SR))


def lp(x, f, order=2):
    return sosfilt(butter(order, min(f, SR / 2 - 100) / (SR / 2), "low", output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f / (SR / 2), "high", output="sos"), x)


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo / (SR / 2), hi / (SR / 2)], "band", output="sos"), x)


def sweep_lp(x, f0, f1, steps=48):
    """Passa-baixa que abre/fecha ao longo do trecho (em blocos, com crossfade curto)."""
    out = np.zeros_like(x)
    n = len(x)
    edges = np.linspace(0, n, steps + 1).astype(int)
    for i in range(steps):
        f = f0 * (f1 / f0) ** (i / max(1, steps - 1))
        a, b = edges[i], edges[i + 1]
        pad = min(2048, a)
        seg = lp(x[a - pad:b], f)[pad:]
        out[a:b] = seg
    return out


def add(sig, start, gain=1.0, pan=0.0):
    s, e = max(0, start), min(N, start + len(sig))
    if e <= s:
        return
    seg = sig[s - start:e - start] * gain
    L[s:e] += seg * np.sqrt(0.5 * (1 - pan)) * 1.414
    R[s:e] += seg * np.sqrt(0.5 * (1 + pan)) * 1.414


def saw(freq, n, phase=0.0):
    t = np.arange(n) / SR
    return 2 * ((freq * t + phase) % 1) - 1


def adsr(n, a=0.005, d=0.1, s=0.6, r=0.05):
    e = np.full(n, s)
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    na = min(na, n)
    e[:na] = np.linspace(0, 1, na)
    nd = min(nd, n - na)
    e[na:na + nd] = np.linspace(1, s, nd)
    if nr < n:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def hz(semi, base=440.0):
    return base * 2 ** (semi / 12)


# ---------------- instrumentos ----------------
def kick(g=1.0):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    f = 48 + 90 * np.exp(-t * 35)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    click = lp(rng.standard_normal(n), 3000) * np.exp(-t * 300) * 0.15
    return (body + click) * g


def snare(g=1.0):
    """Caixa com 'gated reverb' dos anos 80, sem estalo agudo."""
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.5
    noise = bp(rng.standard_normal(n), 900, 6000)
    gate = np.where(t < 0.22, np.exp(-t * 5), np.exp(-0.22 * 5) * np.exp(-(t - 0.22) * 60))
    tail = lp(noise, 4500) * gate * 0.55
    return (tone + tail) * g


def hat(g=1.0):
    n = int(0.05 * SR)
    t = np.arange(n) / SR
    return lp(hp(rng.standard_normal(n), 7000), 12000) * np.exp(-t * 90) * g


def bass_note(freq, dur):
    n = int(dur * SR)
    x = saw(freq, n) * 0.7 + saw(freq * 0.5, n) * 0.4  # sub uma oitava abaixo
    t = np.arange(n) / SR
    e = np.exp(-t * 18)  # filtro que fecha rápido: 'pluck' do baixo
    x = lp(x, 1800) * e + lp(x, 380) * (1 - e)
    return x * adsr(n, 0.003, 0.08, 0.5, 0.02)


def supersaw(freqs, dur, cutoff=1800, det=(-0.12, -0.05, 0.0, 0.06, 0.13)):
    n = int(dur * SR)
    l = np.zeros(n)
    r = np.zeros(n)
    for f in freqs:
        for i, d in enumerate(det):
            v = saw(f * (1 + d / 100 * 6), n, phase=rng.random())
            if i % 2:
                l += v
            else:
                r += v
    env = adsr(n, 0.25, 0.4, 0.85, 0.35)
    return lp(l, cutoff) * env, lp(r, cutoff) * env


def arp_note(freq, dur=0.11):
    n = int(dur * SR)
    t = np.arange(n) / SR
    sq = np.sign(np.sin(2 * np.pi * freq * t)) * 0.5 + saw(freq * 2.002, n) * 0.25
    return lp(sq, 2600) * np.exp(-t * 16)



def lead(freq, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t * 3)
    ph = 2 * np.pi * np.cumsum(freq * vib) / SR
    x = (2 * ((ph / (2 * np.pi)) % 1) - 1) * 0.6 + np.sin(ph * 2.003) * 0.2
    return lp(x, 2400) * adsr(n, 0.02, 0.2, 0.7, 0.15)


# ---------------- efeitos sutis ----------------
def whoosh(dur=0.5, rise=True):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    x = rng.standard_normal(n)
    x = sweep_lp(x, 400 if rise else 5000, 5000 if rise else 400, 24)
    return hp(x, 200) * np.sin(np.pi * t) ** 2


def sub_hit(g=1.0):
    n = int(1.4 * SR)
    t = np.arange(n) / SR
    f = 38 + 50 * np.exp(-t * 8)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.8) * g


def blip(freq=1320):
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * freq * t) * np.exp(-t * 45)


def chime(freqs):
    n = int(3.2 * SR)
    t = np.arange(n) / SR
    y = sum(np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t * 3) for f in freqs)
    return y * np.minimum(1, t / 0.004) * np.exp(-t * 1.1)


# ---------------- arranjo ----------------
# Lá menor: Am - F - C - G (i - VI - III - VII), um acorde por compasso (4 tempos)
PROG = [(-12, [0, 3, 7]), (-16, [0, 4, 7]), (-9, [0, 4, 7]), (-14, [0, 4, 7])]
BAR = BEAT * 4


def chord_at(frame):
    return PROG[int(frame // BAR) % 4]


music = {"drums": (np.zeros(N), np.zeros(N)), "bass": (np.zeros(N), np.zeros(N)),
         "pad": (np.zeros(N), np.zeros(N)), "arp": (np.zeros(N), np.zeros(N)),
         "lead": (np.zeros(N), np.zeros(N))}


def put(bus, sig, start, gain=1.0, pan=0.0):
    l, r = music[bus]
    s, e = max(0, start), min(N, start + len(sig))
    if e <= s:
        return
    seg = sig[s - start:e - start] * gain
    l[s:e] += seg * np.sqrt(1 - pan)
    r[s:e] += seg * np.sqrt(1 + pan)


def put_st(bus, sl, sr_, start, gain=1.0):
    l, r = music[bus]
    s, e = max(0, start), min(N, start + len(sl))
    if e <= s:
        return
    l[s:e] += sl[s - start:e - start] * gain
    r[s:e] += sr_[s - start:e - start] * gain


DROP = 138  # entrada da batida completa (cena dos sites)
BREAK = 552  # respiro na marca
BACK = 642  # volta na chamada final
END = TOTAL_FRAMES

# Bateria desligada: Fabio achou a batida estourada. Mude para True para voltar.
DRUMS = False
for f in (range(0, END, BEAT) if DRUMS else []):
    beat_in_bar = (f // BEAT) % 4
    if f < 66:  # gancho: só bumbo marcando, já com energia
        put("drums", kick(0.85), at(f))
    elif f < DROP:  # filme: bumbo + virada de caixa crescendo até o drop
        put("drums", kick(0.85), at(f))
        if f >= 108:
            for k in range(2):
                put("drums", snare(0.25 + 0.25 * (f - 108) / 30), at(f + k * BEAT / 2))
    elif f < BREAK or f >= BACK:
        put("drums", kick(1.0), at(f))
        if beat_in_bar in (1, 3):
            put("drums", snare(0.8), at(f))
        put("drums", hat(0.22), at(f + BEAT / 2), pan=0.25)
        put("drums", hat(0.10), at(f + BEAT / 4), pan=-0.25)
        put("drums", hat(0.10), at(f + 3 * BEAT / 4), pan=-0.25)

# Baixo pulsando em semicolcheias (assinatura do synthwave)
for i, f in enumerate(np.arange(0, END, BEAT / 4)):
    if BREAK <= f < BACK:
        continue
    root, _ = chord_at(f)
    octave = 1 if i % 2 else 0
    put("bass", bass_note(hz(root + 12 * octave, 220) / 2, 0.11), at(f), 0.3)

# Pads
for b in range(0, END, BAR):
    root, ch = chord_at(b)
    freqs = [hz(root + x, 440) for x in ch] + [hz(root + 12, 440)]
    cutoff = 1200 if b < DROP else 2200
    l, r = supersaw(freqs, BAR / FPS + 0.3, cutoff)
    put_st("pad", l, r, at(b), 0.08)

# Arpejo com eco (entra no drop)
for i, f in enumerate(np.arange(DROP, END, BEAT / 4)):
    if BREAK <= f < BACK:
        continue
    root, ch = chord_at(f)
    seq = [0, 1, 2, 3, 2, 1, 0, 2]
    deg = seq[i % 8]
    semi = root + 12 + (ch + [12])[deg]
    sig = arp_note(hz(semi, 440))
    pan = 0.4 if i % 2 else -0.4
    put("arp", sig, at(f), 0.26, pan)
    put("arp", sig, at(f + BEAT * 0.75), 0.11, -pan)  # eco pingue-pongue

# Melodia na parte dos serviços e no final
MEL = [(0, 7, 2), (2, 5, 2), (4, 3, 2), (6, 2, 2)]  # (tempo, semitom, duração em tempos)
for start in (342, 342 + 2 * BAR, BACK):
    for beat, semi, d in MEL:
        f = start + beat * BEAT
        if f >= END:
            continue
        root, _ = chord_at(f)
        put("lead", lead(hz(semi, 440), d * BEAT / FPS), at(f), 0.14, 0.1)

# Respiro na marca: acorde de sino quando o logo acende
add(chime([hz(x, 880) for x in (0, 3, 7, 12)]), at(BREAK + 44), 0.05)
l, r = supersaw([hz(x, 220) for x in (0, 3, 7, 10)], (BACK - BREAK) / FPS + 0.6, 1500)
put_st("pad", l, r, at(BREAK), 0.06)

# Sidechain: tudo que não é bateria "respira" no bumbo
side = np.ones(N)
duck = 1 - (0.55 if DRUMS else 0.12) * np.exp(-np.arange(int(0.22 * SR)) / SR * 14)
for f in range(0, END, BEAT):
    if BREAK <= f < BACK:
        continue
    s = at(f)
    e = min(N, s + len(duck))
    side[s:e] = np.minimum(side[s:e], duck[: e - s])

# Filtro abrindo no gancho e na volta do filme (efeito de "subida")
for bus in ("bass", "pad"):
    l, r = music[bus]
    for a, b, f0, f1 in ((0, DROP, 350, 6000),):
        sa, sb = at(a), at(b)
        l[sa:sb] = sweep_lp(l[sa:sb], f0, f1)
        r[sa:sb] = sweep_lp(r[sa:sb], f0, f1)

for bus, (l, r) in music.items():
    sc = 1 if bus == "drums" else side
    L[:] += l * sc
    R[:] += r * sc

# ---------------- efeitos sonoros sutis ----------------
SFX = 0.18
add(sub_hit(), 0, SFX * 1.0)  # pancada grave no frame 0
for f in (0, 6, 12, 18):
    add(blip(1320 if f < 18 else 990), at(f), SFX * 0.25)
add(whoosh(0.45), at(60), SFX * 0.5)
add(sub_hit(), at(80), SFX * 0.9)  # "FILME?"
add(whoosh(1.1, True), at(DROP) - int(1.1 * SR), SFX * 0.6)  # subida para o drop
add(sub_hit(), at(DROP), SFX * 0.8)
for i in range(5):
    add(whoosh(0.35, False), at(342 + 42 * i) - int(0.1 * SR), SFX * 0.45, pan=0.3 if i % 2 else -0.3)
add(whoosh(0.8, True), at(BACK) - int(0.8 * SR), SFX * 0.5)

# ---------------- master ----------------
mix = np.stack([L, R], 1)
mix = hp(mix.T, 28).T  # tira o subgrave inútil
fade_in = int(0.01 * SR)
mix[:fade_in] *= np.linspace(0, 1, fade_in)[:, None]
fo = int(1.5 * SR)
mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
peak = np.max(np.abs(mix))
mix = mix / peak * 0.85  # sem saturação: som limpo
out = (mix * 32767).astype(np.int16)
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(out.tobytes())
print("ok", round(N / SR, 2), "s")
