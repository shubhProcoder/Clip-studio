import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile } from "remotion";
import { COLORS } from "./theme";
import { waitAllFonts } from "./fonts";
import { ACTS, chain } from "./motion";
import { Beat1HookReset } from "./acts/Beat1HookReset";
import { Beat2MacroGlassCard } from "./acts/Beat2MacroGlassCard";
import { Beat3GameplayReframe } from "./acts/Beat3GameplayReframe";
import { Beat4EditingCraft } from "./acts/Beat4EditingCraft";
import { Beat5LocalExport } from "./acts/Beat5LocalExport";
import { Beat6ReelStackOutro } from "./acts/Beat6ReelStackOutro";

export interface ClipStudioLaunchProps {
  ctaVariant?: "linkedin" | "web";
}

export const BEAT_CHAIN = chain(
  [
    { id: "hookReset", durationInFrames: 270 },
    { id: "macroGlass", durationInFrames: 360 },
    { id: "gameplayReframe", durationInFrames: 360 },
    { id: "editingCraft", durationInFrames: 360 },
    { id: "localExport", durationInFrames: 300 },
    { id: "reelOutro", durationInFrames: 300 },
  ],
  0,
  0.35
);

// Warm low-pass (< 900 Hz) SFX hits synchronized strictly on or 1f before hits at 60fps
const SFX_CUES = [
  { name: "sub_swell.wav", from: 0, vol: 0.36, dur: 66 },
  { name: "soft_click.wav", from: 183, vol: 0.44, dur: 18 },
  { name: "air_whoosh.wav", from: 217, vol: 0.36, dur: 46 },
  { name: "air_whoosh.wav", from: 359, vol: 0.36, dur: 46 },
  { name: "soft_click.wav", from: 508, vol: 0.48, dur: 18 },
  { name: "sub_swell.wav", from: 569, vol: 0.36, dur: 66 },
  { name: "air_whoosh.wav", from: 706, vol: 0.38, dur: 46 },
  { name: "soft_click.wav", from: 764, vol: 0.4, dur: 18 },
  { name: "air_whoosh.wav", from: 899, vol: 0.38, dur: 46 },
  { name: "soft_click.wav", from: 983, vol: 0.42, dur: 18 },
  { name: "soft_click.wav", from: 1053, vol: 0.38, dur: 18 },
  { name: "air_whoosh.wav", from: 1229, vol: 0.38, dur: 46 },
  { name: "warm_resolve.wav", from: 1355, vol: 0.42, dur: 96 },
  { name: "sub_swell.wav", from: 1499, vol: 0.36, dur: 66 },
  { name: "warm_resolve.wav", from: 1553, vol: 0.48, dur: 100 },
] as const;

export const ClipStudioLaunch: React.FC<ClipStudioLaunchProps> = ({
  ctaVariant = "linkedin",
}) => {
  const [handle] = useState(() => delayRender("Load IBM Plex & Plus Jakarta 400..800 fonts"));

  useEffect(() => {
    waitAllFonts()
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.void }}>
      <Audio src={staticFile("sfx/warm_bed_30s.wav")} volume={0.34} />

      {SFX_CUES.map((cue, idx) => (
        <Sequence key={`${cue.name}-${idx}`} from={cue.from} durationInFrames={cue.dur}>
          <Audio src={staticFile(`sfx/${cue.name}`)} volume={cue.vol} />
        </Sequence>
      ))}

      <Sequence from={ACTS[0].from} durationInFrames={ACTS[0].durationInFrames}>
        <Beat1HookReset />
      </Sequence>
      <Sequence from={ACTS[1].from} durationInFrames={ACTS[1].durationInFrames}>
        <Beat2MacroGlassCard />
      </Sequence>
      <Sequence from={ACTS[2].from} durationInFrames={ACTS[2].durationInFrames}>
        <Beat3GameplayReframe />
      </Sequence>
      <Sequence from={ACTS[3].from} durationInFrames={ACTS[3].durationInFrames}>
        <Beat4EditingCraft />
      </Sequence>
      <Sequence from={ACTS[4].from} durationInFrames={ACTS[4].durationInFrames}>
        <Beat5LocalExport />
      </Sequence>
      <Sequence from={ACTS[5].from} durationInFrames={ACTS[5].durationInFrames}>
        <Beat6ReelStackOutro ctaVariant={ctaVariant} />
      </Sequence>
    </AbsoluteFill>
  );
};
