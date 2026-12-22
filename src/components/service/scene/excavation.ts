import { MathUtils, Vector3, type Object3D } from "three";

export function excavation(root: Object3D) {
  const boom = root.getObjectByName("Boom")!;
  const stick = root.getObjectByName("Dipper")!;
  const bucket = root.getObjectByName("Bucket")!;
  const section = root.getObjectByName("Section")!;
  const up = new Vector3(0, 1, 0);
  const links: (() => void)[] = [];

  // Cylinder and joint share a parent. Rotate the rod end into that space.
  root.traverse((cylinder) => {
    const link = cylinder.userData.link;
    if (!link) return;
    const joint = root.getObjectByName(link.joint)!;
    const piston = cylinder.getObjectByName(link.joint + "Piston")!;
    const anchor = new Vector3().fromArray(link.to);
    const axis = new Vector3();
    links.push(() => {
      axis.copy(anchor).applyQuaternion(joint.quaternion).add(joint.position).sub(cylinder.position);
      piston.position.y = axis.length() - link.length;
      cylinder.quaternion.setFromUnitVectors(up, axis.normalize());
    });
  });

  return (progress: number) => {
    const lower = MathUtils.smoothstep(progress, 0.04, 0.42);
    const curl = MathUtils.smoothstep(progress, 0.36, 0.63);
    const lift = MathUtils.smoothstep(progress, 0.48, 0.81);
    const release = MathUtils.smoothstep(progress, 0.79, 1);
    section.scale.y = 1 - 0.95 * lower + 0.8 * release;
    boom.rotation.z = -0.415 * lower + 0.595 * lift - 0.1 * release;
    stick.rotation.z = -0.32 * lower - 0.18 * curl + 0.38 * release - boom.rotation.z;
    bucket.rotation.z = 0.12 * lower - 1.04 * curl + 0.82 * release - stick.rotation.z - boom.rotation.z;
    for (const update of links) update();
    return {
      yaw: 0.52 + 0.38 * lower - 0.59 * lift,
      pitch: 0.36 + 0.18 * lower - 0.24 * lift,
      distance: 14.5,
      shadowY: -1.49,
    };
  };
}
