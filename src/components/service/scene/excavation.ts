import { MathUtils } from "three";

export function excavation() {
  return (progress: number) => {
    const overview = MathUtils.smoothstep(progress, 0, 0.58);
    const side = MathUtils.smoothstep(progress, 0.58, 1);
    return {
      yaw: 0.34 + 0.39 * overview - 0.66 * side,
      pitch: 0.31 + 0.26 * overview - 0.33 * side,
      distance: 14.5,
      shadowY: -1.49,
    };
  };
}
