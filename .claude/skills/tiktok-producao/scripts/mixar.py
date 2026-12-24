#!/usr/bin/env python3
"""Cria a trilha original e os efeitos, mistura com a voz e entrega audio/final.wav em -14 LUFS.

uso: mixar.py PASTA_DO_VIDEO

Lê PASTA/som.json:
{"clima": "tensao|curioso|leve|epico", "bpm": 96, "tom": 57, "volume_trilha": 0.5,
 "silencios": [[12.1, 12.6]],
 "efeitos": [{"t": 0.0, "tipo": "impacto|virada|pop|tique|subida|brilho", "volume": 0.8}]}
Tudo é sintetizado aqui, então não há direito autoral de terceiros.
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 48000; pasta = Path(sys.argv[1]); som = json.loads((pasta / "som.json").read_text())
tempo = json.loads((pasta / "tempo.json").read_text()); N = int(tempo["duracao"] * SR) + SR // 4
rng = np.random.default_rng(7); T = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def por(dest, x, t, v=1.0):
    i = int(t * SR)
    if i < 0 or i >= len(dest): return
    k = min(len(x), len(dest) - i); dest[i:i + k] += x[:k] * v

def grave(x, corte):  # passa-baixa
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / np.sqrt(1 + (f / corte) ** 6), len(x))
def agudo(x, corte): return x - grave(x, corte)

def nota(m, d, brilho=3, ataque=0.005, queda=6.0):
    t = T(d); x = sum(np.sin(2 * np.pi * hz(m) * k * t) / k ** 1.7 * np.exp(-t * queda * (0.6 + 0.4 * k)) for k in range(1, brilho + 1))
    return x * np.minimum(1, t / ataque)
def almofada(m, d):
    t = T(d); x = sum(np.sin(2 * np.pi * hz(m) * (1 + e) * t + p) for e, p in ((-.0025, 0), (0, 1), (.003, 2)))
    x = x + .3 * np.sin(2 * np.pi * hz(m + 12) * t); e = np.minimum(1, np.minimum(t / .35, (d - t) / .35)); return x * np.clip(e, 0, 1) / 3
def bumbo(v=1): t = T(.32); return np.sin(2 * np.pi * (46 * t + 26 * (1 - np.exp(-t * 32)) / 8)) * np.exp(-t * 11) * v
def chimbal(): t = T(.06); return agudo(rng.standard_normal(len(t)), 7000) * np.exp(-t * 75) * .3
def palma(): t = T(.18); x = rng.standard_normal(len(t)); return agudo(grave(x, 5200), 900) * np.exp(-t * 24) * .55

CLIMAS = {  # acordes (semitons do tom), densidade do arpejo, bateria
 "tensao":  ([[0, 3, 7], [-4, 0, 3], [-7, -4, 0], [-5, -1, 2]], 2, "meia"),
 "curioso": ([[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 5]], 4, "leve"),
 "leve":    ([[0, 4, 7], [-5, -1, 2], [-3, 0, 4], [-7, -3, 0]], 4, "cheia"),
 "epico":   ([[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], 2, "cheia")}
acordes, dens, bat = CLIMAS[som.get("clima", "curioso")]
bpm, tom = som.get("bpm", 96), som.get("tom", 57); b = 60 / bpm
tr = np.zeros(N)
for k in range(int(N / SR / (4 * b)) + 1):
    ac = [tom + s for s in acordes[k % len(acordes)]]; t0 = k * 4 * b
    for m in ac: por(tr, almofada(m, 4 * b + .3), t0, .16)
    for q in (0, 1.5, 2.5): por(tr, nota(ac[0] - 24, b * 1.3, 3, .01, 3), t0 + q * b, .42)
    for s in range(4 * dens):
        if (s * 5 + k) % 8 != 6: por(tr, nota(ac[(s * 2 + k) % len(ac)] + 12 * (1 + (s % 3 == 2)), .5, 4), t0 + s * b / dens, .13)
    if k == 0: continue  # o primeiro compasso fica limpo para a voz do gancho
    for q in range(4):
        if bat == "cheia" or q % 2 == 0: por(tr, bumbo(), t0 + q * b, .55)
        if q % 2 and bat != "meia": por(tr, palma(), t0 + q * b, .3 if bat == "cheia" else .15)
        por(tr, chimbal(), t0 + (q + .5) * b, .35)
tr = grave(tr, 9000); tr /= np.abs(tr).max() or 1
env = np.ones(N)
for i, f in som.get("silencios", []): env[int(i * SR):int(f * SR)] = 0
env = np.convolve(env, np.ones(1200) / 1200, "same"); fade = int(.6 * SR); env[-fade:] *= np.linspace(1, 0, fade); tr *= env

def efeito(tipo):
    if tipo == "impacto": t = T(.9); k = bumbo(1.1); return np.pad(k, (0, len(t) - len(k))) + grave(rng.standard_normal(len(t)), 700) * np.exp(-t * 6) * .7
    if tipo == "virada": t = T(.42); x = rng.standard_normal(len(t)); return agudo(grave(x, 5000), 500) * np.sin(np.pi * t / .42) ** 3 * .6
    if tipo == "pop": t = T(.1); return np.sin(2 * np.pi * (420 * t + 2600 * t * t)) * np.exp(-t * 42) * .8
    if tipo == "tique": t = T(.03); return np.sin(2 * np.pi * 2100 * t) * np.exp(-t * 170) * .6
    if tipo == "subida": t = T(1.2); x = agudo(rng.standard_normal(len(t)), 1500) * (t / 1.2) ** 3 * .4; return x + np.sin(2 * np.pi * (180 * t + 260 * t * t)) * (t / 1.2) ** 2 * .22
    if tipo == "brilho": return sum(np.pad(nota(m, .9, 3, .002, 5), (int(i * .055 * SR), int((3 - i) * .055 * SR))) for i, m in enumerate((84, 88, 91, 96))) * .3
    raise SystemExit(f"efeito desconhecido: {tipo}")
fx = np.zeros(N)
for e in som.get("efeitos", []): por(fx, efeito(e["tipo"]), e["t"], e.get("volume", .7))

def grava(nome, x):
    with wave.open(str(pasta / "audio" / nome), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
grava("trilha.wav", tr * .8); grava("efeitos.wav", np.tanh(fx * .8))
v = som.get("volume_trilha", .5)
f = (f"[0:a]aresample={SR},apad=whole_dur={N/SR},highpass=f=75,equalizer=f=3200:t=q:w=1.2:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=6:release=120:makeup=2,asplit[v][k];"
     f"[1:a]volume={v}[m];[m][k]sidechaincompress=threshold=0.03:ratio=7:attack=12:release=260[md];"
     f"[2:a]volume=0.55[x];[v][md][x]amix=inputs=3:normalize=0,alimiter=limit=0.9[p]")
base = ["ffmpeg", "-hide_banner", "-y", *sum((["-i", str(pasta / "audio" / n)] for n in ("voz.wav", "trilha.wav", "efeitos.wav")), [])]
# loudnorm em duas passadas: a primeira mede, a segunda corrige sem bombear
r = subprocess.run(base + ["-filter_complex", f + ";[p]loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json[o]", "-map", "[o]", "-f", "null", "-"], capture_output=True, text=True)
if r.returncode: sys.exit(r.stderr[-1500:])
j = json.loads(r.stderr[r.stderr.rindex("{"):r.stderr.rindex("}") + 1])
ln = f"loudnorm=I=-14:TP=-1.5:LRA=9:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}"
subprocess.run(base + ["-loglevel", "error", "-filter_complex", f + f";[p]{ln}[o]", "-map", "[o]", "-ar", str(SR), "-ac", "2", str(pasta / "audio/final.wav")], check=True)
print("audio/final.wav pronto; entrada media", j["input_i"], "LUFS")
