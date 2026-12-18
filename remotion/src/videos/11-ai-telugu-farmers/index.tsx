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
  durationInFrames: 6660, // 111.0s @ 60 fps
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
        fontSize: 54,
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

export default function AiTeluguFarmersRemocn() {
  const frame = useCurrentFrame();
  const beatTag =
    frame < 858
      ? "HOOK · +₹66K"
      : frame < 2472
        ? "01 · SOWING SMS"
        : frame < 4080
          ? "02 · SOIL & PEST"
          : frame < 5208
            ? "03 · AI GRADING"
            : frame < 6030
              ? "04 · VOICE AI"
              : "COMMENT AGRI";

  return (
    <AbsoluteFill style={{ backgroundColor: "#1E2B3E" }}>
      <Audio src={staticFile("11-ai-telugu-farmers/voiceover.wav")} />

      {/* Beat 0: Hook (0.00 -> 14.30s = 858f) */}
      <Sequence from={0} durationInFrames={858}>
        <HookPunch
          stop="No"
          scroll="sensors."
          lead="Telugu farmers earned"
          payoff="+₹66,000"
          hold={48}
          theme="dark"
          scale={0.82}
        />
        <FooterCard
          titleTe="కేవలం ఫోన్ మెసేజ్ తోనే అదనపు ఆదాయం!"
          subEn="Khammam & Kurnool · Zero Field Sensors Needed"
          accent="#16803C"
        />
      </Sequence>

      {/* Beat 1: ICRISAT + Microsoft SMS Sowing (14.30 -> 41.20s = 1614f) */}
      <Sequence from={858} durationInFrames={1614}>
        <Backdrop fill={{ type: "color", value: "#F2EEE5" }} padding={5} radius={2}>
          <AbsoluteFill>
            <BeatHeader
              kicker="ICRISAT + MICROSOFT · KURNOOL"
              titleTe="విత్తే టైమ్ -> తెలుగు SMS!"
              subEn="30 Years Rain Data · +10% to +30% Yield"
              accent="#0284C7"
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
                  "30-Year Rain Model\nMoisture Index Check\nBasic Keypad Telugu SMS\n+30% Kurnool Yield"
                }
                fontSize={52}
                fontWeight={800}
                color="#1E2B3E"
                distance={64}
              />
            </div>
            <FooterCard
              titleTe="స్మార్ట్ ఫోన్ లేకున్నా అలర్ట్ వస్తుంది!"
              subEn="Kurnool Groundnut Pilot · Moisture Adequacy Index"
              accent="#0284C7"
            />
          </AbsoluteFill>
        </Backdrop>
      </Sequence>

      {/* Beat 2: Khammam Saagu Baagu 1-Hr Soil Test & Leaf Scan (41.20 -> 68.00s = 1608f) */}
      <Sequence from={2472} durationInFrames={1608}>
        <Backdrop fill={{ type: "color", value: "#1E2B3E" }} padding={5} radius={2}>
          <AbsoluteFill>
            <BeatHeader
              kicker="SAAGU BAAGU · 7,000 FARMERS"
              titleTe="గంటలో మట్టి పరీక్ష & స్కాన్!"
              subEn="Rapid ML Soil Report (< 1 Hr) · Pesticide Cost -9%"
              dark
              accent="#0D9488"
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
                data={[100, 12, 91, 9]}
                labels={["Old Lab (Days)", "AI Soil (<1 Hr)", "Old Spray", "-9% Saved"]}
                width={860}
                height={460}
                barColor="#22D3EE"
                gap={28}
              />
            </div>
            <FooterCard
              titleTe="ఆకు ఫోటో తీస్తే చాలు -> తెగులు గుర్తింపు"
              subEn="Khammam District, Telangana · 1-Hour Soil Testing"
              accent="#0D9488"
            />
          </AbsoluteFill>
        </Backdrop>
      </Sequence>

      {/* Beat 3: AI Chili Quality Grading & +₹66,000/Acre (68.00 -> 86.80s = 1128f) */}
      <Sequence from={4080} durationInFrames={1128}>
        <Backdrop fill={{ type: "color", value: "#FAF8F4" }} padding={5} radius={2}>
          <AbsoluteFill>
            <BeatHeader
              kicker="COMPUTER-VISION CHILI GRADING"
              titleTe="AI గ్రేడింగ్ -> +₹66,000 లాభం!"
              subEn="+8% Sale Price · +21% Yield · +₹66,000+ / Acre"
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
                data={[8, 21, 9, 66]}
                labels={["+8% Price", "+21% Yield", "-9% Cost", "+₹66K/Acre"]}
                width={860}
                height={460}
                barColor="#D91E2A"
                gap={28}
              />
            </div>
            <FooterCard
              titleTe="మిర్చి సైజ్, రంగు లెక్కతో ఎక్కువ ధర!"
              subEn="World Economic Forum Verified Khammam Results"
              accent="#D91E2A"
            />
          </AbsoluteFill>
        </Backdrop>
      </Sequence>

      {/* Beat 4: Kisan e-Mitra + Bhashini Telugu Voice AI (86.80 -> 100.50s = 822f) */}
      <Sequence from={5208} durationInFrames={822}>
        <Backdrop fill={{ type: "color", value: "#0F172A" }} padding={5} radius={2}>
          <AbsoluteFill>
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: "translateY(-140px)",
              }}
            >
              <WaveformTitle
                title="Telugu Voice."
                accentWords={1}
                theme="dark"
                accent="#38BDF8"
                background="transparent"
                scale={0.88}
                timing={{
                  open: { start: 0, length: 20 },
                  haze: { start: 0, length: 35 },
                  sweep: { start: 22, length: 50 },
                  settle: { start: 72, length: 28 },
                  "word:0": { start: 75, length: 24 },
                  "word:1": { start: 82, length: 24 },
                  "word:2": { start: 89, length: 24 },
                }}
              />
            </div>
            <BeatHeader
              kicker="KISAN E-MITRA + BHASHINI"
              titleTe="తెలుగులో మాట్లాడండి చాలు!"
              subEn="Speak in Telugu · Hear Spoken Answers · Zero Typing"
              dark
              accent="#38BDF8"
            />
            <FooterCard
              titleTe="టైప్ చేయడం రాకున్నా AI తో మాట్లాడవచ్చు!"
              subEn="Voice-to-Voice Telugu Support via Bhashini"
              accent="#38BDF8"
            />
          </AbsoluteFill>
        </Backdrop>
      </Sequence>

      {/* Beat 5: Outro Summary & Comment AGRI CTA (100.50 -> 111.00s = 630f) */}
      <Sequence from={6030} durationInFrames={630}>
        <Backdrop fill={{ type: "color", value: "#F2EEE5" }} padding={5} radius={2}>
          <OutroSummary />
        </Backdrop>
      </Sequence>

      {/* Persistent Brand Bar & Safe-Zone Subtitles */}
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
  const pillars = [
    { tag: "01 · SMS SOWING", text: "విత్తే టైమ్ మెసేజ్ (+30% దిగుబడి)", c: "#16803C" },
    { tag: "02 · SOIL & PEST", text: "గంటలో మట్టి పరీక్ష & ఆకు స్కాన్ (-9%)", c: "#0284C7" },
    { tag: "03 · AI GRADING", text: "గ్రేడింగ్ తో ఎకరాకు +₹66,000 లాభం", c: "#D91E2A" },
    { tag: "04 · VOICE AI", text: "తెలుగులో మాట్లాడితే తెలుగులో జవాబు", c: "#D97706" },
  ];
  return (
    <AbsoluteFill>
      <BeatHeader
        kicker="4 SIMPLE WAYS AI HELPS"
        titleTe='"AGRI" అని కామెంట్ చేయండి!'
        subEn="Follow @dotwhyfolio for More Local Tech Stories"
        accent="#D97706"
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
          const op = interpolate(frame, [i * 12, i * 12 + 24], [0.25, 1], {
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
        titleTe='కామెంట్ లో "AGRI" అని టైప్ చేయండి!'
        subEn="Comment AGRI · Follow @dotwhyfolio"
        accent="#D97706"
      />
    </AbsoluteFill>
  );
};
