#!/usr/bin/env python3
"""Exame técnico do video.mp4. uso: conferir.py PASTA. Sai com erro se algo reprovar; grava quadros.jpg."""
import json, re, subprocess, sys
from pathlib import Path
p = Path(sys.argv[1]); v = p / "video.mp4"; ruim = []
def ff(*a): return subprocess.run(["ffmpeg", "-hide_banner", "-i", str(v), *a, "-f", "null", "-"], capture_output=True, text=True).stderr
i = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(v)]))
vs = next(s for s in i["streams"] if s["codec_type"] == "video"); som = [s for s in i["streams"] if s["codec_type"] == "audio"]
dur, mb = float(i["format"]["duration"]), int(i["format"]["size"]) / 1e6
def exige(ok, msg): print(("ok      " if ok else "REPROVA ") + msg); ok or ruim.append(msg)
exige((vs["width"], vs["height"]) == (1080, 1920), f"tamanho {vs['width']}x{vs['height']}")
exige(vs["r_frame_rate"] == "30/1", f"quadros por segundo {vs['r_frame_rate']}")
exige(15 <= dur <= 75, f"duração {dur:.1f}s"); exige(mb < 250, f"arquivo {mb:.1f} MB"); exige(bool(som), "tem áudio")
if som:
    e = ff("-af", "ebur128=peak=true", "-vn"); lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]); pico = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])
    exige(-16 <= lufs <= -12.5, f"volume {lufs} LUFS (alvo -14)"); exige(pico <= -.5, f"pico {pico} dB")
pretos = re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", ff("-vf", "blackdetect=d=0.15:pix_th=0.05", "-an")); exige(not pretos, f"trechos pretos {pretos}")
# parado = nada muda na tela; a legenda viva já conta como movimento
par = re.findall(r"freeze_duration: ([\d.]+)", ff("-vf", "freezedetect=n=0.0005:d=1.6", "-an")); exige(not par, f"trechos parados (s) {par}")
n = 30; subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(v), "-vf", f"fps={n/dur:.4f},scale=270:-1,tile=10x3:padding=6:color=white", "-frames:v", "1", str(p / "quadros.jpg")], check=True)
print("quadros.jpg gravado"); sys.exit(bool(ruim))
