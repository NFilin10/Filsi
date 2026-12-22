import { MathUtils, Vector3, type Object3D } from "three";

export function powerLines(root: Object3D) {
  const motions: ((spread: number) => void)[] = [];
  root.traverse((part) => {
    const motion = part.userData.motion;
    if (!motion) return;
    const origin = part.position.clone();
    const offset = new Vector3().fromArray(motion.travel);
    motions.push((spread) => {
      const t = MathUtils.smoothstep(spread, motion.start, motion.end);
      part.position.copy(origin).addScaledVector(offset, t);
    });
  });

  return (progress: number) => {
    const { smoothstep } = MathUtils;
    const spread = smoothstep(progress, .08, .5) * (1 - smoothstep(progress, .57, .95));
    for (const apply of motions) apply(spread);
    return {
      yaw: .82 - .38 * spread + .25 * smoothstep(progress, .5, 1),
      pitch: .38 - .16 * spread + .08 * smoothstep(progress, .55, 1),
      distance: 72 - 12 * smoothstep(progress, .5, 1),
      shadowY: -2.16 - 1.85 * smoothstep(spread, .29, .91),
    };
  };
}
