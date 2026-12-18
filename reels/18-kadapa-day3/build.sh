#!/bin/sh
set -eu
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/../.." && pwd)
LIB=${LIB:-${LEMO_OPUSCAR_HOME:-"$ROOT/lemo-opuscar"}}
export LIB
PY="$LIB/.venv/bin/python"
[ ! -f "$LIB/.venv/Scripts/python.exe" ] || PY="$LIB/.venv/Scripts/python.exe"
for command in node ffmpeg ffprobe; do
  command -v "$command" >/dev/null || { echo "Missing executable: $command" >&2; exit 1; }
done
[ -f "$PY" ] || { echo "Missing Lemo Python environment: $PY" >&2; exit 1; }
for required in core/render/events.mjs core/render/video.mjs core/render/mux.sh node_modules/three/build/three.module.js; do
  [ -f "$LIB/$required" ] || { echo "Missing Lemo dependency: $LIB/$required" >&2; exit 1; }
done
cd "$LIB"
"$PY" "$HERE/prepare_v2.py"
node core/render/events.mjs "$HERE" --size 1080x1920
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers "${RENDER_WORKERS:-4}" --size 1080x1920 --out "$HERE/out/video_v2.mp4"
sh core/render/mux.sh "$HERE/out/video_v2.mp4" "$HERE/out/mix_v2.wav" "$HERE/18-kadapa-day3_v2.mp4" 30 0
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration -of json "$HERE/18-kadapa-day3_v2.mp4"
