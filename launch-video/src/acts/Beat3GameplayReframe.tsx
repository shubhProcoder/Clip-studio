import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, SHADOWS } from "../theme";
import { FONTS } from "../fonts";
import { clampInterp, differentialPush, EASE, F, scaleThrough, springProgress, tween } from "../motion";
import { VolumetricSilkStage } from "../components/Atmosphere";

const MOTION_BARS = [
  16, 20, 24, 28, 32, 36, 44, 52, 60, 74, 92, 100, 78, 56, 46, 52, 42, 48, 38, 34, 40, 32, 26, 22,
];

export const Beat3GameplayReframe: React.FC = () => {
  const frame = useCurrentFrame(); // Local 0..359 (global f570..f929 @ 60fps)
  const { fps } = useVideoConfig();

  const enter = scaleThrough(frame, 0, F(15), 0.9, 1.0, EASE.expoOut, "in");
  const exitPush = differentialPush(frame, 360, {
    isFirst: true,
    isLast: false,
    distancePx: 1440,
    transitionFrames: 30,
  });

  // Phase A (local 0..146): Frame 2 — 3D Isometric Multi-Signal Timeline Sculpture
  const deckExitP = tween(frame, 118, 28, 0, 1, EASE.expoInOut);
  const deckOpacity = 1 - deckExitP;
  const laserP = tween(frame, 4, 86, 0.14, 0.5, EASE.cubicInOut);
  const deckLift = clampInterp(frame, [0, 28], [44, 0], EASE.expoOut);

  // Phase B (local 118..360): Frame 3 — 16:9 -> 9:16 Split-Crop Morph w/ Glowing Ribbons
  const morphEnterP = tween(frame, 122, 30, 0, 1, EASE.expoOut);
  const ribbonP = tween(frame, 146, 42, 0, 1, EASE.cubicInOut);
  const reelPop = frame >= 158 ? springProgress(frame, fps, 158, "snappy") : 0;
  const captionPop = frame >= 186 ? springProgress(frame, fps, 186, "snappy") : 0;

  // Dynamic background switch from bright Mesh (Frame 2) to Luminous Twilight-Coral (Frame 3)
  const showFrame3Bg = clampInterp(frame, [118, 152], [0, 1], EASE.cubicInOut);

  const audioWavePath = "M 0 64 Q 70 60 140 50 T 280 56 T 420 40 T 520 12 Q 555 0 588 32 T 720 52 T 860 44 T 1000 54 T 1120 60";
  const chatWavePath = "M 0 66 Q 110 64 220 58 T 410 42 Q 520 16 610 24 T 820 42 T 1000 30 T 1120 34";

  return (
    <AbsoluteFill style={{ opacity: enter.opacity * exitPush.opacity }}>
      {/* Frame 2 Background: Bright 6-Point Mixed Mesh */}
      <VolumetricSilkStage variant="mesh" driftSpeed={1.0} />
      {/* Frame 3 Background: Luminous Twilight-Periwinkle to Coral */}
      {showFrame3Bg > 0.01 && (
        <AbsoluteFill style={{ opacity: showFrame3Bg }}>
          <VolumetricSilkStage variant="hero" driftSpeed={1.0} />
        </AbsoluteFill>
      )}

      <AbsoluteFill
        style={{
          transform: `translate3d(${exitPush.exitX}px, 0, 0) scale(${enter.scale * exitPush.outgoingScale})`,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* ═══ PHASE A: 3D Multi-Signal Timeline Sculpture (Exact Frame 2 Match!) ═══ */}
        {deckOpacity > 0.01 && (
          <div
            style={{
              position: "absolute",
              opacity: deckOpacity,
              transform: `perspective(1800px) rotateX(22deg) rotateZ(-10deg) translateY(${deckLift - deckExitP * 60}px) scale(${1 - deckExitP * 0.08})`,
              width: 1240,
              padding: "36px 42px",
              borderRadius: 34,
              background: "linear-gradient(155deg, rgba(255,255,255,0.88) 0%, rgba(235,242,252,0.76) 100%)",
              border: "2px solid rgba(255,255,255,0.92)",
              boxShadow: SHADOWS.frostedDeck,
              display: "flex",
              flexDirection: "column",
              gap: 22,
            }}
          >
            {/* Vertical Cobalt Laser Playhead slicing all 3 lanes + 00:42:18 obsidian tag */}
            <div
              style={{
                position: "absolute",
                top: -42,
                bottom: -14,
                left: `calc(42px + ${(laserP * 1156).toFixed(1)}px)`,
                width: 4,
                background: "linear-gradient(180deg, #FFFFFF 0%, #2B4AE8 45%, #14B8A6 100%)",
                boxShadow: "0 0 28px rgba(43, 74, 232, 0.9), 0 0 10px #FFFFFF",
                zIndex: 8,
                pointerEvents: "none",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: -36,
                  left: "50%",
                  transform: "translateX(-50%)",
                  padding: "10px 22px",
                  borderRadius: 12,
                  backgroundColor: COLORS.obsidianStrong,
                  border: "1.5px solid rgba(255,255,255,0.22)",
                  fontFamily: FONTS.mono,
                  fontSize: 28,
                  fontWeight: 700,
                  color: COLORS.white,
                  whiteSpace: "nowrap",
                  boxShadow: "0 12px 28px rgba(15, 23, 52, 0.42)",
                }}
              >
                00:42:18
              </div>
            </div>

            {/* Lane 1: Electric Cobalt Audio Wave */}
            <div style={{ position: "relative", height: 96, borderRadius: 18, background: "rgba(43,74,232,0.10)", border: "1.5px solid rgba(43,74,232,0.32)", overflow: "hidden", padding: "12px 0" }}>
              <svg width="100%" height="100%" viewBox="0 0 1120 74" preserveAspectRatio="none">
                <path d={`${audioWavePath} L 1120 74 L 0 74 Z`} fill="rgba(43,74,232,0.26)" />
                <path d={audioWavePath} fill="none" stroke={COLORS.cobalt} strokeWidth={5} />
              </svg>
              <span style={{ position: "absolute", left: 18, top: 12, fontFamily: FONTS.mono, fontSize: 16, fontWeight: 700, letterSpacing: "0.08em", color: COLORS.cobalt, opacity: 0.9 }}>
                AUDIO · dB
              </span>
            </div>

            {/* Lane 2: Royal Violet Chat Velocity Wave */}
            <div style={{ position: "relative", height: 96, borderRadius: 18, background: "rgba(123,63,228,0.10)", border: "1.5px solid rgba(123,63,228,0.32)", overflow: "hidden", padding: "12px 0" }}>
              <svg width="100%" height="100%" viewBox="0 0 1120 74" preserveAspectRatio="none">
                <path d={`${chatWavePath} L 1120 74 L 0 74 Z`} fill="rgba(123,63,228,0.24)" />
                <path d={chatWavePath} fill="none" stroke={COLORS.violet} strokeWidth={5} />
              </svg>
              <span style={{ position: "absolute", left: 18, top: 12, fontFamily: FONTS.mono, fontSize: 16, fontWeight: 700, letterSpacing: "0.08em", color: COLORS.violet, opacity: 0.9 }}>
                CHAT · VELOCITY
              </span>
            </div>

            {/* Lane 3: Emerald Motion Quality Bars */}
            <div style={{ position: "relative", height: 96, borderRadius: 18, background: "rgba(16,185,129,0.10)", border: "1.5px solid rgba(16,185,129,0.32)", padding: "14px 20px", display: "flex", alignItems: "flex-end", gap: 12 }}>
              <span style={{ position: "absolute", left: 18, top: 10, fontFamily: FONTS.mono, fontSize: 16, fontWeight: 700, letterSpacing: "0.08em", color: "#059669", opacity: 0.9 }}>
                MOTION · QUALITY
              </span>
              {MOTION_BARS.map((val, i) => {
                const pos = (i + 0.5) / MOTION_BARS.length;
                const lit = Math.abs(pos - laserP) < 0.08;
                return (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: `${val}%`,
                      borderRadius: 6,
                      background: lit
                        ? "linear-gradient(180deg, #6EE7B7 0%, #10B981 100%)"
                        : "rgba(16, 185, 129, 0.52)",
                      boxShadow: lit ? "0 0 24px rgba(16, 185, 129, 0.85)" : undefined,
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* ═══ PHASE B: 16:9 -> 9:16 Split-Crop Morph (Exact Frame 3 Match, Cam TOP / Game BOTTOM!) ═══ */}
        {frame >= 118 && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 112,
              opacity: morphEnterP,
            }}
          >
            {/* Left: Wide 16:9 Source Monitor receding gently with vermilion facecam lock brackets */}
            <div
              style={{
                position: "relative",
                width: 820,
                height: 462,
                borderRadius: 28,
                overflow: "hidden",
                backgroundColor: COLORS.obsidianStrong,
                border: `2px solid ${COLORS.hairlineBright}`,
                boxShadow: SHADOWS.obsidianCard,
                transform: `perspective(1600px) rotateY(14deg) scale(${0.92 + morphEnterP * 0.08})`,
              }}
            >
              <OffthreadVideo
                src={staticFile("assets/gameplay_clean.mp4")}
                muted
                style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.9 }}
              />

              {/* Subtle violet aperture framing lines */}
              <div
                style={{
                  position: "absolute",
                  inset: 18,
                  border: "1.5px solid rgba(168, 85, 247, 0.48)",
                  borderRadius: 12,
                  pointerEvents: "none",
                }}
              />

              {/* Vermilion Facecam Tracking Brackets directly around the real top-right facecam! */}
              <div
                style={{
                  position: "absolute",
                  top: "14%",
                  right: "0.5%",
                  width: "21%",
                  height: "24%",
                  borderRadius: 10,
                  border: `3px solid ${COLORS.vermilion}`,
                  boxShadow: "0 0 32px rgba(239, 68, 43, 0.72)",
                  pointerEvents: "none",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    bottom: -26,
                    right: 4,
                    padding: "3px 10px",
                    borderRadius: 6,
                    backgroundColor: "rgba(12, 13, 17, 0.92)",
                    border: `1.5px solid ${COLORS.vermilion}`,
                    fontFamily: FONTS.mono,
                    fontSize: 15,
                    fontWeight: 700,
                    color: COLORS.white,
                    whiteSpace: "nowrap",
                  }}
                >
                  CAM · 0.99
                </span>
              </div>
            </div>

            {/* Translucent Cobalt-Violet Light Ribbons bridging 16:9 Source -> 9:16 Split Reel */}
            <svg
              width={210}
              height={460}
              viewBox="0 0 210 460"
              style={{
                position: "absolute",
                left: 1045,
                top: 310,
                pointerEvents: "none",
                zIndex: 8,
                overflow: "visible",
              }}
            >
              <defs>
                <linearGradient id="b3RibGradTop" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={COLORS.vermilion} stopOpacity="0.85" />
                  <stop offset="48%" stopColor="#9333EA" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#E0E7FF" stopOpacity="0.95" />
                </linearGradient>
                <linearGradient id="b3RibGradBot" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={COLORS.cobalt} stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.9" />
                </linearGradient>
              </defs>
              {/* Top ribbon: Facecam -> TOP 35% of 9:16 reel */}
              <path
                d="M -18 42 C 62 32, 96 -62, 192 -52"
                fill="none"
                stroke="url(#b3RibGradTop)"
                strokeWidth={18}
                strokeLinecap="round"
                strokeDasharray={320}
                strokeDashoffset={320 * (1 - ribbonP)}
                opacity={0.42}
              />
              <path
                d="M -18 42 C 62 32, 96 -62, 192 -52"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeDasharray={320}
                strokeDashoffset={320 * (1 - ribbonP)}
              />
              {/* Secondary ribbon: Gameplay -> BOTTOM 65% of 9:16 reel */}
              <path
                d="M -10 250 C 70 265, 110 295, 192 290"
                fill="none"
                stroke="url(#b3RibGradBot)"
                strokeWidth={10}
                strokeLinecap="round"
                strokeDasharray={260}
                strokeDashoffset={260 * (1 - ribbonP)}
                opacity={0.36}
              />
            </svg>

            {/* Right: Elevated 9:16 Vertical Split Reel (FACECAM TOP / GAMEPLAY BOTTOM — exact layout.py!) */}
            <div
              style={{
                position: "relative",
                width: 448,
                height: 796,
                borderRadius: 42,
                overflow: "hidden",
                backgroundColor: COLORS.obsidianStrong,
                border: "3px solid rgba(255, 255, 255, 0.28)",
                boxShadow: SHADOWS.gameplayHalo,
                transform: `perspective(1600px) rotateY(-12deg) translateY(${(1 - reelPop) * 34}px) scale(${0.92 + reelPop * 0.08})`,
                opacity: clampInterp(frame, [148, 174], [0, 1]),
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* TOP: FACECAM (35% ratio matching 1080x672 in layout.py) */}
              <div style={{ flex: 35, position: "relative", overflow: "hidden", borderBottom: "2px solid rgba(255,255,255,0.22)" }}>
                <OffthreadVideo
                  src={staticFile("assets/facecam_clean.mp4")}
                  startFrom={60}
                  muted
                  style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 35%", transform: "scale(1.16)" }}
                />
              </div>

              {/* BOTTOM: GAMEPLAY (65% ratio matching 1080x1248 in layout.py) */}
              <div style={{ flex: 65, position: "relative", overflow: "hidden" }}>
                <OffthreadVideo
                  src={staticFile("assets/gameplay_clean.mp4")}
                  startFrom={60}
                  muted
                  style={{ width: "145%", height: "145%", objectFit: "cover", objectPosition: "34% 48%" }}
                />
              </div>

              {/* Bold White/Yellow "NO WAY" popping cleanly across the seam */}
              <div
                style={{
                  position: "absolute",
                  top: "35%",
                  left: "50%",
                  transform: `translate(-50%, -50%) scale(${captionPop})`,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 20px",
                  borderRadius: 14,
                  backgroundColor: "rgba(12, 13, 17, 0.90)",
                  border: "1.5px solid rgba(255,255,255,0.25)",
                  boxShadow: "0 14px 36px rgba(0,0,0,0.65)",
                }}
              >
                <span style={{ fontFamily: FONTS.display, fontSize: 52, fontWeight: 800, color: "#FFFFFF", letterSpacing: "-0.02em" }}>
                  NO
                </span>
                <span style={{ fontFamily: FONTS.display, fontSize: 52, fontWeight: 800, color: "#FFE600", letterSpacing: "-0.02em" }}>
                  WAY
                </span>
              </div>
            </div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
