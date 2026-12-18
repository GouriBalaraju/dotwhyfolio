# DotWhyFolio Studio (`@dotwhyfolio`) — Workspace Instructions

Supports two full production modes unifying **Marketing Skills (`product-marketing`, `copy-editing`, `social`, `video`) + Instagram Agent (`ig-*`) + Lemo-Opuscar + Remotion (`remotion-skills` + `@remocn`) + Skill Creator (`skill-creator`)**:
- **Mode A (`init`):** **9:16 Vertical Reels / Shorts (`1080×1920`)** inside `reels/<slug>/` (`dotwhyfolio-reels` + `curio-reel-studio` skills) + companion Remotion composition in `remotion/src/videos/<slug>/`
- **Mode B (`yt-init`):** **16:9 YouTube Long-Form (`1920×1080`)** inside `youtube/<slug>/` (`dotwhyfolio-youtube` skill)

---

## Phase 1: Research, Marketing Pack, Hooks, Cover & Script (Before Voiceover)
1. Read `.agents/product-marketing.md`, `~/.claude/instagram/voice.md`, `SERIES_ROADMAP.md`, and `TOPICS_60_DOTWHYFOLIO.md`.
2. Verify every number, coordinate, date, or technical claim (`FACTS.md` inside project folder).
3. Run Audience-Reach, Copy-Editing & Packaging Rules (`instagram-agent` + `marketing-skills`):
   - **Hooks (`hookscore.py`):** Draft 3 intro hooks and score with `~/.gemini/config/plugins/instagram-agent/skills/ig-reel/hookscore.py` until picking a `STRONG` hook (`>= 75`, `< 4s` for Reels).
   - **Humanize (`humanize.py`):** Run `~/.gemini/config/plugins/instagram-agent/skills/ig-human/humanize.py --report` on scripts, captions, titles, and `social_repurpose.md` (zero ZWNJ, zero AI clichés).
   - **Copy-Editing & Social (`copy-editing` + `social`):** Draft `caption.txt` (`< 125` visible hook chars, 1 keyword CTA, `<= 3` hashtags, `detect.py >= 80 PASS`, `caption.py -> VERDICT READY`) and `social_repurpose.md` (Seven Sweeps audit, X thread, LinkedIn insight post, YouTube Shorts metadata).
   - **YouTube Packaging:** Draft `youtube_metadata.txt` (2 clickable titles `< 65` chars, timestamped `00:00` chapters, pinned comment question, SEO tags).
4. Scaffold workspace:
   - Reels/Shorts (`9:16`): `python3 scripts/new_reel.py init <slug>` (and fix `build.sh` `PATH` with `/usr/local/bin` before `/opt/homebrew/bin`)
   - YouTube (`16:9`): `python3 scripts/new_reel.py yt-init <slug>`
5. Deliver the **Sarvam-ready voiceover script**, scored hooks, `cover_<slug>.jpg`, and visual plan to the user.

---

## Phase 2: Build Dual-Engine Video, Subtitles & Final Delivery (Once Audio Is Shared)
1. Sync voiceover & inspect exact paragraph breaks:
   - Reels: `python3 scripts/new_reel.py sync-audio <slug> <audio_path>`
   - YouTube: `python3 scripts/new_reel.py sync-audio <slug> <audio_path> --youtube`
2. Build `assets/cues.js` (`{ t0, t1, text }`) and `subtitles_<lang>.srt`.
3. **Track A — Lemo-Opuscar (`reels/<slug>/<slug>.mp4`):**
   - Build `assets/*_3d.js` + `index.html` (`window.render(t)`, `window.DUR`, `window.EV`). Stay strictly inside IG safe zone (`y <= 1440`).
   - Visually inspect 6–9 storyboard stills (`still.mjs` -> `read_file`) before running `build.sh`.
4. **Track B — Remotion + `@remocn` (`reels/<slug>/<slug>_remocn.mp4`):**
   - Query `remocn_remocn` MCP (`search_components` / `get_component` / `plan_video`), install needed `@remocn/*` components in `remotion/`, compose `remotion/src/videos/<slug>/index.tsx`, register in `remotion/src/Root.tsx`, typecheck (`npx tsc --noEmit`), inspect stills (`npx remotion still` -> `read_file`), and render `reels/<slug>/<slug>_remocn.mp4`.
5. Verify both `.mp4` outputs (`ffprobe`, `ffmpeg blackdetect`, extracted frames via `read_file`), and run `skill-creator` `quick_validate.py` whenever studio skills change.
