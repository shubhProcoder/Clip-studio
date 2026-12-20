import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, GRADIENTS, SHADOWS } from "../theme";
import { FONTS } from "../fonts";
import { clampInterp, EASE, tween } from "../motion";
import { sigSwitchOn, sigTaglineWord } from "../signature";
import { ConditionalWhipBlur, VolumetricSilkStage } from "../components/Atmosphere";

const TAGLINE_LINE1 = ["Long", "streams", "in."] as const;
const TAGLINE_LINE2 = ["Editable", "clips", "out"] as const;

const WAVE_BAR_COUNT = 128;

export const Beat1HookReset: React.FC = () => {
  const frame = useCurrentFrame(); // Global f0..f269 @ 60fps
  const { fps } = useVideoConfig();

  // Giant kinetic CLIP STUDIO waveform wordmark drifting on frame 0 (matches Hero Mockup)
  const wordScale = clampInterp(frame, [0, 210], [0.98, 1.035], EASE.expoOut);
  const wordFadeOut = 1 - tween(frame, 210, 38, 0, 1, EASE.cubicInOut);
  const phase = frame * 0.045;

  // 21.4 Tagline Build: "Long streams in. Editable clips out."
  const words = [0, 1, 2, 3, 4, 5].map((i) =>
    sigTaglineWord(frame, fps, 4, i, i === 5, 3)
  );
  const taglineExitP = tween(frame, 152, 20, 0, 1, EASE.cubicIn);
  const taglineOpacity = 1 - taglineExitP;

  // 21.1 Switch On ignition at F(92)=184 ("Auto-clip on")
  const sw = sigSwitchOn(frame, fps, 184);
  const promptFadeOut = 1 - tween(frame, 224, 20, 0, 1, EASE.cubicIn);
  const nowEnterP = tween(frame, 168, 18, 0, 1, EASE.expoOut);
  const nowOpP = tween(frame, 168, 10, 0, 1, EASE.quartOut);

  // Match Cut expanding smoked-glass card into Beat 2
  const matchP = tween(frame, 214, 42, 0, 1, EASE.expoInOut);
  const beatExitOpacity = 1 - tween(frame, 248, 22, 0, 1, EASE.cubicInOut);
  const isWhipActive = frame >= 218 && frame <= 250;

  // Build deterministic wave bars & dual liquid crests inside giant CLIP STUDIO backdrop
  const wavePoints = Array.from({ length: WAVE_BAR_COUNT }, (_, i) => {
    const u = i / (WAVE_BAR_COUNT - 1);
    const x = u * 1920;
    const env = 0.22 + 0.78 * Math.pow(Math.sin(u * Math.PI), 0.75);
    const burst = 0.45 + 0.55 * Math.abs(Math.sin(u * 9.5 - phase * 0.9));
    const amp = (24 + 148 * Math.abs(Math.sin(i * 0.43 + phase * 1.35)) * burst) * env;
    return { x, amp, bright: i % 3 === 0 };
  });

  const lowerSilkPath =
    Array.from({ length: 64 }, (_, i) => {
      const u = i / 63;
      const x = u * 1920;
      const y =
        348 +
        Math.sin(u * 9.5 + phase * 1.1) * 64 +
        Math.cos(u * 17 - phase * 0.8) * 28;
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(" ") + " L 1920 600 L 0 600 Z";

  const tracePath = Array.from({ length: 64 }, (_, i) => {
    const u = i / 63;
    const x = u * 1920;
    const y = 266 + Math.sin(u * 16 + phase * 1.5) * 44 * Math.sin(u * Math.PI);
    return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");

  return (
    <AbsoluteFill style={{ opacity: beatExitOpacity }}>
      <VolumetricSilkStage variant="hero" driftSpeed={1.2} />

      <ConditionalWhipBlur active={isWhipActive}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          {/* Giant Hero CLIP STUDIO Kinetic Waveform Wordmark (frame 0 in motion!) */}
          <svg
            width={1920}
            height={600}
            viewBox="0 0 1920 600"
            style={{
              position: "absolute",
              opacity: wordFadeOut,
              transform: `scale(${wordScale})`,
              pointerEvents: "none",
            }}
          >
            <defs>
              <linearGradient id="b1WordGrad" x1="0%" y1="0%" x2="100%" y2="55%">
                <stop offset="0%" stopColor="rgba(34, 58, 178, 0.78)" />
                <stop offset="48%" stopColor="rgba(76, 56, 212, 0.76)" />
                <stop offset="100%" stopColor="rgba(138, 92, 246, 0.76)" />
              </linearGradient>
              <linearGradient id="b1SilkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(64, 134, 255, 0.85)" />
                <stop offset="52%" stopColor="rgba(123, 63, 228, 0.88)" />
                <stop offset="100%" stopColor="rgba(192, 132, 252, 0.86)" />
              </linearGradient>
              <clipPath id="b1WordClip">
                <text
                  x={960}
                  y={316}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 278,
                    fontWeight: 800,
                    letterSpacing: "-0.055em",
                  }}
                  transform="translate(0 -260) scale(1 1.85)"
                >
                  CLIP STUDIO
                </text>
              </clipPath>
            </defs>

            <text
              x={960}
              y={316}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="url(#b1WordGrad)"
              stroke="rgba(255, 255, 255, 0.28)"
              strokeWidth={2}
              style={{
                fontFamily: FONTS.display,
                fontSize: 278,
                fontWeight: 800,
                letterSpacing: "-0.055em",
              }}
              transform="translate(0 -260) scale(1 1.85)"
            >
              CLIP STUDIO
            </text>

            <g clipPath="url(#b1WordClip)">
              <path d={lowerSilkPath} fill="url(#b1SilkGrad)" opacity={0.78} />
              {wavePoints.map((pt, i) => (
                <rect
                  key={i}
                  x={pt.x - 2.5}
                  y={266 - pt.amp * 0.6}
                  width={pt.bright ? 4.2 : 2.8}
                  height={pt.amp * 1.15}
                  rx={1.5}
                  fill={pt.bright ? "rgba(232, 240, 255, 0.82)" : "rgba(186, 210, 255, 0.45)"}
                />
              ))}
              <path d={tracePath} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth={3} />
            </g>
          </svg>

          {/* Soft atmospheric scrim keeping foreground white headline razor-sharp */}
          <div
            style={{
              position: "absolute",
              width: 1200,
              height: 540,
              background:
                "radial-gradient(closest-side, rgba(29, 43, 83, 0.48) 0%, rgba(29, 43, 83, 0.14) 60%, transparent 100%)",
              opacity: 1 - matchP,
              pointerEvents: "none",
            }}
          />

          {/* Match Cut Smoked-Glass Slab rising into Beat 2 */}
          {matchP > 0.01 && (
            <div
              style={{
                position: "absolute",
                width: 680 + (1040 * 2.05 - 680) * matchP,
                height: 220 + (460 * 2.05 - 220) * matchP,
                borderRadius: 110 + (68 - 110) * matchP,
                background: "linear-gradient(155deg, rgba(22, 24, 34, 0.94) 0%, rgba(12, 13, 17, 0.98) 100%)",
                boxShadow: SHADOWS.obsidianCard,
                border: `1.5px solid ${COLORS.hairlineBright}`,
                opacity: clampInterp(matchP, [0, 0.25], [0, 1]),
                transform: `translate3d(${(240 * 2.05 * matchP).toFixed(1)}px, ${(56 * 2.05 * matchP).toFixed(1)}px, 0)`,
              }}
            />
          )}

          {/* 21.4 Tagline Build: "Long streams in. Editable clips out." */}
          {taglineOpacity > 0.005 && (
            <h1
              style={{
                position: "absolute",
                margin: 0,
                fontFamily: FONTS.display,
                fontSize: 98,
                fontWeight: 700,
                letterSpacing: "-0.04em",
                lineHeight: 1.04,
                color: COLORS.white,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                opacity: taglineOpacity,
                transform: `translateY(${-taglineExitP * 24}px)`,
                textShadow: "0 12px 42px rgba(15, 23, 52, 0.48)",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "baseline", gap: 22 }}>
                {TAGLINE_LINE1.map((word, idx) => (
                  <span
                    key={word}
                    style={{
                      display: "inline-block",
                      opacity: words[idx].opacity,
                      transform: `translateY(${words[idx].translateY}px) scale(${words[idx].scale})`,
                    }}
                  >
                    {word}
                  </span>
                ))}
              </span>
              <span style={{ display: "inline-flex", alignItems: "baseline", gap: 22 }}>
                {TAGLINE_LINE2.map((word, li) => {
                  const idx = li + 3;
                  const w = words[idx];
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
                      {idx === 5 && (
                        <>
                          <span
                            style={{
                              display: "inline-block",
                              width: 19,
                              height: 19,
                              borderRadius: "50%",
                              backgroundColor: COLORS.vermilion,
                              marginLeft: 10,
                              transform: `scale(${w.dotScale})`,
                              boxShadow: "0 0 22px rgba(239, 68, 43, 0.85)",
                            }}
                          />
                          <span
                            style={{
                              position: "absolute",
                              left: 0,
                              bottom: -14,
                              height: 6,
                              width: `${w.underlineProgress * 100}%`,
                              borderRadius: 999,
                              background: "linear-gradient(90deg, #93C5FD 0%, #FFFFFF 100%)",
                              boxShadow: "0 0 14px rgba(147, 197, 253, 0.7)",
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

          {/* Switch On Moment: "Now watch this." + Cobalt-Violet Ignition Toggle */}
          {frame >= 168 && promptFadeOut > 0.005 && (
            <div
              style={{
                position: "absolute",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 32,
                opacity: nowOpP * promptFadeOut,
                transform: `translateY(${(1 - nowEnterP) * 26}px)`,
              }}
            >
              <h1
                style={{
                  margin: 0,
                  fontFamily: FONTS.display,
                  fontSize: 94,
                  fontWeight: 700,
                  letterSpacing: "-0.04em",
                  color: COLORS.white,
                  display: "inline-flex",
                  alignItems: "baseline",
                  gap: 20,
                  textShadow: "0 12px 42px rgba(15, 23, 52, 0.45)",
                }}
              >
                <span style={{ fontWeight: 400 }}>Now</span>
                <span style={{ color: "#E9D5FF" }}>watch this</span>
                <span
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    backgroundColor: COLORS.vermilion,
                    boxShadow: "0 0 20px rgba(239, 68, 43, 0.8)",
                  }}
                />
              </h1>

              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 18,
                  padding: "12px 26px 12px 14px",
                  borderRadius: 999,
                  backgroundColor: COLORS.obsidianOverlay,
                  border: `1.5px solid ${COLORS.hairlineBright}`,
                  boxShadow: SHADOWS.obsidianCard,
                  transform: `scale(${sw.scale})`,
                }}
              >
                <div
                  style={{
                    position: "relative",
                    width: 100,
                    height: 50,
                    borderRadius: 999,
                    background: sw.isOn ? GRADIENTS.cobaltViolet : "rgba(255,255,255,0.16)",
                    padding: 5,
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      backgroundColor: COLORS.white,
                      transform: `translateX(${sw.thumbProgress * 50}px)`,
                    }}
                  />
                </div>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 22,
                    fontWeight: 700,
                    letterSpacing: "0.04em",
                    color: sw.isOn ? COLORS.tealBright : COLORS.textSecondary,
                  }}
                >
                  {sw.isOn ? "LOCAL ENGINE ON" : "ARM ENGINE"}
                </span>
              </div>
            </div>
          )}
        </AbsoluteFill>
      </ConditionalWhipBlur>
    </AbsoluteFill>
  );
};
