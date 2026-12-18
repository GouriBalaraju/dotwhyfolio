# Kadapa V2 release checklist

Target 93.66s, 1080x1920, 30fps, 19 retained subtitle cues and all 12 destinations. V1 remains on main. Original WAV is retained. V2 output and audio intermediates have distinct filenames.

From repository root, in Git Bash:
```sh
bash reels/18-kadapa-day3/build.sh
```
Requires original local lemo-opuscar checkout, node_modules, Python venv, ffmpeg and ffprobe. Set LIB or LEMO_OPUSCAR_HOME when elsewhere. Output: reels/18-kadapa-day3/18-kadapa-day3_v2.mp4.

Before publication:
- Listen to cut points around 8.25, 12.63, 29.39 and 83.97 seconds. Original timing cues are not verified word boundaries.
- Review full video, all 12 destination shots, subtitle readability and safe zones in Instagram preview, no black frames, narration/music mix, final CTA.
- Generate and review cover from updated cover_config.js; verify imagery permissions and required attribution. 
- Copy caption.txt and pinned_comment.txt after approval.
- Track watch time, saves, sends, and follows from this reel versus other district posts.
- No actual render or publication has been verified through GitHub.
