import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, SHADOWS } from "../theme";
import { FONTS } from "../fonts";
import { clampInterp, differentialPush, EASE, springProgress } from "../motion";
import { sigScreenStack } from "../signature";
import { ClipStudioMark, VolumetricSilkStage } from "../components/Atmosphere";

export interface Beat6ReelStackOutroProps {
  ctaVariant?: "linkedin" | "web";
}

const REELS = [
  { d: 0, video: "assets/gameplay_clean.mp4", facecam: "assets/facecam_clean.mp4", startFrom: 120 },
  { d: 1, video: "assets/gameplay_reel2.mp4", facecam: "assets/facecam_clean.mp4", startFrom: 20 },
  { d: 2, video: "assets/gameplay_reel3.mp4", facecam: "assets/facecam_clean.mp4", startFrom: 40 },
] as const;

const TRACK_BARS = [
  { label: "V1", color: "linear-gradient(90deg, #2B4AE8, #5B7BFF)", width: "68%" },
  { label: "TX", color: "linear-gradient(90deg, #64748B, #94A3B8)", width: "54%" },
  { label: "A1", color: "linear-gradient(90deg, #10B981, #34D399)", width: "80%" },
  { label: "FX", color: "linear-gradient(90deg, #1E293B, #334155)", width: "62%" },
] as const;

export const Beat6ReelStackOutro: React.FC<Beat6ReelStackOutroProps> = ({
  ctaVariant = "linkedin",
}) => {
  const frame = useCurrentFrame(); // Local 0..299 (global f1500..f1799 @ 60fps)
  const { fps } = useVideoConfig();

  const push = differentialPush(frame, 300, {
    isFirst: false,
    isLast: true,
    distancePx: 960,
    transitionFrames: 30,
  });

  const stackCards = REELS.map((r) => sigScreenStack(frame, fps, 0, r.d));
  const barsIn = springProgress(frame, fps, 14, "snappy");
  const lockupIn = springProgress(frame, fps, 18, "smooth");
  const ctaIn = springProgress(frame, fps, 38, "snappy");

  const loopBackP = clampInterp(frame, [288, 300], [0, 1], EASE.cubicInOut);
  const outroOpacity = push.opacity * (1 - loopBackP);
  const outroScale = 1 - loopBackP * 0.05;

  const ctaLabel =
    ctaVariant === "web" ? "Open Studio · Local Engine" : "clipstudios.vercel.app";

  return (
    <AbsoluteFill style={{ opacity: outroOpacity }}>
      {/* Exact Frame 4 Luminous Sky-Periwinkle to Coral-Amber Backdrop */}
      <VolumetricSilkStage variant="outro" driftSpeed={0.8} />

      <AbsoluteFill
        style={{
          transform: `translate3d(${push.x}px, 0, 0) scale(${outroScale})`,
          padding: "0 100px",
          display: "grid",
          gridTemplateColumns: "1.12fr 0.88fr",
          alignItems: "center",
          gap: 36,
        }}
      >
        {/* Left: 3 Fanned 9:16 Dark-Obsidian Reels (FACECAM TOP / GAMEPLAY BOTTOM) + 4 Glass Track Bars */}
        <div style={{ position: "relative", height: 700, display: "flex", alignItems: "center" }}>
          <div style={{ position: "relative", width: 580, height: 640, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {[...REELS].reverse().map((reel) => {
              const st = stackCards[reel.d];
              const isFront = reel.d === 0;
              const blurFilter = !isFront && st.blurPx > 0 ? `blur(${st.blurPx}px)` : undefined;

              return (
                <div
                  key={reel.d}
                  style={{
                    position: "absolute",
                    width: 326,
                    height: 580,
                    borderRadius: 34,
                    backgroundColor: COLORS.obsidianStrong,
                    border: `2.5px solid ${isFront ? "rgba(255,255,255,0.42)" : "rgba(255,255,255,0.18)"}`,
                    boxShadow: SHADOWS.obsidianCard,
                    overflow: "hidden",
                    zIndex: st.zIndex,
                    opacity: st.opacity,
                    transform: `translate3d(${st.translateX}px, ${st.translateY}px, 0) rotate(${st.rotateDeg}deg) scale(${st.scale})`,
                    filter: blurFilter,
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  {/* TOP: FACECAM (35%) */}
                  <div style={{ flex: 35, position: "relative", overflow: "hidden", borderBottom: "2px solid rgba(255,255,255,0.22)" }}>
                    <OffthreadVideo
                      src={staticFile(reel.facecam)}
                      startFrom={reel.startFrom}
                      muted
                      style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 35%", transform: "scale(1.16)" }}
                    />
                  </div>

                  {/* BOTTOM: GAMEPLAY (65%) */}
                  <div style={{ flex: 65, position: "relative", overflow: "hidden" }}>
                    <OffthreadVideo
                      src={staticFile(reel.video)}
                      startFrom={reel.startFrom}
                      muted
                      style={{ width: "140%", height: "140%", objectFit: "cover", objectPosition: "34% 48%" }}
                    />
                  </div>

                  {isFront && (
                    <div
                      style={{
                        position: "absolute",
                        top: "38.5%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        padding: "6px 18px",
                        borderRadius: 12,
                        backgroundColor: "rgba(12, 13, 17, 0.90)",
                        border: "1.5px solid rgba(255,255,255,0.28)",
                        fontFamily: FONTS.display,
                        fontSize: 42,
                        fontWeight: 800,
                        letterSpacing: "-0.02em",
                        color: "#FFFFFF",
                        whiteSpace: "nowrap",
                      }}
                    >
                      CLUTCH
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* 4 Floating Translucent Glass CapCut Multi-Track Bars */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
              width: 296,
              marginLeft: -18,
              zIndex: 10,
              opacity: barsIn,
              transform: `translateX(${(1 - barsIn) * 32}px)`,
            }}
          >
            {TRACK_BARS.map((tb, i) => (
              <div
                key={i}
                style={{
                  height: 38,
                  borderRadius: 11,
                  background: "rgba(255, 255, 255, 0.50)",
                  border: "1.5px solid rgba(255, 255, 255, 0.84)",
                  boxShadow: "0 10px 24px rgba(15, 23, 52, 0.14)",
                  padding: "6px 8px",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 700, color: COLORS.inkSlate, width: 20 }}>
                  {tb.label}
                </span>
                <div style={{ width: tb.width, height: "100%", borderRadius: 6, background: tb.color }} />
              </div>
            ))}
          </div>
        </div>

        {/* Right: Beveled 3D Clip Studio Icon + Diagonal Glint + Editorial Lockup (Exact Frame 4!) */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 20,
            opacity: lockupIn,
            transform: `translate3d(0, ${(1 - lockupIn) * 28}px, 0)`,
          }}
        >
          <ClipStudioMark size={172} glintStart={54} stacked darkText />

          <p
            style={{
              margin: 0,
              fontFamily: FONTS.display,
              fontSize: 30,
              fontWeight: 500,
              letterSpacing: "-0.02em",
              color: COLORS.inkSlate,
            }}
          >
            Long streams in. Editable clips out.
          </p>

          <div
            style={{
              marginTop: 8,
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              padding: "14px 28px",
              borderRadius: 999,
              backgroundColor: COLORS.obsidianStrong,
              boxShadow: SHADOWS.obsidianCard,
              opacity: ctaIn,
              transform: `scale(${0.94 + ctaIn * 0.06})`,
            }}
          >
            <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: COLORS.vermilion }} />
            <span style={{ fontFamily: FONTS.mono, fontSize: 22, fontWeight: 600, color: COLORS.white }}>
              {ctaLabel}
            </span>
          </div>

          {ctaVariant === "linkedin" && (
            <span style={{ fontFamily: FONTS.mono, fontSize: 18, color: COLORS.inkSlate, opacity: ctaIn }}>
              github.com/shubhProcoder/Clip-studio · AGPL-3.0
            </span>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
