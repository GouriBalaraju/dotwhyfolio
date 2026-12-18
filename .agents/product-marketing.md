# Product Marketing Context — DotWhyFolio (@dotwhyfolio)

**Document version:** v1
**Last updated:** 2026-12-08

## Product Overview
**One-liner:** Animated map, diagram, and science explainer reels and YouTube videos in natural Telugu + English (`Tenglish`) uncovering hidden systems and real-world tech in everyday life.
**What it does:** Turns verified geographical, scientific, historical, and technology topics into crisp `9:16` vertical Reels/Shorts (`1080x1920`) and `16:9` YouTube explainers (`1920x1080`) built from code (`Lemo-Opuscar` + `CurioUI` 2D/3D + `Remotion`/`@remocn`).
**Product category:** Faceless visual edutainment & data-storytelling channel (`@dotwhyfolio`).
**Product type:** Multi-platform short-form & long-form media studio.
**Business model:** Audience growth, saves/shares, series bingeing (`Part 1 -> Part 2`), and multi-language reach.

## Target Audience
**Target viewers:** Curious minds aged 18-35 across Andhra Pradesh, Telangana, and the Telugu diaspora — students, farmers' families, tech workers, and history/geography enthusiasts scrolling Instagram Reels, YouTube Shorts, and X/LinkedIn.
**Primary use case:** Understanding complex or hidden systems (time zones, GPS, solar grids, agri-AI) in under 2 minutes with visual proof instead of hype.
**Jobs to be done:**
- Learn a surprising, verifiable "wait, really?!" insight in simple spoken Telugu.
- Share credible, clean visual explainers with friends and family on WhatsApp/Instagram.
- Follow ongoing regional & science series without clickbait.

## Problems & Pain Points
**Core problem:** Regional science and tech explainers are either stiff, bookish textbook translations or loud, unverified clickbait with zero visual proof.
**Why alternatives fall short:**
- Talking-head reels lack diagrams, coordinates, and step-by-step system clarity.
- Generic AI-written captions and scripts carry obvious machine clichés and broken Telugu conjuncts (`ZWNJ`).
**What it costs viewers:** Confusion, misinformation, and scrolling past before the first 3 seconds.

## Differentiation
**Key differentiators:**
- Visual proof in frame 1 (Mercator parchment atlas, split-flap telemetry, 3D cutaways, kinetic cards).
- Every village, mandal, coordinate, and number verified in `FACTS.md` before scripting.
- Natural Rayalaseema/everyday Telugu paired with crisp English technical terms (`Tenglish`).
- Dual-engine code rendering (`Lemo-Opuscar` 2D+3D + `Remotion`/`@remocn` kinetic compositions).

## Customer Language & Brand Voice
**Words to use:** మన దేశం, అసలు విషయం, ఎలాగో తెలుసా, ఆసక్తికరమైన సైన్స్, లెక్క, కామెంట్ లో ... అని టైప్ చేయండి, simple everyday Telugu + clean English nouns (`AI`, `SMS`, `GPS`, `Soil Test`).
**Words to avoid:** "హాయ్ ఫ్రెండ్స్", "వీడియో చివరి వరకు చూడండి", "లైక్ అండ్ సబ్స్క్రైబ్", stiff Sanskritized words, zero ZWNJ (`U+200C`), and AI-tell patterns ("It's not X, it's Y", "No X, no Y, no Z", em dashes, broetry).

| Attribute | Means | Doesn't mean | Example line |
| :--- | :--- | :--- | :--- |
| Calmly curious | Documentary-style storytelling grounded in numbers | Shouty hype or clickbait | "అదెలాగో తెలుసా?" |
| Concrete | Exact districts, percentages, and rupee outcomes | Vague superlatives | "7,000 మంది మిర్చి రైతులకు ఎకరాకు ₹66,000+" |
| Everyday Telugu | Spoken conversational phrasing | Bookish literal translation | "టైప్ చేయడం రాకపోతే? దానికీ పరిష్కారం ఉంది!" |

**Tone by context:**
- **Instagram Reels:** Frontloaded 3-second visual + spoken hook, <125-char visible caption, single keyword CTA (`AGRI`, `NEXT`), max 3 hashtags.
- **X / Twitter:** Punchy single-insight thread or breakdown with real numbers and zero engagement bait.
- **LinkedIn:** Practical system-level insight (why low-tech SMS + voice beats heavy hardware in rural adoption) with clean paragraphs.

## Proof Points
- Verified coordinates and published datasets per episode (`FACTS.md`).
- Mandatory lint gates: `hookscore.py >= 75 STRONG`, `humanize.py -> CLEAN`, `detect.py >= 80 PASS`, `caption.py -> VERDICT READY`, `ffprobe` + `blackdetect -> NO_BLACK_FRAMES`.

## Goals
**Business goal:** Consistent, verifiable, high-retention vertical and widescreen explainers that earn saves, shares, and keyword comments.
**Conversion action:** Single keyword comment (e.g., `AGRI`) + follow `@dotwhyfolio`.

## Learnings
*Decisions and tested lessons. Newest first.*
| Date | Learning | Evidence | Applies to | Status |
| :--- | :--- | :--- | :--- | :--- |
| 2026-12-08 | Avoid ZWNJ (`\u200c`) before Telugu postpositions (`తోనే`, `లో`) by using clean spaces so `humanize.py` stays `CLEAN` and TTS stays crisp. | Reel 11 (`11-ai-telugu-farmers`) `humanize.py` check | `dotwhyfolio-reels`, `script.md` | active |

## Changelog
- v1 (2026-12-08) — Initial `@dotwhyfolio` product marketing context doc created.
