/**
 * theme.ts — Luminous Twilight-Sky-Coral Studio Tokens (Nano Banana Styleframes)
 * 30s 60fps / 1800f / 1920x1080 + 8s 30fps WebHero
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
  void: "#25345E",
  obsidianPanel: "rgba(12, 13, 17, 0.88)",
  obsidianOverlay: "rgba(12, 13, 17, 0.94)",
  obsidianStrong: "#0C0D11",
  obsidianDeep: "#090A0E",
  hairline: "rgba(255, 255, 255, 0.14)",
  hairlineBright: "rgba(255, 255, 255, 0.28)",

  // Luminous Sky-Cerulean-Coral Mixed Mesh Stops
  twilightTop: "#2B4075",
  periwinkle: "#557AD4",
  skyLight: "#B5CEF2",
  meshBase: "#EDF5FD",
  cerulean: "#488CE8",
  sky: "#7EB4F2",
  sand: "#D7D8C5",
  coral: "#F27D65",
  amberMesh: "#F7B955",

  // Brand Cobalt -> Violet Spectrum
  cobalt: "#2B4AE8",
  indigoDeep: "#4B33EF",
  royalViolet: "#6B44EE",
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
  vermilion: "#EF442B",

  // Typography
  white: "#FFFFFF",
  inkDark: "#0F172A",
  inkSlate: "#334155",
  textSecondary: "#CBD5E1",
  textMuted: "#94A3B8",
} as const;

export const GRADIENTS = {
  cobaltViolet: `linear-gradient(135deg, ${COLORS.cobalt} 0%, ${COLORS.royalViolet} 100%)`,
  lavenderBtn: `linear-gradient(135deg, ${COLORS.cobalt} 0%, ${COLORS.violetBright} 100%)`,
  capsule1: `linear-gradient(135deg, ${COLORS.sky} 0%, ${COLORS.cobalt} 52%, ${COLORS.royalViolet} 100%)`,
  capsule2: `linear-gradient(135deg, ${COLORS.periwinkle} 0%, ${COLORS.violet} 60%, ${COLORS.capsuleCore} 100%)`,
  capsule3: `linear-gradient(135deg, #1E2544 0%, #0C0D11 100%)`,
} as const;

export const SHADOWS = {
  obsidianCard:
    "0 44px 120px -20px rgba(15, 23, 52, 0.56), 0 18px 50px -12px rgba(43, 74, 232, 0.24), inset 0 1.5px 0 rgba(255, 255, 255, 0.22)",
  frostedDeck:
    "0 36px 90px -18px rgba(20, 40, 80, 0.28), 0 8px 24px rgba(20, 40, 80, 0.12), inset 0 1.5px 0 rgba(255, 255, 255, 0.92)",
  capsuleDrop:
    "0 28px 64px rgba(15, 23, 52, 0.34), inset 0 1.5px 1px rgba(255, 255, 255, 0.45)",
  gameplayHalo:
    "0 34px 96px -16px rgba(15, 23, 52, 0.48), 0 14px 42px rgba(43, 74, 232, 0.22)",
  ctaHalo:
    "0 12px 38px rgba(43, 74, 232, 0.45), 0 0 24px rgba(123, 63, 228, 0.48)",
} as const;
