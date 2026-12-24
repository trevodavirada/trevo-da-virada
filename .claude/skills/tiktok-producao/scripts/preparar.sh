#!/usr/bin/env bash
# Prepara a máquina (o ambiente é apagado entre sessões). Pode rodar quantas vezes quiser.
set -euo pipefail
BASE="${TIKTOK_CACHE:-$HOME/.cache/tiktok}"
mkdir -p "$BASE/vozes"
[ -x "$BASE/venv/bin/python" ] || python3 -m venv "$BASE/venv"
"$BASE/venv/bin/python" -c "import piper_tts, numpy" 2>/dev/null || "$BASE/venv/bin/pip" -q install "piper-tts>=1.9" numpy
command -v ffmpeg >/dev/null || { echo "ERRO: falta o ffmpeg"; exit 1; }
VOZ="${1:-pt_BR-faber-medium}"
if [ ! -s "$BASE/vozes/$VOZ.onnx" ]; then
  # pt_BR-faber-medium -> pt/pt_BR/faber/medium
  IFS=- read -r LOC NOME QUAL <<<"$VOZ"
  URL="https://huggingface.co/rhasspy/piper-voices/resolve/main/${LOC%%_*}/$LOC/$NOME/$QUAL/$VOZ.onnx"
  if curl -fsSL "$URL.json" -o "$BASE/vozes/$VOZ.onnx.json" && curl -fL -sS "$URL" -o "$BASE/vozes/$VOZ.onnx.tmp"; then
    mv "$BASE/vozes/$VOZ.onnx.tmp" "$BASE/vozes/$VOZ.onnx"
  else
    rm -f "$BASE/vozes/$VOZ.onnx"*; echo "AVISO: não consegui baixar a voz $VOZ. Dá para seguir com voz.py --mudo."
  fi
fi
echo "PY=$BASE/venv/bin/python"; ls "$BASE/vozes"
