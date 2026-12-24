import React from "react";
import {Composition, getInputProps, registerRoot} from "remotion";
import {Planche, VUES} from "./t4/PoidsPlanche";
const v = VUES[(getInputProps() as {vue?: string}).vue ?? "persos"];
registerRoot(() => <Composition id="PoidsPlanche" component={Planche} width={v.w} height={v.h} fps={30} durationInFrames={v.n ?? 1} />);
