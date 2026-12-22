import { MathUtils, type Object3D } from "three";
import { assemblyMotion } from "./assembly";

export function house(root: Object3D) {
  const roof = assemblyMotion(root);

  return (progress: number) => {
    const spread = roof(progress);
    const turn = MathUtils.smoothstep(progress, .48, 1);
    return {
      yaw: .59 - .28 * spread + .22 * turn,
      pitch: .36 - .14 * spread + .09 * turn,
      distance: 36 + 4 * spread,
      shadowY: -4.89,
    };
  };
}
