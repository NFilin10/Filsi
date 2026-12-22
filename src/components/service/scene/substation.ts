import { MathUtils, type Object3D } from "three";
import { assemblyMotion } from "./assembly";

export function substation(root: Object3D) {
  const pose = assemblyMotion(root);
  return (progress: number) => {
    const spread = pose(progress);
    const turn = MathUtils.smoothstep(progress, .5, 1);
    return {
      yaw: .56 - .41 * spread - .89 * turn,
      pitch: .4 - .18 * spread - .05 * turn,
      distance: 45 - 6 * turn,
      shadowY: -.74 - .8 * MathUtils.smoothstep(spread, .46, .92),
    };
  };
}
