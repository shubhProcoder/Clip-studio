import React, { useId } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { COLORS } from "../theme";
import { FONTS } from "../fonts";
import { sigLogoGlint } from "../signature";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type StageVariant = "hero" | "ingest" | "mesh" | "twilight" | "outro";

/**
 * VolumetricSilkStage — Nano Banana Luminous Twilight-Sky-Cerulean-Coral Lighting Rig.
 * Matches all 5 styleframes with zero dead black voids and deterministic 2% grain.
 */
export const VolumetricSilkStage: React.FC<{
  variant?: StageVariant;
  driftSpeed?: number;
  parallaxX?: number;
  parallaxY?: number;
  centerGlowOpacity?: number;
}> = ({ variant = "hero", driftSpeed = 1, parallaxX = 0, parallaxY = 0 }) => {
  const frame = useCurrentFrame();
  const t = (frame * driftSpeed) / 2;
  const dx1 = Math.sin(t / 46) * 48;
  const dy1 = Math.cos(t / 56) * 30;
  const dx2 = Math.cos(t / 50) * 54;
  const dy2 = Math.sin(t / 42) * 34;

  const rng = mulberry32(1337 + Math.floor(frame / 2));
  const grainX = Math.floor(rng() * 220);
  const grainY = Math.floor(rng() * 220);
  const noiseSvg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' seed='42'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23g)' opacity='0.55'/%3E%3C/svg%3E")`;

  if (variant === "mesh") {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: COLORS.meshBase,
          backgroundImage:
            "radial-gradient(at 92% 10%, #F27D65 0px, transparent 56%), radial-gradient(at 88% 88%, #F7B955 0px, transparent 55%), radial-gradient(at 10% 88%, #488CE8 0px, transparent 58%), radial-gradient(at 12% 12%, #7EB4F2 0px, transparent 52%), radial-gradient(at 38% 18%, #F2F7FE 0px, transparent 48%), radial-gradient(at 52% 92%, #D7D8C5 0px, transparent 48%)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 1100,
            height: 900,
            top: -220 + dy1 + parallaxY * 0.2,
            right: -200 + dx1 + parallaxX * 0.2,
            background: "radial-gradient(closest-side, rgba(242, 125, 101, 0.36) 0%, transparent 100%)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 1100,
            height: 900,
            bottom: -240 + dy2 - parallaxY * 0.2,
            left: -200 + dx2 - parallaxX * 0.2,
            background: "radial-gradient(closest-side, rgba(72, 140, 232, 0.34) 0%, transparent 100%)",
            pointerEvents: "none",
          }}
        />
        <AbsoluteFill
          style={{
            backgroundImage: noiseSvg,
            backgroundSize: "220px 220px",
            backgroundPosition: `${grainX}px ${grainY}px`,
            opacity: 0.02,
            mixBlendMode: "overlay",
            pointerEvents: "none",
          }}
        />
      </AbsoluteFill>
    );
  }

  if (variant === "outro") {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#EDF5FD",
          backgroundImage:
            "radial-gradient(ellipse 68% 60% at 8% 12%, #7EB4F2 0px, transparent 62%), radial-gradient(ellipse 60% 58% at 50% 8%, #4C6EC8 0px, transparent 58%), radial-gradient(ellipse 64% 62% at 96% 18%, #F27D65 0px, transparent 62%), radial-gradient(ellipse 60% 56% at 88% 92%, #F7B955 0px, transparent 60%), linear-gradient(180deg, #91B8F0 0%, #E7EEF9 58%, #F8F3ED 100%)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 1200,
            height: 1000,
            top: -180 + dy1,
            right: -180 + dx1,
            background: "radial-gradient(closest-side, rgba(242, 125, 101, 0.26) 0%, transparent 100%)",
            pointerEvents: "none",
          }}
        />
        <AbsoluteFill
          style={{
            backgroundImage: noiseSvg,
            backgroundSize: "220px 220px",
            backgroundPosition: `${grainX}px ${grainY}px`,
            opacity: 0.02,
            mixBlendMode: "overlay",
            pointerEvents: "none",
          }}
        />
      </AbsoluteFill>
    );
  }

  if (variant === "ingest") {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#3D5593",
          backgroundImage:
            "radial-gradient(ellipse 70% 62% at 14% 16%, #B5CEF2 0px, transparent 60%), radial-gradient(ellipse 62% 56% at 86% 12%, #2D4273 0px, transparent 64%), radial-gradient(ellipse 56% 52% at 92% 94%, #F27D65 0px, transparent 64%), linear-gradient(145deg, #6E91D6 0%, #3E5390 50%, #584D8C 100%)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 1180,
            height: 980,
            top: -200 + dy1 + parallaxY * 0.25,
            left: -240 + dx1 + parallaxX * 0.25,
            background: "radial-gradient(closest-side, rgba(181, 206, 242, 0.34) 0%, transparent 100%)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 1080,
            height: 920,
            bottom: -240 + dy2 - parallaxY * 0.2,
            right: -200 + dx2 - parallaxX * 0.2,
            background: "radial-gradient(closest-side, rgba(242, 125, 101, 0.42) 0%, transparent 100%)",
            pointerEvents: "none",
          }}
        />
        <AbsoluteFill
          style={{
            backgroundImage: noiseSvg,
            backgroundSize: "220px 220px",
            backgroundPosition: `${grainX}px ${grainY}px`,
            opacity: 0.022,
            mixBlendMode: "overlay",
            pointerEvents: "none",
          }}
        />
      </AbsoluteFill>
    );
  }

  // Default "hero" / "twilight" — Exact Nano Banana hero atmosphere
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#4264B6",
        backgroundImage:
          "radial-gradient(ellipse 68% 58% at 10% 14%, #2B4075 0%, transparent 66%), radial-gradient(ellipse 58% 50% at 90% 14%, #4C75C9 0%, transparent 64%), radial-gradient(ellipse 58% 48% at 92% 96%, #F27D65 0%, transparent 66%), radial-gradient(ellipse 60% 48% at 10% 96%, #7EB4F2 0%, transparent 68%), linear-gradient(180deg, #2D4273 0%, #557AD4 54%, #B5CEF2 100%)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 1200,
          height: 1100,
          top: -260 + dy1 + parallaxY * 0.22,
          right: -220 + dx1 + parallaxX * 0.22,
          background: "radial-gradient(closest-side, rgba(123, 92, 255, 0.34) 0%, transparent 100%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 1180,
          height: 980,
          bottom: -240 + dy2 - parallaxY * 0.2,
          right: -140 + dx2 - parallaxX * 0.2,
          background: "radial-gradient(closest-side, rgba(242, 125, 101, 0.36) 0%, transparent 100%)",
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: noiseSvg,
          backgroundSize: "220px 220px",
          backgroundPosition: `${grainX}px ${grainY}px`,
          opacity: 0.022,
          mixBlendMode: "overlay",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * BorderLightBeam — 3-Pass Additive Light Beam (mix-blend-mode: plus-lighter)
 * Matches Frame 1's incandescent white -> orchid violet -> electric cobalt bevel filament.
 */
export const BorderLightBeam: React.FC<{
  width: number;
  height: number;
  radius: number;
  progress: number;
  beamLength?: number;
}> = ({ width, height, radius, progress, beamLength = 460 }) => {
  const uid = useId().replace(/:/g, "");
  const spillGradId = `spillGrad-${uid}`;
  const flareGradId = `flareGrad-${uid}`;
  const spillBlurId = `spillBlur-${uid}`;
  const flareBlurId = `flareBlur-${uid}`;

  const w = width;
  const h = height;
  const r = radius;
  const d = [
    `M ${r} 2`,
    `L ${w - r} 2`,
    `A ${r - 2} ${r - 2} 0 0 1 ${w - 2} ${r}`,
    `L ${w - 2} ${h - r}`,
    `A ${r - 2} ${r - 2} 0 0 1 ${w - r} ${h - 2}`,
    `L ${r} ${h - 2}`,
    `A ${r - 2} ${r - 2} 0 0 1 ${2} ${h - r}`,
    `L 2 ${r}`,
    `A ${r - 2} ${r - 2} 0 0 1 ${r} 2`,
    "Z",
  ].join(" ");

  const perim = 2 * (w + h) - 8 * r + 2 * Math.PI * r;
  const offset = -progress * perim + beamLength;

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "visible",
        mixBlendMode: "plus-lighter",
      }}
    >
      <defs>
        <linearGradient id={spillGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={COLORS.cobalt} stopOpacity="0" />
          <stop offset="45%" stopColor={COLORS.beamSpill} stopOpacity="0.88" />
          <stop offset="100%" stopColor={COLORS.beamFlare} stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id={flareGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={COLORS.cobalt} stopOpacity="0.18" />
          <stop offset="50%" stopColor={COLORS.beamFlare} stopOpacity="0.95" />
          <stop offset="100%" stopColor={COLORS.beamCore} stopOpacity="1" />
        </linearGradient>
        <filter id={spillBlurId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="20" />
        </filter>
        <filter id={flareBlurId} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="5.5" />
        </filter>
      </defs>

      <path
        d={d}
        fill="none"
        stroke={`url(#${spillGradId})`}
        strokeWidth={40}
        strokeLinecap="round"
        strokeDasharray={`${beamLength * 1.15} ${perim}`}
        strokeDashoffset={offset}
        filter={`url(#${spillBlurId})`}
        opacity={0.62}
      />
      <path
        d={d}
        fill="none"
        stroke={`url(#${flareGradId})`}
        strokeWidth={9}
        strokeLinecap="round"
        strokeDasharray={`${beamLength} ${perim}`}
        strokeDashoffset={offset}
        filter={`url(#${flareBlurId})`}
        opacity={0.92}
      />
      <path
        d={d}
        fill="none"
        stroke={COLORS.beamCore}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeDasharray={`${beamLength * 0.7} ${perim}`}
        strokeDashoffset={offset - beamLength * 0.14}
      />
    </svg>
  );
};

export const ConditionalWhipBlur: React.FC<{
  active: boolean;
  shutterAngle?: number;
  samples?: number;
  children: React.ReactNode;
}> = ({ active, shutterAngle = 180, samples = 6, children }) => {
  if (!active) return <AbsoluteFill>{children}</AbsoluteFill>;
  return (
    <CameraMotionBlur shutterAngle={shutterAngle} samples={samples}>
      <AbsoluteFill>{children}</AbsoluteFill>
    </CameraMotionBlur>
  );
};

export const DirectionalBlurSvg: React.FC<{
  sigmaX?: number;
  sigmaY?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ sigmaX = 0, sigmaY = 0, children, style }) => {
  const uid = useId().replace(/:/g, "");
  const sx = Math.min(24, Math.max(0, sigmaX));
  const sy = Math.min(24, Math.max(0, sigmaY));
  const active = sx > 0 || sy > 0;
  const filterId = `dirBlur-${uid}`;

  return (
    <div style={{ ...style, filter: active ? `url(#${filterId})` : undefined }}>
      {active && (
        <svg width={0} height={0} aria-hidden="true" style={{ position: "absolute", width: 0, height: 0 }}>
          <defs>
            <filter id={filterId} x="-35%" y="-35%" width="170%" height="170%">
              <feGaussianBlur in="SourceGraphic" stdDeviation={`${sx} ${sy}`} />
            </filter>
          </defs>
        </svg>
      )}
      {children}
    </div>
  );
};

/**
 * ClipStudioMark — Exact vectorized uploaded icon matching Frame 4's beveled 3D mark:
 * matte obsidian tile (#0D0E11), bold white rounded C, cobalt-violet 9:16 pill,
 * centered white bar, vermilion REC dot (#EF442B), and diagonal -20° specular glint.
 */
export const ClipStudioMark: React.FC<{
  size?: number;
  glintStart?: number;
  stacked?: boolean;
  darkText?: boolean;
}> = ({ size = 84, glintStart, stacked = false, darkText = false }) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, "");
  const maskId = `markAlpha-${uid}`;
  const pillGradId = `markPill-${uid}`;
  const band1Id = `markGlint1-${uid}`;
  const band2Id = `markGlint2-${uid}`;

  const glint =
    typeof glintStart === "number"
      ? sigLogoGlint(frame, glintStart)
      : { active: false, sweep1: -140, sweep2: -140, angleDeg: -20 };

  const sweep1X = ((glint.sweep1 + 140) / 380) * 90 - 20;
  const sweep2X = ((glint.sweep2 + 140) / 380) * 90 - 20;

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: stacked ? "column" : "row",
        alignItems: "center",
        gap: stacked ? 20 : 22,
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.24),
          background: "linear-gradient(145deg, #252732 0%, #0D0E11 58%, #07080B 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          border: "1.5px solid rgba(255, 255, 255, 0.22)",
          boxShadow:
            "0 24px 60px -10px rgba(15, 23, 52, 0.44), 0 8px 20px rgba(15, 23, 52, 0.22), inset 0 2px 2px rgba(255, 255, 255, 0.28)",
          overflow: "hidden",
        }}
      >
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <defs>
            <linearGradient id={pillGradId} x1="0" y1="0" x2="0.4" y2="1">
              <stop offset="0%" stopColor={COLORS.cobalt} />
              <stop offset="100%" stopColor={COLORS.royalViolet} />
            </linearGradient>
            {glint.active && (
              <>
                <mask id={maskId}>
                  <rect x="0" y="0" width="64" height="64" rx="14" fill="#FFFFFF" />
                </mask>
                <linearGradient id={band1Id} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                  <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.42" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>
                <linearGradient id={band2Id} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={COLORS.skyLight} stopOpacity="0" />
                  <stop offset="50%" stopColor={COLORS.skyLight} stopOpacity="0.32" />
                  <stop offset="100%" stopColor={COLORS.skyLight} stopOpacity="0" />
                </linearGradient>
              </>
            )}
          </defs>

          <path
            d="M40.5 16H24a8.5 8.5 0 0 0-8.5 8.5v15A8.5 8.5 0 0 0 24 48h16.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="6.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="29" y="21.5" width="13.5" height="21" rx="4.2" fill={`url(#${pillGradId})`} />
          <line x1="35.75" y1="26.5" x2="35.75" y2="37.5" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="48.5" cy="17.5" r="4.1" fill={COLORS.vermilion} />

          {glint.active && (
            <g mask={`url(#${maskId})`}>
              <rect
                x={sweep1X}
                y={-18}
                width={16}
                height={100}
                fill={`url(#${band1Id})`}
                transform={`rotate(${glint.angleDeg} 32 32)`}
              />
              <rect
                x={sweep2X}
                y={-18}
                width={8}
                height={100}
                fill={`url(#${band2Id})`}
                transform={`rotate(${glint.angleDeg} 32 32)`}
              />
            </g>
          )}
        </svg>
      </div>

      <span
        style={{
          fontFamily: FONTS.display,
          fontSize: stacked ? Math.round(size * 0.44) : Math.round(size * 0.56),
          fontWeight: 700,
          letterSpacing: "-0.035em",
          color: darkText ? COLORS.inkDark : COLORS.white,
        }}
      >
        Clip Studio
      </span>
    </div>
  );
};
