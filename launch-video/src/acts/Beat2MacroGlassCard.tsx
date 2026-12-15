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

const FILENAME = "4h_ranked_vod.mp4";

const TELEMETRY_CHIPS = [
  { label: "Audio +18dB", dot: COLORS.tealBright },
  { label: "Chat 84/s", dot: COLORS.orchid },
  { label: "HUD OCR", dot: COLORS.vermilion },
] as const;

export const Beat2MacroGlassCard: React.FC = () => {
  const frame = useCurrentFrame(); // Local 0..359 (global f240..f599 @ 60fps)
  const { fps } = useVideoConfig();

  // Pull-back (2.05 -> 1.0 over 40f@30fps = 80f cubicInOut, aligned with air_whoosh @ f359/local 119)
  const pullBackStart = 118;
  const pullBackDur = F(40); // 80f @ 60fps
  const pullBackEnd = pullBackStart + pullBackDur; // 198
  const pullBackP = tween(frame, pullBackStart, pullBackDur, 0, 1, EASE.cubicInOut);

  // Bottom-right push-in (1.0 -> 1.95) after "Get clips" click
  const pushInStart = 278;
  const pushInDur = 72;
  const pushInP = tween(frame, pushInStart, pushInDur, 0, 1, EASE.cubicInOut);

  let camScale = 2.05;
  let camX = 240;
  let camY = 56;

  if (frame >= pullBackStart && frame < pushInStart) {
    camScale = 2.05 + (1.0 - 2.05) * pullBackP;
    camX = 240 * (1 - pullBackP);
    camY = 56 * (1 - pullBackP);
  } else if (frame >= pushInStart) {
    camScale = 1.0 + (1.95 - 1.0) * pushInP;
    camX = -270 * pushInP;
    camY = -110 * pushInP;
  }

  // Wrap CameraMotionBlur strictly during macro pull-back and bottom-right push-in
  const isCameraMoving =
    (frame >= pullBackStart + 2 && frame <= pullBackEnd - 4) ||
    (frame >= pushInStart + 2 && frame <= pushInStart + pushInDur - 2);

  // Beat exit crossfade into Beat 3 scale-through (global 570..600 = local 330..360)
  const beatExitOpacity = 1 - tween(frame, 330, 30, 0, 1, EASE.cubicInOut);

  // 21.3 Screen Bloom + 400-weight filename typing ("4h_ranked_vod.mp4", active chars #C084FC)
  const bloom = sigScreenBloom(frame, fps, 0, FILENAME);
  const splitIdx = Math.min(10, Math.max(0, bloom.typedCount - 3));
  const basePart = bloom.typedText.slice(0, splitIdx);
  const activePart = bloom.typedText.slice(splitIdx);

  const beamProgress = clampInterp(frame, [4, 330], [0.02, 0.9], EASE.cubicInOut);

  // 21.7 Drop Into Place: 3 floating telemetry chips (short 56px drop inside clipped row below filename)
  const drops = TELEMETRY_CHIPS.map((_, idx) =>
    sigDrop(frame, 198, idx, { dropHeight: 56, reboundPx: 6, stagger30: 3, fallFrames30: 11 })
  );

  // Curved cursor arc (20f@30fps = 40f@60fps EASE.standard) -> click at local 269 (1f after soft_click @ 508)
  const cursor = sigCursorClick(frame, fps, 229, 269, {
    fromX: -260,
    fromY: -160,
    ctrlX: -70,
    ctrlY: -230,
    toX: 0,
    toY: 0,
  });

  return (
    <AbsoluteFill style={{ opacity: beatExitOpacity }}>
      <VolumetricSilkStage
        driftSpeed={0.95}
        parallaxX={camX * 0.45}
        parallaxY={camY * 0.45}
        centerGlowOpacity={0.34}
      />

      <ConditionalWhipBlur active={isCameraMoving} samples={6}>
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${camScale}) translate3d(${camX}px, ${camY}px, 0)`,
          }}
        >
          {/* Borderless Smoked-Glass Card lit by Screen Bloom & 3-pass additive BorderLightBeam */}
          <div
            style={{
              position: "relative",
              width: 1040,
              height: 460,
              borderRadius: 34,
              background:
                "linear-gradient(155deg, rgba(22, 13, 44, 0.90) 0%, rgba(9, 5, 20, 0.95) 100%)",
              boxShadow: SHADOWS.obsidianCard,
              padding: "60px 68px 54px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              opacity: bloom.opacity,
              transform: `scale(${bloom.scale})`,
            }}
          >
            {/* Soft Screen Bloom inner wash kept subtle so text contrast remains >= 7:1 */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 34,
                background: `radial-gradient(ellipse 75% 65% at 28% 22%, rgba(147, 51, 234, ${
                  0.22 * bloom.bloomIntensity
                }) 0%, transparent 72%)`,
                pointerEvents: "none",
              }}
            />

            <BorderLightBeam
              width={1040}
              height={460}
              radius={34}
              progress={beamProgress}
              beamLength={460}
            />

            {/* Top Filename Input (400-weight, active chars #C084FC, isolated GPU layer) */}
            <div style={{ position: "relative", zIndex: 3 }}>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 44,
                  fontWeight: 400,
                  letterSpacing: "-0.025em",
                  color: COLORS.white,
                  whiteSpace: "nowrap",
                  lineHeight: 1.25,
                  isolation: "isolate",
                  transform: "translateZ(0)",
                }}
              >
                <span>{basePart}</span>
                <span
                  style={{
                    color: COLORS.orchid,
                    textShadow: "0 0 24px rgba(192, 132, 252, 0.6)",
                  }}
                >
                  {activePart}
                </span>
                <span
                  style={{
                    display: "inline-block",
                    width: 2.5,
                    height: 44,
                    marginLeft: 4,
                    verticalAlign: "middle",
                    backgroundColor: COLORS.watchPurple,
                    opacity: bloom.cursorOpacity,
                  }}
                />
              </div>

              {/* 3 Floating Telemetry Chips (21.7 Drop Into Place, clipped below filename) */}
              <div
                style={{
                  marginTop: 42,
                  paddingTop: 12,
                  paddingBottom: 14,
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                }}
              >
                {TELEMETRY_CHIPS.map((chip, idx) => {
                  const d = drops[idx];
                  return (
                    <DirectionalBlurSvg key={chip.label} sigmaY={d.impacted ? 0 : d.blurY}>
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 10,
                          padding: "12px 22px",
                          borderRadius: 999,
                          backgroundColor: COLORS.obsidianOverlay,
                          border: `1px solid ${COLORS.hairlineBright}`,
                          boxShadow:
                            "0 12px 32px rgba(6, 2, 16, 0.72), inset 0 1px 0 rgba(255,255,255,0.12)",
                          opacity: d.opacity,
                          transform: `translateY(${d.y}px) scale(${d.scale})`,
                        }}
                      >
                        <span
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            backgroundColor: chip.dot,
                            boxShadow: `0 0 12px ${chip.dot}`,
                          }}
                        />
                        <span
                          style={{
                            fontFamily: FONTS.mono,
                            fontSize: 22,
                            fontWeight: 600,
                            color: COLORS.white,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {chip.label}
                        </span>
                      </div>
                    </DirectionalBlurSvg>
                  );
                })}
              </div>
            </div>

            {/* Bottom-Right CTA + Curved Cursor Arc */}
            <div
              style={{
                position: "relative",
                zIndex: 2,
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
              }}
            >
              <div style={{ position: "relative" }}>
                <div
                  style={{
                    padding: "20px 46px",
                    borderRadius: 999,
                    background: GRADIENTS.lavenderBtn,
                    boxShadow:
                      cursor.flash > 0
                        ? `0 0 ${64 * cursor.flash}px ${COLORS.beamCore}, ${SHADOWS.ctaHalo}`
                        : SHADOWS.ctaHalo,
                    transform: `scale(${cursor.btnScale})`,
                    fontFamily: FONTS.display,
                    fontSize: 32,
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
                      bottom: -14,
                      opacity: cursor.opacity,
                      transform: `translate(${cursor.x}px, ${cursor.y}px) scale(${cursor.cursorScale})`,
                      pointerEvents: "none",
                      filter: "drop-shadow(0 8px 16px rgba(0, 0, 0, 0.8))",
                    }}
                  >
                    <path
                      d="M5 3L30 17L17.5 20.5L13 32L5 3Z"
                      fill="#FFFFFF"
                      stroke="#090412"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>
            </div>
          </div>
        </AbsoluteFill>
      </ConditionalWhipBlur>
    </AbsoluteFill>
  );
};
