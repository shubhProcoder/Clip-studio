/**
 * theme.ts — Velvety Violet-Obsidian Cinema Tokens (30s 60fps / 1800f / 1920x1080 + 8s 30fps WebHero)
 */

export const VIDEO_SPEC = {
  fps: 60,
  durationSec: 30,
  totalFrames: 1800,
  width: 1920,
  height: 1080,
  transitionFrames: 30,
  beatOverlap: 0.35,
} as const;

export const WEB_HERO_SPEC = {
  fps: 30,
  durationSec: 8,
  totalFrames: 240,
  width: 1280,
  height: 720,
} as const;

/** Scale a 30fps frame count into master VIDEO_SPEC frames (2x at 60fps). */
export const F = (frames30: number): number =>
  Math.round(frames30 * (VIDEO_SPEC.fps / 30));

export const COLORS = {
  void: "#06040C",
  obsidianPanel: "rgba(15, 9, 28, 0.72)",
  obsidianOverlay: "rgba(9, 5, 20, 0.92)",
  obsidianStrong: "#0F091C",
  obsidianDeep: "#090514",
  hairline: "rgba(255, 255, 255, 0.10)",
  hairlineBright: "rgba(255, 255, 255, 0.22)",

  // Volumetric Violet & Cobalt Spectrum
  cobalt: "#2B4AE8",
  indigoDeep: "#5B21B6",
  royalViolet: "#6D28D9",
  violet: "#7B3FE4",
  violetBright: "#7C3AED",
  lavenderPill: "#B77CFF",
  orchid: "#C084FC",
  watchPurple: "#A855F7",

  // Solid Luminous Capsules
  capsuleLight: "#E9D5FF",
  capsuleMid: "#A855F7",
  capsuleDeep: "#6D28D9",
  capsuleCore: "#3B0764",

  // 3-Pass Additive Light Beam Stops
  beamSpill: "#9333EA",
  beamFlare: "#E879F9",
  beamCore: "#FFF7ED",

  // Telemetry & Progress Hue Shift
  amber: "#F59E0B",
  tealBright: "#14B8A6",
  teal: "#0D9488",
  vermilion: "#FF4D1C",

  // Typography
  white: "#FFFFFF",
  textSecondary: "#CBD5E1",
  textMuted: "#94A3B8",
} as const;

export const GRADIENTS = {
  cobaltViolet: `linear-gradient(135deg, ${COLORS.cobalt} 0%, ${COLORS.violet} 100%)`,
  lavenderBtn: `linear-gradient(135deg, ${COLORS.lavenderPill} 0%, ${COLORS.violetBright} 100%)`,
  capsule1: `linear-gradient(135deg, ${COLORS.capsuleLight} 0%, ${COLORS.capsuleMid} 48%, ${COLORS.capsuleDeep} 100%)`,
  capsule2: `linear-gradient(135deg, ${COLORS.capsuleMid} 0%, ${COLORS.capsuleDeep} 55%, ${COLORS.capsuleCore} 100%)`,
  capsule3: `linear-gradient(135deg, ${COLORS.beamSpill} 0%, ${COLORS.capsuleCore} 100%)`,
} as const;

export const SHADOWS = {
  obsidianCard:
    "0 44px 120px -20px rgba(0, 0, 0, 0.85), 0 20px 60px -12px rgba(109, 40, 217, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
  capsuleDrop:
    "0 24px 60px rgba(6, 2, 16, 0.65), inset 0 1.5px 1px rgba(255, 255, 255, 0.45)",
  gameplayHalo:
    "0 30px 120px rgba(123, 63, 228, 0.38), 0 12px 48px rgba(43, 74, 232, 0.25)",
  ctaHalo:
    "0 12px 44px rgba(183, 124, 255, 0.55), 0 0 28px rgba(124, 58, 237, 0.65)",
} as const;
