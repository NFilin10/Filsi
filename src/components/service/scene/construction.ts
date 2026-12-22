import { MathUtils, type Object3D } from "three";

export function construction(root: Object3D) {
  const bridge = root.getObjectByName("Bridge")!;
  const trolley = root.getObjectByName("Trolley")!;
  const load = root.getObjectByName("Load")!;
  const ropes = root.getObjectByName("Ropes")!;
  const startZ = bridge.position.z;
  const startX = trolley.position.x;
  const startY = load.position.y;

  return (progress: number) => {
    const { smoothstep, lerp } = MathUtils;
    const move = smoothstep(progress, .08, .58);
    const lower = smoothstep(progress, .61, .94);

    // Centre the suspended section over the plinth before paying out the ropes.
    bridge.position.z = lerp(startZ, -.78, smoothstep(progress, .03, .41));
    trolley.position.x = lerp(startX, -.6, move);
    load.position.y = lerp(startY, .3, lower);
    ropes.scale.y = ropes.position.y - (load.position.y + 3.8);

    return {
      yaw: .49 - .67 * move + .54 * lower,
      pitch: .31 - .15 * move + .27 * lower,
      distance: 29,
      shadowY: -3.72,
    };
  };
}
