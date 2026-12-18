#!/bin/sh
set -e
export PATH="/Users/sekharmaaram/.nvm/versions/node/v22.19.0/bin:/usr/local/bin:/opt/homebrew/bin:$PATH"
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/Users/sekharmaaram/lemo-opuscar}
export LIB
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/07-banaganapalle-jwalapuram-ash.mp4" 30 0
