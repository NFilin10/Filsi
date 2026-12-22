import { MathUtils, type Object3D } from "three";
import { assemblyMotion } from "./assembly";

export function interior(root: Object3D) {
  const door = root.getObjectByName("Door")!;
  const pose = assemblyMotion(root);

  return (progress: number) => {
    const spread = pose(progress);
    const turn = MathUtils.smoothstep(progress, .57, 1);
    // Keep the hinge on the enclosure while the rail-mounted parts move forward.
    door.rotation.set(0, 2.38 + .29 * spread - .29 * turn, 0);
    return {
      yaw: .39 + .49 * spread - .47 * turn,
      pitch: .205 + .12 * spread - .14 * turn,
      distance: 23 + 6 * spread,
      shadowY: -3.1 - spread * .75,
    };
  };
}
