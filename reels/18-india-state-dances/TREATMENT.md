# Director Treatment — Reel 18: All 28 Indian States & Their Dances (80s Neon-Relief 3D Tour)

## 1. Visual Architecture (`1080×1920` @ `30 fps`, `80.0s`)
Inspired directly by the reference `@animationgyaanhub` map-dance format and fused with `@dotwhyfolio` studio craft:

- **Base Map Layer (`Three.js` + `shared/india_states.js`):**
  - Procedural relief-textured topographic map of the Indian subcontinent and surrounding Himalayas/ocean (`CanvasTexture` heightfield bump/roughness + desaturated slate-ash exterior terrain so India pops with razor-sharp figure-ground contrast).
  - Inside India's borders: rich multi-hue gradient tinting plus an animated **glowing neon multi-color outer perimeter trace** around the entire country (including J&K, Ladakh, Northeast, coastal peninsula, and islands).
  - All 36 state/UT polygons are built in `Three.js` (`ExtrudeGeometry` with crisp bevels and glowing white/neon edges).

- **State-by-State Choreographed Flyover (`3.50s` – `74.90s`, `2.55s` per state):**
  - Smooth 3D perspective camera swoops continuously along a geographic North → West → Central → East → Northeast → South tour across all **28 States**.
  - On each beat (`t0` to `t0 + 2.55s`):
    - The active state extrudes upward (`y` spring pop), glows in its signature vibrant color (purple, crimson, saffron, emerald, cyan, amber, magenta, indigo), and pulses a subtle ground ring.
    - A **transparent-background traditional dancer cutout** pops upright in 3D space right over the state's centroid (`billboard` / camera-facing plane with subtle rhythmic dance sway/bounce synced to the `117.6 BPM` musical beat!).
    - **Bold 3D-aligned Uppercase White Typography** (`KATHAK`, `GHOOMAR`, `BIHU`, `KATHAKALI`, etc.) + compact state subtitle (`UTTAR PRADESH`, `RAJASTHAN`, etc.) appears cleanly anchored at the base of the state with strong drop shadow.

- **`@dotwhyfolio` Studio Framing & Safe Zones:**
  - Compact top pill (`@DOTWHYFOLIO • 28 STATES • 28 DANCES`) + live animated state counter (`01/28` → `28/28`) safely above `y = 140`.
  - Active map & dancer showcase occupies the full center canvas (`y = 220 .. 1440`) with zero HUD clutter blocking the dancers.
  - Bottom safe-zone editorial strip (`y = 1480 .. 1760`) displays the current state's Telugu + English quick fact pill (`సూచన / State • Dance • Region`) cleanly inside Instagram Reels UI safe bounds.

## 2. Audio Design (`mix.py`, `80.00s` @ `48 kHz`)
- Synthesized **117.6 BPM** (exact `2.55s` = 5 beats / `0.51s` per beat!) Indian-inspired pentatonic plucked melody + warm bass drone + rhythmic tabla-like percussion pulse + stereo transition whooshes, impact thumps, and bright chimes locked to every single state transition (`window.EV`).
