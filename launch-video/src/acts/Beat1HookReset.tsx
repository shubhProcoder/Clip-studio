import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, F, GRADIENTS, SHADOWS } from "../theme";
import { FONTS } from "../fonts";
import { clampInterp, EASE, tween } from "../motion";
import { sigSwitchOn, sigTaglineWord } from "../signature";
import { ConditionalWhipBlur, VolumetricSilkStage } from "../components/Atmosphere";

const TAGLINE_WORDS = ["4-hour", "VODs.", "Zero", "scrubbing"] as const;

const CAPSULE_SPECS = [
  { width: 1180, height: 460, radius: 230, background: GRADIENTS.capsule1, shadow: SHADOWS.capsuleDrop },
  { width: 940, height: 344, radius: 172, background: GRADIENTS.capsule2, shadow: SHADOWS.capsuleDrop },
  {
    width: 740,
    height: 248,
    radius: 124,
    background: `linear-gradient(135deg, #581C87 0%, ${COLORS.capsuleCore} 60%, #1E0538 100%)`,
    shadow: "0 18px 44px rgba(10, 4, 24, 0.58), inset 0 1.5px 1px rgba(255,255,255,0.28)",
  },
] as const;

export const Beat1HookReset: React.FC = () => {
  const frame = useCurrentFrame(); // Global f0..f269 (60fps, 0.0s..4.5s)
  const { fps } = useVideoConfig();

  // Decoupled capsule expansion already active at frame 0 (scale/translate 100% expoOut, opacity 55% quartOut)
  const capDuration = F(32); // 64f
  const capOpacityDuration = Math.round(capDuration * 0.55); // 35f (55%)
  const capMotion = CAPSULE_SPECS.map((_, idx) => {
    const start = -18 + idx * F(3);
    const scaleP = tween(frame, start, capDuration, 0, 1, EASE.expoOut);
    const opP = tween(frame, start, capOpacityDuration, 0, 1, EASE.quartOut);
    return {
      scale: 0.72 + scaleP * 0.28,
      translateY: (1 - scaleP) * 34,
      opacity: opP,
    };
  });

  const capBreath = Math.sin(frame / 28) * 0.014;
  const globalCapExpand = clampInterp(frame, [0, 174], [0.97, 1.04], EASE.expoOut);

  // Outer & mid capsules peel outward cleanly before the Match Cut
  const outerPeelP = tween(frame, 168, 42, 0, 1, EASE.cubicIn);
  const outerOpacity = 1 - outerPeelP;
  const outerScaleBoost = 1 + outerPeelP * 0.22;

  // Orbiting medallions (decoupled entrance + continuous orbit on frame 0)
  const orbitAngle = clampInterp(frame, [0, 174], [-0.42, 0.36], EASE.cubicInOut);
  const medLeftX = -512 + Math.sin(orbitAngle) * 34;
  const medLeftY = -168 - Math.cos(orbitAngle) * 16;
  const medRightX = 512 - Math.sin(orbitAngle) * 34;
  const medRightY = 168 + Math.cos(orbitAngle) * 16;

  const medDur = F(26);
  const medScaleP = tween(frame, -10, medDur, 0, 1, EASE.expoOut);
  const medOpP = tween(frame, -10, Math.round(medDur * 0.55), 0, 1, EASE.quartOut);
  const medOpacity = medOpP * outerOpacity;

  // 21.4 Tagline Build: "4-hour VODs. Zero scrubbing." (4f@30fps stagger)
  const taglineStart = 2;
  const taglineWords = TAGLINE_WORDS.map((_, idx) =>
    sigTaglineWord(frame, fps, taglineStart, idx, idx === 3, 4)
  );
  const taglineExitP = tween(frame, 152, 22, 0, 1, EASE.cubicIn);
  const taglineOpacity = 1 - taglineExitP;
  const taglineExitY = -taglineExitP * 24;

  // "Now watch this." + 21.1 Switch On at F(92) = 184
  const nowEnterP = tween(frame, 170, 18, 0, 1, EASE.expoOut);
  const nowOpP = tween(frame, 170, 10, 0, 1, EASE.quartOut);
  const sw = sigSwitchOn(frame, fps, 184);
  const payload0 = sw.payloadProgress(0);
  const payload1 = sw.payloadProgress(1);
  const payload2 = sw.payloadProgress(2);

  // Match Cut: dark inner capsule expands seamlessly into Beat 2's macro-zoomed card (2.05 * 1040x460)
  const matchP = tween(frame, 214, 38, 0, 1, EASE.expoInOut);
  const promptFadeOut = 1 - tween(frame, 224, 18, 0, 1, EASE.cubicIn);
  const beatExitOpacity = 1 - tween(frame, 248, 22, 0, 1, EASE.cubicInOut);

  const innerBaseW = CAPSULE_SPECS[2].width * (capMotion[2].scale * (globalCapExpand + capBreath));
  const innerBaseH = CAPSULE_SPECS[2].height * (capMotion[2].scale * (globalCapExpand + capBreath));
  const matchW = innerBaseW + (1040 * 2.05 - innerBaseW) * matchP;
  const matchH = innerBaseH + (460 * 2.05 - innerBaseH) * matchP;
  const matchRadius = 124 + (34 * 2.05 - 124) * matchP;

  const isWhipActive = frame >= 218 && frame <= 250;

  return (
    <AbsoluteFill style={{ opacity: beatExitOpacity }}>
      <VolumetricSilkStage
        driftSpeed={1.15}
        centerGlowOpacity={frame >= 170 ? 0.36 : 0.24}
      />

      <ConditionalWhipBlur active={isWhipActive}>
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Outer & Mid Nested Capsules + Orbiting Medallions (peel out cleanly before Match Cut) */}
          {outerOpacity > 0.005 && (
            <div
              style={{
                position: "absolute",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: outerOpacity,
                transform: `scale(${(globalCapExpand + capBreath) * outerScaleBoost})`,
              }}
            >
              {/* Capsule 1 (Outer Lavender) */}
              <div
                style={{
                  width: CAPSULE_SPECS[0].width,
                  height: CAPSULE_SPECS[0].height,
                  borderRadius: CAPSULE_SPECS[0].radius,
                  background: CAPSULE_SPECS[0].background,
                  boxShadow: CAPSULE_SPECS[0].shadow,
                  opacity: capMotion[0].opacity,
                  transform: `translateY(${capMotion[0].translateY}px) scale(${capMotion[0].scale})`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {/* Capsule 2 (Mid Plum) */}
                <div
                  style={{
                    width: CAPSULE_SPECS[1].width,
                    height: CAPSULE_SPECS[1].height,
                    borderRadius: CAPSULE_SPECS[1].radius,
                    background: CAPSULE_SPECS[1].background,
                    boxShadow: CAPSULE_SPECS[1].shadow,
                    opacity: capMotion[1].opacity,
                    transform: `translateY(${capMotion[1].translateY}px) scale(${capMotion[1].scale})`,
                  }}
                />
              </div>

              {/* Orbiting Medallion 1 (Top-Left Rim: Waveform) */}
              <div
                style={{
                  position: "absolute",
                  transform: `translate(${medLeftX}px, ${medLeftY}px) scale(${0.76 + medScaleP * 0.24})`,
                  opacity: medOpacity,
                  width: 110,
                  height: 110,
                  borderRadius: "50%",
                  background:
                    "radial-gradient(circle at 30% 28%, rgba(44, 24, 84, 0.96) 0%, rgba(9, 5, 20, 0.96) 100%)",
                  border: "1.5px solid rgba(255, 255, 255, 0.28)",
                  boxShadow:
                    "0 18px 42px rgba(6, 2, 16, 0.72), inset 0 1px 1px rgba(255,255,255,0.4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg width={52} height={52} viewBox="0 0 48 48" fill="none">
                  <rect x="6" y="18" width="5" height="12" rx="2.5" fill="#FFFFFF" />
                  <rect x="14" y="10" width="5" height="28" rx="2.5" fill="#E9D5FF" />
                  <rect x="22" y="6" width="5" height="36" rx="2.5" fill="#FFFFFF" />
                  <rect x="30" y="14" width="5" height="20" rx="2.5" fill="#E9D5FF" />
                  <rect x="38" y="19" width="5" height="10" rx="2.5" fill="#FFFFFF" />
                </svg>
              </div>

              {/* Orbiting Medallion 2 (Bottom-Right Rim: Clip Blade) */}
              <div
                style={{
                  position: "absolute",
                  transform: `translate(${medRightX}px, ${medRightY}px) scale(${0.76 + medScaleP * 0.24})`,
                  opacity: medOpacity,
                  width: 110,
                  height: 110,
                  borderRadius: "50%",
                  background:
                    "radial-gradient(circle at 30% 28%, rgba(44, 24, 84, 0.96) 0%, rgba(9, 5, 20, 0.96) 100%)",
                  border: "1.5px solid rgba(255, 255, 255, 0.28)",
                  boxShadow:
                    "0 18px 42px rgba(6, 2, 16, 0.72), inset 0 1px 1px rgba(255,255,255,0.4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg width={48} height={48} viewBox="0 0 36 36" fill="none">
                  <path d="M8 7L29 18L8 29V21.5L17.5 18L8 14.5V7Z" fill="#FFFFFF" />
                  <circle cx="28" cy="9" r="3.4" fill={COLORS.beamFlare} />
                </svg>
              </div>
            </div>
          )}

          {/* Capsule 3 (Dark Inner Capsule -> Expands via Match Cut directly into Beat 2's smoked-glass card) */}
          <div
            style={{
              position: "absolute",
              width: matchW,
              height: matchH,
              borderRadius: matchRadius,
              background:
                matchP > 0.005
                  ? `linear-gradient(${Math.round(135 + 20 * matchP)}deg, rgba(${Math.round(
                      88 - 66 * matchP
                    )}, ${Math.round(28 - 15 * matchP)}, ${Math.round(
                      135 - 91 * matchP
                    )}, ${(1 - 0.1 * matchP).toFixed(3)}) 0%, rgba(${Math.round(
                      30 - 21 * matchP
                    )}, ${Math.round(5)}, ${Math.round(56 - 36 * matchP)}, ${(
                      1 -
                      0.05 * matchP
                    ).toFixed(3)}) 100%)`
                  : CAPSULE_SPECS[2].background,
              boxShadow:
                payload2 > 0.01
                  ? `0 24px 80px rgba(10, 4, 24, 0.75), 0 0 ${48 * payload2}px rgba(168, 85, 247, ${
                      0.45 * (1 - matchP * 0.5)
                    }), inset 0 1.5px 1px rgba(255,255,255,${0.28 * (1 - matchP)})`
                  : CAPSULE_SPECS[2].shadow,
              opacity: capMotion[2].opacity,
              transform: `translate3d(${(240 * 2.05 * matchP).toFixed(1)}px, ${(
                capMotion[2].translateY * (1 - matchP) +
                56 * 2.05 * matchP
              ).toFixed(1)}px, 0)`,
            }}
          />

          {/* 21.4 Tagline Build: "4-hour VODs. Zero scrubbing." */}
          {taglineOpacity > 0.005 && (
            <h1
              style={{
                position: "absolute",
                margin: 0,
                fontFamily: FONTS.display,
                fontSize: 78,
                fontWeight: 700,
                letterSpacing: "-0.035em",
                lineHeight: 1.08,
                color: COLORS.white,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
                opacity: taglineOpacity,
                transform: `translateY(${taglineExitY}px)`,
                textShadow: "0 6px 28px rgba(15, 5, 36, 0.85)",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "baseline", gap: 20 }}>
                {TAGLINE_WORDS.slice(0, 2).map((word, idx) => {
                  const w = taglineWords[idx];
                  return (
                    <span
                      key={word}
                      style={{
                        display: "inline-block",
                        opacity: w.opacity,
                        transform: `translateY(${w.translateY}px) scale(${w.scale})`,
                      }}
                    >
                      {word}
                    </span>
                  );
                })}
              </span>
              <span style={{ display: "inline-flex", alignItems: "baseline", gap: 20 }}>
                {TAGLINE_WORDS.slice(2).map((word, localIdx) => {
                  const idx = localIdx + 2;
                  const w = taglineWords[idx];
                  const isKeyword = idx === 3;
                  return (
                    <span
                      key={word}
                      style={{
                        position: "relative",
                        display: "inline-flex",
                        alignItems: "baseline",
                        opacity: w.opacity,
                        transform: `translateY(${w.translateY}px) scale(${w.scale})`,
                      }}
                    >
                      <span>{word}</span>
                      {isKeyword && (
                        <>
                          <span
                            style={{
                              display: "inline-block",
                              width: 15,
                              height: 15,
                              borderRadius: "50%",
                              backgroundColor: COLORS.vermilion,
                              marginLeft: 5,
                              transform: `scale(${w.dotScale})`,
                              boxShadow: "0 0 18px rgba(255, 77, 28, 0.85)",
                            }}
                          />
                          <span
                            style={{
                              position: "absolute",
                              left: 0,
                              bottom: -8,
                              height: 5,
                              width: `${w.underlineProgress * 100}%`,
                              borderRadius: 999,
                              background: `linear-gradient(90deg, ${COLORS.orchid} 0%, ${COLORS.vermilion} 100%)`,
                              boxShadow: "0 0 16px rgba(255, 77, 28, 0.55)",
                            }}
                          />
                        </>
                      )}
                    </span>
                  );
                })}
              </span>
            </h1>
          )}

          {/* At F(92) = 184: "Now watch this." + 21.1 Switch On */}
          {frame >= 170 && promptFadeOut > 0.005 && (
            <div
              style={{
                position: "absolute",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 34,
                opacity: nowOpP * promptFadeOut,
                transform: `translateY(${(1 - nowEnterP) * 26}px) scale(${1 + matchP * 0.08})`,
              }}
            >
              <h1
                style={{
                  margin: 0,
                  fontFamily: FONTS.display,
                  fontSize: 96,
                  letterSpacing: "-0.035em",
                  display: "flex",
                  alignItems: "baseline",
                  gap: 24,
                }}
              >
                <span style={{ fontWeight: 400, color: COLORS.white }}>Now</span>
                <span
                  style={{
                    fontWeight: 500,
                    color: COLORS.orchid,
                    textShadow: `0 0 ${32 + payload1 * 28}px rgba(192, 132, 252, ${
                      0.45 + payload1 * 0.35
                    })`,
                    transform: `scale(${0.96 + payload1 * 0.04})`,
                    display: "inline-flex",
                    alignItems: "baseline",
                  }}
                >
                  <span>watch this</span>
                  <span
                    style={{
                      display: "inline-block",
                      width: 15,
                      height: 15,
                      borderRadius: "50%",
                      backgroundColor: COLORS.vermilion,
                      marginLeft: 6,
                      transform: `scale(${0.8 + payload1 * 0.2})`,
                    }}
                  />
                </span>
              </h1>

              {/* 21.1 Switch On Control */}
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 20,
                  padding: "12px 24px 12px 14px",
                  borderRadius: 999,
                  backgroundColor: COLORS.obsidianOverlay,
                  border: `1.5px solid ${
                    sw.isOn ? "rgba(192, 132, 252, 0.55)" : COLORS.hairlineBright
                  }`,
                  boxShadow:
                    sw.trackGlow > 0
                      ? `0 18px 46px rgba(123, 63, 228, ${0.42 * sw.trackGlow})`
                      : "0 14px 32px rgba(6, 2, 16, 0.6)",
                  transform: `scale(${sw.scale})`,
                }}
              >
                <div
                  style={{
                    position: "relative",
                    width: 104,
                    height: 52,
                    borderRadius: 999,
                    background: sw.isOn
                      ? `linear-gradient(90deg, ${COLORS.cobalt} 0%, ${COLORS.violet} 65%, ${COLORS.tealBright} 100%)`
                      : "rgba(255, 255, 255, 0.14)",
                    padding: 6,
                    display: "flex",
                    alignItems: "center",
                    boxShadow:
                      sw.trackGlow > 0
                        ? `0 0 ${28 * sw.trackGlow}px rgba(168, 85, 247, 0.7)`
                        : undefined,
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      backgroundColor: COLORS.white,
                      boxShadow: "0 4px 14px rgba(6, 2, 16, 0.55)",
                      transform: `translateX(${sw.thumbProgress * 52}px)`,
                    }}
                  />
                </div>

                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 24,
                    fontWeight: 700,
                    letterSpacing: "0.04em",
                    color: sw.isOn ? COLORS.tealBright : COLORS.textSecondary,
                    transform: `scale(${0.94 + payload0 * 0.06})`,
                  }}
                >
                  {sw.isOn ? "AUTO-CLIP ON" : "ARM ENGINE"}
                </span>
              </div>
            </div>
          )}
        </AbsoluteFill>
      </ConditionalWhipBlur>
    </AbsoluteFill>
  );
};
