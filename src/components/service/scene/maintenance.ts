import { MathUtils, type Object3D } from "three";

export function maintenance(root: Object3D) {
  const meter = root.getObjectByName("Meter")!;
  const left = root.getObjectByName("LeftJaw")!;
  const right = root.getObjectByName("RightJaw")!;
  const trigger = root.getObjectByName("Trigger")!;
  const idle = root.getObjectByName("Idle")!;
  const reading = root.getObjectByName("Reading")!;

  return (progress: number) => {
    const { smoothstep } = MathUtils;
    const insert = smoothstep(progress, .28, .63);
    const open = smoothstep(progress, .08, .27) - smoothstep(progress, .64, .79);
    const turn = smoothstep(progress, .48, .98);

    // Advance only while the jaws are fully open. The cable stays in place.
    meter.position.y = -1.94 * (1 - insert);
    left.rotation.z = .35 * open;
    right.rotation.z = -.35 * open;
    trigger.rotation.z = .22 * open;
    reading.visible = progress >= .8;
    idle.visible = !reading.visible;

    return {
      yaw: -.29 + .61 * insert - .19 * turn,
      pitch: -.08 + .23 * insert - .10 * turn,
      distance: 23,
      shadowY: -6.29 + 1.94 * insert,
    };
  };
}
