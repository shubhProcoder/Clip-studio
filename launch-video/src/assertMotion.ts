/**
 * assertMotion.ts — 60 FPS (1800f / 30s) Section 19 & 21 Automated Verification Gate
 */
import fs from "node:fs";
import path from "node:path";
import { COLORS, F, VIDEO_SPEC, WEB_HERO_SPEC } from "./theme";
import * as motionModule from "./motion";
import { ACTS, blurSigma, chain, differentialPush, stackDepth } from "./motion";
import {
  sigAuraPill,
  sigDrop,
  sigLogoGlint,
  sigPaperFeed,
  sigPlatformRoll,
  sigScreenStack,
  sigScrollSelect,
  sigSweep,
  sigTaglineWord,
  sigDeckFlip,
} from "./signature";

function srgbChannel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function contrastRatio(fgHex: string, bgRgb: [number, number, number]): number {
  const [fr, fg, fb] = hexToRgb(fgHex);
  const L1 = 0.2126 * srgbChannel(fr) + 0.7152 * srgbChannel(fg) + 0.0722 * srgbChannel(fb);
  const L2 =
    0.2126 * srgbChannel(bgRgb[0]) +
    0.7152 * srgbChannel(bgRgb[1]) +
    0.0722 * srgbChannel(bgRgb[2]);
  const hi = Math.max(L1, L2);
  const lo = Math.min(L1, L2);
  return (hi + 0.05) / (lo + 0.05);
}

function collectTsFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTsFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry.name) && entry.name !== "assertMotion.ts") {
      results.push(full);
    }
  }
  return results;
}

export interface MotionAuditReport {
  passed: boolean;
  checks: Array<{ rule: string; passed: boolean; detail: string }>;
}

export function assertMotion(srcRoot = path.resolve("src")): MotionAuditReport {
  const checks: MotionAuditReport["checks"] = [];

  // 1. 1800f @ 60fps & 240f @ 30fps WebHero lock
  const totalCheck =
    ACTS.length === 6 &&
    ACTS[0].from === 0 &&
    ACTS[ACTS.length - 1].end === VIDEO_SPEC.totalFrames &&
    ACTS.every((a) => a.end - a.from === a.durationInFrames) &&
    VIDEO_SPEC.fps === 60 &&
    VIDEO_SPEC.durationSec === 30 &&
    VIDEO_SPEC.totalFrames === 1800 &&
    VIDEO_SPEC.transitionFrames === 30 &&
    WEB_HERO_SPEC.fps === 30 &&
    WEB_HERO_SPEC.totalFrames === 240 &&
    WEB_HERO_SPEC.width === 1280 &&
    WEB_HERO_SPEC.height === 720;
  checks.push({
    rule: "Timeline Frame Lock (1800f@60fps + 240f@30fps WebHero)",
    passed: totalCheck,
    detail: `beats=${ACTS.length}, ACTS[0].from=${ACTS[0].from}, ACTS[5].end=${ACTS[5]?.end}, fps=${VIDEO_SPEC.fps}, web=${WEB_HERO_SPEC.totalFrames}@${WEB_HERO_SPEC.fps}fps`,
  });

  // 2. 30f overlaps (15f@30fps) & zero black cuts
  const overlapsOk = ACTS.slice(1).every((act, i) => ACTS[i].end - act.from === 30);
  checks.push({
    rule: "30f Beat Overlaps (15f@30fps, Zero Black Cuts)",
    passed: overlapsOk,
    detail: ACTS.slice(1)
      .map((a, i) => `${ACTS[i].id}->${a.id}:${ACTS[i].end - a.from}f`)
      .join(", "),
  });

  // 3. Stagger window <= 20f@30fps (F(20) = 40f@60fps)
  const staggers = [
    { name: "TaglineWords(4xF4)", windowFrames: 3 * F(4) },
    { name: "DropChips(3xF3)", windowFrames: 2 * F(3) },
    { name: "PaperFeed(3xF5)", windowFrames: 2 * F(5) },
    { name: "ReelStack(3xF4)", windowFrames: 2 * F(4) },
  ];
  const maxStaggerWindow = F(20);
  const staggerOk = staggers.every((s) => s.windowFrames <= maxStaggerWindow);
  checks.push({
    rule: "Stagger Window <= 20f@30fps (40f@60fps)",
    passed: staggerOk,
    detail: staggers.map((s) => `${s.name}=${s.windowFrames}f`).join("; "),
  });

  // 4. Opacity != Position (decoupled property curves)
  const wordMid = sigTaglineWord(F(4), 60, 0, 0);
  const wordPosProgress = 1 - wordMid.translateY / 28;
  const dropMid = sigDrop(F(4), 0, 0);
  const pushMid = differentialPush(6, 360);
  const decoupledOk =
    Math.abs(wordMid.opacity - wordPosProgress) > 0.05 &&
    dropMid.opacity === 1 &&
    dropMid.y < -100 &&
    pushMid.opacity !== 1 - pushMid.enterX / 1440;
  checks.push({
    rule: "Decoupled Property Curves (opacity != pos)",
    passed: decoupledOk,
    detail: `tagline(op=${wordMid.opacity.toFixed(2)}, posP=${wordPosProgress.toFixed(2)}), drop@F4(op=${dropMid.opacity}, y=${dropMid.y})`,
  });

  // 5. chain() overlap = 0.35
  const sampleChain = chain(
    [
      { id: "a", durationInFrames: 40 },
      { id: "b", durationInFrames: 40 },
    ],
    0,
    VIDEO_SPEC.beatOverlap
  );
  checks.push({
    rule: "chain() 0.35 Beat Overlap",
    passed: sampleChain[1].from === 26,
    detail: `beat[1].from=${sampleChain[1].from}`,
  });

  // 6. WCAG AA Contrast >= 4.5:1 under #06040C void + volumetric purple wash
  const violetWashBg: [number, number, number] = [
    Math.round(6 * 0.85 + 65 * 0.15),
    Math.round(4 * 0.85 + 24 * 0.15),
    Math.round(12 * 0.85 + 110 * 0.15),
  ];
  const fgSamples = [
    { name: "White", hex: COLORS.white },
    { name: "TextSecondary", hex: COLORS.textSecondary },
    { name: "TextMuted", hex: COLORS.textMuted },
    { name: "WatchPurple", hex: COLORS.watchPurple },
    { name: "Vermilion", hex: COLORS.vermilion },
    { name: "TealBright", hex: COLORS.tealBright },
    { name: "Teal", hex: COLORS.teal },
    { name: "Amber", hex: COLORS.amber },
    { name: "Orchid", hex: COLORS.orchid },
  ];
  const contrastResults = fgSamples.map((s) => ({
    ...s,
    ratio: Number(contrastRatio(s.hex, violetWashBg).toFixed(2)),
  }));
  const contrastOk = contrastResults.every((r) => r.ratio >= 4.5);
  checks.push({
    rule: "WCAG AA Contrast >= 4.5:1 Under Volumetric Void Glow",
    passed: contrastOk,
    detail: contrastResults.map((r) => `${r.name}=${r.ratio}:1`).join(", "),
  });

  // 7. Zero blur below |v|<1, cap <= 24, ScrollSelect zero blur final 16f, Drop zero blur pre-impact
  const scrollSample = sigScrollSelect(0, 60, 0, 220, 30);
  const scrollFinal16Zero = Array.from({ length: 17 }, (_, i) =>
    sigScrollSelect(scrollSample.stampFrame - 16 + i, 60, 0, 220, 30).blurY
  ).every((b) => b === 0);
  const dropBeforeImpact = sigDrop(F(11) - F(1), 0, 0);
  const dropAtRest = sigDrop(F(25), 0, 0);
  const rollMid = sigPlatformRoll(36, 60, 16, 220, 152);
  const rollZero = sigPlatformRoll(240, 60, 16, 180, 152);
  const aura = sigAuraPill(20, 0);
  const stackFront = sigScreenStack(200, 60, 12, 0);
  const depthFront = stackDepth(0);

  const blurRulesOk =
    blurSigma(0) === 0 &&
    blurSigma(0.99) === 0 &&
    blurSigma(-0.99) === 0 &&
    blurSigma(250) <= 24 &&
    scrollFinal16Zero &&
    dropBeforeImpact.blurY === 0 &&
    dropAtRest.blurY === 0 &&
    rollMid.blurX <= 16 &&
    rollZero.blurX === 0 &&
    Math.abs(rollZero.rotDeg) < 0.05 &&
    aura.auraBlurPx <= 36 &&
    stackFront.blurPx === 0 &&
    depthFront.blurPx === 0;
  checks.push({
    rule: "Blur Sigma = 0 Below |v|<1, Cap <= 24, Scroll/Drop/Roll Rest Clean",
    passed: blurRulesOk,
    detail: `sub1=${blurSigma(0.99)}, cap=${blurSigma(250)}, scroll16Zero=${scrollFinal16Zero}, dropPreImpact=${dropBeforeImpact.blurY}, rollBlur=${rollMid.blurX}, auraBlur=${aura.auraBlurPx}`,
  });

  // 8. Masks, clipPaths, and perspective removed post-move
  const glintEnd = sigLogoGlint(120, 60);
  const glintPost = sigLogoGlint(150, 60);
  const sweepPost = sigSweep(F(14), 0);
  const feedPost = sigPaperFeed(120, 60, 0, 0);
  const deckPost = sigDeckFlip(F(18), 0, 0);
  const masksRemovedOk =
    !glintEnd.active &&
    !glintPost.active &&
    sweepPost.settled &&
    sweepPost.clipPath === undefined &&
    feedPost.settled &&
    feedPost.clipPath === undefined &&
    deckPost.settled &&
    deckPost.perspective === undefined;
  checks.push({
    rule: "Masks, ClipPaths & Perspective Removed Post-Move",
    passed: masksRemovedOk,
    detail: `glint@120=${glintEnd.active}, sweepClip=${String(sweepPost.clipPath)}, feedClip=${String(feedPost.clipPath)}, deckPersp=${String(deckPost.perspective)}`,
  });

  // 9. Source audit: zero rackFocusBlur, zero backdropFilter on video overlays, zero CSS transitions, zero Math.random()
  const files = collectTsFiles(srcRoot);
  const violations: string[] = [];
  const hasRackExport = "rackFocusBlur" in motionModule;
  if (hasRackExport) {
    violations.push("motion.ts exports banned rackFocusBlur");
  }

  for (const f of files) {
    const raw = fs.readFileSync(f, "utf8");
    const codeOnly = raw.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    const rel = path.relative(srcRoot, f);

    if (codeOnly.includes("rackFocusBlur")) {
      violations.push(`${rel}: banned rackFocusBlur`);
    }
    if (codeOnly.includes("Math.random(")) {
      violations.push(`${rel}: Math.random`);
    }
    if (/transition\s*:|animation\s*:|@keyframes/.test(codeOnly)) {
      violations.push(`${rel}: CSS transition/animation`);
    }

    const isActOrHero =
      rel.startsWith(`acts${path.sep}`) || rel === "WebHeroLoop.tsx";
    if (
      isActOrHero &&
      (/backdropFilter\s*:|backdrop-filter\s*:/.test(codeOnly))
    ) {
      violations.push(`${rel}: backdropFilter on act/hero overlay`);
    }
  }
  checks.push({
    rule: "Zero rackFocusBlur, Zero backdropFilter, Zero CSS Animations, Zero Math.random()",
    passed: violations.length === 0,
    detail: violations.length === 0 ? `${files.length} source files clean` : violations.join(", "),
  });

  // 10. Verify clean 60fps video assets & 30s audio bed exist
  const requiredAssets = [
    "public/assets/gameplay_clean.mp4",
    "public/assets/facecam_clean.mp4",
    "public/assets/gameplay_reel2.mp4",
    "public/assets/gameplay_reel3.mp4",
    "public/sfx/warm_bed_30s.wav",
  ];
  const missingAssets = requiredAssets.filter((rel) => !fs.existsSync(path.resolve(rel)));
  checks.push({
    rule: "Clean Gameplay, Facecam & 30s Audio Assets Present",
    passed: missingAssets.length === 0,
    detail: missingAssets.length === 0 ? requiredAssets.join(", ") : `Missing: ${missingAssets.join(", ")}`,
  });

  const passed = checks.every((c) => c.passed);
  if (!passed) {
    const failedMsg = checks
      .filter((c) => !c.passed)
      .map((c) => `FAIL [${c.rule}]: ${c.detail}`)
      .join("\n");
    throw new Error(`assertMotion() failed:\n${failedMsg}`);
  }
  return { passed, checks };
}
