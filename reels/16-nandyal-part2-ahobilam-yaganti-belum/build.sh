#!/bin/sh
set -e
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-C:/Users/Shaik Abdul/Downloads/dotwhyfolio/dotwhyfolio/lemo-opuscar}
export LIB
cd "$LIB"
PY="$LIB/.venv/bin/python"
[ -f "$LIB/.venv/Scripts/python.exe" ] && PY="$LIB/.venv/Scripts/python.exe"
node core/render/events.mjs "$HERE" --size 1080x1920
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/16-nandyal-part2-ahobilam-yaganti-belum.mp4" 30 0
