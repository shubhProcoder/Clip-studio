import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, GRADIENTS, SHADOWS } from "../theme";
import { FONTS } from "../fonts";
import { clampInterp, differentialPush } from "../motion";
import { sigAuraPill, sigDeckFlip, sigScrollSelect } from "../signature";
import {
  BorderLightBeam,
  DirectionalBlurSvg,
  VolumetricSilkStage,
} from "../components/Atmosphere";

const CAPTION_WORDS = ["NO", "WAY", "THAT", "HIT"] as const;

const SCROLL_WHEEL_ITEMS = [
  "Static Punch",
  "Comic Burst",
  "Clean Mono",
  "Bold Pop",
  "Static Punch",
  "Comic Burst",
] as const;

const ITEM_PITCH = 74;
const TARGET_INDEX = 3; // "Bold Pop" lands cleanly at center y=0 when offsetY=-222

const FRAMING_CARDS = [
  { id: "gameplay", title: "Gameplay", frontSub: "Raw 16:9", backSub: "Wide Frame", active: false },
  { id: "facecam", title: "Face Focus", frontSub: "Cam Track", backSub: "1:1 Crop", active: false },
  { id: "split", title: "Split 9:16", frontSub: "Auto Layout", backSub: "Active Track", active: true },
] as const;

export const Beat4EditingCraft: React.FC = () => {
  const frame = useCurrentFrame(); // Local 0..359 (global f900..f1260 @ 60fps)
  const { fps } = useVideoConfig();

  // Differential Push (30% outgoing / 100% incoming EASE.expoInOut over 30f overlap)
  const push = differentialPush(frame, 360, {
    isFirst: false,
    isLast: false,
    distancePx: 1440,
    transitionFrames: 30,
  });

  // 21.8 Scroll Select: 30f@30fps quartOut inertia, 0 vertical blur for final 16f before stamp
  const scroll = sigScrollSelect(frame, fps, 24, TARGET_INDEX * ITEM_PITCH, 30);

  // 21.15 Deck Flip: 18f@30fps cubicInOut, 14f@30fps overlap, 16f total stagger <= 20f
  const decks = FRAMING_CARDS.map((_, idx) => sigDeckFlip(frame, 100, idx, 18, 14));

  // 21.12 Aura Pill: circle -> full 16f@30fps expoOut with rotating conic purple-teal aura
  const aura = sigAuraPill(frame, 154, 62, 540, 32);

  const beamProgress = clampInterp(frame, [0, 340], [0.1, 0.96]);

  // Cycle active word highlight NO -> WAY -> THAT -> HIT during the 17s-20s hold (local 120..300)
  const activeCaptionIdx =
    frame < 120
      ? 2
      : Math.min(3, Math.floor(clampInterp(frame, [120, 300], [0, 3.99])));

  return (
    <AbsoluteFill style={{ opacity: push.opacity }}>
      <VolumetricSilkStage
        driftSpeed={1.0}
        parallaxX={-push.x * 0.08}
        centerGlowOpacity={0.34}
      />

      <AbsoluteFill
        style={{
          transform: `translate3d(${push.x}px, 0, 0) scale(${push.outgoingScale})`,
          padding: "0 132px",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 112,
        }}
      >
        {/* Left: Live 9:16 Split Clip anchored during editing craft (solid obsidian overlays) */}
        <div
          style={{
            position: "relative",
            width: 486,
            height: 864,
            borderRadius: 34,
            backgroundColor: COLORS.obsidianStrong,
            boxShadow: SHADOWS.gameplayHalo,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            flexShrink: 0,
          }}
        >
          <BorderLightBeam
            width={486}
            height={864}
            radius={34}
            progress={beamProgress}
            beamLength={480}
          />

          {/* Top 9:16 Pane: Gameplay */}
          <div
            style={{
              flex: 1.04,
              position: "relative",
              overflow: "hidden",
              borderBottom: `2px solid ${COLORS.hairlineBright}`,
            }}
          >
            <OffthreadVideo
              src={staticFile("assets/gameplay_clean.mp4")}
              startFrom={240}
              muted
              style={{
                width: "145%",
                height: "145%",
                objectFit: "cover",
                objectPosition: "32% 45%",
              }}
            />

            <span
              style={{
                position: "absolute",
                top: 22,
                left: 22,
                padding: "8px 18px",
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
          </div>

          {/* Bottom 9:16 Pane: Facecam */}
          <div style={{ flex: 0.96, position: "relative", overflow: "hidden" }}>
            <OffthreadVideo
              src={staticFile("assets/facecam_clean.mp4")}
              startFrom={240}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />

            <span
              style={{
                position: "absolute",
                bottom: 22,
                right: 22,
                padding: "6px 16px",
                borderRadius: 10,
                backgroundColor: COLORS.obsidianOverlay,
                border: `1.5px solid ${COLORS.vermilion}`,
                fontFamily: FONTS.mono,
                fontSize: 26,
                fontWeight: 700,
                color: COLORS.vermilion,
                isolation: "isolate",
                transform: "translateZ(0)",
              }}
            >
              CAM · 0.99
            </span>
          </div>

          {/* Split-Seam Bold Pop Caption: consistent 10px spacing, cycling NO -> WAY -> THAT -> HIT during 17s-20s */}
          <div
            style={{
              position: "absolute",
              top: "52%",
              left: "50%",
              transform: `translate(-50%, -50%) translateZ(0) scale(${scroll.stampScale})`,
              isolation: "isolate",
              padding: "10px 14px",
              borderRadius: 18,
              backgroundColor: COLORS.obsidianOverlay,
              border: `1.5px solid ${scroll.stamped ? COLORS.orchid : COLORS.hairlineBright}`,
              boxShadow: scroll.stamped
                ? "0 18px 46px rgba(43, 74, 232, 0.42), 0 12px 32px rgba(0, 0, 0, 0.85)"
                : "0 14px 36px rgba(0, 0, 0, 0.82)",
              display: "flex",
              flexWrap: "nowrap",
              alignItems: "center",
              gap: 10,
            }}
          >
            {CAPTION_WORDS.map((word, wIdx) => {
              const isHighlighted = wIdx === activeCaptionIdx && scroll.highlightSweep > 0.01;
              const pillWidthPct =
                frame < 120 ? (scroll.highlightSweep * 100).toFixed(2) : "100";
              return (
                <span
                  key={word}
                  style={{
                    position: "relative",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "4px 10px",
                    borderRadius: 10,
                  }}
                >
                  {isHighlighted && (
                    <span
                      style={{
                        position: "absolute",
                        left: 0,
                        top: 0,
                        bottom: 0,
                        width: `${pillWidthPct}%`,
                        borderRadius: 10,
                        background: GRADIENTS.cobaltViolet,
                        boxShadow: "0 0 24px rgba(123, 63, 228, 0.65)",
                      }}
                    />
                  )}
                  <span
                    style={{
                      position: "relative",
                      fontFamily: FONTS.display,
                      fontSize: 30,
                      fontWeight: scroll.stamped ? 800 : 700,
                      color: COLORS.white,
                      letterSpacing: "-0.02em",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {word}
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        {/* Right: Floating Borderless Editing Controls */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 44,
            width: 720,
          }}
        >
          {/* 1. 21.8 Scroll Select — Vertical Caption Preset Wheel */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14, width: "100%" }}>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 20,
                fontWeight: 600,
                letterSpacing: "0.08em",
                color: COLORS.textSecondary,
                textTransform: "uppercase",
              }}
            >
              CAPTION PRESET
            </span>

            <div
              style={{
                position: "relative",
                width: 560,
                height: 236,
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
              }}
            >
              {/* Crisp Center Selection Horizon */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: "50%",
                  height: 62,
                  transform: "translateY(-50%)",
                  borderRadius: 16,
                  background: scroll.stamped
                    ? "linear-gradient(90deg, rgba(43, 74, 232, 0.24) 0%, rgba(123, 63, 228, 0.24) 100%)"
                    : "rgba(255, 255, 255, 0.04)",
                  borderTop: `1px solid ${scroll.stamped ? COLORS.orchid : COLORS.hairlineBright}`,
                  borderBottom: `1px solid ${scroll.stamped ? COLORS.cobalt : COLORS.hairlineBright}`,
                  boxShadow: scroll.stamped
                    ? "0 0 36px rgba(123, 63, 228, 0.28)"
                    : undefined,
                }}
              />

              <DirectionalBlurSvg
                sigmaX={0}
                sigmaY={scroll.blurY}
                style={{ position: "relative", width: "100%", height: "100%" }}
              >
                {SCROLL_WHEEL_ITEMS.map((label, idx) => {
                  const itemY = idx * ITEM_PITCH + scroll.offsetY;
                  const dist = Math.abs(itemY);
                  if (dist > 112) return null;

                  const isSelected = idx === TARGET_INDEX && scroll.stamped;
                  const focusScale = scroll.itemFocusScale(itemY, 44);
                  const scale = isSelected ? focusScale * scroll.stampScale : focusScale;
                  const itemOpacity =
                    dist <= 74
                      ? clampInterp(dist, [0, 74], [1, 0.48])
                      : clampInterp(dist, [74, 104], [0.48, 0]);

                  return (
                    <div
                      key={`${label}-${idx}`}
                      style={{
                        position: "absolute",
                        left: 24,
                        right: 24,
                        top: "50%",
                        height: 56,
                        marginTop: -28,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        opacity: itemOpacity,
                        transform: `translate3d(0, ${itemY.toFixed(2)}px, 0) scale(${scale})`,
                        transformOrigin: "left center",
                      }}
                    >
                      <span
                        style={{
                          fontFamily: FONTS.display,
                          fontSize: isSelected ? 40 : 34,
                          fontWeight: isSelected ? 800 : 600,
                          letterSpacing: "-0.025em",
                          color: isSelected ? COLORS.white : COLORS.textSecondary,
                        }}
                      >
                        {label}
                      </span>

                      {isSelected && (
                        <span
                          style={{
                            padding: "5px 14px",
                            borderRadius: 999,
                            background: GRADIENTS.cobaltViolet,
                            fontFamily: FONTS.mono,
                            fontSize: 18,
                            fontWeight: 700,
                            color: COLORS.white,
                            letterSpacing: "0.04em",
                          }}
                        >
                          ACTIVE
                        </span>
                      )}
                    </div>
                  );
                })}
              </DirectionalBlurSvg>
            </div>
          </div>

          {/* 2. 21.15 Deck Flip — Framing Deck ("Gameplay", "Face Focus", "Split 9:16") */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%" }}>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 20,
                fontWeight: 600,
                letterSpacing: "0.08em",
                color: COLORS.textSecondary,
                textTransform: "uppercase",
              }}
            >
              FRAMING DECK
            </span>

            <div style={{ display: "flex", gap: 22 }}>
              {FRAMING_CARDS.map((card, idx) => {
                const d = decks[idx];
                const containerTransform = d.perspective
                  ? `${d.perspective} scale(${d.scale})`
                  : d.scale !== 1
                  ? `scale(${d.scale})`
                  : undefined;

                return (
                  <div
                    key={card.id}
                    style={{
                      position: "relative",
                      width: 214,
                      height: 118,
                      transform: containerTransform,
                      transformStyle: d.settled ? undefined : "preserve-3d",
                    }}
                  >
                    {/* Front Face (visible prior to 90deg flip; unmounted post-settle) */}
                    {!d.settled && (
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          borderRadius: 18,
                          padding: "18px 20px",
                          backgroundColor: "rgba(18, 11, 36, 0.88)",
                          border: `1.5px solid ${COLORS.hairlineBright}`,
                          backfaceVisibility: "hidden",
                          transform: `rotateY(${d.frontRotateY}deg)`,
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                        }}
                      >
                        <span
                          style={{
                            fontFamily: FONTS.mono,
                            fontSize: 16,
                            fontWeight: 600,
                            letterSpacing: "-0.02em",
                            color: COLORS.textMuted,
                            whiteSpace: "nowrap",
                          }}
                        >
                          0{idx + 1} · {card.frontSub}
                        </span>
                        <span
                          style={{
                            fontFamily: FONTS.display,
                            fontSize: 26,
                            fontWeight: 700,
                            color: COLORS.textSecondary,
                          }}
                        >
                          {card.title}
                        </span>
                      </div>
                    )}

                    {/* Back Face (flattened cleanly at rotateY(0deg) once settled) */}
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: 18,
                        padding: "18px 20px",
                        backgroundColor: card.active
                          ? "rgba(20, 184, 166, 0.14)"
                          : "rgba(15, 9, 28, 0.84)",
                        border: `1.5px solid ${
                          card.active ? COLORS.tealBright : COLORS.hairlineBright
                        }`,
                        boxShadow: card.active
                          ? "0 0 34px rgba(20, 184, 166, 0.28)"
                          : undefined,
                        backfaceVisibility: d.settled ? undefined : "hidden",
                        transform: d.settled ? undefined : `rotateY(${d.backRotateY}deg)`,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <span
                          style={{
                            fontFamily: FONTS.mono,
                            fontSize: 18,
                            fontWeight: 700,
                            color: card.active ? COLORS.tealBright : COLORS.orchid,
                          }}
                        >
                          {card.backSub}
                        </span>
                        {card.active && (
                          <span
                            style={{
                              width: 10,
                              height: 10,
                              borderRadius: "50%",
                              backgroundColor: COLORS.tealBright,
                              boxShadow: `0 0 12px ${COLORS.tealBright}`,
                            }}
                          />
                        )}
                      </div>

                      <span
                        style={{
                          fontFamily: FONTS.display,
                          fontSize: 26,
                          fontWeight: 800,
                          color: COLORS.white,
                          letterSpacing: "-0.02em",
                        }}
                      >
                        {card.title}
                      </span>
                    </div>

                    {/* 1px Specular Edge Highlight crossing 90deg */}
                    {d.edgeHighlightOpacity > 0 && (
                      <div
                        style={{
                          position: "absolute",
                          top: 4,
                          bottom: 4,
                          left: "50%",
                          width: 1,
                          transform: "translateX(-0.5px)",
                          backgroundColor: COLORS.beamCore,
                          boxShadow: `0 0 14px ${COLORS.beamFlare}`,
                          opacity: d.edgeHighlightOpacity,
                          pointerEvents: "none",
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. 21.12 Aura Pill — Circle -> Full with Rotating Conic Purple-Teal Aura */}
          <div style={{ position: "relative", height: aura.height, display: "flex", alignItems: "center" }}>
            {/* Rotating Conic Purple-Teal Aura (blur <= 36px) */}
            <div
              style={{
                position: "absolute",
                left: -6,
                top: -6,
                width: aura.width + 12,
                height: aura.height + 12,
                borderRadius: aura.borderRadius,
                background: `conic-gradient(from ${aura.auraAngleDeg}deg, ${COLORS.violet}, ${COLORS.tealBright}, ${COLORS.cobalt}, ${COLORS.orchid}, ${COLORS.violet})`,
                filter: `blur(${aura.auraBlurPx}px)`,
                opacity: aura.opacity * 0.58,
                pointerEvents: "none",
              }}
            />

            {/* Crisp Rotating Conic 1.5px Rim */}
            <div
              style={{
                position: "relative",
                width: aura.width,
                height: aura.height,
                borderRadius: aura.borderRadius,
                padding: 1.5,
                background: `conic-gradient(from ${aura.auraAngleDeg}deg, ${COLORS.orchid}, ${COLORS.tealBright}, ${COLORS.cobalt}, ${COLORS.violet}, ${COLORS.orchid})`,
                opacity: aura.opacity,
                overflow: aura.settled ? "visible" : "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: aura.borderRadius,
                  backgroundColor: COLORS.obsidianStrong,
                  display: "flex",
                  alignItems: "center",
                  padding: "0 24px",
                  gap: 14,
                  overflow: aura.settled ? "visible" : "hidden",
                }}
              >
                <span
                  style={{
                    width: 11,
                    height: 11,
                    borderRadius: "50%",
                    backgroundColor: COLORS.tealBright,
                    boxShadow: `0 0 14px ${COLORS.tealBright}`,
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 22,
                    fontWeight: 600,
                    color: COLORS.white,
                    opacity: aura.contentOpacity,
                    whiteSpace: "nowrap",
                    letterSpacing: "-0.01em",
                  }}
                >
                  Faster-Whisper Local · -14 LUFS
                </span>
              </div>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
