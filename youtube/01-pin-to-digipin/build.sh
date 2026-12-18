#!/bin/sh
set -e
export PATH="/Users/sekharmaaram/.nvm/versions/node/v22.19.0/bin:/opt/homebrew/bin:$PATH"
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/Users/sekharmaaram/lemo-opuscar}
export LIB
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1920x1080
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers 4 --size 1920x1080 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/pin_to_digipin_youtube.mp4" 30 0
