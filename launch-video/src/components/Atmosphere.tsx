import React, { useId } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { COLORS, GRADIENTS } from "../theme";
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

/**
 * VolumetricSilkStage — Velvety violet-obsidian lighting rig (#06040C base)
 * with closest-side feathered violet/cobalt blooms and deterministic 2.5% grain
 * via SVG feTurbulence + seeded mulberry32 PRNG.
 */
export const VolumetricSilkStage: React.FC<{
  driftSpeed?: number;
  parallaxX?: number;
  parallaxY?: number;
  centerGlowOpacity?: number;
}> = ({ driftSpeed = 1, parallaxX = 0, parallaxY = 0, centerGlowOpacity = 0.28 }) => {
  const frame = useCurrentFrame();
  const t = (frame * driftSpeed) / 2;

  const drift1X = Math.sin(t / 46) * 70;
  const drift1Y = Math.cos(t / 56) * 40;
  const drift2X = Math.cos(t / 50) * 80;
  const drift2Y = Math.sin(t / 42) * 45;

  const rng = mulberry32(1337 + Math.floor(frame / 2));
  const grainX = Math.floor(rng() * 220);
  const grainY = Math.floor(rng() * 220);

  const noiseSvg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' seed='42'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23g)' opacity='0.65'/%3E%3C/svg%3E")`;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.void, overflow: "hidden" }}>
      {/* 1. Upper-Right Royal Violet Wash (#6D28D9 @ 45%, closest-side feathered) */}
      <div
        style={{
          position: "absolute",
          width: 1480,
          height: 1480,
          top: -380 + drift1Y + parallaxY * 0.25,
          right: -260 + drift1X + parallaxX * 0.25,
          background:
            "radial-gradient(closest-side, rgba(109, 40, 217, 0.45) 0%, rgba(109, 40, 217, 0.18) 52%, transparent 100%)",
          filter: "blur(48px)",
          pointerEvents: "none",
        }}
      />

      {/* 2. Lower-Left Cobalt-Indigo Counter-Wash (#2B4AE8 @ 32% + #5B21B6 @ 38%, closest-side) */}
      <div
        style={{
          position: "absolute",
          width: 1540,
          height: 1380,
          bottom: -440 + drift2Y - parallaxY * 0.2,
          left: -300 + drift2X - parallaxX * 0.2,
          background:
            "radial-gradient(closest-side, rgba(91, 33, 182, 0.38) 0%, rgba(43, 74, 232, 0.32) 46%, transparent 100%)",
          filter: "blur(52px)",
          pointerEvents: "none",
        }}
      />

      {/* 3. Diagonal Silk Wash Bridge + Camera-Reactive Center Specular Glow */}
      <div
        style={{
          position: "absolute",
          width: 2200,
          height: 680,
          top: 190 + parallaxY * 0.35,
          left: -140 + parallaxX * 0.35,
          transform: "rotate(-15deg)",
          background: `radial-gradient(closest-side, rgba(168, 85, 247, ${centerGlowOpacity}) 0%, rgba(109, 40, 217, 0.16) 48%, transparent 100%)`,
          filter: "blur(32px)",
          pointerEvents: "none",
        }}
      />

      {/* Soft peripheral vignette keeping edges deep velvety void */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(closest-side at 50% 50%, transparent 48%, rgba(6, 4, 12, 0.68) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Deterministic 2.5% Monochrome Film Grain preventing H.264 color banding */}
      <AbsoluteFill
        style={{
          backgroundImage: noiseSvg,
          backgroundSize: "220px 220px",
          backgroundPosition: `${grainX}px ${grainY}px`,
          opacity: 0.025,
          mixBlendMode: "overlay",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * BorderLightBeam — 3-Pass Additive Light Beam (mix-blend-mode: plus-lighter)
 * 1) 44px #9333EA atmospheric spill
 * 2) 10px #E879F9 hot magenta-violet flare
 * 3) 2.2px #FFF7ED warm-white core filament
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
    `A ${r - 2} ${r - 2} 0 0 1 2 ${h - r}`,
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
          <stop offset="45%" stopColor={COLORS.beamSpill} stopOpacity="0.85" />
          <stop offset="100%" stopColor={COLORS.beamFlare} stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={flareGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={COLORS.violet} stopOpacity="0.1" />
          <stop offset="50%" stopColor={COLORS.beamFlare} stopOpacity="0.95" />
          <stop offset="100%" stopColor={COLORS.beamCore} stopOpacity="1" />
        </linearGradient>
        <filter id={spillBlurId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <filter id={flareBlurId} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      <path
        d={d}
        fill="none"
        stroke={`url(#${spillGradId})`}
        strokeWidth={44}
        strokeLinecap="round"
        strokeDasharray={`${beamLength * 1.15} ${perim}`}
        strokeDashoffset={offset}
        filter={`url(#${spillBlurId})`}
        opacity={0.65}
      />

      <path
        d={d}
        fill="none"
        stroke={`url(#${flareGradId})`}
        strokeWidth={10}
        strokeLinecap="round"
        strokeDasharray={`${beamLength} ${perim}`}
        strokeDashoffset={offset}
        filter={`url(#${flareBlurId})`}
        opacity={0.9}
      />

      <path
        d={d}
        fill="none"
        stroke={COLORS.beamCore}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeDasharray={`${beamLength * 0.72} ${perim}`}
        strokeDashoffset={offset - beamLength * 0.14}
      />
    </svg>
  );
};

/** CameraMotionBlur (shutterAngle=180, samples=6) wrapping AbsoluteFill when active. */
export const ConditionalWhipBlur: React.FC<{
  active: boolean;
  shutterAngle?: number;
  samples?: number;
  children: React.ReactNode;
}> = ({ active, shutterAngle = 180, samples = 6, children }) => {
  if (!active) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }
  return (
    <CameraMotionBlur shutterAngle={shutterAngle} samples={samples}>
      <AbsoluteFill>{children}</AbsoluteFill>
    </CameraMotionBlur>
  );
};

/** Method B Directional SVG Blur — returns filter: undefined when sigma <= 0. */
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
    <div
      style={{
        ...style,
        filter: active ? `url(#${filterId})` : undefined,
      }}
    >
      {active && (
        <svg
          width={0}
          height={0}
          aria-hidden="true"
          style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none" }}
        >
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

/** Clip Studio Vector Emblem + 21.9 Logo Glint (dual -20deg bands strictly masked to mark SVG alpha, unmounted after glint). */
export const ClipStudioMark: React.FC<{
  size?: number;
  glintStart?: number;
}> = ({ size = 74, glintStart }) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, "");
  const maskId = `markAlphaMask-${uid}`;
  const bandGrad1Id = `markGlint1-${uid}`;
  const bandGrad2Id = `markGlint2-${uid}`;

  const glint =
    typeof glintStart === "number"
      ? sigLogoGlint(frame, glintStart)
      : { active: false, sweep1: -140, sweep2: -140, angleDeg: -20 };

  const iconSize = Math.round(size * 0.54);
  const sweep1ViewX = ((glint.sweep1 + 140) / 380) * 68 - 20;
  const sweep2ViewX = ((glint.sweep2 + 140) / 380) * 68 - 20;

  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 20 }}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.26),
          background: GRADIENTS.cobaltViolet,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          border: `1px solid ${COLORS.hairlineBright}`,
          boxShadow: "0 14px 40px rgba(109, 40, 217, 0.55)",
        }}
      >
        <svg width={iconSize} height={iconSize} viewBox="0 0 36 36" fill="none">
          {glint.active && (
            <defs>
              <mask id={maskId}>
                <path d="M8 7L29 18L8 29V21.5L17.5 18L8 14.5V7Z" fill="#FFFFFF" />
                <circle cx="28" cy="9" r="3.4" fill="#FFFFFF" />
              </mask>
              <linearGradient id={bandGrad1Id} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={bandGrad2Id} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={COLORS.orchid} stopOpacity="0" />
                <stop offset="50%" stopColor={COLORS.orchid} stopOpacity="0.85" />
                <stop offset="100%" stopColor={COLORS.orchid} stopOpacity="0" />
              </linearGradient>
            </defs>
          )}

          <path d="M8 7L29 18L8 29V21.5L17.5 18L8 14.5V7Z" fill="#FFFFFF" />
          <circle cx="28" cy="9" r="3.4" fill={COLORS.vermilion} />

          {glint.active && (
            <g mask={`url(#${maskId})`}>
              <rect
                x={sweep1ViewX}
                y={-12}
                width={10}
                height={60}
                fill={`url(#${bandGrad1Id})`}
                transform={`rotate(${glint.angleDeg} 18 18)`}
              />
              <rect
                x={sweep2ViewX}
                y={-12}
                width={5.5}
                height={60}
                fill={`url(#${bandGrad2Id})`}
                transform={`rotate(${glint.angleDeg} 18 18)`}
              />
            </g>
          )}
        </svg>
      </div>

      <span
        style={{
          fontFamily: FONTS.display,
          fontSize: Math.round(size * 0.58),
          fontWeight: 800,
          letterSpacing: "-0.03em",
          color: COLORS.white,
        }}
      >
        Clip Studio
      </span>
    </div>
  );
};
