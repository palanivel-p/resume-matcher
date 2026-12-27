import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/** The picture shown when someone shares a link to the app. Drawn once, at build time. */

export const alt =
  "How well does your résumé match the job? Resume Matcher shows an example score of 57 out of 100, a good match, with skills that are on the résumé and skills that are missing.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const bold = await readFile(join(process.cwd(), "assets/SchibstedGrotesk-Bold.ttf"));

// The light colours from globals.css. This picture is drawn without a browser, so it can't read them from there.
const COLORS = {
  band: "#1a2660",
  onBandSoft: "#c3cdf0",
  marker: "#c6f29b",
  onMarker: "#14240a",
  paper: "#ffffff",
  ink: "#141c33",
  soft: "#46516c",
  line: "#dbe2ee",
  fair: "#4a6a00",
  fairBar: "#6d9608",
  good: "#0c6b43",
  goodSoft: "#e2f6ea",
  miss: "#ab2333",
  missSoft: "#fdecee",
};

// What the app shows for its own example.
const SCORE = 57;
const SKILLS = [
  { name: "React", found: true },
  { name: "Figma", found: true },
  { name: "Next.js", found: false },
  { name: "Docker", found: false },
];

function Logo() {
  return (
    <svg width="60" height="60" viewBox="0 0 32 32">
      <rect width="32" height="32" rx="8" fill="#3d5ce0" />
      <path d="M8 8.75h16M8 23.25h10" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      <rect x="5.5" y="12.5" width="21" height="7" rx="2" fill={COLORS.marker} />
    </svg>
  );
}

function ScoreRing() {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  return (
    <div style={{ display: "flex", position: "relative", width: 228, height: 228 }}>
      <svg width="228" height="228" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={radius} fill="none" stroke={COLORS.line} strokeWidth="11" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke={COLORS.fairBar}
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - SCORE / 100)}
          transform="rotate(-90 60 60)"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ display: "flex", fontSize: 88, lineHeight: 1, letterSpacing: "-0.02em" }}>{SCORE}</div>
        <div style={{ marginTop: 4, fontSize: 23, color: COLORS.soft }}>out of 100</div>
      </div>
    </div>
  );
}

function SkillChip({ name, found }: { name: string; found: boolean }) {
  const color = found ? COLORS.good : COLORS.miss;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "7px 16px",
        borderRadius: 12,
        fontSize: 27,
        color,
        background: found ? COLORS.goodSoft : COLORS.missSoft,
      }}
    >
      {found && (
        // Drawn rather than typed: the font has no "✓", and next/og would download another font to show one.
        <svg width="22" height="22" viewBox="0 0 24 24">
          <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <div>{name}</div>
    </div>
  );
}

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 72px",
          background: COLORS.band,
          color: COLORS.paper,
          fontFamily: "Schibsted Grotesk",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 36 }}>
            <Logo />
            <div>Resume Matcher</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", marginTop: 44, fontSize: 80, lineHeight: 1.1 }}>
            <div style={{ letterSpacing: "-0.02em" }}>How well does</div>
            <div style={{ letterSpacing: "-0.02em" }}>your résumé</div>
            <div
              style={{
                marginTop: 8,
                marginLeft: -10,
                padding: "0 10px",
                letterSpacing: "-0.02em",
                color: COLORS.onMarker,
                background: COLORS.marker,
              }}
            >
              match the job?
            </div>
          </div>
          <div style={{ marginTop: 42, fontSize: 27, color: COLORS.onBandSoft }}>Free · No sign-up · Checked on your own device</div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            width: 372,
            padding: "42px 0",
            background: COLORS.paper,
            color: COLORS.ink,
            borderRadius: 32,
          }}
        >
          <ScoreRing />
          <div style={{ marginTop: 20, fontSize: 42, color: COLORS.fair }}>Good match</div>
          <div style={{ marginTop: 22, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, width: 320 }}>
            {SKILLS.map((skill) => (
              <SkillChip key={skill.name} {...skill} />
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Schibsted Grotesk", data: bold, weight: 700, style: "normal" }] },
  );
}
