import { MathUtils, type Object3D } from "three";
import { assemblyMotion } from "./assembly";

export function powerLines(root: Object3D) {
  const pose = assemblyMotion(root);
  return (progress: number) => {
    const { smoothstep } = MathUtils;
    const spread = pose(progress);
    return {
      yaw: .82 - .38 * spread + .25 * smoothstep(progress, .5, 1),
      pitch: .38 - .16 * spread + .08 * smoothstep(progress, .55, 1),
      distance: 72 - 12 * smoothstep(progress, .5, 1),
      shadowY: -2.16 - 1.85 * smoothstep(spread, .29, .91),
    };
  };
}
