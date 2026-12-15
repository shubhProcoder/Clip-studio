/**
 * signature.ts — Deterministic 60fps Motion Signatures (Section 21, scaled via F())
 */
import {
  blurSigma,
  clampInterp,
  EASE,
  F,
  platformRoll,
  speed,
  springProgress,
  stackDepth,
  tween,
} from "./motion";

/** 21.4 Tagline Build — 4f@30fps stagger, decoupled opacity/translate, snappy keyword + 12f@30fps underline. */
export function sigTaglineWord(
  frame: number,
  fps: number,
  start: number,
  index: number,
  isKeyword = false,
  stagger30 = 4
) {
  const wordStart = start + index * F(stagger30);
  const posP = isKeyword
    ? springProgress(frame, fps, wordStart, "snappy")
    : tween(frame, wordStart, F(11), 0, 1, EASE.expoOut);
  const opacity = tween(frame, wordStart, F(6), 0, 1, EASE.quartOut);

  return {
    opacity,
    translateY: (1 - posP) * 28,
    scale: isKeyword ? 0.88 + posP * 0.12 : 0.94 + posP * 0.06,
    underlineProgress: isKeyword ? tween(frame, wordStart + F(2), F(12), 0, 1, EASE.expoOut) : 0,
    dotScale: isKeyword ? springProgress(frame, fps, wordStart + F(4), "bounce") : 0,
    settled: frame >= wordStart + F(14),
  };
}

/** 21.1 Switch On — 4f@30fps backIn anticipation -> snappy slide -> staggered payload ignition. */
export function sigSwitchOn(frame: number, fps: number, start: number) {
  const anticDur = F(4); // 8f @ 60fps
  const antic = tween(frame, start, anticDur, 0, 1, EASE.backIn);
  const slideStart = start + anticDur;
  const slide = frame >= slideStart ? springProgress(frame, fps, slideStart, "snappy") : 0;
  const thumbProgress = frame < slideStart ? -0.14 * antic : slide;
  const isOn = frame >= slideStart + F(2);
  const trackGlow = tween(frame, slideStart, F(8), 0, 1, EASE.expoOut);
  const scale =
    frame < slideStart
      ? 1 - 0.04 * antic
      : 0.96 + 0.04 * springProgress(frame, fps, slideStart, "snappy");

  return {
    anticipation: antic,
    thumbProgress,
    isOn,
    trackGlow,
    scale,
    payloadProgress: (index = 0) =>
      springProgress(frame, fps, slideStart + F(2) + index * F(3), "snappy"),
  };
}

/** 21.3 Screen Bloom — smoked-glass bloom + deterministic typing at 60fps. */
export function sigScreenBloom(frame: number, fps: number, start: number, filename: string) {
  const bloom = springProgress(frame, fps, start, "smooth");
  const typeStart = start + F(8);
  const typedCount = Math.min(
    filename.length,
    Math.max(0, Math.floor((frame - typeStart) / 3.0))
  );
  const cursorBlink = Math.floor(Math.max(0, frame - start) / F(10)) % 2 === 0 ? 1 : 0.15;

  return {
    opacity: tween(frame, start, F(9), 0, 1, EASE.expoOut),
    scale: 0.96 + bloom * 0.04,
    bloomIntensity: tween(frame, start, F(14), 0, 1, EASE.expoOut),
    typedText: filename.slice(0, typedCount),
    typedCount,
    cursorOpacity: cursorBlink,
  };
}

/** 21.7 Drop Into Place — quadratic gravity fall + 6px chip rebound + vertical blur removed before impact. */
export function sigDrop(
  frame: number,
  start: number,
  index = 0,
  options?: {
    dropHeight?: number;
    reboundPx?: number;
    stagger30?: number;
    fallFrames30?: number;
  }
) {
  const dropHeight = options?.dropHeight ?? 200;
  const reboundPx = options?.reboundPx ?? 6;
  const stagger30 = options?.stagger30 ?? 3;
  const fallFrames = F(options?.fallFrames30 ?? 11);
  const reboundFrames = F(6);

  const dropStart = start + index * F(stagger30);
  const impactFrame = dropStart + fallFrames;
  const settleFrame = impactFrame + reboundFrames;

  const yAt = (f: number): number => {
    if (f <= dropStart) return -dropHeight;
    if (f < impactFrame) {
      const t = (f - dropStart) / fallFrames;
      return -dropHeight * (1 - t * t);
    }
    if (f < settleFrame) {
      const u = (f - impactFrame) / reboundFrames;
      return -Math.sin(u * Math.PI) * reboundPx;
    }
    return 0;
  };

  const y = Number(yAt(frame).toFixed(2));
  const rawVel = frame > dropStart && frame < impactFrame ? speed(yAt, frame) : 0;
  const preImpactGate =
    frame >= impactFrame - F(1)
      ? 0
      : clampInterp(frame, [impactFrame - F(3), impactFrame - F(1)], [1, 0]);
  const blurY = Number((blurSigma(rawVel, 14) * preImpactGate).toFixed(2));

  return {
    y,
    opacity: tween(frame, dropStart, F(4), 0, 1, EASE.quartOut),
    blurY,
    impacted: frame >= impactFrame,
    settled: frame >= settleFrame,
    scale: frame >= impactFrame && frame < settleFrame ? 1.03 : 1,
  };
}

/** Curved bezier pointer flight (20f@30fps EASE.standard) + 3f@30fps 0.90 press + bounce rebound. */
export function sigCursorClick(
  frame: number,
  fps: number,
  start: number,
  clickFrame: number,
  arc?: {
    fromX?: number;
    fromY?: number;
    ctrlX?: number;
    ctrlY?: number;
    toX?: number;
    toY?: number;
  }
) {
  const fromX = arc?.fromX ?? -240;
  const fromY = arc?.fromY ?? -150;
  const ctrlX = arc?.ctrlX ?? -60;
  const ctrlY = arc?.ctrlY ?? -220;
  const toX = arc?.toX ?? 0;
  const toY = arc?.toY ?? 0;

  const pressDur = F(3); // 6f @ 60fps
  const flightEnd = Math.max(start + 1, clickFrame - F(1));
  const flight = clampInterp(frame, [start, flightEnd], [0, 1], EASE.standard);
  const inv = 1 - flight;

  const x = inv * inv * fromX + 2 * inv * flight * ctrlX + flight * flight * toX;
  const y = inv * inv * fromY + 2 * inv * flight * ctrlY + flight * flight * toY;
  const inPress = frame >= clickFrame && frame < clickFrame + pressDur;

  const btnScale = inPress
    ? 0.9
    : frame >= clickFrame + pressDur
    ? 0.9 + springProgress(frame, fps, clickFrame + pressDur, "bounce") * 0.1
    : 1;

  const flash = tween(frame, clickFrame, F(9), 1, 0, EASE.expoOut);

  return {
    x,
    y,
    opacity: tween(frame, start, F(6), 0, 1, EASE.quartOut),
    cursorScale: inPress ? 0.85 : 1,
    btnScale,
    clicked: frame >= clickFrame,
    flash: frame >= clickFrame ? flash : 0,
  };
}

/** 21.13 Focus Sweep — dims surroundings to 0.35 opacity & 3px blur while highlighting target. */
export function sigFocusSweep(
  frame: number,
  start: number,
  end?: number,
  rampFrames30 = 8
) {
  const ramp = F(rampFrames30);
  const enter = tween(frame, start, ramp, 0, 1, EASE.expoOut);
  const exit =
    typeof end === "number" ? tween(frame, end - ramp, ramp, 1, 0, EASE.cubicInOut) : 1;
  const focusProgress = enter * exit;

  return {
    focusProgress,
    dimOpacity: Number((1 - focusProgress * 0.65).toFixed(3)),
    dimBlurPx: Number((focusProgress * 3).toFixed(2)),
    targetScale: Number((1 + focusProgress * 0.06).toFixed(4)),
    targetGlow: focusProgress,
    active: focusProgress > 0.001,
  };
}

/** 21.10 Sweep & Reveal — >=12% width vertical bar with horizontal blur; clipPath removed post-reveal. */
export function sigSweep(
  frame: number,
  start: number,
  durationFrames30 = 14,
  containerWidthPx = 420
) {
  const dur = F(durationFrames30);
  const end = start + dur;
  const progressAt = (f: number) => tween(f, start, dur, 0, 1, EASE.expoInOut);
  const progress = progressAt(frame);
  const active = frame >= start && frame < end;
  const settled = frame >= end;

  const barXAt = (f: number) => (-0.14 + progressAt(f) * 1.28) * containerWidthPx;
  const velX = active ? speed(barXAt, frame) : 0;
  const blurX = active ? blurSigma(velX, 16) : 0;
  const revealPct = Math.min(100, Math.max(0, progress * 100));

  const barOpacity = active
    ? tween(frame, start, F(2), 0, 1, EASE.quartOut) *
      tween(frame, end - F(2), F(2), 1, 0, EASE.cubicIn)
    : 0;

  return {
    progress,
    active,
    settled,
    barWidthPct: 14,
    barLeftPct: -14 + progress * 128,
    barX: barXAt(frame),
    barOpacity,
    revealPct,
    clipPath: settled
      ? undefined
      : `inset(0 ${Math.max(0, 100 - revealPct).toFixed(2)}% 0 0)`,
    blurX,
  };
}

/** 21.8 Scroll Select — 30f@30fps quartOut scroll, strictly 0 vertical blur for final 16f before stamp. */
export function sigScrollSelect(
  frame: number,
  fps: number,
  start: number,
  travelPx = 220,
  duration30 = 30
) {
  const dur = F(duration30);
  const stampFrame = start + dur;
  const progressAt = (f: number) => tween(f, start, dur, 0, 1, EASE.quartOut);
  const progress = progressAt(frame);
  const travelY = progress * travelPx;

  const velY =
    frame <= start || frame >= stampFrame - 16
      ? 0
      : speed((f) => progressAt(f) * travelPx, frame);
  const blurY = frame >= stampFrame - 16 ? 0 : blurSigma(velY, 12);

  const stamped = frame >= stampFrame;
  const stampScale = stamped ? 0.96 + springProgress(frame, fps, stampFrame, "snappy") * 0.04 : 1;
  const highlightSweep = tween(frame, stampFrame, F(10), 0, 1, EASE.cubicInOut);

  const itemFocusScale = (distFromCenterPx: number, focusRadiusPx = 38) => {
    const prox = Math.max(0, 1 - Math.abs(distFromCenterPx) / focusRadiusPx);
    return Number((1 + prox * 0.02).toFixed(4));
  };

  return {
    progress,
    offsetY: -travelY,
    travelY,
    blurY,
    stamped,
    stampFrame,
    stampScale,
    highlightSweep,
    itemFocusScale,
  };
}

/** 21.15 Deck Flip — perspective 1600px, 18f@30fps cubicInOut, 14f@30fps overlap, 1px edge highlight at 90deg. */
export function sigDeckFlip(
  frame: number,
  start: number,
  index = 0,
  flip30 = 18,
  overlap30 = 14
) {
  const stepDelay = F(Math.max(1, flip30 - overlap30));
  const flipStart = start + index * stepDelay;
  const flipDur = F(flip30);
  const flipEnd = flipStart + flipDur;

  const progress = tween(frame, flipStart, flipDur, 0, 1, EASE.cubicInOut);
  const angleDeg = progress * 180;
  const settled = frame >= flipEnd;

  return {
    progress,
    frontRotateY: angleDeg,
    backRotateY: angleDeg - 180,
    isFront: angleDeg < 90,
    edgeHighlightOpacity:
      settled || frame <= flipStart ? 0 : Math.max(0, Number((1 - Math.abs(progress - 0.5) * 10).toFixed(3))),
    scale: 1 - Math.sin(progress * Math.PI) * 0.04,
    perspective: settled ? undefined : "perspective(1600px)",
    settled,
  };
}

/** 21.12 Aura Pill — 16f@30fps expoOut circle->full expansion + rotating conic aura (blur <= 36px). */
export function sigAuraPill(
  frame: number,
  start: number,
  pillHeight = 56,
  pillWidth = 460,
  maxAuraBlur = 32
) {
  const growP = tween(frame, start, F(16), 0, 1, EASE.expoOut);
  const width = pillHeight + (pillWidth - pillHeight) * growP;

  return {
    growP,
    width: Number(width.toFixed(2)),
    height: pillHeight,
    borderRadius: 999,
    opacity: tween(frame, start, F(5), 0, 1, EASE.expoOut),
    contentOpacity: tween(frame, start + F(5), F(9), 0, 1, EASE.quartOut),
    auraAngleDeg: ((Math.max(0, frame - start) * 2.2) % 360),
    auraBlurPx: Math.min(36, Math.max(0, maxAuraBlur)),
    settled: frame >= start + F(16),
  };
}

/** 21.2 Platform Roll — roll tied strictly to travel + horizontal DirectionalBlurSvg <= 16px. */
export function sigPlatformRoll(
  frame: number,
  fps: number,
  start: number,
  travelDistance = 220,
  radiusPx = 152
) {
  const xAt = (f: number) => (1 - springProgress(f, fps, start, "smooth")) * -travelDistance;
  const currentX = xAt(frame);
  const rotDeg = platformRoll(currentX, radiusPx);
  const velX = frame <= start ? 0 : speed(xAt, frame);
  const blurX = frame <= start ? 0 : blurSigma(velX, 16);
  const pct = Math.round(tween(frame, start + F(4), F(44), 0, 100, EASE.expoOut));

  return {
    currentX,
    rotDeg,
    pct,
    blurX,
    opacity: tween(frame, start, F(8), 0, 1, EASE.expoOut),
  };
}

/** 21.14 Paper Feed — 5 printer steps (4f move / 3f hold @ 30fps, 6px snappy drop), clipPath removed once settled. */
export function sigPaperFeed(
  frame: number,
  fps: number,
  start: number,
  rowIndex = 0,
  travelPx = 90
) {
  const moveDur = F(4); // 8f @ 60fps
  const holdDur = F(3); // 6f @ 60fps
  const stepCycle = moveDur + holdDur; // 14f
  const steps = 5;

  const rowStart = start + rowIndex * F(5);
  const feedEnd = rowStart + steps * stepCycle;
  const dropDur = F(5);
  const settleFrame = feedEnd + dropDur;

  const elapsed = frame - rowStart;
  let feedProgress = 0;
  let stepIndex = 0;

  if (elapsed > 0) {
    if (elapsed >= steps * stepCycle) {
      feedProgress = 1;
      stepIndex = steps;
    } else {
      stepIndex = Math.floor(elapsed / stepCycle);
      const local = elapsed - stepIndex * stepCycle;
      const stepMove = tween(local, 0, moveDur, 0, 1, EASE.quartOut);
      feedProgress = (stepIndex + stepMove) / steps;
    }
  }

  const dropSpring = frame >= feedEnd ? springProgress(frame, fps, feedEnd, "snappy") : 0;
  const dropY =
    frame >= feedEnd && frame < settleFrame
      ? Number((-Math.sin(Math.min(1, dropSpring) * Math.PI) * 6).toFixed(2))
      : 0;
  const settled = frame >= settleFrame;
  const translateY = Number((-(1 - feedProgress) * travelPx + dropY).toFixed(2));

  return {
    feedProgress,
    stepIndex,
    translateY,
    dropY,
    opacity: tween(frame, rowStart, F(4), 0, 1, EASE.quartOut),
    settled,
    clipPath: settled ? undefined : "inset(0px 0px 0px 0px)",
  };
}

/** 21.11 Screen Stack — 3-reel fan-left depth stack, d=0 crisp 0px blur. */
export function sigScreenStack(frame: number, fps: number, start: number, depthIndex: number) {
  const delay = depthIndex * F(4); // 8f @ 60fps -> max 16f stagger window
  const entrance = springProgress(frame, fps, start + delay, "smooth");
  const target = stackDepth(depthIndex);

  return {
    scale: 0.72 + (target.scale - 0.72) * entrance,
    translateY: (1 - entrance) * 60 + target.translateY * entrance,
    translateX: target.translateX * entrance,
    rotateDeg: target.rotateDeg * entrance,
    opacity: target.opacity * tween(frame, start + delay, F(9), 0, 1, EASE.quartOut),
    blurPx: depthIndex === 0 ? 0 : target.blurPx * entrance,
    zIndex: target.zIndex,
  };
}

/** 21.9 Logo Glint — dual -20deg specular sweep; strictly false post-move. */
export function sigLogoGlint(frame: number, start: number) {
  const dur = F(30); // 60f @ 60fps
  const active = frame >= start && frame < start + dur;
  const sweep1 = tween(frame, start, F(22), -140, 240, EASE.cubicInOut);
  const sweep2 = tween(frame, start + F(7), F(23), -140, 240, EASE.cubicInOut);
  return { active, sweep1, sweep2, angleDeg: -20 };
}

export function sigVelocityBlur(prevVal: number, nextVal: number, maxSigma = 24): number {
  return blurSigma(nextVal - prevVal, maxSigma, 1);
}
