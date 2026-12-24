#!/usr/bin/env python3
"""Roteiro -> narração por cena + tempo.json (o relógio que o vídeo inteiro segue).

uso: voz.py PASTA_DO_VIDEO [--voz pt_BR-faber-medium] [--ritmo 0.92] [--mudo]

Lê PASTA/roteiro.json. Em cada cena usa "fala" (o que se ouve; aceita grafia fonética em
"fala_tts") e grava audio/voz.wav e tempo.json. --mudo gera só os tempos, por velocidade de leitura.
"""
import argparse, json, os, re, sys, wave
from pathlib import Path
import numpy as np

TAXA = 48000
ap = argparse.ArgumentParser()
ap.add_argument("pasta", type=Path)
ap.add_argument("--voz", default="pt_BR-faber-medium")
ap.add_argument("--ritmo", type=float, default=0.92, help="menor = mais rápido")
ap.add_argument("--mudo", action="store_true")
a = ap.parse_args()

roteiro = json.loads((a.pasta / "roteiro.json").read_text())
cache = Path(os.environ.get("TIKTOK_CACHE", Path.home() / ".cache/tiktok"))

def reamostrar(x, de):
    if de == TAXA: return x
    n = int(len(x) * TAXA / de)
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)

def aparar(x, limiar=0.012, folga=0.03):
    vivos = np.flatnonzero(np.abs(x) > limiar)
    if not len(vivos): return x, 0
    f = int(folga * TAXA)
    i, j = max(0, vivos[0] - f), min(len(x), vivos[-1] + f)
    return x[i:j], i

def pesos(palavras):
    """Tempo relativo de cada palavra: letras + respiro da pontuação."""
    return np.array([len(re.sub(r"\W", "", p)) + 1.6 + (3.5 if re.search(r"[.!?:]$", p) else 2 if p.endswith(",") else 0)
                     for p in palavras], float)

voz = None
if not a.mudo:
    from piper_tts import PiperVoice, SynthesisConfig
    modelo = cache / "vozes" / f"{a.voz}.onnx"
    if not modelo.exists(): sys.exit(f"voz não encontrada: {modelo} (rode preparar.sh ou use --mudo)")
    voz = PiperVoice.load(modelo)
    cfg = SynthesisConfig(length_scale=a.ritmo, sentence_silence=0.12)

t, cenas, faixas = 0.0, [], []
for c in roteiro["cenas"]:
    fala = c.get("fala", "").strip()
    antes, depois = float(c.get("respiro_antes", 0.0)), float(c.get("respiro_depois", 0.18))
    palavras = fala.split()
    if voz and fala:
        partes = [np.asarray(k.audio_float_array, np.float32) for k in voz.synthesize(c.get("fala_tts", fala), cfg)]
        audio, _ = aparar(reamostrar(np.concatenate(partes), voz.config.sample_rate))
    else:
        audio = np.zeros(int(TAXA * max(len(palavras) / 2.9, 0.0)), np.float32)
    dur_voz = len(audio) / TAXA
    dur = max(antes + dur_voz + depois, float(c.get("minimo", 0.8)))
    marcas = []
    if palavras:
        w = pesos(palavras); fim = np.cumsum(w) / w.sum() * dur_voz; ini = np.concatenate([[0], fim[:-1]])
        marcas = [{"p": p, "i": round(t + antes + float(i), 3), "f": round(t + antes + float(f), 3)}
                  for p, i, f in zip(palavras, ini, fim)]
    cenas.append({"id": c["id"], "inicio": round(t, 3), "fim": round(t + dur, 3), "palavras": marcas})
    bloco = np.zeros(int(round(dur * TAXA)), np.float32); k = int(antes * TAXA)
    bloco[k:k + len(audio)] = audio[: len(bloco) - k]
    faixas.append(bloco); t += dur

(a.pasta / "audio").mkdir(exist_ok=True)
pcm = np.concatenate(faixas); pico = np.abs(pcm).max() or 1
with wave.open(str(a.pasta / "audio/voz.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(TAXA)
    w.writeframes((pcm / pico * 0.9 * 32767).astype(np.int16).tobytes() if not a.mudo else (pcm * 0).astype(np.int16).tobytes())
(a.pasta / "tempo.json").write_text(json.dumps({"duracao": round(t, 3), "mudo": a.mudo, "cenas": cenas}, ensure_ascii=False, indent=1))
n = sum(len(c["palavras"]) for c in cenas)
print(f"{len(cenas)} cenas, {t:.1f}s, {n} palavras, {n / t:.2f} palavras/s")
for c in cenas: print(f"  {c['id']:>3}  {c['inicio']:6.2f}–{c['fim']:6.2f}  {' '.join(p['p'] for p in c['palavras'])[:80]}")
