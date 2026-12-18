import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";
import captionsData from "./captions.json";

const { fontFamily: sansFamily } = loadFont("normal", {
  weights: ["500", "600", "700", "800"],
  subsets: ["latin"],
});

export const meta = {
  id: "YagantiTempleReal",
  durationInFrames: 3746, // 124.87s at 30 fps
  fps: 30,
  width: 1080,
  height: 1920,
};

interface CaptionCue {
  t0: number;
  t1: number;
  text: string;
}

const CUES: CaptionCue[] = captionsData as CaptionCue[];

interface Beat {
  t0: number;
  t1: number;
  kind: "video" | "photo";
  src: string;
  tag: string;
  chapterIdx: number;
  cardTitleTe: string;
  cardSubEn: string;
  accent: string;
  zoomFrom?: number;
  zoomTo?: number;
  panX?: [number, number];
  panY?: [number, number];
}

const CHAPTERS = [
  "01 HOOK & MAP",
  "02 1400s HISTORY",
  "03 THREE CAVES",
  "04 PUSHKARINI",
  "05 FAITH & FACTS",
];

const BEATS: Beat[] = [
  {
    t0: 0.0,
    t1: 6.5,
    kind: "video",
    src: "13-banaganapalle-yaganti-temple/clips/clip_01_aerial_temple.mp4",
    tag: "YAGANTI • ERRAMALA HILLS",
    chapterIdx: 0,
    cardTitleTe: "యాగంటి 1400ల అసలు చరిత్ర",
    cardSubEn: "15th-Century History • Devotion • Karst Science",
    accent: "#EA580C",
  },
  {
    t0: 6.5,
    t1: 13.0,
    kind: "video",
    src: "13-banaganapalle-yaganti-temple/clips/clip_02_map_ap.mp4",
    tag: "BANAGANAPALLE → 14 KM WEST",
    chapterIdx: 0,
    cardTitleTe: "బనగానపల్లెకు 14 కి.మీ దూరం",
    cardSubEn: "Nandyal District, Andhra Pradesh (15.35°N, 78.14°E)",
    accent: "#0F766E",
  },
  {
    t0: 13.0,
    t1: 17.5,
    kind: "photo",
    src: "13-banaganapalle-yaganti-temple/photos/02_temple_pillars_cc0.jpg",
    tag: "REAL ARCHIVE • CC0",
    chapterIdx: 0,
    cardTitleTe: "భక్తి + ప్రకృతి వింతల క్షేత్రం",
    cardSubEn: "More Than Just the Growing Nandi Legend",
    accent: "#EA580C",
    zoomFrom: 1.0,
    zoomTo: 1.12,
    panY: [0, -18],
  },
  {
    t0: 17.5,
    t1: 22.7,
    kind: "photo",
    src: "13-banaganapalle-yaganti-temple/photos/01_gopuram_wide.jpg",
    tag: "VIJAYANAGARA GOPURAM",
    chapterIdx: 1,
    cardTitleTe: "15వ శతాబ్దపు విజయనగర నిర్మాణం",
    cardSubEn: "Built in Sangama Dynasty Era (1400s)",
    accent: "#B45309",
    zoomFrom: 1.04,
    zoomTo: 1.16,
    panY: [14, -14],
  },
  {
    t0: 22.7,
    t1: 28.7,
    kind: "video",
    src: "13-banaganapalle-yaganti-temple/clips/clip_05_courtyard_gopuram.mp4",
    tag: "SANGAMA ERA • 15TH CENTURY",
    chapterIdx: 1,
    cardTitleTe: "హరిహర బుక్కరాయల కాలం",
    cardSubEn: "Royal Vijayanagara Temple Complex",
    accent: "#B45309",
  },
  {
    t0: 28.7,
    t1: 36.85,
    kind: "photo",
    src: "13-banaganapalle-yaganti-temple/photos/12_erramala_hills_temple.jpg",
    tag: "VAISHNAVA STYLE SHIVA TEMPLE",
    chapterIdx: 1,
    cardTitleTe: "శివాలయమైనా వైష్ణవ శైలి!",
    cardSubEn: "Rare Architectural Fusion Rooted in Sthala Purana",
    accent: "#C2410C",
    zoomFrom: 1.02,
    zoomTo: 1.14,
    panX: [-12, 12],
  },
  {
    t0: 36.85,
    t1: 43.0,
    kind: "video",
    src: "13-banaganapalle-yaganti-temple/clips/clip_07_venkateswara_stairs.mp4",
    tag: "STHALA PURANA • VENKATESWARA CAVE",
    chapterIdx: 1,
    cardTitleTe: "అగస్త్య మహర్షి & వెంకటేశ్వర గుహ",
    cardSubEn: "Broken Toe Idol Placed in Hillside Cave",
    accent: "#EA580C",
  },
  {
    t0: 43.0,
    t1: 49.0,
    kind: "photo",
    src: "13-banaganapalle-yaganti-temple/photos/13_venkateswara_cave.jpg",
    tag: "ROCK-SPLIT SHRINE ACCESS",
    chapterIdx: 1,
    cardTitleTe: "పక్కనే గుహలో స్వామి ప్రతిష్ట",
    cardSubEn: "Before the Shiva Shrine Was Consecrated",
    accent: "#EA580C",
    zoomFrom: 1.0,
    zoomTo: 1.12,
    panY: [10, -16],
  },
  {
    t0: 49.0,
    t1: 56.15,
    kind: "photo",
    src: "13-banaganapalle-yaganti-temple/photos/03_temple_mandapam_cc0.jpg",
    tag: "UMA MAHESWARA EKASILA",
    chapterIdx: 1,
    cardTitleTe: "'నేగంటి' కాస్తా యాగంటి అయింది!",
    cardSubEn: "Single-Stone Shiva-Parvati & Devotee Chitteppa",
    accent: "#B45309",
    zoomFrom: 1.02,
    zoomTo: 1.13,
    panX: [10, -10],
  },
  {
    t0: 56.15,
    t1: 63.4,
    kind: "video",
    src: "13-banaganapalle-yaganti-temple/clips/clip_06_vaishnava_corridor.mp4",
    tag: "3 NATURAL CAVES & WATER",
    chapterIdx: 2,
    cardTitleTe: "మూడు గుహలు • ఆగని నీటి రహస్యం",
    cardSubEn: "Inside the Erramala Karst Limestone Ridges",
    accent: "#0F766E",
  },
  {
    t0: 63.4,
    t1: 69.2,
    kind: "video",
    src: "13-banaganapalle-yaganti-temple/clips/clip_11_cave_descent.mp4",
    tag: "AGASTYA & VENKATESWARA CAVES",
    chapterIdx: 2,
    cardTitleTe: "ఎర్రమల సున్నపురాయి గుహలు",
    cardSubEn: "1. Agastya Cave  •  2. Venkateswara Cave",
    accent: "#0F766E",
  },
  {
    t0: 69.2,
    t1: 73.8,
    kind: "video",
    src: "13-banaganapalle-yaganti-temple/clips/clip_12_veerabrahmam_cave.mp4",
    tag: "KALAGNANAM HERITAGE",
    chapterIdx: 2,
    cardTitleTe: "3. వీరబ్రహ్మేంద్ర స్వామి గుహ",
    cardSubEn: "Where Kalagnanam Prophecies Were Penned",
    accent: "#B45309",
  },
  {
    t0: 73.8,
    t1: 78.9,
    kind: "video",
    src: "13-banaganapalle-yaganti-temple/clips/clip_13_nandi_spout_live.mp4",
    tag: "LIVE PERENNIAL SPRING",
    chapterIdx: 3,
    cardTitleTe: "ఏడాదంతా నంది నోటి నీరు!",
    cardSubEn: "Continuous Spring Water Into Pushkarini",
    accent: "#0369A1",
  },
  {
    t0: 78.9,
    t1: 83.8,
    kind: "video",
    src: "13-banaganapalle-yaganti-temple/clips/clip_14_pushkarini_wide.mp4",
    tag: "KARST LIMESTONE AQUIFER",
    chapterIdx: 3,
    cardTitleTe: "సహజ కార్స్ట్ లైమ్‌స్టోన్ వ్యవస్థ",
    cardSubEn: "Year-Round Underground Hill Drainage",
    accent: "#0369A1",
  },
  {
    t0: 83.8,
    t1: 89.1,
    kind: "video",
    src: "13-banaganapalle-yaganti-temple/clips/clip_15_nandi_pavilion.mp4",
    tag: "DEVOTION & LEGEND",
    chapterIdx: 4,
    cardTitleTe: "పెరిగే నంది • కాకులు రాని కథ",
    cardSubEn: "Pilgrims' Belief vs Official Records",
    accent: "#EA580C",
  },
  {
    t0: 89.1,
    t1: 95.9,
    kind: "photo",
    src: "13-banaganapalle-yaganti-temple/photos/14_yaganti_panorama.jpg",
    tag: "STHALA PURANA • CROWS",
    chapterIdx: 4,
    cardTitleTe: "అగస్త్యుడి శాపం • శని బాధలు లేవు",
    cardSubEn: "Why Devotees Revere the Crow-Free Skies",
    accent: "#0F766E",
    zoomFrom: 1.04,
    zoomTo: 1.15,
    panY: [16, -16],
  },
  {
    t0: 95.9,
    t1: 103.5,
    kind: "photo",
    src: "13-banaganapalle-yaganti-temple/photos/06_nandi_view_cc0.jpg",
    tag: "MONOLITHIC NANDI • CC0",
    chapterIdx: 4,
    cardTitleTe: "స్తంభం తొలగింపు & భక్తుల విశ్వాసం",
    cardSubEn: "Tight Pillar Clearance Around Growing Nandi",
    accent: "#EA580C",
    zoomFrom: 1.0,
    zoomTo: 1.13,
    panX: [-16, 16],
  },
  {
    t0: 103.5,
    t1: 110.5,
    kind: "video",
    src: "13-banaganapalle-yaganti-temple/clips/clip_18_carved_reliefs.mp4",
    tag: "KALAGNANAM BELIEF",
    chapterIdx: 4,
    cardTitleTe: "కలియుగాంతంలో నంది రంకె?",
    cardSubEn: "Centuries-Old Veerabrahmam Tradition",
    accent: "#B45309",
  },
  {
    t0: 110.5,
    t1: 117.25,
    kind: "photo",
    src: "13-banaganapalle-yaganti-temple/photos/07_cave_interior_cc0.jpg",
    tag: "FACT CHECK • HONEST CONTEXT",
    chapterIdx: 4,
    cardTitleTe: "ASI / GSI అధికారిక స్టడీ లేదు",
    cardSubEn: "No Official Geological Paper • Living Faith Stands",
    accent: "#181A1F",
    zoomFrom: 1.03,
    zoomTo: 1.14,
    panY: [-10, 10],
  },
  {
    t0: 117.25,
    t1: 124.87,
    kind: "video",
    src: "13-banaganapalle-yaganti-temple/clips/clip_20_cta_hills.mp4",
    tag: "COMMENT 'YAGANTI' • FOLLOW",
    chapterIdx: 4,
    cardTitleTe: '"YAGANTI" అని కామెంట్ చేయండి!',
    cardSubEn: "Follow @dotwhyfolio for 100% Real AP History",
    accent: "#EA580C",
  },
];

const VisualBeat: React.FC<{ beat: Beat; isLast: boolean }> = ({
  beat,
  isLast,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durFrames = Math.round((beat.t1 - beat.t0) * fps);
  const fadeIn = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (beat.kind === "video") {
    return (
      <AbsoluteFill style={{ opacity: fadeIn }}>
        <OffthreadVideo
          src={staticFile(beat.src)}
          volume={0}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </AbsoluteFill>
    );
  }

  const prog = Math.min(1, frame / Math.max(1, durFrames));
  const scale = interpolate(
    prog,
    [0, 1],
    [beat.zoomFrom ?? 1.0, beat.zoomTo ?? 1.12]
  );
  const tx = beat.panX ? interpolate(prog, [0, 1], beat.panX) : 0;
  const ty = beat.panY ? interpolate(prog, [0, 1], beat.panY) : 0;

  return (
    <AbsoluteFill
      style={{
        opacity: fadeIn,
        overflow: "hidden",
        backgroundColor: "#14161A",
      }}
    >
      <Img
        src={staticFile(beat.src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translate3d(${tx}px, ${ty}px, 0)`,
        }}
      />
      {isLast && null}
    </AbsoluteFill>
  );
};

export const YagantiTempleReal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const activeBeat =
    BEATS.find((b) => t >= b.t0 && t < b.t1) ?? BEATS[BEATS.length - 1];
  const activeCue = CUES.find((c) => t >= c.t0 && t < c.t1);

  const isHook = t < 6.5;
  const isCta = t >= 117.25;

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #FAF7F0 0%, #F4EDE0 60%, #EFE5D4 100%)",
        fontFamily: `'NotoSansTelugu', ${sansFamily}, system-ui, sans-serif`,
        color: "#181A1F",
      }}
    >
      <style>{`
        @font-face {
          font-family: 'Ramabhadra';
          src: url('${staticFile("fonts/Ramabhadra-Regular.ttf")}') format('truetype');
          font-weight: 400 800;
        }
        @font-face {
          font-family: 'NotoSansTelugu';
          src: url('${staticFile("fonts/NotoSansTelugu.ttf")}') format('truetype');
          font-weight: 400 800;
        }
      `}</style>

      <Audio src={staticFile("13-banaganapalle-yaganti-temple/voiceover.wav")} />

      {/* 1. TOP BRAND BAR (Safe zone: y=64..132) */}
      <div
        style={{
          position: "absolute",
          top: 64,
          left: 50,
          right: 50,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 20,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            backgroundColor: "#181A1F",
            color: "#FAF7F0",
            padding: "12px 24px",
            borderRadius: 999,
            boxShadow: "0 8px 24px rgba(24,26,31,0.16)",
          }}
        >
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: "#EA580C",
            }}
          />
          <span
            style={{
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.06em",
            }}
          >
            @DOTWHYFOLIO
          </span>
          <span style={{ opacity: 0.45 }}>|</span>
          <span
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: "#FDBA74",
              letterSpacing: "0.08em",
            }}
          >
            EP 13 • YAGANTI
          </span>
        </div>

        <div
          style={{
            backgroundColor: "rgba(255,255,255,0.88)",
            border: "2px solid rgba(24,26,31,0.12)",
            padding: "10px 20px",
            borderRadius: 999,
            fontSize: 18,
            fontWeight: 800,
            color: "#181A1F",
            letterSpacing: "0.04em",
          }}
        >
          100% REAL • CC ARCHIVE
        </div>
      </div>

      {/* 2. CHAPTER PROGRESS STRIP (y=148..224) */}
      <div
        style={{
          position: "absolute",
          top: 148,
          left: 50,
          right: 50,
          display: "flex",
          gap: 8,
          zIndex: 20,
        }}
      >
        {CHAPTERS.map((label, idx) => {
          const isActive = idx === activeBeat.chapterIdx;
          const isDone = idx < activeBeat.chapterIdx;
          return (
            <div
              key={label}
              style={{
                flex: 1,
                backgroundColor: isActive
                  ? activeBeat.accent
                  : isDone
                  ? "rgba(24,26,31,0.82)"
                  : "rgba(24,26,31,0.10)",
                color: isActive || isDone ? "#FFFFFF" : "rgba(24,26,31,0.55)",
                borderRadius: 12,
                padding: "10px 6px",
                textAlign: "center",
                fontSize: 14,
                fontWeight: 800,
                letterSpacing: "0.03em",
                boxShadow: isActive
                  ? "0 6px 16px rgba(234,88,12,0.28)"
                  : "none",
              }}
            >
              {label}
            </div>
          );
        })}
      </div>

      {/* 3. HERO 4:5 CINEMA STAGE (x=50, y=224, w=980, h=1234 — exact 1080:1360 aspect) */}
      <div
        style={{
          position: "absolute",
          top: 224,
          left: 50,
          width: 980,
          height: 1234,
          borderRadius: 30,
          overflow: "hidden",
          backgroundColor: "#14161A",
          boxShadow: "0 24px 60px rgba(24,26,31,0.18)",
          border: "3px solid rgba(255,255,255,0.85)",
          zIndex: 10,
        }}
      >
        {BEATS.map((beat, idx) => {
          const startFrame = Math.round(beat.t0 * fps);
          const isLast = idx === BEATS.length - 1;
          const durFrames =
            Math.round((beat.t1 - beat.t0) * fps) + (isLast ? 0 : 8);
          return (
            <Sequence
              key={beat.t0 + beat.src}
              from={startFrame}
              durationInFrames={durFrames}
            >
              <VisualBeat beat={beat} isLast={isLast} />
            </Sequence>
          );
        })}

        {/* Subtle bottom gradient inside frame for readability */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 220,
            background:
              "linear-gradient(180deg, rgba(16,18,22,0) 0%, rgba(16,18,22,0.72) 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Top-left Documentary Tag Inside Stage (skip on GIS map beat which already renders its own top-left HUD) */}
        {!activeBeat.src.includes("clip_02_map_ap") && (
          <div
            style={{
              position: "absolute",
              top: 26,
              left: 26,
              backgroundColor: "rgba(20, 22, 28, 0.84)",
              borderLeft: `5px solid ${activeBeat.accent}`,
              color: "#FFFFFF",
              padding: "10px 18px",
              borderRadius: 12,
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: "0.06em",
              backdropFilter: "blur(6px)",
            }}
          >
            {activeBeat.tag}
          </div>
        )}

        {/* Opening Hook Big Telugu Stamp (0.0s - 6.5s only) */}
        {isHook && (
          <div
            style={{
              position: "absolute",
              bottom: 34,
              left: 32,
              right: 32,
              backgroundColor: "rgba(20, 22, 28, 0.88)",
              border: "2px solid rgba(251,146,60,0.65)",
              borderRadius: 22,
              padding: "20px 26px",
              color: "#FFFFFF",
            }}
          >
            <div
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: "#FDBA74",
                letterSpacing: "0.08em",
                marginBottom: 6,
              }}
            >
              1400s VIJAYANAGARA HISTORY • RAYALASEEMA
            </div>
            <div
              style={{
                fontFamily: `'Ramabhadra', 'NotoSansTelugu', sans-serif`,
                fontSize: 44,
                lineHeight: 1.2,
                color: "#FFFFFF",
              }}
            >
              పెరిగే నంది వెనుక అసలు నిజం!
            </div>
          </div>
        )}

        {/* Closing CTA Stamp (117.25s - end) */}
        {isCta && (
          <div
            style={{
              position: "absolute",
              bottom: 34,
              left: 32,
              right: 32,
              backgroundColor: "rgba(234, 88, 12, 0.94)",
              borderRadius: 22,
              padding: "22px 28px",
              color: "#FFFFFF",
              boxShadow: "0 16px 40px rgba(234,88,12,0.45)",
            }}
          >
            <div
              style={{
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: "0.08em",
                opacity: 0.95,
                marginBottom: 6,
              }}
            >
              100% FACT-CHECKED RAYALASEEMA HERITAGE
            </div>
            <div
              style={{
                fontFamily: `'Ramabhadra', 'NotoSansTelugu', sans-serif`,
                fontSize: 42,
                lineHeight: 1.18,
              }}
            >
              కామెంట్: "YAGANTI" • FOLLOW!
            </div>
          </div>
        )}
      </div>

      {/* 4. TENGLISH SUBTITLE PILL (y=1476..1622 — completely below visual frame) */}
      <div
        style={{
          position: "absolute",
          top: 1478,
          left: 50,
          right: 50,
          height: 142,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 25,
        }}
      >
        {activeCue && (
          <div
            style={{
              backgroundColor: "#181A1F",
              color: "#FFFFFF",
              padding: "18px 34px",
              borderRadius: 24,
              border: "2px solid rgba(251,146,60,0.45)",
              boxShadow: "0 14px 36px rgba(24,26,31,0.22)",
              fontSize: 34,
              fontWeight: 800,
              lineHeight: 1.28,
              textAlign: "center",
              maxWidth: 960,
            }}
          >
            {activeCue.text}
          </div>
        )}
      </div>

      {/* 5. BOTTOM EDITORIAL CONTEXT CARD (y=1638..1834) */}
      <div
        style={{
          position: "absolute",
          top: 1638,
          left: 50,
          right: 50,
          height: 190,
          backgroundColor: "rgba(255,255,255,0.92)",
          borderRadius: 26,
          borderLeft: `10px solid ${activeBeat.accent}`,
          boxShadow: "0 14px 38px rgba(24,26,31,0.10)",
          padding: "24px 32px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          zIndex: 20,
        }}
      >
        <div
          style={{
            fontFamily: `'Ramabhadra', 'NotoSansTelugu', sans-serif`,
            fontSize: 42,
            lineHeight: 1.22,
            color: "#181A1F",
            marginBottom: 8,
          }}
        >
          {activeBeat.cardTitleTe}
        </div>
        <div
          style={{
            fontSize: 23,
            fontWeight: 700,
            color: "#4B5563",
            letterSpacing: "0.01em",
          }}
        >
          {activeBeat.cardSubEn}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export default YagantiTempleReal;
