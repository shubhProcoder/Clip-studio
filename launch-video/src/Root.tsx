import React from "react";
import { Composition } from "remotion";
import { VIDEO_SPEC, WEB_HERO_SPEC } from "./theme";
import { ClipStudioLaunch } from "./ClipStudioLaunch";
import { WebHeroLoop } from "./WebHeroLoop";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ClipStudioLaunch"
        component={ClipStudioLaunch}
        durationInFrames={VIDEO_SPEC.totalFrames}
        fps={VIDEO_SPEC.fps}
        width={VIDEO_SPEC.width}
        height={VIDEO_SPEC.height}
        defaultProps={{ ctaVariant: "linkedin" }}
      />
      <Composition
        id="WebHeroLoop"
        component={WebHeroLoop}
        durationInFrames={WEB_HERO_SPEC.totalFrames}
        fps={WEB_HERO_SPEC.fps}
        width={WEB_HERO_SPEC.width}
        height={WEB_HERO_SPEC.height}
      />
    </>
  );
};
