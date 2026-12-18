import type React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
} from "remotion";
import type { Caption } from "@remotion/captions";
import { HookPunch } from "@/components/remocn/hook-punch";
import { Backdrop } from "@/components/remocn/backdrop";
import { LineByLineSlide } from "@/components/remocn/line-by-line-slide";
import { AnimatedBarChart } from "@/components/remocn/animated-bar-chart";
import { WaveformTitle } from "@/components/remocn/waveform-title";
import { CaptionSubtitle } from "@/components/remocn/caption-subtitle";
import rawCaptions from "./captions.json";

const captions = rawCaptions as Caption[];

export const meta = {
  durationInFrames: 5910, // 98.5s @ 60 fps
  fps: 60,
  height: 1920,
  width: 1080,
};

const FONT_TE = '"Nirmala UI", "Kohinoor Telugu", "Telugu Sangam MN", sans-serif';
const FONT_LAT =
  '-apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';

const BrandBar: React.FC<{ beatTag: string }> = ({ beatTag }) => (
  <div
    style={{
      position: "absolute",
      top: 78,
      left: 54,
      right: 54,
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      zIndex: 20,
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        backgroundColor: "#1E2B3E",
        padding: "12px 24px",
        borderRadius: 999,
        boxShadow: "0 8px 24px rgba(15,22,34,0.25)",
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
        DOTWHYFOLIO · REMOCN
      </span>
    </div>
    <div
      style={{
        backgroundColor: "rgba(30, 43, 62, 0.9)",
        color: "#FBBF24",
        fontFamily: FONT_LAT,
        fontWeight: 800,
        fontSize: 18,
        padding: "10px 20px",
        borderRadius: 999,
      }}
    >
      {beatTag}
    </div>
  </div>
);

const BeatHeader: React.FC<{
  kicker: string;
  titleTe: string;
  subEn: string;
  dark?: boolean;
  accent?: string;
}> = ({ kicker, titleTe, subEn, dark = false, accent = "#16803C" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const ty = interpolate(enter, [0, 1], [28, 0]);
  return (
    <div
      style={{
        position: "absolute",
        top: 196,
        left: 64,
        right: 64,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        opacity: enter,
        transform: `translateY(${ty}px)`,
      }}
    >
      <div
        style={{
          alignSelf: "flex-start",
          backgroundColor: accent,
          color: "#FFFDF7",
          fontFamily: FONT_LAT,
          fontWeight: 800,
          fontSize: 18,
          padding: "8px 18px",
          borderRadius: 999,
        }}
      >
        {kicker}
      </div>
      <div
        style={{
          color: dark ? "#F8FAFC" : "#1C1B19",
          fontFamily: FONT_TE,
          fontWeight: 800,
          fontSize: 52,
          lineHeight: 1.2,
        }}
      >
        {titleTe}
      </div>
      <div
        style={{
          color: dark ? "#94A3B8" : "#5A554C",
          fontFamily: FONT_LAT,
          fontWeight: 700,
          fontSize: 24,
        }}
      >
        {subEn}
      </div>
    </div>
  );
};

const FooterCard: React.FC<{
  titleTe: string;
  subEn: string;
  accent: string;
}> = ({ titleTe, subEn, accent }) => (
  <div
    style={{
      position: "absolute",
      bottom: 44,
      left: 54,
      right: 54,
      backgroundColor: "#FAF8F4",
      borderRadius: 18,
      borderLeft: `12px solid ${accent}`,
      padding: "22px 28px",
      boxShadow: "0 12px 28px rgba(20,22,24,0.18)",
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
      {titleTe}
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
      {subEn}
    </div>
  </div>
);

export default function NandyalDeeniIjtemaRemocn() {
  const frame = useCurrentFrame();
  const beatTag =
    frame < 663
      ? "HOOK · DEC 17-18"
      : frame < 1310
        ? "01 · ZERO PAYROLL"
        : frame < 2333
          ? "02 · MEANING"
          : frame < 2700
            ? "REHOOK · LOGISTICS"
            : frame < 4147
              ? "03 · SCALE & INFRA"
              : frame < 4504
                ? "REHOOK · TRAFFIC"
                : frame < 5440
                  ? "04 · NANDYAL NH-40"
                  : "COMMENT IJTEMA";

  return (
    <AbsoluteFill style={{ backgroundColor: "#1E2B3E" }}>
      <Audio src={staticFile("12-nandyal-deeni-ijtema/voiceover.wav")} />

      {/* Beat 0: Hook (0.00 -> 11.05s = 663f) */}
      <Sequence from={0} durationInFrames={663}>
        <HookPunch
          stop="Zero"
          scroll="chaos."
          lead="100,000+ gather at"
          payoff="Ijtema"
          hold={48}
          theme="dark"
          scale={0.76}
        />
        <FooterCard
          titleTe="డిసెంబర్ 17-18 · నంద్యాల దీనీ ఇజ్తిమా!"
          subEn="Nandyal · Kurnool · Kadapa Joint Congregation"
          accent="#D91E2A"
        />
      </Sequence>

      {/* Beat 1: Lock-In Zone — Zero Payroll Tent City (11.05 -> 21.83s = 647f) */}
      <Sequence from={663} durationInFrames={647}>
        <Backdrop fill={{ type: "color", value: "#F2EEE5" }} padding={5} radius={2}>
          <AbsoluteFill>
            <BeatHeader
              kicker="ZERO PAID STAFF · VOLUNTEER CITY"
              titleTe="రోజుల్లోనే తాత్కాలిక నగరం!"
              subEn="Volunteers Build a Pop-Up Town on Bare Fields"
              accent="#0F766E"
            />
            <div
              style={{
                position: "absolute",
                top: 440,
                left: 60,
                right: 60,
                height: 620,
              }}
            >
              <LineByLineSlide
                text={
                  "Zero Paid Crew\nOpen Ground -> Tent City\nSector Camps by District\n100% Khidmat Service"
                }
                fontSize={52}
                fontWeight={800}
                color="#1E2B3E"
                distance={64}
              />
            </div>
            <FooterCard
              titleTe="పైసా జీతం లేకుండా వాలంటీర్ల సేవ!"
              subEn="Unpaid Community Teams Coordinate Every Detail"
              accent="#0F766E"
            />
          </AbsoluteFill>
        </Backdrop>
      </Sequence>

      {/* Beat 2: Body Block 1 — Meaning & 4 Pillars (21.83 -> 38.88s = 1023f) */}
      <Sequence from={1310} durationInFrames={1023}>
        <Backdrop fill={{ type: "color", value: "#1E2B3E" }} padding={5} radius={2}>
          <AbsoluteFill>
            <BeatHeader
              kicker="DEENI (FAITH) + IJTEMA (GATHERING)"
              titleTe="దీనీ ఇజ్తిమా ఎలా నడుస్తుంది?"
              subEn="2-3 Days · Zero Politics · Spiritual Focus"
              dark
              accent="#0284C7"
            />
            <div
              style={{
                position: "absolute",
                top: 440,
                left: 60,
                right: 60,
                height: 640,
              }}
            >
              <LineByLineSlide
                text={
                  "01 · 5 Daily Prayers (Namaz)\n02 · Bayan (Moral Talks)\n03 · Simple Mass Nikah\n04 · Final Collective Dua"
                }
                fontSize={48}
                fontWeight={800}
                color="#F8FAFC"
                distance={56}
              />
            </div>
            <FooterCard
              titleTe="నమాజ్ · బయాన్ · సింపుల్ నికాహ్ · దువా"
              subEn="Strictly Non-Political Spiritual Congregation"
              accent="#0284C7"
            />
          </AbsoluteFill>
        </Backdrop>
      </Sequence>

      {/* Beat 3: Rehook 1 — Water, Food, Tents (38.88 -> 45.00s = 367f) */}
      <Sequence from={2333} durationInFrames={367}>
        <Backdrop fill={{ type: "color", value: "#0F172A" }} padding={5} radius={2}>
          <AbsoluteFill>
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: "translateY(-130px)",
              }}
            >
              <WaveformTitle
                title="Water, Food, Tents."
                accentWords={2}
                theme="dark"
                accent="#FBBF24"
                background="transparent"
                scale={0.85}
                timing={{
                  open: { start: 0, length: 18 },
                  haze: { start: 0, length: 30 },
                  sweep: { start: 20, length: 45 },
                  settle: { start: 65, length: 24 },
                  "word:0": { start: 68, length: 22 },
                  "word:1": { start: 76, length: 22 },
                  "word:2": { start: 84, length: 22 },
                }}
              />
            </div>
            <BeatHeader
              kicker="THE HIDDEN LOGISTICS"
              titleTe="లక్షల మందికి ఇవన్నీ ఎలా ప్లాన్ చేస్తారు?"
              subEn="Borewells · Kitchens · Sector Tents · Highway Plans"
              dark
              accent="#FBBF24"
            />
            <FooterCard
              titleTe="వందల ఎకరాల్లో 24/7 గ్రౌండ్ మేనేజ్మెంట్!"
              subEn="How Volunteers Run Mega-Scale Amenities"
              accent="#FBBF24"
            />
          </AbsoluteFill>
        </Backdrop>
      </Sequence>

      {/* Beat 4: Body Block 2 — Scale & Infrastructure (45.00 -> 69.12s = 1447f) */}
      <Sequence from={2700} durationInFrames={1447}>
        <Backdrop fill={{ type: "color", value: "#FAF8F4" }} padding={5} radius={2}>
          <AbsoluteFill>
            <BeatHeader
              kicker="VERIFIED ATTENDANCE & VOLUNTEER TEAMS"
              titleTe="1 లక్ష+ నుంచి 20 లక్షల దాకా!"
              subEn="Kadapa 1L+ (Jan 2026) · Bhopal & Dhaka 10-20L"
              accent="#D91E2A"
            />
            <div
              style={{
                position: "absolute",
                top: 520,
                left: 40,
                right: 40,
                height: 540,
              }}
            >
              <AnimatedBarChart
                data={[28, 100, 58, 82]}
                labels={["Kadapa (1L+)", "Bhopal (15L)", "4 Teams", "Pipelines"]}
                width={860}
                height={460}
                barColor="#D91E2A"
                gap={28}
              />
            </div>
            <FooterCard
              titleTe="బోర్లు · పైప్ లైన్లు · వుజూ & టాయిలెట్ బ్లాకులు"
              subEn="Safai · Traffic · Food · Medical Volunteer Committees"
              accent="#D91E2A"
            />
          </AbsoluteFill>
        </Backdrop>
      </Sequence>

      {/* Beat 5: Rehook 2 + Body Block 3 — Kitchens & Nandyal NH-40 (69.12 -> 90.66s = 1292f) */}
      <Sequence from={4147} durationInFrames={1293}>
        <Backdrop fill={{ type: "color", value: "#1E2B3E" }} padding={5} radius={2}>
          <AbsoluteFill>
            <BeatHeader
              kicker="DEC 17-18 · NANDYAL NH-40 SETUP"
              titleTe="కిచెన్లు & NH-40 ట్రాఫిక్ ప్లాన్!"
              subEn="Opposite Santhiram Medical College · 15.49 N, 78.42 E"
              dark
              accent="#D97706"
            />
            <div
              style={{
                position: "absolute",
                top: 440,
                left: 60,
                right: 60,
                height: 620,
              }}
            >
              <LineByLineSlide
                text={
                  "Self-Cook Group Stations\n24/7 Volunteer Kitchens\nNH-40 Zoned Parking\nPolice Traffic Diversions"
                }
                fontSize={48}
                fontWeight={800}
                color="#F8FAFC"
                distance={60}
              />
            </div>
            <FooterCard
              titleTe="నంద్యాల · కర్నూలు · కడప ఉమ్మడి దీనీ ఇజ్తిమా"
              subEn="December 17-18, 2026 · Ground Setups Active"
              accent="#D97706"
            />
          </AbsoluteFill>
        </Backdrop>
      </Sequence>

      {/* Beat 6: CTA End Card (90.66 -> 98.50s = 470f) */}
      <Sequence from={5440} durationInFrames={470}>
        <Backdrop fill={{ type: "color", value: "#F2EEE5" }} padding={5} radius={2}>
          <OutroSummary />
        </Backdrop>
      </Sequence>

      {/* Persistent Brand Bar & Safe-Zone Tenglish Subtitles */}
      <BrandBar beatTag={beatTag} />
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          paddingBottom: 300,
          paddingInline: 76,
          pointerEvents: "none",
          zIndex: 15,
        }}
      >
        <CaptionSubtitle
          captions={captions}
          fontSize={36}
          fontWeight={700}
          color="#FFFFFF"
          box
          boxColor="#1E2B3E"
          boxOpacity={0.92}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

const OutroSummary: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pillars = [
    { tag: "01 · MEANING", text: "Deeni (Faith) + Ijtema (Gathering)", c: "#0284C7" },
    { tag: "02 · SCALE", text: "Kadapa 1L+ · Mega Ijtemas 10-20 Lakh", c: "#16803C" },
    { tag: "03 · VOLUNTEERS", text: "Zero Payroll · Water, Tents & Kitchens", c: "#D91E2A" },
    { tag: "04 · NANDYAL NH-40", text: "Dec 17-18 · Near Santhiram Medical College", c: "#D97706" },
  ];
  return (
    <AbsoluteFill>
      <BeatHeader
        kicker="GROUND-LEVEL EXPLAINER"
        titleTe='"IJTEMA" అని కామెంట్ చేయండి!'
        subEn="Follow @dotwhyfolio for More Rayalaseema Stories"
        accent="#D91E2A"
      />
      <div
        style={{
          position: "absolute",
          top: 470,
          left: 64,
          right: 64,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        {pillars.map((p, i) => {
          const prog = spring({
            frame: Math.max(0, frame - i * 8),
            fps,
            config: { damping: 16, stiffness: 130 },
          });
          const ty = interpolate(prog, [0, 1], [24, 0]);
          return (
            <div
              key={p.tag}
              style={{
                opacity: prog,
                transform: `translateY(${ty}px)`,
                backgroundColor: "#FAF8F4",
                border: `2.5px solid ${p.c}`,
                borderRadius: 16,
                padding: "20px 26px",
              }}
            >
              <div
                style={{
                  color: p.c,
                  fontFamily: FONT_LAT,
                  fontWeight: 800,
                  fontSize: 16,
                }}
              >
                {p.tag}
              </div>
              <div
                style={{
                  color: "#1C1B19",
                  fontFamily: FONT_LAT,
                  fontWeight: 800,
                  fontSize: 28,
                  marginTop: 6,
                }}
              >
                {p.text}
              </div>
            </div>
          );
        })}
      </div>
      <FooterCard
        titleTe='కామెంట్ లో "IJTEMA" అని టైప్ చేయండి!'
        subEn="Comment IJTEMA · Follow @dotwhyfolio"
        accent="#D91E2A"
      />
    </AbsoluteFill>
  );
};
