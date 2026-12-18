# Reel 18 Treatment — Day 3/28: YSR Kadapa District (Detailed Route Map & Realistic 3D Spec)

- **Format & Specs:** `1080×1920`, `30 fps`, **~100–110 seconds** (approved `90–120s` detailed deep-dive format).
- **Primary Visual Principle (STRICT NON-CARTOON RULE):**
  Zero plastic primitives, zero bright saturated cartoon hues, zero smooth flat cones. Every landmark uses procedural `CanvasTexture` PBR diffuse + bump + roughness maps modeled after `arundhati_3d.js` (`buildStoneMaterials()` stone masonry, weathered sandstone, charcoal granite, white lime stucco, striated Erramala/Palakonda cliff rock, and sculpted riverbeds) under warm golden-hour Rayalaseema sunlight + subtle atmospheric canyon haze.

---

## 1. Realistic 3D Map & Terrain Architecture (`index.html` Blueprint)

### Topographic YSR Kadapa Base + Canyon Relief
- **District Map Extrusion (`ap_districts_28.js` `id: 28` + SE Cheyyeru Heritage Apron):**
  - Instead of a flat cardboard slab, build a **subdivided displaced plateau mesh** with a weathered ochre-tan Rayalaseema laterite/quartzite surface texture + dark basalt outer bevel edge.
  - **Carved Penna Gorge Trench:** Deep vertex-displaced S-bend channel cutting NW-to-East through **Gandikota** (`-5.81, -2.48`), past **Pushpagiri** (`+1.71, +1.04`), and exiting past **Siddavatam** (`+5.12, +3.09`). Steep vertical layered canyon cliffs (`#7E462D` / `#A86442` sandstone strata) flank the dark reflective sapphire-slate river water strip (`roughness: 0.14`).
  - **Carved Papagni Gorge Notch:** Deep red-rock notch at **Gandi** (`-2.61, +5.39`) slicing through the SW Palakonda spur.
  - **Palakonda & Lankamalleswara Relief Hills:** Sculpted rocky Eastern Ghats ridge line (`y` elevation peaks `0.6–1.4u`) with dry-deciduous olive-green/Red-Sanders scrub foliage clusters (muted realistic greens `#3A4E28`, `#4C6032` — NOT neon green).

### Realistic Highway Network & Traveling Camera SUV
- **Asphalt Road Splines:** Dark weathered bitumen highways (`#2B2D30`) with subtle gravel shoulders and broken center-line dashes connecting all 12 stops in chronological driving order (`Gandikota -> Brahmamgari Matam -> Pushpagiri -> Gandi -> Palakonda Eco-Trail -> Devuni Kadapa -> Ameen Peer Dargah -> Siddavatam -> Vontimitta -> Madhavaram -> Nandalur -> Tallapaka`).
- **Animated Route Trace & Touring SUV:** Realistic metallic dark-slate touring SUV (`rounded cabin + recessed windshield + wheel arches + warm headlight glow`) smoothly tracking the `CatmullRomCurve3` highway spline from stop to stop, leaving an illuminated warm-amber/copper route trail (`#E09F3E`) so viewers feel the exact geographic journey across Kadapa district!
- **Minimal 3D Callout Pins & Pointer Lines:** Subtle architectural brass/charcoal map pins + crisp `CurioUI` bottom-left location callout badges (`Stop Number • Telugu + English Title • Uniqueness Tag`) keeping the `y=346..1240` monument center frame completely unobstructed.

---

## 2. Photo-Matched 3D Monument Library (12 Structures, Realistic PBR Only)

1. **`01_gandikota` (`-5.81, -2.48`):** Recessed horseshoe **Penna Gorge** canyon cliffs with exposed horizontal sandstone strata, battered fortress curtain walls with semi-circular bastions in unpainted buff-ochre ashlar, **Madhavaraya Temple** 5-tier Vijayanagara rectangular *gopuram* + pillared *mandapa*, and twin-domed sandstone **Jama Masjid** silhouette beside it.
2. **`02_brahmamgari_matam` (`+3.68, -2.90`):** Cream/golden-ochre stepped 4-tier *raja gopuram* with carved tier pilaster bays, tall brass *dwajasthambham*, pillared front verandah mandapam topped by subtle traditional heritage pediment detail.
3. **`03_pushpagiri` (`+1.71, +1.04`):** Hill-terrace plinth with broad horizontal stone flight of steps dropping toward the Penna curve; **cluster of 3 stepped pyramidal *vimanas* + 1 tall 5-tier *gopuram*** textured in dark charcoal granite lower courses and warm terracotta-buff upper courses ("Second Hampi").
4. **`04_gandi` (`-2.61, +5.39`):** Steep rust-red/ochre **Papagni Gorge** cliff wall rising directly behind the complex; 5-tier charcoal-grey/sandstone *gopuram*, low gilded inner *vimana* dome, and circular open plaza featuring the **freestanding multi-armed Hanuman statue** in weathered granite-grey.
5. **`05_eco_trail` (`+1.12, +4.16`):** Stratified red-brown quartzite cliff escarpment with dual-drop cascading waterfall ribbon (`animated specular water texture`), lower plunge pool, clustered dark-trunk **Red Sanders** trees (`#5A271C` bark + deep forest canopy), and subtle ground-bird silhouette marker for the **Jerdon's Courser**.
6. **`06_devuni_kadapa` (`+2.98, +2.70`):** Dark slate-grey lower masonry gateway wall rising into a crisp **ivory-cream 5-tier *pancha-tala* *raja gopuram*** with warm sand-gold relief ribs, enclosed stone *prakaram* courtyard, and stepped granite approach.
7. **`07_ameen_peer` (`+2.78, +2.80`):** Bright weathered **white lime-stucco Sufi complex** with multi-cusped Deccani arches, crenellated *kangura* parapet trimmed in muted terracotta & deep emerald edge bands, central **bulbous lotus-petal *gumbad* dome** with finial, flanking slender octagonal minarets with ringed balconies, and realistic courtyard date palms.
8. **`08_siddavatam` (`+5.12, +3.09`):** Broad **sandy Penna riverbank** & subtle moat strip; expansive low-slung **weathered grey-brown ashlar rampart enclosure** with closely spaced rounded crenellations, square corner bastions, and a recessed Vijayanagara stone arched gatehouse.
9. **`09_vontimitta` (`+6.02, +4.24`):** Monumental **unpainted warm terracotta-red & weathered buff sandstone 5-tier *gopuram*** with crisp *sala* barrel crest, flanked by a long colonnaded Vijayanagara stone *mandapa* featuring curved overhanging *kapota* eaves and manicured courtyard lawn.
10. **`10_madhavaram` (`+6.40, +4.80`):** Clustered rural Rayalaseema weaver hamlet — pitched red clay-tile roofs over whitewashed mud-brick verandas, **timber pit-loom/warping frame racks** holding muted rich **cotton & zari silk saree panels** (deep crimson, indigo, ochre-gold) drying along the village lane.
11. **`11_nandalur` (`+7.47, +6.56`):** Long continuous **grey-brown & pinkish-tan granite *prakara* enclosure wall**, slender 5-tier sandy-buff Chola-Vijayanagara *gopuram* over a deep terracotta stone base, open green courtyard, and tall slender dark **dhwajastambha** fronting the **108-pillar mandapam** colonnade.
12. **`12_tallapaka` (`+7.81, +6.91`):** Expansive dark stone/terracotta terraced plaza bordered by clean royal palm avenue, classical whitewashed memorial pavilion hall, and the towering **108-ft warm bronze/granite standing statue of Annamacharya** (tall crown/headgear, draped pleats, cradling *tambura* across right shoulder, raised blessings hand).

---

## 3. Master Timeline & Camera Choreography (`~102s` Target, Adaptable to Recorded Voiceover)

| Window | Narrative Block | Route / Camera Framing | Overlay UI & Avatar (`bottom-right`) |
|---|---|---|---|
| `0:00–0:10` | **Hook + Lock-In** | High-angle sunset drone reveal over entire **YSR Kadapa 3D Terrain** (`Gandikota` canyon glowing front-left -> camera sweeps east toward `Tallapaka`). | Top badge `DAY 3 OF 28 • YSR KADAPA`, title pill `"12 REAL SPOTS • PENNA TO CHEYYERU"`, `@dotwhyfolio` avatar bottom-right. |
| `0:10–0:32` | **Block 1: NW Canyon to Penna Banks** (`Gandikota` -> `Brahmamgari Matam` -> `Pushpagiri`) | Low canyon swoop inside **Penna Gorge** rising over **Gandikota** ramparts (`1123 CE`, Pemmasani `101` bastions) -> SUV speeds NE along highway to **Brahmamgari Matam** (*Kalagnanam*, *Jeeva Samadhi*) -> dives south to **Pushpagiri** hilltop stairs (*Second Hampi*). | Left pointer callouts: `01 Gandikota (1123 CE)`, `02 B. Matam (Kalagnanam)`, `03 Pushpagiri (2nd Hampi)`. |
| `0:32–0:58` | **Rehook 1 + Block 2: SW Gorge to Kadapa Heart** (`Gandi` -> `Eco-Trail` -> `Devuni Kadapa` -> `Ameen Peer Dargah`) | Rehook dive into sheer red **Papagni cliffs at Gandi** (Hanuman plaza) -> climbs **Palakonda waterfall** & **Lankamalleswara** forest (*Jerdon's Courser* & *Red Sanders*) -> enters **Kadapa City** halting at **Devuni Kadapa** (*Devuni Gadapa* to Tirumala) -> glides seamlessly to **Ameen Peer Dargah** (`1683 CE` white domes & minarets). | Callouts: `04 Gandi (Papagni Gorge)`, `05 Eco-Trail (Jerdon's Courser)`, `06 Devuni Kadapa`, `07 Ameen Peer (1683 CE)`. |
| `0:58–1:24` | **Rehook 2 + Block 3: Penna Gateway & Handloom Heritage** (`Siddavatam` -> `Vontimitta` -> `Madhavaram`) | East along Penna bank to `1303 CE` **Siddavatam Fort** ("Gateway of Srisailam") -> sweeping crane tilt up **Vontimitta Kodandarama** terracotta *gopuram* (praised by **Tavernier**) -> close street-level pass through **Madhavaram** silk & cotton loom racks. | Callouts: `08 Siddavatam (1303 CE)`, `09 Vontimitta (Tavernier)`, `10 Madhavaram (Handlooms)`. |
| `1:24–1:44` | **Rehook 3 + Block 4: Cheyyeru Valley Finale & CTA** (`Nandalur` -> `Tallapaka` -> Full Map Zoom-Out) | SE corridor highway approach to **Nandalur Soumyanatha** (`11th c.` Chola `108` sculpted pillars) -> dramatic upward tilt to **Tallapaka** `108-ft Annamacharya Statue` -> pull back to hero **12/12 lit golden route across Kadapa** + CTA poll. | Callouts: `11 Nandalur (108 Pillars)`, `12 Tallapaka (108 Ft Statue)`, Finale card `"DAY 3 COMPLETE • 12/12"`. |

---

## 4. `CurioUI` Safe-Zone Budget (`1080×1920`)
- Top Header + Progress Pills: `y = 78..324`
- Center Realistic 3D Stage (Completely Clear): `y = 346..1240`
- Subtitles (`Tenglish`, large high-contrast stroke): `y = 1365` (left/center-weighted to avoid bottom-right avatar overlap)
- Bottom-Right `@dotwhyfolio` Avatar Slot: crisp circular/bust cutout (`right: 44px; bottom: 110px`), active during speaking beats
- End CTA Card (`98%–100%`): `y = 1665..1839`
