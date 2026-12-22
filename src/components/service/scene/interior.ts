import { MathUtils, Mesh, PointLight, type MeshStandardMaterial, type Object3D } from "three";

export function interior(root: Object3D) {
  const door = root.getObjectByName("PanelDoor")!;
  let diffuser: MeshStandardMaterial | undefined;
  root.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    if (part.material.name === "Glazing") part.castShadow = false;
    if (part.material.name === "Diffuser") diffuser = part.material;
  });

  // Keep the light sources immediately below the two suspended fixtures.
  const lights = [-0.77, 1.04].map((z) => {
    const light = new PointLight(0xffedce, 0, 3.5);
    light.position.set(-1.11, 0.94, z);
    root.add(light);
    return light;
  });

  return (progress: number) => {
    const panel = MathUtils.smoothstep(progress, 0, 0.54);
    const desk = MathUtils.smoothstep(progress, 0.54, 1);
    const lighting = MathUtils.smoothstep(progress, 0.27, 0.42);
    door.rotation.set(0, 2.03 + panel * 0.5, 0);
    for (const light of lights) light.intensity = 0.4 + lighting * 3.8;
    if (diffuser) diffuser.emissiveIntensity = 0.5 + lighting * 3.5;
    return {
      yaw: 0.53 - panel * 0.4 + desk * 0.52,
      pitch: 0.39 - panel * 0.18 + desk * 0.35,
      distance: 13,
      shadowY: -1.73,
    };
  };
}
