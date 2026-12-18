# Reel 5 Fact Sheet — 10-gps-atomic-time (`PART 5 · GPS Without Network`)

## Verified Physics & Engineering Facts
- **Pays Off Reel 4:** Unlike internet (`99%` undersea fiber cables), GPS needs **zero internet / zero cellular towers** — your phone acts purely as a **passive receiver** listening to radio signals (works even in Airplane Mode with GPS chip active).
- **Orbit & Constellation (`MEO`):**
  - Altitude: **`~20,200 km`** (Medium Earth Orbit)
  - Orbital speed: **`~14,000 km/h`** (~2 orbits per day / `~12 hours`)
  - Operational satellites: **`24+`** core constellation (typically **`31`** active satellites in orbit ensuring 4+ are visible anywhere on Earth).
- **Why Minimum `4` Satellites (`Trilateration + Clock Bias`):**
  - Each satellite broadcasts its **exact position** + **precise timestamp** from onboard **Rubidium / Cesium Atomic Clocks**.
  - Receiver measures signal travel time (`Δt`) at the speed of light (`c ≈ 300,000 km/s`): `Distance = c × Δt`.
  - **1 nanosecond** timing error = **`~30 cm`** position error.
  - Because phones use inexpensive **quartz clocks** (not atomic clocks), they have an unknown time offset (`Δt_clock`). Solving for **4 unknowns** (`Latitude`, `Longitude`, `Altitude`, `Clock Offset`) strictly requires **4+ satellites**!
- **Einstein's Relativity Correction (`+38 Microseconds / Day`):**
  - **Special Relativity (Speed ~`14,000 km/h`):** Satellite clocks tick **slower by `~7 microseconds/day`**.
  - **General Relativity (Weaker Gravity at `20,200 km`):** Satellite clocks tick **faster by `~45 microseconds/day`**.
  - **Net Drift:** `+45 µs − 7 µs = +38 microseconds/day` ahead of Earth clocks.
  - **Consequence if Uncorrected:** `38 µs × speed of light` ≈ **`~11 km/day` position drift** — GPS would fail within hours! Engineers pre-offset satellite atomic clock frequencies before launch and apply relativistic corrections in navigation software.
- **Series Scope:** Closes the 5-episode Science, Time & Connectivity arc (**Reels 1–5**), with **no Episode 6 tease**.
