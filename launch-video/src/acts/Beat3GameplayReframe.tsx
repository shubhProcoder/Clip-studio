import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, GRADIENTS, SHADOWS } from "../theme";
import { FONTS } from "../fonts";
import {
  clampInterp,
  differentialPush,
  EASE,
  F,
  scaleThrough,
  springProgress,
  tween,
} from "../motion";
import { sigFocusSweep, sigSweep } from "../signature";
import {
  BorderLightBeam,
  DirectionalBlurSvg,
  VolumetricSilkStage,
} from "../components/Atmosphere";

const WAVE_BARS = [
  24, 30, 26, 36, 44, 32, 48, 56, 40, 62, 74, 88, 96, 100, 94, 82, 68, 50, 42, 34, 38, 29, 25, 31,
];

const CAPTION_WORDS = ["NO", "WAY", "THAT", "HIT"] as const;

export const Beat3GameplayReframe: React.FC = () => {
  const frame = useCurrentFrame(); // Local 0..359 (global f570..f929 @ 60fps)
  const { fps } = useVideoConfig();

  // Scale-through entrance (local 0..30 = F(15)) + Differential Push exit (local 330..360)
  const enter = scaleThrough(frame, 0, F(15), 0.84, 1.0, EASE.expoOut, "in");
  const exitPush = differentialPush(frame, 360, {
    isFirst: true,
    isLast: false,
    distancePx: 1440,
    transitionFrames: 30,
  });

  // Entrance perspective tilt (-3deg -> 0deg over 0..42), strictly flattened once settled
  const tiltDeg = clampInterp(frame, [0, 42], [-3, 0], EASE.expoOut);
  const hasTilt = frame < 42 && Math.abs(tiltDeg) > 0.01;

  // Sweeping linear cobalt playhead turning peak bars teal (#0D9488 / #14B8A6)
  const scanP = tween(frame, 8, 120, 0.04, 0.9, (t) => t);

  // 21.13 Focus Sweep: dims surroundings (0.35 opacity, 3px blur) onto "Score 94 · 1v4 Clutch"
  const focus = sigFocusSweep(frame, 28, 96, 8);

  // 21.10 Sweep & Reveal: #7B3FE4 vertical bar (>=12% width, horizontal blur) exposes #FF4D1C CAM · 0.99 brackets
  // clipPath is strictly undefined once settled (frame >= 126)
  const sweep = sigSweep(frame, 98, 14, 304);

  // Purple 9:16 crop reticle glide across gameplay before split-crop match cut
  const reticleEnter = tween(frame, 114, 16, 0, 1, EASE.expoOut);
  const reticleGlide = tween(frame, 118, 36, 0, 1, EASE.cubicInOut);

  // TRUE optical split-crop match cut (local 137..193, aligned to air_whoosh@136 & soft_click@194)
  const morphP = tween(frame, 137, 56, 0, 1, EASE.expoInOut);
  const stage2 = clampInterp(morphP, [0.35, 1.0], [0, 1], EASE.cubicInOut);

  const frameWidth = 1440 + (540 - 1440) * morphP;
  const frameHeight = 810 + (960 - 810) * stage2;
  const frameRadius = 28 + (36 - 28) * morphP;
  const topPaneHeight = 810 + (480 - 810) * stage2;

  // Facecam glides from top-right webcam inset (top: 60, right: 3, 297x183)
  // down under the top gameplay pane into the 540x480 bottom split frame (NO ghosted opacity fade!)
  const stage1Cam = clampInterp(morphP, [0, 0.35], [0, 1], EASE.cubicInOut);
  const fcTop = morphP <= 0.35 ? 60 + (260 - 60) * stage1Cam : 260 + (480 - 260) * stage2;
  const fcRight = 3 * (1 - morphP);
  const fcWidth =
    morphP <= 0.35
      ? 297 + (420 - 297) * stage1Cam
      : 420 + (frameWidth - 420) * Math.min(1, stage2 * 1.28);
  const fcHeight =
    morphP <= 0.35 ? 183 + (550 - 183) * stage1Cam : 550 + (480 - 550) * stage2;
  const fcRadius = 6 * (1 - morphP);

  // Shutters & waveform transitions during split-crop
  const waveOut = 1 - clampInterp(morphP, [0, 0.18], [0, 1], EASE.cubicIn);
  const reticleOut = 1 - clampInterp(morphP, [0, 0.25], [0, 1], EASE.cubicIn);
  const bracketFade = 1 - clampInterp(morphP, [0, 0.42], [0, 1], EASE.cubicIn);
  const clutchSuffixOp = 1 - clampInterp(morphP, [0, 0.24], [0, 1], EASE.cubicIn);
  const clutchSuffixWidth = 1 - clampInterp(morphP, [0.16, 0.45], [0, 1], EASE.cubicInOut);
  const shutterEdgeOpacity = morphP > 0.01 && morphP < 0.99 ? Math.sin(morphP * Math.PI) : 0;

  // Center dynamic caption pill ("NO WAY THAT HIT") starting on split-crop lock (local 195)
  const captionEnter = frame >= 195 ? springProgress(frame, fps, 195, "snappy") : 0;
  const activeWordIdx = Math.min(
    CAPTION_WORDS.length - 1,
    Math.floor(clampInterp(frame, [195, 328], [0, CAPTION_WORDS.length - 0.01]))
  );

  const stageTransformParts = [
    `translate3d(${exitPush.exitX}px, 0, 0)`,
    `scale(${enter.scale * exitPush.outgoingScale})`,
  ];

  const frameTransform = hasTilt
    ? `perspective(1400px) rotateY(${tiltDeg}deg)`
    : undefined;

  return (
    <AbsoluteFill style={{ opacity: enter.opacity * exitPush.opacity }}>
      <VolumetricSilkStage driftSpeed={1.0} centerGlowOpacity={0.34} />

      <AbsoluteFill
        style={{
          transform: stageTransformParts.join(" "),
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Unified Optical Split-Crop Container (1440x810 16:9 -> 540x960 9:16, ZERO crossfade ghosting) */}
        <div
          style={{
            position: "relative",
            width: frameWidth,
            height: frameHeight,
            borderRadius: frameRadius,
            overflow: "hidden",
            backgroundColor: COLORS.obsidianStrong,
            border: `1.5px solid ${COLORS.hairlineBright}`,
            boxShadow: SHADOWS.gameplayHalo,
            transform: frameTransform,
          }}
        >
          {/* Surroundings Dim Wrapper for 21.13 Focus Sweep (0.35 opacity, 3px blur; undefined outside sweep) */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              opacity: focus.dimOpacity,
              filter: focus.dimBlurPx > 0 ? `blur(${focus.dimBlurPx}px)` : undefined,
            }}
          >
            {/* Top Gameplay Pane (collapses cleanly from 810px full height to 480px top 50% split) */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: topPaneHeight,
                overflow: "hidden",
                zIndex: 2,
                borderBottom:
                  stage2 > 0.02
                    ? `2px solid rgba(255, 255, 255, ${(0.22 * stage2).toFixed(3)})`
                    : undefined,
              }}
            >
              <OffthreadVideo
                src={staticFile("assets/gameplay_clean.mp4")}
                muted
                style={{
                  width: `${100 + 45 * morphP}%`,
                  height: `${100 + 45 * morphP}%`,
                  objectFit: "cover",
                  objectPosition: `${50 - 18 * morphP}% ${50 - 5 * morphP}%`,
                }}
              />
            </div>

            {/* Gliding 9:16 Crop Reticle across 16:9 Gameplay */}
            {frame >= 114 && reticleOut > 0.01 && (
              <div
                style={{
                  position: "absolute",
                  top: 32,
                  left: `${18 + reticleGlide * 21}%`,
                  width: 390,
                  height: 620,
                  borderRadius: 24,
                  backgroundColor: "rgba(123, 63, 228, 0.08)",
                  boxShadow: "0 0 48px rgba(192, 132, 252, 0.36)",
                  opacity: reticleEnter * reticleOut,
                  zIndex: 3,
                  pointerEvents: "none",
                }}
              >
                <BorderLightBeam
                  width={390}
                  height={620}
                  radius={24}
                  progress={0.25 + reticleGlide * 0.55}
                  beamLength={360}
                />
              </div>
            )}

            {/* Waveform Bar positioned clear of GTA bottom-left minimap (left: 286 > 252px minimap) */}
            {waveOut > 0.01 && (
              <div
                style={{
                  position: "absolute",
                  left: 286,
                  right: 28,
                  bottom: 24,
                  height: 108,
                  padding: "14px 20px",
                  borderRadius: 18,
                  backgroundColor: COLORS.obsidianOverlay,
                  border: `1px solid ${COLORS.hairlineBright}`,
                  isolation: "isolate",
                  transform: "translateZ(0)",
                  display: "flex",
                  alignItems: "flex-end",
                  gap: 10,
                  opacity: waveOut,
                  zIndex: 5,
                }}
              >
                {/* Sweeping Linear Cobalt Playhead */}
                <div
                  style={{
                    position: "absolute",
                    top: 8,
                    bottom: 8,
                    left: `calc(${(scanP * 100).toFixed(2)}% - 1.5px)`,
                    width: 3,
                    borderRadius: 999,
                    background: `linear-gradient(180deg, ${COLORS.orchid} 0%, ${COLORS.cobalt} 55%, ${COLORS.tealBright} 100%)`,
                    boxShadow: `0 0 18px ${COLORS.cobalt}`,
                    zIndex: 2,
                    pointerEvents: "none",
                  }}
                />

                {WAVE_BARS.map((val, i) => {
                  const barPos = (i + 0.5) / WAVE_BARS.length;
                  const isPeak = i >= 10 && i <= 15;
                  const passed = barPos <= scanP;
                  const barBg =
                    passed && isPeak
                      ? `linear-gradient(180deg, ${COLORS.tealBright} 0%, ${COLORS.teal} 100%)`
                      : passed
                      ? COLORS.cobalt
                      : "rgba(255, 255, 255, 0.22)";
                  return (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        height: `${val}%`,
                        borderRadius: 4,
                        background: barBg,
                        boxShadow:
                          passed && isPeak
                            ? "0 0 16px rgba(20, 184, 166, 0.65)"
                            : undefined,
                      }}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* Facecam Layer: mounted continuously, aligns to top-right inset and glides smoothly into bottom 9:16 split */}
          <div
            style={{
              position: "absolute",
              top: fcTop,
              right: fcRight,
              width: fcWidth,
              height: fcHeight,
              borderRadius: fcRadius,
              overflow: "hidden",
              zIndex: stage2 >= 0.99 ? 1 : 4,
              opacity: frame >= 137 ? 1 : 0,
              boxShadow:
                morphP > 0.01 && morphP < 0.99
                  ? "0 20px 56px rgba(6, 2, 16, 0.85)"
                  : undefined,
              border:
                morphP > 0.01 && morphP < 0.95
                  ? `1.5px solid rgba(255, 77, 28, ${(0.75 * (1 - morphP)).toFixed(3)})`
                  : undefined,
              pointerEvents: "none",
            }}
          >
            <OffthreadVideo
              src={staticFile("assets/facecam_clean.mp4")}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: "scale(1.04)",
              }}
            />
          </div>

          {/* 21.13 Focus Sweep Target: "Score 94 · 1v4 Clutch" -> smoothly trims to "Score 94" in 9:16 */}
          <div
            style={{
              position: "absolute",
              top: 26 - morphP * 4,
              left: 28 - morphP * 6,
              padding: morphP > 0.5 ? "8px 16px" : "10px 22px",
              borderRadius: 999,
              backgroundColor: COLORS.obsidianOverlay,
              border: `1.5px solid ${COLORS.tealBright}`,
              boxShadow:
                focus.targetGlow > 0.01
                  ? `0 0 ${38 * focus.targetGlow}px rgba(20, 184, 166, ${0.75 * focus.targetGlow})`
                  : "0 10px 28px rgba(6, 2, 16, 0.65)",
              isolation: "isolate",
              transform: `translateZ(0) scale(${focus.targetScale})`,
              transformOrigin: "top left",
              display: "inline-flex",
              alignItems: "center",
              fontFamily: FONTS.mono,
              fontSize: 28,
              fontWeight: 700,
              color: COLORS.tealBright,
              whiteSpace: "nowrap",
              zIndex: 8,
            }}
          >
            <span>Score 94</span>
            {clutchSuffixWidth > 0.01 && (
              <span
                style={{
                  display: "inline-block",
                  overflow: "hidden",
                  marginLeft: 10 * clutchSuffixWidth,
                  maxWidth: 230 * clutchSuffixWidth,
                  opacity: clutchSuffixOp,
                  whiteSpace: "nowrap",
                }}
              >
                {"· 1v4 Clutch"}
              </span>
            )}
          </div>

          {/* 21.10 Sweep & Reveal: #7B3FE4 vertical bar exposes #FF4D1C CAM · 0.99 brackets */}
          {frame >= 98 && (
            <>
              {bracketFade > 0.01 && (
                <div
                  style={{
                    position: "absolute",
                    top: fcTop,
                    right: fcRight,
                    width: fcWidth,
                    height: fcHeight,
                    opacity: focus.dimOpacity * bracketFade,
                    filter: focus.dimBlurPx > 0 ? `blur(${focus.dimBlurPx}px)` : undefined,
                    clipPath: sweep.clipPath,
                    zIndex: 7,
                    pointerEvents: "none",
                  }}
                >
                  {[
                    { top: 0, left: 0, bw: "4px 0 0 4px" },
                    { top: 0, right: 0, bw: "4px 4px 0 0" },
                    { bottom: 0, left: 0, bw: "0 0 4px 4px" },
                    { bottom: 0, right: 0, bw: "0 4px 4px 0" },
                  ].map((c, idx) => (
                    <span
                      key={idx}
                      style={{
                        position: "absolute",
                        width: 28,
                        height: 28,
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
                </div>
              )}

              {/* Sweeping #7B3FE4 vertical bar (>= 12% width, Method B horizontal blur) */}
              {sweep.active && (
                <div
                  style={{
                    position: "absolute",
                    top: 56,
                    right: 0,
                    width: 304,
                    height: 256,
                    overflow: "hidden",
                    zIndex: 9,
                    pointerEvents: "none",
                  }}
                >
                  <DirectionalBlurSvg
                    sigmaX={sweep.blurX}
                    style={{ position: "absolute", inset: 0 }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        bottom: 0,
                        left: `${sweep.barLeftPct}%`,
                        width: `${sweep.barWidthPct}%`,
                        background: `linear-gradient(90deg, ${COLORS.violet} 0%, ${COLORS.orchid} 50%, ${COLORS.violet} 100%)`,
                        boxShadow: `0 0 42px ${COLORS.violet}`,
                        opacity: sweep.barOpacity,
                      }}
                    />
                  </DirectionalBlurSvg>
                </div>
              )}

              {/* "CAM · 0.99" Badge: pill and text appear together cleanly */}
              <div
                style={{
                  position: "absolute",
                  bottom: 512 + (22 - 512) * morphP,
                  right: 3 + 19 * morphP,
                  padding: "6px 14px",
                  borderRadius: 8,
                  backgroundColor: COLORS.obsidianOverlay,
                  border: `1.5px solid ${COLORS.vermilion}`,
                  isolation: "isolate",
                  transform: "translateZ(0)",
                  fontFamily: FONTS.mono,
                  fontSize: 28,
                  fontWeight: 700,
                  color: COLORS.vermilion,
                  whiteSpace: "nowrap",
                  opacity:
                    morphP === 0
                      ? focus.dimOpacity * clampInterp(sweep.progress, [0.15, 0.7], [0, 1], EASE.quartOut)
                      : 1,
                  zIndex: 8,
                }}
              >
                CAM · 0.99
              </div>
            </>
          )}

          {/* Optical Shutter Edge Rails & Dynamic Perimeter Light Beam during Split-Crop */}
          {shutterEdgeOpacity > 0.01 && (
            <>
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: 0,
                  width: 4,
                  background: `linear-gradient(180deg, transparent, ${COLORS.orchid}, transparent)`,
                  opacity: shutterEdgeOpacity * 0.85,
                  zIndex: 11,
                  pointerEvents: "none",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  right: 0,
                  width: 4,
                  background: `linear-gradient(180deg, transparent, ${COLORS.orchid}, transparent)`,
                  opacity: shutterEdgeOpacity * 0.85,
                  zIndex: 11,
                  pointerEvents: "none",
                }}
              />
            </>
          )}

          {morphP > 0.05 && (
            <div style={{ position: "absolute", inset: 0, zIndex: 10, pointerEvents: "none" }}>
              <BorderLightBeam
                width={Math.round(frameWidth)}
                height={Math.round(frameHeight)}
                radius={Math.round(frameRadius)}
                progress={0.12 + clampInterp(frame, [137, 345], [0, 0.86])}
                beamLength={520}
              />
            </div>
          )}

          {/* Center Dynamic Caption Pill: "NO WAY THAT HIT" (ZERO backdropFilter, isolation + translateZ) */}
          {frame >= 195 && (
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: `translate(-50%, -50%) translateZ(0) scale(${0.9 + captionEnter * 0.1})`,
                padding: "12px 18px",
                borderRadius: 18,
                backgroundColor: COLORS.obsidianOverlay,
                border: `1px solid ${COLORS.hairlineBright}`,
                isolation: "isolate",
                display: "flex",
                flexWrap: "nowrap",
                gap: 10,
                alignItems: "center",
                boxShadow: "0 16px 40px rgba(0, 0, 0, 0.82)",
                opacity: clampInterp(frame, [195, 205], [0, 1], EASE.quartOut),
                zIndex: 12,
              }}
            >
              {CAPTION_WORDS.map((word, idx) => {
                const active = idx === activeWordIdx;
                const pop = active
                  ? springProgress(frame, fps, 195 + idx * 33, "snappy")
                  : 1;
                return (
                  <span
                    key={word}
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 34,
                      fontWeight: 800,
                      padding: "6px 12px",
                      borderRadius: 10,
                      background: active ? GRADIENTS.cobaltViolet : "transparent",
                      color: active ? COLORS.white : COLORS.textSecondary,
                      transform: `scale(${active ? 0.92 + pop * 0.16 : 1})`,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {word}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
