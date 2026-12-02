import { Composition } from "remotion";
import { HeroBgComposition } from "./HeroBgComposition";

export function RemotionRoot() {
  return (
    <Composition
      id="HeroBg"
      component={HeroBgComposition}
      durationInFrames={240}
      fps={30}
      width={1280}
      height={720}
    />
  );
}
