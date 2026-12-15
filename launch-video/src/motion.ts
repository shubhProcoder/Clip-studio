/**
 * motion.ts — 60 FPS (1800f / 30s) Cinematic Timeline & Optical Mechanics
 */
import { Easing, interpolate, spring, type SpringConfig } from "remotion";
import { F, VIDEO_SPEC } from "./theme";

export { F } from "./theme";

export const SPRING_PRESETS: Record<"snappy" | "smooth" | "bounce" | "heavy", SpringConfig> = {
  snappy: { damping: 16, stiffness: 225, mass: 0.75, overshootClamping: false },
  smooth: { damping: 22, stiffness: 110, mass: 1.0, overshootClamping: false },
  bounce: { damping: 11, stiffness: 190, mass: 0.85, overshootClamping: false },
  heavy: { damping: 24, stiffness: 88, mass: 1.3, overshootClamping: true },
};

export const EASE = {
  expoOut: Easing.bezier(0.16, 1, 0.3, 1),
  quartOut: Easing.bezier(0.25, 1, 0.5, 1),
  quintOut: Easing.bezier(0.22, 1, 0.36, 1),
  cubicInOut: Easing.bezier(0.65, 0, 0.35, 1),
  expoInOut: Easing.bezier(0.87, 0, 0.13, 1),
  cubicIn: Easing.bezier(0.32, 0, 0.67, 0),
  backIn: Easing.bezier(0.6, -0.28, 0.735, 0.045),
  backOut: Easing.bezier(0.34, 1.56, 0.64, 1),
  standard: Easing.bezier(0.4, 0, 0.2, 1),
  decel: Easing.bezier(0, 0, 0.2, 1),
  accel: Easing.bezier(0.4, 0, 1, 1),
} as const;

export function clampInterp(
  frame: number,
  inputRange: [number, number],
  outputRange: [number, number],
  easing?: (t: number) => number
): number {
  if (inputRange[0] >= inputRange[1]) {
    return frame < inputRange[0] ? outputRange[0] : outputRange[1];
  }
  return interpolate(frame, inputRange, outputRange, {
    easing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

export function tween(
  frame: number,
  startFrame: number,
  durationFrames: number,
  from = 0,
  to = 1,
  easing: (t: number) => number = EASE.expoOut
): number {
  if (durationFrames <= 0) {
    return frame >= startFrame ? to : from;
  }
  return clampInterp(frame, [startFrame, startFrame + durationFrames], [from, to], easing);
}

export function springProgress(
  frame: number,
  fps: number,
  delay = 0,
  preset: keyof typeof SPRING_PRESETS = "snappy"
): number {
  return spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: SPRING_PRESETS[preset],
  });
}

export interface BeatTiming {
  id: string;
  from: number;
  end: number;
  durationInFrames: number;
}

/** 6-Beat 60fps Architecture (1800 frames = 30.0s, 30f / 15f@30fps overlaps, zero black cuts). */
export const ACTS: readonly BeatTiming[] = [
  { id: "beat1", from: 0, end: 270, durationInFrames: 270 },
  { id: "beat2", from: 240, end: 600, durationInFrames: 360 },
  { id: "beat3", from: 570, end: 930, durationInFrames: 360 },
  { id: "beat4", from: 900, end: 1260, durationInFrames: 360 },
  { id: "beat5", from: 1230, end: 1530, durationInFrames: 300 },
  { id: "beat6", from: 1500, end: 1800, durationInFrames: 300 },
] as const;

export interface ChainedBeat<T extends string = string> {
  id: T;
  from: number;
  durationInFrames: number;
  end: number;
}

export function chain<T extends string>(
  specs: ReadonlyArray<{ id: T; durationInFrames: number }>,
  startFrame = 0,
  overlapRatio = VIDEO_SPEC.beatOverlap
): ChainedBeat<T>[] {
  const out: ChainedBeat<T>[] = [];
  let cursor = startFrame;
  for (let i = 0; i < specs.length; i++) {
    const spec = specs[i];
    const from = Math.round(cursor);
    const end = from + spec.durationInFrames;
    out.push({ id: spec.id, from, durationInFrames: spec.durationInFrames, end });
    cursor = end - Math.round(spec.durationInFrames * overlapRatio);
  }
  return out;
}

export function speed(fn: (frame: number) => number, frame: number): number;
export function speed(prevValue: number, nextValue: number): number;
export function speed(
  fnOrPrev: ((frame: number) => number) | number,
  frameOrNext: number
): number {
  if (typeof fnOrPrev === "function") {
    return Math.abs(fnOrPrev(frameOrNext) - fnOrPrev(frameOrNext - 1));
  }
  return Math.abs(frameOrNext - fnOrPrev);
}

/** Directional optical blur sigma: strictly 0 when |v| < 1 px/frame, hard-capped at 24px. */
export function blurSigma(
  velocityPxPerFrame: number,
  maxSigma = 24,
  restThresholdPx = 1,
  gain = 0.45
): number {
  const cap = Math.min(24, Math.max(0, maxSigma));
  const v = Math.abs(velocityPxPerFrame);
  if (v < restThresholdPx) return 0;
  return Math.min(cap, Number(((v - restThresholdPx) * gain).toFixed(2)));
}

export interface StackTransform {
  scale: number;
  translateY: number;
  translateX: number;
  rotateDeg: number;
  opacity: number;
  blurPx: number;
  zIndex: number;
}

/** 3-reel fan-left depth stack (max 3 visible; d=0 crisp 0px blur). */
export function stackDepth(d: number): StackTransform {
  const clamped = Math.max(0, Math.min(2, d));
  if (clamped === 0) {
    return { scale: 1, translateY: 0, translateX: 0, rotateDeg: 0, opacity: 1, blurPx: 0, zIndex: 30 };
  }
  if (clamped === 1) {
    return {
      scale: 0.9,
      translateY: -22,
      translateX: -115,
      rotateDeg: -4,
      opacity: 0.88,
      blurPx: 2.2,
      zIndex: 20,
    };
  }
  return {
    scale: 0.8,
    translateY: -42,
    translateX: -215,
    rotateDeg: -8,
    opacity: 0.72,
    blurPx: 4.0,
    zIndex: 10,
  };
}

export function platformRoll(travelPx: number, radiusPx: number): number {
  if (radiusPx <= 0) return 0;
  return (travelPx / (2 * Math.PI * radiusPx)) * 360;
}

export interface DifferentialPushState {
  x: number;
  enterX: number;
  exitX: number;
  enterP: number;
  exitP: number;
  opacity: number;
  outgoingScale: number;
  isMoving: boolean;
}

/**
 * 30% outgoing / 100% incoming differential push across overlap window (EASE.expoInOut).
 */
export function differentialPush(
  localFrame: number,
  beatDuration: number,
  options?: {
    isFirst?: boolean;
    isLast?: boolean;
    distancePx?: number;
    transitionFrames?: number;
  }
): DifferentialPushState {
  const isFirst = options?.isFirst ?? false;
  const isLast = options?.isLast ?? false;
  const distancePx = options?.distancePx ?? 1440;
  const tr = options?.transitionFrames ?? VIDEO_SPEC.transitionFrames;

  const enterP = isFirst ? 1 : clampInterp(localFrame, [0, tr], [0, 1], EASE.expoInOut);
  const exitP = isLast
    ? 0
    : clampInterp(localFrame, [beatDuration - tr, beatDuration], [0, 1], EASE.expoInOut);

  const enterX = (1 - enterP) * distancePx;
  const exitX = -exitP * distancePx * 0.3;

  const enterOpacity = isFirst
    ? 1
    : clampInterp(localFrame, [0, Math.max(1, Math.round(tr * 0.4))], [0, 1], EASE.expoOut);
  const exitOpacity = isLast
    ? 1
    : clampInterp(localFrame, [beatDuration - tr, beatDuration], [1, 0], EASE.expoInOut);

  return {
    x: enterX + exitX,
    enterX,
    exitX,
    enterP,
    exitP,
    opacity: enterOpacity * exitOpacity,
    outgoingScale: 1 - exitP * 0.04,
    isMoving: (!isFirst && localFrame < tr) || (!isLast && localFrame > beatDuration - tr),
  };
}

export interface ScaleThroughState {
  scale: number;
  opacity: number;
  progress: number;
  isMoving: boolean;
}

/**
 * Optical scale-through transition across [startFrame, startFrame + durationFrames].
 */
export function scaleThrough(
  localFrame: number,
  startFrame: number,
  durationFrames: number = F(15),
  fromScale = 0.84,
  toScale = 1.0,
  easing: (t: number) => number = EASE.expoOut,
  fadeMode: "in" | "out" | "none" = "in"
): ScaleThroughState {
  const progress = tween(localFrame, startFrame, durationFrames, 0, 1, easing);
  const scale = fromScale + (toScale - fromScale) * progress;

  let opacity = 1;
  if (fadeMode === "in") {
    opacity = tween(
      localFrame,
      startFrame,
      Math.max(1, Math.round(durationFrames * 0.6)),
      0,
      1,
      EASE.expoOut
    );
  } else if (fadeMode === "out") {
    const fadeStart = startFrame + Math.round(durationFrames * 0.25);
    opacity = tween(
      localFrame,
      fadeStart,
      Math.max(1, startFrame + durationFrames - fadeStart),
      1,
      0,
      EASE.cubicIn
    );
  }

  return {
    scale,
    opacity,
    progress,
    isMoving: localFrame >= startFrame && localFrame <= startFrame + durationFrames,
  };
}

export function actCrossTransition(
  localFrame: number,
  beatDuration: number,
  isFirst = false,
  isLast = false
) {
  const tr = VIDEO_SPEC.transitionFrames;
  const enterP = isFirst ? 1 : clampInterp(localFrame, [0, tr], [0, 1], EASE.cubicInOut);
  const exitP = isLast
    ? 1
    : clampInterp(localFrame, [beatDuration - tr, beatDuration], [1, 0], EASE.cubicInOut);

  return {
    opacity: enterP * exitP,
    scale: (isFirst ? 1 : 0.95 + enterP * 0.05) * (isLast ? 1 : 1 + (1 - exitP) * 0.04),
    isWhipActive: (!isFirst && localFrame < tr) || (!isLast && localFrame > beatDuration - tr),
    enterP,
    exitP,
  };
}
