import React, { useEffect, useId, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  interpolateColors,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, GRADIENTS, SHADOWS } from "./theme";
import { FONTS, waitAllFonts } from "./fonts";
import { clampInterp, EASE, springProgress } from "./motion";
import { BorderLightBeam } from "./components/Atmosphere";

const WAVE_BARS = [
  24, 32, 28, 38, 46, 36, 52, 62, 48, 72, 86, 98, 100, 92, 78, 60, 44, 34, 40, 30,
];

export const WebHeroLoop: React.FC = () => {
  const frame = useCurrentFrame(); // 0..239 @ 30fps (8.0s seamless loop, 1280x720)
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, "");
  const heroRingGradId = `heroRingGrad-${uid}`;
  const heroRingBloomId = `heroRingBloom-${uid}`;

  const [handle] = useState(() => delayRender("Load IBM Plex & Plus Jakarta fonts for WebHeroLoop"));
  useEffect(() => {
    waitAllFonts()
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);

  // Strictly periodic 2*PI silk phase so f0 and f240 match seamlessly
  const phase = (frame / 240) * Math.PI * 2;
  const drift1X = Math.sin(phase) * 48;
  const drift1Y = Math.cos(phase) * 28;
  const drift2X = Math.cos(phase) * 54;
  const drift2Y = Math.sin(phase) * 32;

  const noiseSvg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' seed='42'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23g)' opacity='0.65'/%3E%3C/svg%3E")`;

  // Final 12f (228..240) ease seamlessly back to exact f0 state
  const returnP = clampInterp(frame, [228, 240], [0, 1], EASE.cubicInOut);
  const inReturnLoop = frame >= 228;

  // Single optical split-crop progress: 0 = 16:9 wide (f0..f76 & f240), 1 = 9:16 split (f98..f228)
  const cropP = inReturnLoop
    ? 1 - returnP
    : clampInterp(frame, [76, 98], [0, 1], EASE.cubicInOut);

  const cardW = 960 + (342 - 960) * cropP;
  const cardH = 540 + (608 - 540) * cropP;
  const cardR = 24 + (28 - 24) * cropP;

  const cardX = inReturnLoop
    ? -210 * (1 - returnP)
    : clampInterp(frame, [144, 166], [0, -210], EASE.expoInOut);

  const tiltDeg = inReturnLoop
    ? -2.5 * returnP
    : frame < 76
    ? clampInterp(frame, [0, 26], [-2.5, 0], EASE.expoOut)
    : 0;

  const scanP = inReturnLoop ? 0.18 : clampInterp(frame, [0, 74], [0.18, 0.88]);
  const bracketScale = inReturnLoop
    ? 1.0 + 0.08 * returnP
    : clampInterp(frame, [0, 18], [1.08, 1.0], EASE.expoOut);
  const reticlePct = inReturnLoop
    ? 18
    : clampInterp(frame, [0, 74], [18, 35], EASE.cubicInOut);
  const beamP = inReturnLoop
    ? 0.18 + (1 - returnP) * 0.82
    : 0.18 + clampInterp(frame, [0, 228], [0, 0.82]);

  const wideUiOpacity = 1 - clampInterp(cropP, [0, 0.38], [0, 1]);
  const splitUiOpacity = clampInterp(cropP, [0.62, 1], [0, 1]);
  const facecamHeightPct = cropP * 48;

  // Bold Pop caption highlight sweep ("NO WAY THAT HIT")
  const captionSweep = clampInterp(frame, [100, 114], [0, 1], EASE.cubicInOut);
  const captionPop = frame >= 98 ? springProgress(frame, fps, 98, "snappy") : 0;

  // Export proof panel (f148..f227): fades cleanly BEFORE card expands at f228 so zero ghost overlap
  const exportOpacity =
    frame >= 218
      ? clampInterp(frame, [218, 227], [1, 0], EASE.cubicIn)
      : clampInterp(frame, [148, 168], [0, 1], EASE.expoOut);
  const exportX =
    frame >= 218
      ? clampInterp(frame, [218, 227], [0, 48], EASE.cubicIn)
      : (1 - clampInterp(frame, [148, 168], [0, 1], EASE.expoOut)) * 80;
  const exportPct = Math.round(clampInterp(frame, [152, 196], [0, 100], EASE.expoOut));
  const ringRadius = 72;
  const ringCircum = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircum * (1 - exportPct / 100);
  const ringColor = interpolateColors(
    exportPct,
    [0, 65, 85, 100],
    [COLORS.amber, COLORS.amber, COLORS.orchid, COLORS.tealBright]
  );
  const draftBadgePop = springProgress(frame, fps, 162, "snappy");

  const cardTransform =
    Math.abs(tiltDeg) > 0.01
      ? `perspective(1200px) translate3d(${cardX.toFixed(2)}px, 0, 0) rotateY(${tiltDeg.toFixed(3)}deg)`
      : `translate3d(${cardX.toFixed(2)}px, 0, 0)`;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.void, overflow: "hidden" }}>
      {/* Periodic Volumetric Silk Backdrop (identical at f0 and f240) */}
      <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            width: 980,
            height: 980,
            top: -260 + drift1Y,
            right: -180 + drift1X,
            background:
              "radial-gradient(closest-side, rgba(109, 40, 217, 0.44) 0%, rgba(109, 40, 217, 0.16) 54%, transparent 100%)",
            filter: "blur(36px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 1020,
            height: 920,
            bottom: -300 + drift2Y,
            left: -200 + drift2X,
            background:
              "radial-gradient(closest-side, rgba(91, 33, 182, 0.36) 0%, rgba(43, 74, 232, 0.30) 48%, transparent 100%)",
            filter: "blur(38px)",
          }}
        />
        <AbsoluteFill
          style={{
            backgroundImage: noiseSvg,
            backgroundSize: "220px 220px",
            opacity: 0.025,
            mixBlendMode: "overlay",
          }}
        />
      </AbsoluteFill>

      {/* Main Optical Stage */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Continuous Optical Card: 16:9 Gameplay -> Split 9:16 Crop (NO ghosted fade, solid overlays) */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: Math.round(cardW),
            height: Math.round(cardH),
            borderRadius: Math.round(cardR),
            overflow: "hidden",
            backgroundColor: COLORS.obsidianStrong,
            border: `1.5px solid ${COLORS.hairlineBright}`,
            boxShadow: SHADOWS.gameplayHalo,
            transform: cardTransform,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <BorderLightBeam
            width={Math.round(cardW)}
            height={Math.round(cardH)}
            radius={Math.round(cardR)}
            progress={beamP}
            beamLength={320}
          />

          {/* Top Pane: Gameplay */}
          <div
            style={{
              position: "relative",
              flex: 1,
              overflow: "hidden",
              borderBottom:
                facecamHeightPct > 1 ? `1.5px solid ${COLORS.hairlineBright}` : undefined,
            }}
          >
            <OffthreadVideo
              src={staticFile("assets/gameplay_clean.mp4")}
              muted
              style={{
                width: `${(100 + cropP * 38).toFixed(1)}%`,
                height: `${(100 + cropP * 38).toFixed(1)}%`,
                objectFit: "cover",
                objectPosition: `${(50 - cropP * 16).toFixed(1)}% ${(50 - cropP * 5).toFixed(1)}%`,
              }}
            />

            {/* Top-Left Score Badge (morphs cleanly from 16:9 full label to 9:16 compact label) */}
            <div
              style={{
                position: "absolute",
                top: 18,
                left: 18,
                padding: "7px 16px",
                borderRadius: 999,
                backgroundColor: COLORS.obsidianOverlay,
                border: `1.5px solid ${COLORS.tealBright}`,
                fontFamily: FONTS.mono,
                fontSize: cropP > 0.5 ? 20 : 22,
                fontWeight: 700,
                color: COLORS.tealBright,
                isolation: "isolate",
                transform: "translateZ(0)",
                whiteSpace: "nowrap",
              }}
            >
              {cropP > 0.5 ? "Score 94" : "Score 94 · 1v4 Clutch"}
            </div>

            {/* 16:9-only overlays (Brackets, Reticle, Multi-Signal Waveform Spike) */}
            {wideUiOpacity > 0.01 && (
              <AbsoluteFill style={{ opacity: wideUiOpacity, pointerEvents: "none" }}>
                {/* Facecam Brackets: CAM · 0.99 */}
                <div
                  style={{
                    position: "absolute",
                    top: "6.5%",
                    right: "0.6%",
                    width: "21.4%",
                    height: "23.6%",
                    transform: `scale(${bracketScale.toFixed(4)})`,
                  }}
                >
                  {[
                    { top: 0, left: 0, bw: "3.5px 0 0 3.5px" },
                    { top: 0, right: 0, bw: "3.5px 3.5px 0 0" },
                    { bottom: 0, left: 0, bw: "0 0 3.5px 3.5px" },
                    { bottom: 0, right: 0, bw: "0 3.5px 3.5px 0" },
                  ].map((c, idx) => (
                    <span
                      key={idx}
                      style={{
                        position: "absolute",
                        width: 22,
                        height: 22,
                        borderColor: COLORS.vermilion,
                        borderStyle: "solid",
                        borderWidth: c.bw,
                        ...("top" in c ? { top: c.top } : {}),
                        ...("bottom" in c ? { bottom: c.bottom } : {}),
                        ...("left" in c ? { left: c.left } : {}),
                        ...("right" in c ? { right: c.right } : {}),
                      }}
                    />
                  ))}
                  <span
                    style={{
                      position: "absolute",
                      bottom: -38,
                      right: 0,
                      padding: "4px 12px",
                      borderRadius: 8,
                      backgroundColor: COLORS.obsidianOverlay,
                      border: `1.5px solid ${COLORS.vermilion}`,
                      fontFamily: FONTS.mono,
                      fontSize: 20,
                      fontWeight: 700,
                      color: COLORS.vermilion,
                      whiteSpace: "nowrap",
                      isolation: "isolate",
                      transform: "translateZ(0)",
                    }}
                  >
                    CAM · 0.99
                  </span>
                </div>

                {/* 9:16 Framing Reticle */}
                <div
                  style={{
                    position: "absolute",
                    top: 24,
                    left: `${reticlePct}%`,
                    width: 240,
                    height: 416,
                    borderRadius: 18,
                    backgroundColor: "rgba(123, 63, 228, 0.08)",
                    boxShadow: "0 0 36px rgba(192, 132, 252, 0.34)",
                  }}
                >
                  <BorderLightBeam
                    width={240}
                    height={416}
                    radius={18}
                    progress={0.2 + beamP * 0.7}
                    beamLength={240}
                  />
                </div>

                {/* Multi-Signal Waveform Spike Bar (clear of GTA bottom-left minimap) */}
                <div
                  style={{
                    position: "absolute",
                    left: 240,
                    right: 22,
                    bottom: 20,
                    height: 76,
                    padding: "10px 16px",
                    borderRadius: 14,
                    backgroundColor: COLORS.obsidianOverlay,
                    border: `1px solid ${COLORS.hairlineBright}`,
                    display: "flex",
                    alignItems: "flex-end",
                    gap: 8,
                    isolation: "isolate",
                    transform: "translateZ(0)",
                  }}
                >
                  {WAVE_BARS.map((val, i) => {
                    const isPeak = i >= 9 && i <= 13;
                    const active = i / WAVE_BARS.length <= scanP;
                    return (
                      <div
                        key={i}
                        style={{
                          flex: 1,
                          height: `${val}%`,
                          borderRadius: 3,
                          backgroundColor:
                            isPeak && active
                              ? COLORS.tealBright
                              : active
                              ? COLORS.cobalt
                              : "rgba(255, 255, 255, 0.22)",
                        }}
                      />
                    );
                  })}
                </div>
              </AbsoluteFill>
            )}
          </div>

          {/* Bottom Pane: Facecam (grows smoothly from 0% -> 48% on optical split-crop) */}
          {facecamHeightPct > 0.5 && (
            <div
              style={{
                position: "relative",
                height: `${facecamHeightPct.toFixed(2)}%`,
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              <OffthreadVideo
                src={staticFile("assets/facecam_clean.mp4")}
                muted
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />

              {splitUiOpacity > 0.01 && (
                <span
                  style={{
                    position: "absolute",
                    bottom: 16,
                    right: 16,
                    padding: "5px 12px",
                    borderRadius: 8,
                    backgroundColor: COLORS.obsidianOverlay,
                    border: `1.5px solid ${COLORS.vermilion}`,
                    fontFamily: FONTS.mono,
                    fontSize: 20,
                    fontWeight: 700,
                    color: COLORS.vermilion,
                    opacity: splitUiOpacity,
                    isolation: "isolate",
                    transform: "translateZ(0)",
                  }}
                >
                  CAM · 0.99
                </span>
              )}
            </div>
          )}

          {/* Split-Seam Bold Pop Captions (appear once cropped to 9:16, solid obsidian overlay) */}
          {splitUiOpacity > 0.01 && (
            <div
              style={{
                position: "absolute",
                top: "52%",
                left: "50%",
                opacity: splitUiOpacity,
                transform: `translate(-50%, -50%) translateZ(0) scale(${0.92 + captionPop * 0.08})`,
                isolation: "isolate",
                padding: "9px 14px",
                borderRadius: 14,
                backgroundColor: COLORS.obsidianOverlay,
                border: `1.5px solid ${COLORS.orchid}`,
                boxShadow: "0 14px 36px rgba(0, 0, 0, 0.85)",
                display: "flex",
                alignItems: "center",
                gap: 8,
                whiteSpace: "nowrap",
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 24,
                  fontWeight: 800,
                  color: COLORS.white,
                }}
              >
                NO WAY
              </span>
              <span
                style={{
                  position: "relative",
                  display: "inline-flex",
                  padding: "2px 9px",
                  borderRadius: 8,
                }}
              >
                {captionSweep > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: `${(captionSweep * 100).toFixed(2)}%`,
                      borderRadius: 8,
                      background: GRADIENTS.cobaltViolet,
                    }}
                  />
                )}
                <span
                  style={{
                    position: "relative",
                    fontFamily: FONTS.display,
                    fontSize: 24,
                    fontWeight: 800,
                    color: COLORS.white,
                  }}
                >
                  THAT
                </span>
              </span>
              <span
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 24,
                  fontWeight: 800,
                  color: COLORS.white,
                }}
              >
                HIT
              </span>
            </div>
          )}
        </div>

        {/* Right Export Proof Panel (Phase 3: capcut_draft.json badge + ring + -14 LUFS) */}
        {exportOpacity > 0.01 && (
            <div
              style={{
                position: "absolute",
                left: 650,
                zIndex: 1,
                display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: 24,
              opacity: exportOpacity,
              transform: `translate3d(${exportX.toFixed(2)}px, 0, 0)`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
              <div
                style={{
                  position: "relative",
                  width: 172,
                  height: 172,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width={172}
                  height={172}
                  viewBox="0 0 172 172"
                  style={{
                    position: "absolute",
                    transform: "rotate(-90deg)",
                    overflow: "visible",
                    mixBlendMode: "plus-lighter",
                  }}
                >
                  <defs>
                    <linearGradient id={heroRingGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={ringColor} />
                      <stop offset="100%" stopColor={COLORS.violet} />
                    </linearGradient>
                    <filter id={heroRingBloomId} x="-35%" y="-35%" width="170%" height="170%">
                      <feGaussianBlur stdDeviation="8" />
                    </filter>
                  </defs>
                  <circle
                    cx={86}
                    cy={86}
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth={10}
                  />
                  <circle
                    cx={86}
                    cy={86}
                    r={ringRadius}
                    fill="none"
                    stroke={`url(#${heroRingGradId})`}
                    strokeWidth={14}
                    strokeLinecap="round"
                    strokeDasharray={ringCircum}
                    strokeDashoffset={ringDashOffset}
                    filter={`url(#${heroRingBloomId})`}
                    opacity={0.75}
                  />
                  <circle
                    cx={86}
                    cy={86}
                    r={ringRadius}
                    fill="none"
                    stroke={`url(#${heroRingGradId})`}
                    strokeWidth={8}
                    strokeLinecap="round"
                    strokeDasharray={ringCircum}
                    strokeDashoffset={ringDashOffset}
                  />
                </svg>

                <span
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 44,
                    fontWeight: 800,
                    color: COLORS.white,
                    fontVariantNumeric: "tabular-nums",
                    letterSpacing: "-0.03em",
                  }}
                >
                  {exportPct}%
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 20,
                    fontWeight: 600,
                    color: COLORS.textSecondary,
                    letterSpacing: "0.06em",
                  }}
                >
                  LOCAL EXPORT READY
                </span>
                <span
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 34,
                    fontWeight: 800,
                    color: COLORS.white,
                    letterSpacing: "-0.025em",
                  }}
                >
                  Bold Pop · Split 9:16
                </span>
              </div>
            </div>

            {/* Crisp capcut_draft.json Badge */}
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 14,
                padding: "14px 26px",
                borderRadius: 16,
                backgroundColor: "rgba(123, 63, 228, 0.16)",
                border: `1.5px solid ${COLORS.orchid}`,
                boxShadow: "0 0 36px rgba(192, 132, 252, 0.3)",
                transform: `scale(${0.92 + draftBadgePop * 0.08})`,
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  backgroundColor: COLORS.orchid,
                  boxShadow: `0 0 12px ${COLORS.orchid}`,
                }}
              />
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 28,
                  fontWeight: 700,
                  color: COLORS.white,
                }}
              >
                capcut_draft.json
              </span>
            </div>

            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 24,
                fontWeight: 600,
                color: COLORS.textSecondary,
              }}
            >
              clip_01.mp4 · -14 LUFS
            </span>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 24px",
                borderRadius: 999,
                backgroundColor: "rgba(20, 184, 166, 0.14)",
                border: `1.5px solid ${COLORS.tealBright}`,
                boxShadow: "0 0 30px rgba(20, 184, 166, 0.35)",
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  backgroundColor: COLORS.tealBright,
                }}
              />
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 22,
                  fontWeight: 700,
                  color: COLORS.tealBright,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                0.0 KB/s external I/O
              </span>
            </div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
