#!/bin/sh
set -e
export PATH="/Users/sekharmaaram/.nvm/versions/node/v22.19.0/bin:/opt/homebrew/bin:$PATH"
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/Users/sekharmaaram/lemo-opuscar}
export LIB
cd "$LIB"
node core/render/video.mjs "$HERE" --fps 30 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/assets/audio_orig.wav" "$HERE/assam_time_reel_telugu_fixed.mp4" 30 0
node core/render/still.mjs "$HERE" 1.8 --size 1080x1920 --out "$HERE/out"
mv "$HERE/out/t_1.8.jpg" "$HERE/poster.jpg"
