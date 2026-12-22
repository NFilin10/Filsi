import { MathUtils, type Object3D } from "three";
import { assemblyMotion } from "./assembly";

export function design(root: Object3D) {
  const pose = assemblyMotion(root);
  return (progress: number) => {
    const spread = pose(progress);
    const plan = MathUtils.smoothstep(progress, .55, 1);
    return {
      yaw: .56 * (1 - plan) - .24 * spread,
      pitch: .59 - .18 * spread + .92 * plan,
      distance: 36,
      shadowY: -.32,
    };
  };
}
