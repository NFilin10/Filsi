import { MathUtils, Mesh, MeshBasicMaterial, Vector3, type Object3D } from "three";

export function excavation(root: Object3D) {
  // Keep the original transparent ink colours under the warm work-site lighting.
  root.traverse((part) => {
    if (!(part instanceof Mesh) || part.material.name !== "Filsi") return;
    const decal = part.material;
    part.material = new MeshBasicMaterial({ map: decal.map, transparent: true, toneMapped: false });
    part.castShadow = false;
    decal.dispose();
  });

  const bucket = root.getObjectByName("Bucket")!;
  const rocker = root.getObjectByName("Rocker")!;
  const link = root.getObjectByName("BucketLink")!;
  const cylinder = root.getObjectByName("BucketCylinder")!;
  const piston = root.getObjectByName("BucketRod")!;
  const pin = link.position.clone().sub(bucket.position);
  const elbow = new Vector3();
  const a = rocker.userData.length;
  const b = link.userData.length;

  // Solve the four-bar linkage in the dipper's local plane. The two steel
  // links keep their lengths while the piston slides inside the cylinder.
  function tilt(angle: number) {
    bucket.rotation.z = angle;
    link.position.copy(pin).applyQuaternion(bucket.quaternion).add(bucket.position);
    const dx = link.position.x - rocker.position.x;
    const dy = link.position.y - rocker.position.y;
    const d = Math.hypot(dx, dy);
    const opening = Math.acos(MathUtils.clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    rocker.rotation.z = Math.atan2(dy, dx) + opening;
    elbow.set(a, 0, 0).applyQuaternion(rocker.quaternion).add(rocker.position);
    link.rotation.z = Math.atan2(elbow.y - link.position.y, elbow.x - link.position.x);
    elbow.sub(cylinder.position);
    cylinder.rotation.z = Math.atan2(elbow.y, elbow.x);
    piston.position.x = elbow.length();
  }

  return (progress: number) => {
    const overview = MathUtils.smoothstep(progress, 0, 0.58);
    const side = MathUtils.smoothstep(progress, 0.58, 1);
    tilt(-0.88 * MathUtils.smoothstep(progress, 0.06, 0.55) + 0.68 * MathUtils.smoothstep(progress, 0.62, 1));
    return {
      yaw: 0.34 + 0.26 * overview - 0.53 * side,
      pitch: 0.21 + 0.10 * overview - 0.12 * side,
      distance: 14.5,
      shadowY: -1.49,
    };
  };
}
