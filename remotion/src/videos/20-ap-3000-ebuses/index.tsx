import type React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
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
  id: "20-ap-3000-ebuses",
  durationInFrames: 5147, // 85.78s @ 60 fps
  fps: 60,
  height: 1920,
  width: 1080,
};

const FONT_TE = '"Kohinoor Telugu", "Telugu Sangam MN", sans-serif';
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
        DOTWHYFOLIO · AP EV 2027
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
}> = ({ kicker, titleTe, subEn, dark = false, accent = "#16803C" }) => (
  <div
    style={{
      position: "absolute",
      top: 196,
      left: 64,
      right: 64,
      display: "flex",
      flexDirection: "column",
      gap: 12,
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

export default function Ap3000EbusesRemocn() {
  const frame = useCurrentFrame();
  const beatTag =
    frame < 412
      ? "HOOK · 3,000 EV"
      : frame < 824
        ? "01 · 1,050 SANCTIONED"
        : frame < 2000
          ? "02 · CITY SPLIT"
          : frame < 3129
            ? "03 · COLOR CODES"
            : frame < 4135
              ? "04 · LFP & REGEN"
              : "05 · GCC & CTA";

  return (
    <AbsoluteFill style={{ backgroundColor: "#1E2B3E" }}>
      <Audio src={staticFile("20-ap-3000-ebuses/voiceover.wav")} />

      {/* Beat 0: Hook (0.00 -> 6.87s = 412f) */}
      <Sequence from={0} durationInFrames={412}>
        <HookPunch
          stop="Diesel"
          scroll="out."
          lead="Before Dec 2027, AP gets"
          payoff="3,000 EVs"
          hold={48}
          theme="dark"
          scale={0.70}
        />
        <FooterCard
          titleTe="డీజిల్ ఆర్టీసీ బస్సుల స్థానంలో కొత్త ఏసీ ఫ్లీట్"
          subEn="APSRTC 2027 · 2,500 Electric + 500 AC CNG Buses"
          accent="#D91E2A"
        />
      </Sequence>

      {/* Beat 1: Sanctioned Proof (6.87 -> 13.73s = 412f) */}
      <Sequence from={412} durationInFrames={412}>
        <Backdrop fill={{ type: "color", value: "#F2EEE5" }} padding={5} radius={2}>
          <AbsoluteFill>
            <BeatHeader
              kicker="NOT JUST A PROMISE · SANCTIONED"
              titleTe="1,050 బస్సులు ఇప్పటికే మంజూరు!"
              subEn="PM e-Bus Sewa + Tirumala Ghat Special"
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
                  "1,050 PM e-Bus Sanctioned\n1,450 EVs Across 29 Depots\n500 AC CNG for Pushkarams\nZero Tailpipe Smoke"
                }
                fontSize={48}
                fontWeight={800}
                color="#1E2B3E"
                distance={60}
              />
            </div>
            <FooterCard
              titleTe="ఏ జిల్లాకు ఎన్ని బస్సులు & లోపలి టెక్నాలజీ?"
              subEn="11 Major Cities + Tirumala Ghat Allocation"
              accent="#D97706"
            />
          </AbsoluteFill>
        </Backdrop>
      </Sequence>

      {/* Beat 2: PM e-Bus Sewa 1,050 City & Tirumala Allocation (13.73 -> 33.34s = 1176f) */}
      <Sequence from={824} durationInFrames={1176}>
        <Backdrop fill={{ type: "color", value: "#FAF8F4" }} padding={5} radius={2}>
          <AbsoluteFill>
            <BeatHeader
              kicker="PM e-BUS SEWA · 1,050 SANCTIONED"
              titleTe="11 నగరాలు + తిరుమల ఘాట్ 300!"
              subEn="Vizag, VJA, Guntur, Nellore (100 ea) + 7 Cities (50 ea)"
              accent="#D91E2A"
            />
            <div
              style={{
                position: "absolute",
                top: 495,
                left: 44,
                right: 44,
                height: 540,
              }}
            >
              <AnimatedBarChart
                data={[100, 50, 300, 1050]}
                labels={["4 Big Cities", "7 Other Cities", "Tirumala Ghat", "Total Phase 1"]}
                width={860}
                height={460}
                barColor="#D91E2A"
                gap={28}
              />
            </div>
            <FooterCard
              titleTe="అమరావతి, కాకినాడ, రాజమండ్రి, కర్నూలు, కడప, అనంతపురం, తిరుపతి (50)"
              subEn="Tirumala Gets 300 High-Torque Electric Ghat Buses"
              accent="#D91E2A"
            />
          </AbsoluteFill>
        </Backdrop>
      </Sequence>

      {/* Beat 3: 1,950 Pipeline + APSRTC 3-Color Fleet Coding (33.34 -> 52.15s = 1129f) */}
      <Sequence from={2000} durationInFrames={1129}>
        <Backdrop fill={{ type: "color", value: "#1E2B3E" }} padding={5} radius={2}>
          <AbsoluteFill>
            <BeatHeader
              kicker="1,950 PIPELINE + 3-COLOR CODING"
              titleTe="29 డిపోల టెండర్లు & RGB కలర్ కోడ్!"
              subEn="1,450 EVs (29 Depots Pending) + 500 AC CNG (Pushkarams)"
              dark
              accent="#0F766E"
            />
            <div
              style={{
                position: "absolute",
                top: 470,
                left: 64,
                right: 64,
                display: "flex",
                flexDirection: "column",
                gap: 22,
              }}
            >
              {[
                { tag: "RED LIVERY", text: "లాంగ్-రూట్ సూపర్ లగ్జరీ సర్వీసులు", col: "#DC2626" },
                { tag: "GREEN LIVERY", text: "సిటీ & లోకల్ పల్లెవెలుగు EV బస్సులు", col: "#16803C" },
                { tag: "BLUE LIVERY", text: "ఇంటర్-సిటీ AC ఎక్స్ ప్రెస్ కారిడార్స్", col: "#2563EB" },
                { tag: "500 AC CNG", text: "గోదావరి పుష్కరాల రద్దీ కోసం అదనపు ఫ్లీట్", col: "#0F766E" },
              ].map((card, idx) => {
                const f = useCurrentFrame();
                const op = interpolate(f, [idx * 16, idx * 16 + 24], [0.25, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                return (
                  <div
                    key={card.tag}
                    style={{
                      opacity: op,
                      backgroundColor: "#FAF8F4",
                      borderLeft: `10px solid ${card.col}`,
                      borderRadius: 16,
                      padding: "18px 24px",
                    }}
                  >
                    <div
                      style={{
                        color: card.col,
                        fontFamily: FONT_LAT,
                        fontWeight: 800,
                        fontSize: 17,
                      }}
                    >
                      {card.tag}
                    </div>
                    <div
                      style={{
                        color: "#1C1B19",
                        fontFamily: FONT_TE,
                        fontWeight: 800,
                        fontSize: 30,
                        marginTop: 4,
                      }}
                    >
                      {card.text}
                    </div>
                  </div>
                );
              })}
            </div>
            <FooterCard
              titleTe="బస్సు రంగు చూస్తేనే రూట్ అర్థమవుతుంది!"
              subEn="Red · Green · Blue Color Coding Across APSRTC Fleet"
              accent="#0F766E"
            />
          </AbsoluteFill>
        </Backdrop>
      </Sequence>

      {/* Beat 4: LFP Battery, Regen Braking, Fast Charging (52.15 -> 68.91s = 1006f) */}
      <Sequence from={3129} durationInFrames={1006}>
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
                title="LFP + Regen."
                accentWords={1}
                theme="dark"
                accent="#34D399"
                background="transparent"
                scale={0.86}
                timing={{
                  open: { start: 0, length: 20 },
                  haze: { start: 0, length: 35 },
                  sweep: { start: 22, length: 50 },
                  settle: { start: 72, length: 28 },
                  "word:0": { start: 75, length: 24 },
                  "word:1": { start: 82, length: 24 },
                }}
              />
            </div>
            <BeatHeader
              kicker="UNDERFLOOR EV ENGINEERING"
              titleTe="160-180 km రేంజ్ + కొండలో రీఛార్జ్!"
              subEn="LFP Pack Safety · Ghat Regen Braking · 1.5-4 Hr Fast Charge"
              dark
              accent="#10B981"
            />
            <FooterCard
              titleTe="తిరుమల ఘాట్ దిగేటప్పుడు బ్రేకింగ్ తోనే ఛార్జింగ్!"
              subEn="Regenerative Braking + Depot DC Chargers (1.5-4 Hours)"
              accent="#10B981"
            />
          </AbsoluteFill>
        </Backdrop>
      </Sequence>

      {/* Beat 5: GCC Model, Wheelchair Lift & CTA (68.91 -> 85.78s = 1012f) */}
      <Sequence from={4135} durationInFrames={1012}>
        <Backdrop fill={{ type: "color", value: "#F2EEE5" }} padding={5} radius={2}>
          <OutroEconomicsCTA />
        </Backdrop>
      </Sequence>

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

const OutroEconomicsCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const pillars = [
    { tag: "CAPEX SAVING", text: "ఒక్కో బస్సు ~₹2 Cr -> GCC ~₹50/km మాత్రమే!", c: "#D97706" },
    { tag: "ACCESSIBILITY", text: "1,050 బస్సుల్లో హైడ్రాలిక్ వీల్ చెయిర్ లిఫ్ట్", c: "#2563EB" },
    { tag: "ZERO EMISSION", text: "పొగ లేని, ఇంజిన్ హీట్ లేని సైలెంట్ AC రైడ్", c: "#16803C" },
    { tag: "YOUR ROUTE", text: "మీ జిల్లా & బస్సు రూట్ పేరు కామెంట్ చేయండి!", c: "#D91E2A" },
  ];
  return (
    <AbsoluteFill>
      <BeatHeader
        kicker="GCC ECONOMICS & PASSENGER COMFORT"
        titleTe="మీ రూట్ ఏంటో కామెంట్ చేయండి!"
        subEn="Follow @dotwhyfolio · Share with Daily RTC Commuters"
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
          const op = interpolate(frame, [i * 14, i * 14 + 24], [0.25, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={p.tag}
              style={{
                opacity: op,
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
                  fontFamily: FONT_TE,
                  fontWeight: 800,
                  fontSize: 30,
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
        titleTe="మీ జిల్లా & రూట్ పేరు కామెంట్ లో రాయండి!"
        subEn="Comment Your District + Route · @dotwhyfolio"
        accent="#D91E2A"
      />
    </AbsoluteFill>
  );
};
