import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, F, GRADIENTS, SHADOWS } from "../theme";
import { FONTS } from "../fonts";
import { clampInterp, EASE, tween } from "../motion";
import { sigCursorClick, sigDrop, sigScreenBloom } from "../signature";
import {
  BorderLightBeam,
  ConditionalWhipBlur,
  DirectionalBlurSvg,
  VolumetricSilkStage,
} from "../components/Atmosphere";

const FILENAME = "stream_vod.mp4";
const TELEMETRY_CHIPS = ["Audio", "Chat", "HUD"] as const;

export const Beat2MacroGlassCard: React.FC = () => {
  const frame = useCurrentFrame(); // Local 0..359 (global f240..f599 @ 60fps)
  const { fps } = useVideoConfig();

  const pullBackStart = 118;
  const pullBackDur = F(40);
  const pullBackEnd = pullBackStart + pullBackDur;
  const pullBackP = tween(frame, pullBackStart, pullBackDur, 0, 1, EASE.cubicInOut);

  const pushInStart = 278;
  const pushInDur = 72;
  const pushInP = tween(frame, pushInStart, pushInDur, 0, 1, EASE.cubicInOut);

  let camScale = 1.95;
  let camX = 210;
  let camY = 42;
  let rotZ = -5;

  if (frame >= pullBackStart && frame < pushInStart) {
    camScale = 1.95 + (1.0 - 1.95) * pullBackP;
    camX = 210 * (1 - pullBackP);
    camY = 42 * (1 - pullBackP);
    rotZ = -5 * (1 - pullBackP);
  } else if (frame >= pushInStart) {
    camScale = 1.0 + (1.72 - 1.0) * pushInP;
    camX = -240 * pushInP;
    camY = -44 * pushInP;
    rotZ = 0;
  }

  const isCameraMoving =
    (frame >= pullBackStart + 2 && frame <= pullBackEnd - 4) ||
    (frame >= pushInStart + 2 && frame <= pushInStart + pushInDur - 2);

  const beatExitOpacity = 1 - tween(frame, 330, 30, 0, 1, EASE.cubicInOut);
  const bloom = sigScreenBloom(frame, fps, 0, FILENAME);
  const beamProgress = clampInterp(frame, [4, 330], [0.04, 0.92], EASE.cubicInOut);

  // Frame 1's 3 sleek translucent frosted-glass chips ("Audio", "Chat", "HUD")
  const drops = TELEMETRY_CHIPS.map((_, idx) =>
    sigDrop(frame, 188, idx, { dropHeight: 34, reboundPx: 6, stagger30: 3, fallFrames30: 11 })
  );

  const cursor = sigCursorClick(frame, fps, 229, 269, {
    fromX: -240,
    fromY: -150,
    ctrlX: -60,
    ctrlY: -220,
    toX: 0,
    toY: 0,
  });

  return (
    <AbsoluteFill style={{ opacity: beatExitOpacity }}>
      <VolumetricSilkStage
        variant="ingest"
        driftSpeed={0.95}
        parallaxX={camX * 0.4}
        parallaxY={camY * 0.4}
      />

      <ConditionalWhipBlur active={isCameraMoving} samples={6}>
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${camScale}) translate3d(${camX}px, ${camY}px, 0) rotate(${rotZ}deg)`,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 34 }}>
            {/* Thick Beveled Obsidian Smoked-Glass Command Bar (exact Frame 1 match!) */}
            <div
              style={{
                position: "relative",
                width: 1120,
                height: 224,
                borderRadius: 44,
                background: "linear-gradient(155deg, #1E202B 0%, #0C0D11 58%, #07080B 100%)",
                border: "2.5px solid rgba(255, 255, 255, 0.24)",
                boxShadow: SHADOWS.obsidianCard,
                padding: "0 44px 0 64px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                opacity: bloom.opacity,
                transform: `scale(${bloom.scale})`,
              }}
            >
              <BorderLightBeam width={1120} height={224} radius={44} progress={beamProgress} beamLength={520} />

              <div
                style={{
                  position: "relative",
                  zIndex: 3,
                  fontFamily: FONTS.display,
                  fontSize: 68,
                  fontWeight: 500,
                  letterSpacing: "-0.03em",
                  color: COLORS.white,
                  whiteSpace: "nowrap",
                  display: "flex",
                  alignItems: "center",
                  isolation: "isolate",
                  transform: "translateZ(0)",
                }}
              >
                <span>{bloom.typedText}</span>
                <span
                  style={{
                    display: "inline-block",
                    width: 4,
                    height: 70,
                    marginLeft: 8,
                    borderRadius: 2,
                    background: "linear-gradient(180deg, #C084FC 0%, #6B44EE 100%)",
                    opacity: bloom.cursorOpacity,
                  }}
                />
              </div>

              <div style={{ position: "relative", zIndex: 3 }}>
                <div
                  style={{
                    padding: "26px 52px",
                    borderRadius: 999,
                    background: GRADIENTS.cobaltViolet,
                    boxShadow: cursor.flash > 0 ? `0 0 ${58 * cursor.flash}px ${COLORS.beamCore}, ${SHADOWS.ctaHalo}` : SHADOWS.ctaHalo,
                    transform: `scale(${cursor.btnScale})`,
                    fontFamily: FONTS.display,
                    fontSize: 38,
                    fontWeight: 600,
                    color: COLORS.white,
                    whiteSpace: "nowrap",
                  }}
                >
                  Get clips
                </div>

                {frame >= 229 && (
                  <svg
                    width={46}
                    height={46}
                    viewBox="0 0 36 36"
                    style={{
                      position: "absolute",
                      right: 26,
                      bottom: -16,
                      opacity: cursor.opacity,
                      transform: `translate(${cursor.x}px, ${cursor.y}px) scale(${cursor.cursorScale})`,
                      pointerEvents: "none",
                      filter: "drop-shadow(0 8px 16px rgba(0, 0, 0, 0.7))",
                    }}
                  >
                    <path d="M5 3L30 17L17.5 20.5L13 32L5 3Z" fill="#FFFFFF" stroke="#0C0D11" strokeWidth="2.2" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
            </div>

            {/* 3 Frosted Glass Floating Chips ("Audio", "Chat", "HUD") */}
            <div style={{ display: "flex", alignItems: "center", gap: 22, paddingLeft: 42, overflow: "hidden", paddingTop: 18, paddingBottom: 18 }}>
              {TELEMETRY_CHIPS.map((label, idx) => {
                const d = drops[idx];
                return (
                  <DirectionalBlurSvg key={label} sigmaY={d.impacted ? 0 : d.blurY}>
                    <div
                      style={{
                        padding: "16px 38px",
                        borderRadius: 999,
                        backgroundColor: "rgba(255, 255, 255, 0.20)",
                        border: "1.5px solid rgba(255, 255, 255, 0.48)",
                        boxShadow: "0 14px 36px rgba(15, 23, 52, 0.22), inset 0 1px 0 rgba(255,255,255,0.65)",
                        opacity: d.opacity,
                        transform: `translateY(${d.y}px) scale(${d.scale})`,
                        fontFamily: FONTS.display,
                        fontSize: 34,
                        fontWeight: 500,
                        color: COLORS.white,
                      }}
                    >
                      {label}
                    </div>
                  </DirectionalBlurSvg>
                );
              })}
            </div>
          </div>
        </AbsoluteFill>
      </ConditionalWhipBlur>
    </AbsoluteFill>
  );
};
