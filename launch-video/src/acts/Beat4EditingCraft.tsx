import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, GRADIENTS, SHADOWS } from "../theme";
import { FONTS } from "../fonts";
import { clampInterp, differentialPush } from "../motion";
import { sigAuraPill, sigDeckFlip, sigScrollSelect } from "../signature";
import { BorderLightBeam, DirectionalBlurSvg, VolumetricSilkStage } from "../components/Atmosphere";

const CAPTION_WORDS = ["NO", "WAY", "THAT", "HIT"] as const;

// Real presets from src/streamclipper/captions/styles.py!
const SCROLL_WHEEL_ITEMS = [
  "comic-burst",
  "minimal-clean",
  "karaoke-highlight",
  "bold-pop",
  "comic-burst",
  "minimal-clean",
] as const;

const ITEM_PITCH = 74;
const TARGET_INDEX = 3; // "bold-pop"

const FRAMING_CARDS = [
  { id: "gameplay", title: "Gameplay", frontSub: "Raw 16:9", backSub: "Full Crop", active: false },
  { id: "facecam", title: "Face Focus", frontSub: "Cam Track", backSub: "1:1 / 9:16", active: false },
  { id: "split", title: "Split 9:16", frontSub: "672 / 1248", backSub: "Active", active: true },
] as const;

export const Beat4EditingCraft: React.FC = () => {
  const frame = useCurrentFrame(); // Local 0..359 (global f900..f1259 @ 60fps)
  const { fps } = useVideoConfig();

  const push = differentialPush(frame, 360, {
    isFirst: false,
    isLast: false,
    distancePx: 1440,
    transitionFrames: 30,
  });

  const scroll = sigScrollSelect(frame, fps, 24, TARGET_INDEX * ITEM_PITCH, 30);
  const decks = FRAMING_CARDS.map((_, idx) => sigDeckFlip(frame, 100, idx, 18, 14));
  const aura = sigAuraPill(frame, 154, 62, 580, 32);
  const beamProgress = clampInterp(frame, [0, 340], [0.1, 0.96]);

  const activeCaptionIdx =
    frame < 120 ? 2 : Math.min(3, Math.floor(clampInterp(frame, [120, 300], [0, 3.99])));

  return (
    <AbsoluteFill style={{ opacity: push.opacity }}>
      <VolumetricSilkStage variant="mesh" driftSpeed={1.0} parallaxX={-push.x * 0.08} />

      <AbsoluteFill
        style={{
          transform: `translate3d(${push.x}px, 0, 0) scale(${push.outgoingScale})`,
          padding: "0 128px",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 96,
        }}
      >
        {/* Left: Dark Obsidian 9:16 Split Clip (FACECAM TOP / GAMEPLAY BOTTOM — exact layout.py!) */}
        <div
          style={{
            position: "relative",
            width: 472,
            height: 840,
            borderRadius: 38,
            backgroundColor: COLORS.obsidianStrong,
            border: "2.5px solid rgba(255,255,255,0.22)",
            boxShadow: SHADOWS.gameplayHalo,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            flexShrink: 0,
          }}
        >
          <BorderLightBeam width={472} height={840} radius={38} progress={beamProgress} beamLength={460} />

          {/* TOP: Facecam (35%) */}
          <div style={{ flex: 35, position: "relative", overflow: "hidden", borderBottom: "2px solid rgba(255,255,255,0.22)" }}>
            <OffthreadVideo
              src={staticFile("assets/facecam_clean.mp4")}
              startFrom={240}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 36%", transform: "scale(1.18)" }}
            />
            <span
              style={{
                position: "absolute",
                top: 18,
                left: 18,
                padding: "6px 14px",
                borderRadius: 999,
                backgroundColor: COLORS.obsidianOverlay,
                border: `1.5px solid ${COLORS.vermilion}`,
                fontFamily: FONTS.mono,
                fontSize: 20,
                fontWeight: 700,
                color: COLORS.vermilion,
              }}
            >
              CAM · 1080×672
            </span>
          </div>

          {/* BOTTOM: Gameplay (65%) */}
          <div style={{ flex: 65, position: "relative", overflow: "hidden" }}>
            <OffthreadVideo
              src={staticFile("assets/gameplay_clean.mp4")}
              startFrom={240}
              muted
              style={{ width: "145%", height: "145%", objectFit: "cover", objectPosition: "32% 45%" }}
            />
          </div>

          {/* Split-Seam Bold Pop Caption */}
          <div
            style={{
              position: "absolute",
              top: "38%",
              left: "50%",
              transform: `translate(-50%, -50%) translateZ(0) scale(${scroll.stampScale})`,
              padding: "9px 12px",
              borderRadius: 16,
              backgroundColor: COLORS.obsidianOverlay,
              border: `1.5px solid ${scroll.stamped ? "#FFE600" : COLORS.hairlineBright}`,
              boxShadow: "0 16px 40px rgba(0,0,0,0.75)",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            {CAPTION_WORDS.map((word, wIdx) => {
              const isHighlighted = wIdx === activeCaptionIdx && scroll.highlightSweep > 0.01;
              return (
                <span
                  key={word}
                  style={{
                    position: "relative",
                    padding: "4px 9px",
                    borderRadius: 9,
                    background: isHighlighted ? "#FFE600" : undefined,
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 28,
                      fontWeight: 800,
                      color: isHighlighted ? "#0C0D11" : COLORS.white,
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

        {/* Right: Frosted White Glass Controls Floating Over the 6-Point Mixed Mesh */}
        <div
          style={{
            width: 720,
            padding: "42px 46px",
            borderRadius: 30,
            backgroundColor: "rgba(255, 255, 255, 0.86)",
            border: "1.5px solid rgba(255, 255, 255, 0.94)",
            boxShadow: SHADOWS.frostedDeck,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 34,
          }}
        >
          {/* Caption Preset Wheel (Real styles.py names!) */}
          <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ fontFamily: FONTS.mono, fontSize: 18, fontWeight: 600, letterSpacing: "0.08em", color: COLORS.inkSlate }}>
                CAPTION PRESET
              </span>
              <span
                style={{
                  padding: "4px 12px",
                  borderRadius: 999,
                  backgroundColor: "rgba(43, 74, 232, 0.10)",
                  border: "1px solid rgba(43, 74, 232, 0.28)",
                  fontFamily: FONTS.mono,
                  fontSize: 15,
                  fontWeight: 600,
                  color: COLORS.cobalt,
                }}
              >
                15 STYLES
              </span>
            </div>

            <div style={{ position: "relative", width: "100%", height: ITEM_PITCH * 3, overflow: "hidden", display: "flex", alignItems: "flex-start" }}>
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: ITEM_PITCH + 6,
                  height: ITEM_PITCH - 12,
                  borderRadius: 16,
                  background: scroll.stamped ? GRADIENTS.cobaltViolet : "rgba(15, 23, 42, 0.06)",
                  boxShadow: scroll.stamped ? SHADOWS.ctaHalo : undefined,
                }}
              />
              <DirectionalBlurSvg sigmaY={scroll.blurY} style={{ width: "100%" }}>
                <div style={{ transform: `translateY(${ITEM_PITCH + scroll.offsetY}px)` }}>
                  {SCROLL_WHEEL_ITEMS.map((item, idx) => {
                    const isTarget = idx === TARGET_INDEX && scroll.stamped;
                    return (
                      <div
                        key={`${item}-${idx}`}
                        style={{
                          height: ITEM_PITCH,
                          display: "flex",
                          alignItems: "center",
                          paddingLeft: 24,
                          fontFamily: FONTS.mono,
                          fontSize: 34,
                          fontWeight: isTarget ? 700 : 500,
                          color: isTarget ? COLORS.white : COLORS.inkSlate,
                          opacity: isTarget ? 1 : 0.48,
                        }}
                      >
                        {item}
                      </div>
                    );
                  })}
                </div>
              </DirectionalBlurSvg>
            </div>
          </div>

          {/* 21.15 Deck Flip Framing Mode Cards */}
          <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 12 }}>
            <span style={{ fontFamily: FONTS.mono, fontSize: 18, fontWeight: 600, letterSpacing: "0.08em", color: COLORS.inkSlate, whiteSpace: "nowrap" }}>
              AUTO LAYOUT · 9:16 / 1:1
            </span>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, width: "100%", perspective: 1600 }}>
              {FRAMING_CARDS.map((card, idx) => {
                const d = decks[idx];
                const rotY = d.isFront ? d.frontRotateY : d.backRotateY;
                return (
                  <div
                    key={card.id}
                    style={{
                      height: 112,
                      borderRadius: 18,
                      padding: "16px 18px",
                      background: card.active ? COLORS.obsidianStrong : "rgba(241, 245, 249, 0.92)",
                      border: `1.5px solid ${card.active ? COLORS.cobalt : "rgba(15,23,42,0.12)"}`,
                      transform: `${d.perspective ? `${d.perspective} ` : ""}rotateY(${rotY}deg) scale(${d.scale})`,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <span style={{ fontFamily: FONTS.mono, fontSize: 14, color: card.active ? COLORS.tealBright : COLORS.inkSlate }}>
                      {d.isFront ? card.frontSub : card.backSub}
                    </span>
                    <span style={{ fontFamily: FONTS.display, fontSize: 24, fontWeight: 700, color: card.active ? COLORS.white : COLORS.inkDark }}>
                      {card.title}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 21.12 Aura Pill — Accurate Verified Spec (-11.0 LUFS, Faster-Whisper Local) */}
          <div
            style={{
              height: 62,
              width: Math.max(260, aura.width),
              borderRadius: 999,
              backgroundColor: COLORS.obsidianStrong,
              border: `1.5px solid ${COLORS.tealBright}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              padding: "0 24px",
              boxShadow: "0 12px 30px rgba(15,23,52,0.22)",
              overflow: "hidden",
            }}
          >
            <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: COLORS.tealBright, flexShrink: 0 }} />
            <span style={{ fontFamily: FONTS.mono, fontSize: 22, fontWeight: 600, color: COLORS.white, whiteSpace: "nowrap" }}>
              Faster-Whisper Local · -11.0 LUFS
            </span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
