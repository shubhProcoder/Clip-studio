import React, { useId } from "react";
import { AbsoluteFill, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, SHADOWS } from "../theme";
import { FONTS } from "../fonts";
import { actCrossTransition, clampInterp } from "../motion";
import { sigPaperFeed, sigPlatformRoll } from "../signature";
import { ConditionalWhipBlur, DirectionalBlurSvg, VolumetricSilkStage } from "../components/Atmosphere";

// Verified actual outputs written by Clip Studio (src/streamclipper/render.py, draft/writer.py)
const PAPER_ROWS = [
  { id: "clip", text: "clip_01.mp4 · -11.0 LUFS", kind: "primary" },
  { id: "draft", text: "draft_content.json", kind: "accent" },
  { id: "spec", text: "30 fps · Local FFmpeg Render", kind: "badge" },
] as const;

export const Beat5LocalExport: React.FC = () => {
  const frame = useCurrentFrame(); // Local 0..299 (global f1230..f1529 @ 60fps)
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, "");
  const ringGradId = `b5Ring-${uid}`;

  const tr = actCrossTransition(frame, 300, false, false);
  const radius = 148;
  const roll = sigPlatformRoll(frame, fps, 30, 220, radius);
  const pct = roll.pct;
  const circum = 2 * Math.PI * radius;
  const dashOffset = circum * (1 - pct / 100);

  const ringLead = interpolateColors(pct, [0, 65, 85, 100], [COLORS.amber, COLORS.amber, COLORS.cobalt, COLORS.tealBright]);
  const ringTail = interpolateColors(pct, [0, 65, 85, 100], ["#F97316", COLORS.amber, COLORS.violet, COLORS.teal]);

  const feeds = PAPER_ROWS.map((row, idx) => sigPaperFeed(frame, fps, 42, idx, row.kind === "badge" ? 82 : 66));
  const slideX = (1 - tr.enterP) * 160 - (1 - tr.exitP) * 260;
  const exitHoldOpacity = frame >= 288 ? clampInterp(frame, [288, 300], [1, 0]) : 1;

  return (
    <AbsoluteFill style={{ opacity: tr.enterP * exitHoldOpacity }}>
      <VolumetricSilkStage variant="hero" driftSpeed={1.05} />

      <ConditionalWhipBlur active={tr.isWhipActive}>
        <AbsoluteFill
          style={{
            transform: `translate3d(${slideX}px, 0, 0) scale(${tr.scale})`,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 96 }}>
            {/* Rolling Dark Obsidian Dial Housing */}
            <DirectionalBlurSvg sigmaX={roll.blurX} sigmaY={0}>
              <div
                style={{
                  position: "relative",
                  width: 368,
                  height: 368,
                  borderRadius: "50%",
                  backgroundColor: COLORS.obsidianStrong,
                  border: "2px solid rgba(255,255,255,0.18)",
                  boxShadow: SHADOWS.obsidianCard,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: roll.opacity,
                  transform: `translate3d(${roll.currentX}px, 0, 0)`,
                }}
              >
                <svg
                  width={344}
                  height={344}
                  viewBox="0 0 344 344"
                  style={{ position: "absolute", transform: `rotate(${roll.rotDeg - 90}deg)` }}
                >
                  <defs>
                    <linearGradient id={ringGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={ringLead} />
                      <stop offset="100%" stopColor={ringTail} />
                    </linearGradient>
                  </defs>
                  <circle cx={172} cy={172} r={radius} fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth={14} />
                  <circle
                    cx={172}
                    cy={172}
                    r={radius}
                    fill="none"
                    stroke={`url(#${ringGradId})`}
                    strokeWidth={14}
                    strokeLinecap="round"
                    strokeDasharray={circum}
                    strokeDashoffset={dashOffset}
                  />
                </svg>

                <span
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 92,
                    fontWeight: 800,
                    color: COLORS.white,
                    fontVariantNumeric: "tabular-nums",
                    letterSpacing: "-0.04em",
                  }}
                >
                  {pct}%
                </span>
              </div>
            </DirectionalBlurSvg>

            {/* Paper Feed Outputs (solid obsidian chips, zero backdropFilter text dropout) */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-start" }}>
              {PAPER_ROWS.map((row, idx) => {
                const pf = feeds[idx];
                return (
                  <div
                    key={row.id}
                    style={{
                      clipPath: pf.feedProgress >= 0.99 || pf.settled ? undefined : pf.clipPath,
                      paddingTop: 6,
                      paddingBottom: 6,
                    }}
                  >
                    <div
                      style={{
                        opacity: pf.opacity,
                        transform: `translate3d(0, ${pf.translateY}px, 0) translateZ(0)`,
                        isolation: "isolate",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 14,
                        padding: row.kind === "badge" ? "16px 30px" : "14px 26px",
                        borderRadius: row.kind === "badge" ? 999 : 16,
                        backgroundColor: COLORS.obsidianOverlay,
                        border: `1.5px solid ${row.kind === "badge" ? COLORS.tealBright : COLORS.hairlineBright}`,
                        boxShadow: SHADOWS.obsidianCard,
                      }}
                    >
                      <span
                        style={{
                          width: 11,
                          height: 11,
                          borderRadius: "50%",
                          backgroundColor: row.kind === "accent" ? COLORS.orchid : COLORS.tealBright,
                        }}
                      />
                      <span
                        style={{
                          fontFamily: FONTS.mono,
                          fontSize: row.kind === "badge" ? 26 : 32,
                          fontWeight: 600,
                          color: row.kind === "badge" ? COLORS.tealBright : COLORS.white,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {row.text}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </AbsoluteFill>
      </ConditionalWhipBlur>
    </AbsoluteFill>
  );
};
