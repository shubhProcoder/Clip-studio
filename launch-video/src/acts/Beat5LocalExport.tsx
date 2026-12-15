import React, { useId } from "react";
import { AbsoluteFill, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../theme";
import { FONTS } from "../fonts";
import { actCrossTransition, clampInterp } from "../motion";
import { sigPaperFeed, sigPlatformRoll } from "../signature";
import {
  ConditionalWhipBlur,
  DirectionalBlurSvg,
  VolumetricSilkStage,
} from "../components/Atmosphere";

const PAPER_ROWS = [
  { id: "clip", text: "clip_01.mp4 · -14 LUFS", kind: "primary" },
  { id: "draft", text: "capcut_draft.json", kind: "orchid" },
  { id: "local", text: "0.0 KB/s external I/O", kind: "badge" },
] as const;

export const Beat5LocalExport: React.FC = () => {
  const frame = useCurrentFrame(); // Local 0..299 (global f1230..f1530 @ 60fps)
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, "");
  const ringGradId = `hueShiftRing-${uid}`;
  const ringBloomId = `ringAdditiveBloom-${uid}`;

  const tr = actCrossTransition(frame, 300, false, false);

  // Start Platform Roll at frame 30 so horizontal DirectionalBlurSvg never overlaps ConditionalWhipBlur
  const radius = 152;
  const roll = sigPlatformRoll(frame, fps, 30, 220, radius);
  const pct = roll.pct;
  const circum = 2 * Math.PI * radius;
  const dashOffset = circum * (1 - pct / 100);

  const ringLeadColor = interpolateColors(
    pct,
    [0, 65, 85, 100],
    [COLORS.amber, COLORS.amber, COLORS.orchid, COLORS.tealBright]
  );
  const ringTailColor = interpolateColors(
    pct,
    [0, 65, 85, 100],
    ["#D97706", COLORS.amber, COLORS.violet, COLORS.teal]
  );

  // 21.14 Paper Feed: 5 printer steps (4f move / 3f hold @30fps, 6px snappy drop), 20f stagger window
  const feeds = PAPER_ROWS.map((row, idx) =>
    sigPaperFeed(frame, fps, 42, idx, row.kind === "badge" ? 86 : 64)
  );

  const slideX = (1 - tr.enterP) * 160 - (1 - tr.exitP) * 260;
  // Keep Beat 5 visible across the 25.0s overlap while Beat 6 enters from right
  const exitHoldOpacity = frame >= 288 ? clampInterp(frame, [288, 300], [1, 0]) : 1;
  const stageOpacity = tr.enterP * exitHoldOpacity;

  return (
    <AbsoluteFill style={{ opacity: stageOpacity }}>
      <VolumetricSilkStage driftSpeed={1.05} centerGlowOpacity={0.38} />

      <ConditionalWhipBlur active={tr.isWhipActive}>
        <AbsoluteFill
          style={{
            transform: `translate3d(${slideX}px, 0, 0) scale(${tr.scale})`,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 118 }}>
            {/* 21.2 Platform Roll: Circular Dial rolls in from left with horizontal DirectionalBlurSvg <= 16px */}
            <DirectionalBlurSvg sigmaX={roll.blurX} sigmaY={0}>
              <div
                style={{
                  position: "relative",
                  width: 344,
                  height: 344,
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
                  style={{
                    position: "absolute",
                    transform: `rotate(${roll.rotDeg - 90}deg)`,
                    overflow: "visible",
                    mixBlendMode: "plus-lighter",
                  }}
                >
                  <defs>
                    <linearGradient id={ringGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={ringLeadColor} />
                      <stop offset="100%" stopColor={ringTailColor} />
                    </linearGradient>
                    <filter id={ringBloomId} x="-35%" y="-35%" width="170%" height="170%">
                      <feGaussianBlur stdDeviation="14" />
                    </filter>
                  </defs>

                  <circle
                    cx={172}
                    cy={172}
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth={14}
                  />
                  <circle
                    cx={172}
                    cy={172}
                    r={radius}
                    fill="none"
                    stroke={`url(#${ringGradId})`}
                    strokeWidth={24}
                    strokeLinecap="round"
                    strokeDasharray={circum}
                    strokeDashoffset={dashOffset}
                    filter={`url(#${ringBloomId})`}
                    opacity={0.78}
                  />
                  <circle
                    cx={172}
                    cy={172}
                    r={radius}
                    fill="none"
                    stroke={`url(#${ringGradId})`}
                    strokeWidth={11}
                    strokeLinecap="round"
                    strokeDasharray={circum}
                    strokeDashoffset={dashOffset}
                  />
                </svg>

                <span
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 96,
                    fontWeight: 800,
                    color: COLORS.white,
                    fontVariantNumeric: "tabular-nums",
                    letterSpacing: "-0.04em",
                    textShadow: `0 0 36px ${ringLeadColor}`,
                  }}
                >
                  {pct}%
                </span>
              </div>
            </DirectionalBlurSvg>

            {/* 21.14 Paper Feed: 5 printer steps feeding rows out of crisp slot edges; clipPath removed once settled */}
            <div style={{ display: "flex", flexDirection: "column", gap: 22, alignItems: "flex-start" }}>
              {PAPER_ROWS.map((row, idx) => {
                const pf = feeds[idx];
                const slotOpacity = pf.settled
                  ? 0.16
                  : clampInterp(frame, [34 + idx * 10, 46 + idx * 10], [0.25, 0.9]);
                const badgeGlowOpacity = pf.settled ? 1 : 0;

                return (
                  <div
                    key={row.id}
                    style={{
                      position: "relative",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-start",
                    }}
                  >
                    {/* Crisp printer slot edge */}
                    <div
                      style={{
                        width: row.kind === "badge" ? 420 : 520,
                        height: 1.5,
                        background:
                          row.kind === "badge"
                            ? `linear-gradient(90deg, ${COLORS.tealBright}, rgba(20, 184, 166, 0.15))`
                            : `linear-gradient(90deg, ${COLORS.orchid}, rgba(192, 132, 252, 0.12))`,
                        opacity: slotOpacity,
                      }}
                    />

                    {/* Feed viewport: clipPath strictly removed once feedProgress >= 0.99 */}
                    <div
                      style={{
                        clipPath: pf.feedProgress >= 0.99 || pf.settled ? undefined : pf.clipPath,
                        paddingTop: 12,
                        paddingBottom: 6,
                      }}
                    >
                      <div
                        style={{
                          opacity: pf.opacity,
                          transform: `translate3d(0, ${pf.translateY}px, 0)`,
                          isolation: "isolate",
                        }}
                      >
                        {row.kind === "badge" ? (
                          <div
                            style={{
                              marginTop: 4,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 14,
                              padding: "16px 32px",
                              borderRadius: 999,
                              backgroundColor: COLORS.obsidianOverlay,
                              border: `1.5px solid ${COLORS.tealBright}`,
                              boxShadow: badgeGlowOpacity
                                ? "0 0 42px rgba(20, 184, 166, 0.42)"
                                : undefined,
                              isolation: "isolate",
                              transform: "translateZ(0)",
                            }}
                          >
                            <span
                              style={{
                                width: 12,
                                height: 12,
                                borderRadius: "50%",
                                backgroundColor: COLORS.tealBright,
                                boxShadow: `0 0 12px ${COLORS.tealBright}`,
                              }}
                            />
                            <span
                              style={{
                                fontFamily: FONTS.mono,
                                fontSize: 28,
                                fontWeight: 700,
                                color: COLORS.tealBright,
                                fontVariantNumeric: "tabular-nums",
                                letterSpacing: "-0.01em",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {row.text}
                            </span>
                          </div>
                        ) : (
                          <div
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 14,
                              padding: "8px 18px",
                              borderRadius: 12,
                              backgroundColor: COLORS.obsidianOverlay,
                              isolation: "isolate",
                              transform: "translateZ(0)",
                            }}
                          >
                            <span
                              style={{
                                width: 9,
                                height: 9,
                                borderRadius: "50%",
                                backgroundColor:
                                  row.kind === "orchid" ? COLORS.orchid : COLORS.tealBright,
                              }}
                            />
                            <span
                              style={{
                                fontFamily: FONTS.mono,
                                fontSize: 36,
                                fontWeight: 600,
                                color: row.kind === "orchid" ? COLORS.orchid : COLORS.white,
                                letterSpacing: "-0.02em",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {row.text}
                            </span>
                          </div>
                        )}
                      </div>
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
