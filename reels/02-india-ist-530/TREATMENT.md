# Lemo-Opuscar Production Treatment — Curio Telugu | Reel 2

- **Project Folder:** `/Users/sekharmaaram/.gemini/antigravity/scratch/curio-telugu-reel-2`
- **Format:** `1080×1920` (9:16 vertical Instagram Reel), `30 fps`, ~`68–70 s` (2,040–2,100 frames)
- **Visual Style:** Curio Telugu Channel Style (inspired by `assam_time_reel_telugu.mp4` + Lemo-Opuscar `map-explainer` / `transit-map` grammar)
  - Background / Land: Warm cream parchment (`#F2EFE6`), subtle paper grain, dashed state/country borders (`#9E9889`)
  - Sea: Pale atlas blue (`#A9CAE6`)
  - Accent / Meridian / Active Data: Signal crimson (`#C82333`), warm amber (`#D97706`), deep navy (`#16233B`)
  - HUD Split-Flap Clock Widget (top-left safe zone `y >= 240`): Dark navy housing (`#16233B`), white flip-digits (`+5:30 UTC`), bilingual label
  - Floating Info Cards: White rounded cards (`#FFFFFF`, subtle shadow, 4px crimson/teal left border), bilingual Telugu headline + concise English sub-label
  - Subtitles: Crisp white rounded pill inside Instagram safe zone (`y ~ 1340–1430`, keeping `y > 1440` and right `230px` clear for IG UI)
- **Typography:** `Noto Sans Telugu` (headings 700, captions 600) + `Barlow Condensed` / `Inter` (numbers & English sub-labels)
- **Voiceover:** `edge-tts` Telugu (`te-IN-MohanNeural`, matching Reel 1's cadence ~175 wpm, rate `+18%` to `+24%`, verified via listening/timing) OR user-supplied voice recording
- **Sound Design (`core/audio/sfx.py` + `core/render/mux.sh`):**
  - Subtle mechanical flip-clock ticks on every digit change
  - Soft crisp paper/whoosh on camera pans (Greenwich `0°` → `82.5°E` → Bombay/Madras/Calcutta → Assam → Nepal)
  - Gentle pizzicato/pulse bed ducked `-10 dB` under voiceover, normalized to `-14 LUFS`, true peak `<= -1 dB`

## Shot List Summary (10 Beats)
1. **0:00–0:03.5** | Split-flap clock flips `+6:30` (Assam) → `+5:30` (IST); `:30` pulses red over India map.
2. **0:03.5–0:07.5** | Pull-out to Eurasia/Indian Ocean longitude bands (`+4:00`, `+5:00`, `+6:00`); India glows between bands.
3. **0:07.5–0:14.0** | Clean 2D/WebGL rotating Earth circle (`360° ÷ 24 = 15°/hr`) slicing 24 wedges with clock tick foley.
4. **0:14.0–0:18.0** | Zoom into single `15°` wedge dividing into 15 ticks; `1° = 4 MIN` floating card pops in.
5. **0:18.0–0:24.0** | `15°` wedge bisects cleanly into `7.5° = 30 MIN`; `:30` badge locks in.
6. **0:24.0–0:32.0** | Sweep from Greenwich `0°` to India (`68°E` Gujarat ↔ `97°E` Arunachal); both brackets converge onto `82.5°E` (Mirzapur/Prayagraj).
7. **0:32.0–0:39.0** | Animated equation card `82.5 ÷ 15 = 5.5 hrs` snaps the top split-flap clock to `UTC +5:30`.
8. **0:39.0–0:51.0** | Analog clocks pop on Bombay (`+4:51`), Madras (`+5:21`), Calcutta (`+5:53`) → merge lines into `82.5°E` (`1905–1906`, `Calcutta 1948 / Bombay 1955`).
9. **0:51.0–0:59.0** | Pan northeast to Assam tea belt (`+6:30` Chaibagaan clock returns briefly to connect Reel 1).
10. **0:59.0–1:08.0** | Pan north to Nepal border pulsing amber (`? +5:45 UTC`), Part 3 curiosity card + `@curio.telugu` CTA.
