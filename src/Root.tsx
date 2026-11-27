import React from "react";
import { Composition } from "remotion";
import { ThreeDemo } from "./ThreeDemo";

export const RemotionRoot = () => (
  <>
    <Composition
      id="ThreeDemo"
      component={ThreeDemo}
      durationInFrames={180}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
