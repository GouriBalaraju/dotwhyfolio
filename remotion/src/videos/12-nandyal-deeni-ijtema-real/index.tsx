import type React from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
} from "remotion";
import type { Caption } from "@remotion/captions";
import { CaptionSubtitle } from "@/components/remocn/caption-subtitle";
import rawCaptions from "../12-nandyal-deeni-ijtema/captions.json";

const captions = rawCaptions as Caption[];

export const meta = {
  durationInFrames: 2955, // 98.5s @ 30 fps
  fps: 30,
  height: 1920,
  width: 1080,
};

const FONT_TE = '"Nirmala UI", "Kohinoor Telugu", "Telugu Sangam MN", sans-serif';
const FONT_LAT =
  '-apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';

interface ClipSpec {
  file: string;
  from: number;
  dur: number;
  srcTag: string;
  headline: string;
  subEn: string;
  accent: string;
}

const CLIPS: ClipSpec[] = [
  {
    file: "12-nandyal-deeni-ijtema/clips/c1_drone_avenue.mp4",
    from: 0,
    dur: 332, // 0.00 -> 11.05s
    srcTag: "ARCHIVE DRONE · KADAPA IJTEMA 2026",
    headline: "లక్షల మంది ఒక్కచోట చేరే దీనీ ఇజ్తిమా!",
    subEn: "DEC 17-18 · NANDYAL, KURNOOL & KADAPA",
    accent: "#D91E2A",
  },
  {
    file: "12-nandyal-deeni-ijtema/clips/c2_drone_tentcity.mp4",
    from: 332,
    dur: 323, // 11.05 -> 21.83s
    srcTag: "ARCHIVE DRONE · TENT CITY SCALE",
    headline: "జీరో జీతం వాలంటీర్లతో మినీ సిటీ!",
    subEn: "ZERO PAID STAFF · 100% KHIDMAT VOLUNTEERS",
    accent: "#0F766E",
  },
  {
    file: "12-nandyal-deeni-ijtema/clips/c3_bayan_crowd.mp4",
    from: 655,
    dur: 511, // 21.83 -> 38.88s
    srcTag: "ARCHIVE · SPIRITUAL CONGREGATION",
    headline: "నమాజ్ · బయాన్ · నికాహ్ · దువా!",
    subEn: "DEENI (FAITH) + IJTEMA (GATHERING) · ZERO POLITICS",
    accent: "#0284C7",
  },
  {
    file: "12-nandyal-deeni-ijtema/clips/c4_nandyal_brush.mp4",
    from: 1166,
    dur: 184, // 38.88 -> 45.00s
    srcTag: "NANDYAL GROUND PREP · DEC 2026",
    headline: "నీళ్లు, ఫుడ్, టెంట్లు ఎలా ప్లాన్ చేస్తారు?",
    subEn: "ACTUAL GROUND CLEARING IN NANDYAL",
    accent: "#FBBF24",
  },
  {
    file: "12-nandyal-deeni-ijtema/clips/c5_nandyal_field.mp4",
    from: 1350,
    dur: 360, // 45.00 -> 57.00s
    srcTag: "NANDYAL LEVELLED GROUND · DEC 2026",
    headline: "1 లక్ష+ నుంచి 20 లక్షల దాకా హాజరు!",
    subEn: "KADAPA 1L+ (JAN 2026) · BHOPAL/DHAKA 10-20L",
    accent: "#D91E2A",
  },
  {
    file: "12-nandyal-deeni-ijtema/clips/c6_drone_parking.mp4",
    from: 1710,
    dur: 364, // 57.00 -> 69.12s
    srcTag: "ARCHIVE DRONE · PARKING & SECTOR ZONES",
    headline: "బోర్లు · పైప్ లైన్లు · టాయిలెట్ బ్లాకులు!",
    subEn: "SAFAI · TRAFFIC · FOOD · MEDICAL COMMITTEES",
    accent: "#16803C",
  },
  {
    file: "12-nandyal-deeni-ijtema/clips/c7_nandyal_santhiram.mp4",
    from: 2074,
    dur: 300, // 69.12 -> 79.12s
    srcTag: "NANDYAL NH-40 · SANTHIRAM ZONE",
    headline: "కిచెన్లు & NH-40 ట్రాఫిక్ ప్లాన్!",
    subEn: "SELF-COOK GROUPS + VOLUNTEER KITCHENS",
    accent: "#D97706",
  },
  {
    file: "12-nandyal-deeni-ijtema/clips/c8_drone_night.mp4",
    from: 2374,
    dur: 346, // 79.12 -> 90.66s
    srcTag: "ARCHIVE DRONE · NIGHT ILLUMINATION",
    headline: "శాంతిరామ్ కాలేజ్ ఎదురుగా భారీ ఏర్పాటు!",
    subEn: "DEC 17-18 · PARKING & HIGHWAY DIVERSIONS",
    accent: "#D97706",
  },
  {
    file: "12-nandyal-deeni-ijtema/clips/c9_dua_finale.mp4",
    from: 2720,
    dur: 235, // 90.66 -> 98.50s
    srcTag: "COMMENT IJTEMA · @DOTWHYFOLIO",
    headline: 'కామెంట్ లో "IJTEMA" అని టైప్ చేయండి!',
    subEn: "FOLLOW @DOTWHYFOLIO FOR MORE STORIES",
    accent: "#D91E2A",
  },
];

const ClipStage: React.FC<{ clip: ClipSpec }> = ({ clip }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = Math.min(
    interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" }),
    interpolate(frame, [clip.dur - 8, clip.dur], [1, 0], { extrapolateLeft: "clamp" })
  );
  const scale = interpolate(frame, [0, clip.dur], [1.0, 1.05]);
  const cardSpring = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });

  return (
    <AbsoluteFill>
      {/* Top Dark Studio Header */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 225,
          background: "linear-gradient(180deg, #0F172A 0%, #1E2B3E 100%)",
          zIndex: 5,
        }}
      />

      {/* Real Video Stage (y = 225 .. 1585) */}
      <div
        style={{
          position: "absolute",
          top: 225,
          left: 0,
          width: 1080,
          height: 1360,
          overflow: "hidden",
          backgroundColor: "#0F172A",
          opacity: fade,
        }}
      >
        <OffthreadVideo
          src={staticFile(clip.file)}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale})`,
          }}
        />
        {/* Subtle bottom scrim for Tenglish caption legibility */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(15,23,42,0.35) 0%, rgba(15,23,42,0) 24%, rgba(15,23,42,0) 68%, rgba(15,23,42,0.75) 100%)",
          }}
        />
      </div>

      {/* Bottom Dark Stage Backdrop */}
      <div
        style={{
          position: "absolute",
          top: 1585,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "#0F172A",
          zIndex: 5,
        }}
      />

      {/* Source / Location Tag */}
      <div
        style={{
          position: "absolute",
          top: 158,
          left: 54,
          zIndex: 20,
          backgroundColor: clip.accent,
          color: "#FFFDF7",
          fontFamily: FONT_LAT,
          fontWeight: 800,
          fontSize: 18,
          padding: "8px 18px",
          borderRadius: 999,
          letterSpacing: "0.03em",
          opacity: cardSpring,
        }}
      >
        {clip.srcTag}
      </div>

      {/* Bottom InfoCard */}
      <div
        style={{
          position: "absolute",
          bottom: 44,
          left: 54,
          right: 54,
          zIndex: 20,
          backgroundColor: "#FAF8F4",
          borderRadius: 18,
          borderLeft: `12px solid ${clip.accent}`,
          padding: "22px 28px",
          boxShadow: "0 12px 28px rgba(0,0,0,0.35)",
          transform: `translateY(${interpolate(cardSpring, [0, 1], [14, 0])}px)`,
        }}
      >
        <div
          style={{
            color: "#1C1B19",
            fontFamily: FONT_TE,
            fontWeight: 800,
            fontSize: 34,
          }}
        >
          {clip.headline}
        </div>
        <div
          style={{
            color: "#5A554C",
            fontFamily: FONT_LAT,
            fontWeight: 700,
            fontSize: 20,
            marginTop: 6,
          }}
        >
          {clip.subEn}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export default function NandyalDeeniIjtemaReal() {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <Audio src={staticFile("12-nandyal-deeni-ijtema/voiceover.wav")} />

      {CLIPS.map((clip) => (
        <Sequence key={clip.file} from={clip.from} durationInFrames={clip.dur}>
          <ClipStage clip={clip} />
        </Sequence>
      ))}

      {/* Persistent Brand Header */}
      <div
        style={{
          position: "absolute",
          top: 72,
          left: 54,
          right: 54,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 30,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            backgroundColor: "rgba(15, 23, 42, 0.92)",
            border: "1.5px solid rgba(255,255,255,0.14)",
            padding: "12px 24px",
            borderRadius: 999,
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: "#D91E2A",
              border: "2px solid #F59E0B",
            }}
          />
          <span
            style={{
              color: "#F8FAFC",
              fontFamily: FONT_LAT,
              fontWeight: 800,
              fontSize: 20,
              letterSpacing: "0.04em",
            }}
          >
            DOTWHYFOLIO · FIELD CUT
          </span>
        </div>
        <div
          style={{
            backgroundColor: "rgba(30, 43, 62, 0.92)",
            color: "#FBBF24",
            fontFamily: FONT_LAT,
            fontWeight: 800,
            fontSize: 18,
            padding: "10px 20px",
            borderRadius: 999,
          }}
        >
          DEC 17-18 · NANDYAL
        </div>
      </div>

      {/* Safe-Zone Tenglish Subtitles */}
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          paddingBottom: 295,
          paddingInline: 76,
          pointerEvents: "none",
          zIndex: 30,
        }}
      >
        <CaptionSubtitle
          captions={captions}
          fontSize={36}
          fontWeight={700}
          color="#FFFFFF"
          box
          boxColor="#0F172A"
          boxOpacity={0.9}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
