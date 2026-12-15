import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, GRADIENTS, SHADOWS } from "../theme";
import { FONTS } from "../fonts";
import { clampInterp, differentialPush, EASE, springProgress } from "../motion";
import { sigScreenStack } from "../signature";
import {
  ClipStudioMark,
  VolumetricSilkStage,
} from "../components/Atmosphere";

export interface Beat6ReelStackOutroProps {
  ctaVariant?: "linkedin" | "web";
}

const REELS = [
  {
    d: 0,
    video: "assets/gameplay_clean.mp4",
    facecam: "assets/facecam_clean.mp4",
    startFrom: 120,
    border: COLORS.tealBright,
  },
  {
    d: 1,
    video: "assets/gameplay_reel2.mp4",
    facecam: "assets/facecam_clean.mp4",
    startFrom: 20,
    border: COLORS.cobalt,
  },
  {
    d: 2,
    video: "assets/gameplay_reel3.mp4",
    facecam: "assets/facecam_clean.mp4",
    startFrom: 40,
    border: COLORS.violet,
  },
] as const;

export const Beat6ReelStackOutro: React.FC<Beat6ReelStackOutroProps> = ({
  ctaVariant = "linkedin",
}) => {
  const frame = useCurrentFrame(); // Local 0..299 (global f1500..f1800 @ 60fps)
  const { fps } = useVideoConfig();

  // Differential Push (30% outgoing / 100% incoming EASE.expoInOut; last beat holds instead of exiting)
  const push = differentialPush(frame, 300, {
    isFirst: false,
    isLast: true,
    distancePx: 960,
    transitionFrames: 30,
  });

  // 21.11 Screen Stack starts immediately at local 0 (25.0s) while Beat 5 ring slides out
  const stackCards = REELS.map((r) => sigScreenStack(frame, fps, 0, r.d));

  const lockupIn = springProgress(frame, fps, 16, "smooth");
  const ctaIn = springProgress(frame, fps, 40, "snappy");

  // Hold >= 30f@60fps (114..288 = 174f hold), then final 12f@60fps ease gently back toward Beat 1 capsules
  const loopBackP = clampInterp(frame, [288, 300], [0, 1], EASE.cubicInOut);
  const outroOpacity = push.opacity * (1 - loopBackP);
  const outroScale = 1 - loopBackP * 0.06;

  const ctaLabel =
    ctaVariant === "web"
      ? "Open Studio · Runs 100% Locally"
      : "github.com/shubhProcoder/Clip-studio";

  return (
    <AbsoluteFill style={{ opacity: outroOpacity }}>
      <VolumetricSilkStage driftSpeed={0.85} centerGlowOpacity={0.34} />

      <AbsoluteFill
        style={{
          transform: `translate3d(${push.x}px, 0, 0) scale(${outroScale})`,
          padding: "0 112px",
          display: "grid",
          gridTemplateColumns: "0.96fr 1.04fr",
          alignItems: "center",
          gap: 64,
        }}
      >
        {/* Left: 21.11 Screen Stack fanning left (d=0 crisp 0px blur, d=1,2 blurred with ZERO sub-20px text) */}
        <div
          style={{
            position: "relative",
            height: 680,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            paddingLeft: 160,
          }}
        >
          {[...REELS].reverse().map((reel) => {
            const st = stackCards[reel.d];
            const isFront = reel.d === 0;
            const blurFilter = !isFront && st.blurPx > 0 ? `blur(${st.blurPx}px)` : undefined;

            return (
              <div
                key={reel.d}
                style={{
                  position: "absolute",
                  width: 332,
                  height: 590,
                  borderRadius: 28,
                  backgroundColor: COLORS.obsidianDeep,
                  border: `2px solid ${reel.border}`,
                  boxShadow: SHADOWS.gameplayHalo,
                  overflow: "hidden",
                  zIndex: st.zIndex,
                  opacity: st.opacity,
                  transform: `translate3d(${st.translateX}px, ${st.translateY}px, 0) rotate(${st.rotateDeg}deg) scale(${st.scale})`,
                  filter: blurFilter,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                {/* Top 9:16 Gameplay Slice */}
                <div style={{ flex: 1.04, position: "relative", overflow: "hidden" }}>
                  <OffthreadVideo
                    src={staticFile(reel.video)}
                    startFrom={reel.startFrom}
                    muted
                    style={{
                      width: "135%",
                      height: "135%",
                      objectFit: "cover",
                      objectPosition: "35% 45%",
                    }}
                  />

                  {/* Foreground d=0 only: readable 26px badge, solid obsidian overlay */}
                  {isFront && (
                    <span
                      style={{
                        position: "absolute",
                        top: 18,
                        left: 18,
                        padding: "6px 14px",
                        borderRadius: 999,
                        backgroundColor: COLORS.obsidianOverlay,
                        border: `1.5px solid ${COLORS.tealBright}`,
                        fontFamily: FONTS.mono,
                        fontSize: 26,
                        fontWeight: 700,
                        color: COLORS.tealBright,
                        isolation: "isolate",
                        transform: "translateZ(0)",
                      }}
                    >
                      Score 94
                    </span>
                  )}
                </div>

                {/* Bottom 9:16 Facecam Slice */}
                <div
                  style={{
                    flex: 0.96,
                    position: "relative",
                    overflow: "hidden",
                    borderTop: `1.5px solid ${COLORS.hairlineBright}`,
                  }}
                >
                  <OffthreadVideo
                    src={staticFile(reel.facecam)}
                    startFrom={reel.startFrom}
                    muted
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>

                {/* Foreground d=0 only: crisp 26px Bold Pop caption (ZERO sub-20px text on d=1,2) */}
                {isFront && (
                  <div
                    style={{
                      position: "absolute",
                      top: "52%",
                      left: "50%",
                      transform: "translate(-50%, -50%) translateZ(0)",
                      isolation: "isolate",
                      padding: "8px 14px",
                      borderRadius: 14,
                      backgroundColor: COLORS.obsidianOverlay,
                      border: `1px solid ${COLORS.hairlineBright}`,
                      boxShadow: "0 12px 32px rgba(0, 0, 0, 0.84)",
                      display: "flex",
                      alignItems: "center",
                      gap: 7,
                      whiteSpace: "nowrap",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: FONTS.display,
                        fontSize: 26,
                        fontWeight: 800,
                        color: COLORS.white,
                      }}
                    >
                      NO WAY
                    </span>
                    <span
                      style={{
                        fontFamily: FONTS.display,
                        fontSize: 26,
                        fontWeight: 800,
                        color: COLORS.white,
                        padding: "2px 8px",
                        borderRadius: 8,
                        background: GRADIENTS.cobaltViolet,
                      }}
                    >
                      THAT
                    </span>
                    <span
                      style={{
                        fontFamily: FONTS.display,
                        fontSize: 26,
                        fontWeight: 800,
                        color: COLORS.white,
                      }}
                    >
                      HIT
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right: 21.9 Logo Glint + Tagline + Variant CTA */}
        <div
          style={{
            position: "relative",
            opacity: lockupIn,
            transform: `translate3d(0, ${(1 - lockupIn) * 28}px, 0) scale(${0.96 + lockupIn * 0.04})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 34,
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 680,
              height: 460,
              left: -80,
              top: -40,
              background:
                "radial-gradient(closest-side, rgba(123, 63, 228, 0.24) 0%, transparent 100%)",
              pointerEvents: "none",
            }}
          />

          <ClipStudioMark size={76} glintStart={54} />

          <h2
            style={{
              margin: 0,
              fontFamily: FONTS.display,
              fontSize: 88,
              fontWeight: 800,
              letterSpacing: "-0.04em",
              lineHeight: 1.04,
              color: COLORS.white,
              textShadow: "0 12px 48px rgba(6, 4, 12, 0.85)",
            }}
          >
            Your best plays.
            <br />
            <span>Captured</span>
            <span
              style={{
                display: "inline-block",
                width: 18,
                height: 18,
                borderRadius: "50%",
                backgroundColor: COLORS.vermilion,
                marginLeft: 6,
                boxShadow: "0 0 24px rgba(255, 77, 28, 0.9)",
              }}
            />
          </h2>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              padding: "16px 30px",
              borderRadius: 999,
              backgroundColor: "rgba(20, 184, 166, 0.14)",
              border: `1.5px solid ${COLORS.tealBright}`,
              boxShadow: "0 0 36px rgba(20, 184, 166, 0.35)",
              opacity: ctaIn,
              transform: `translate3d(0, ${(1 - ctaIn) * 14}px, 0)`,
            }}
          >
            <span
              style={{
                width: 11,
                height: 11,
                borderRadius: "50%",
                backgroundColor: COLORS.tealBright,
                boxShadow: `0 0 12px ${COLORS.tealBright}`,
              }}
            />
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 26,
                fontWeight: 600,
                color: COLORS.white,
                whiteSpace: "nowrap",
              }}
            >
              {ctaLabel}
            </span>
          </div>
        </div>
      </AbsoluteFill>

      {/* Final 12f@60fps seamless capsule geometry bridge back toward Beat 1 */}
      {loopBackP > 0.001 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            opacity: loopBackP * 0.92,
            transform: `scale(${0.84 + loopBackP * 0.04})`,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              width: 1180,
              height: 460,
              borderRadius: 230,
              background: GRADIENTS.capsule1,
              boxShadow: SHADOWS.capsuleDrop,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 920,
                height: 332,
                borderRadius: 166,
                background: GRADIENTS.capsule2,
                boxShadow: SHADOWS.capsuleDrop,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: 660,
                  height: 212,
                  borderRadius: 106,
                  background: GRADIENTS.capsule3,
                  boxShadow:
                    "0 18px 44px rgba(10, 4, 24, 0.55), inset 0 1.5px 1px rgba(255,255,255,0.32)",
                }}
              />
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
