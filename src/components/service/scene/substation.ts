import { MathUtils, type Object3D } from "three";
import { assemblyMotion } from "./assembly";

export function substation(root: Object3D) {
  const pose = assemblyMotion(root);
  return (progress: number) => {
    const spread = pose(progress);
    const turn = MathUtils.smoothstep(progress, .5, 1);
    return {
      yaw: .49 - .34 * spread - .91 * turn,
      pitch: .315 - .105 * spread + .015 * turn,
      distance: 34 + 8 * spread - 2 * turn,
      shadowY: -.74 - .8 * MathUtils.smoothstep(spread, .46, .92),
    };
  };
}
