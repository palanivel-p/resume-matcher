import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/** The picture shown when someone shares a link to the app. Drawn once, at build time. */

export const alt =
  "How well does your résumé match the job? Resume Matcher shows an example score of 58 out of 100, a good match, with found and missing skills.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// next/og only ships Geist Regular; this is the weight the site uses for headings.
const geistSemiBold = await readFile(join(process.cwd(), "assets/Geist-SemiBold.ttf"));

// What the app shows for its own sample résumé and job post.
const SCORE = 58;
const SKILLS = [
  { name: "React", found: true },
  { name: "Figma", found: true },
  { name: "Next.js", found: false },
  { name: "Docker", found: false },
];

const FOUND = { color: "#004f3b", background: "#ecfdf5", border: "2px solid #b1e4d1" };
const MISSING = { color: "#7b3306", background: "#fffbeb", border: "2px solid #f8d9b0" };

function ScoreRing() {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  return (
    <div style={{ display: "flex", position: "relative", width: 224, height: 224 }}>
      <svg width="224" height="224" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#e4e4e7" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#7ccf00"
          strokeWidth="10"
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
        <div style={{ display: "flex", fontSize: 84, lineHeight: 1, letterSpacing: "-0.03em" }}>{SCORE}</div>
        <div style={{ marginTop: 4, fontSize: 24, color: "#71717b" }}>out of 100</div>
      </div>
    </div>
  );
}

function SkillChip({ name, found }: { name: string; found: boolean }) {
  return (
    <div
      style={{
        ...(found ? FOUND : MISSING),
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "6px 18px",
        borderRadius: 999,
        fontSize: 28,
      }}
    >
      {found ? (
        // Drawn rather than typed: Geist has no "✓", and next/og would download another font to show one.
        <svg width="22" height="22" viewBox="0 0 24 24">
          <path d="M4 13l5 5L20 6" fill="none" stroke={FOUND.color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <div>!</div>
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
          background: "#fafafa",
          color: "#18181b",
          fontFamily: "Geist",
          fontWeight: 600,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 620 }}>
          <div style={{ fontSize: 34, color: "#007a55" }}>Resume Matcher</div>
          <div style={{ marginTop: 20, fontSize: 78, lineHeight: 1.08, letterSpacing: "-0.035em" }}>
            How well does your résumé match the job?
          </div>
          <div style={{ marginTop: 32, fontSize: 30, color: "#52525c" }}>Free · Private · Runs in your browser</div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            width: 396,
            padding: "40px 0",
            background: "#ffffff",
            border: "2px solid #e4e4e7",
            borderRadius: 32,
          }}
        >
          <ScoreRing />
          <div style={{ marginTop: 20, fontSize: 40, color: "#497d00" }}>Good match</div>
          <div style={{ marginTop: 24, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, width: 320 }}>
            {SKILLS.map((skill) => (
              <SkillChip key={skill.name} {...skill} />
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Geist", data: geistSemiBold, weight: 600, style: "normal" }] },
  );
}
