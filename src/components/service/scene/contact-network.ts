import { MathUtils, type Object3D } from "three";

export function contactNetwork(root: Object3D) {
  const motions: ((spread: number) => void)[] = [];
  root.traverse((part) => {
    const name = part.userData.name || part.name;
    const origin = part.position.clone();
    const side = Math.sign(origin.x);
    function move(start: number, end: number, x: number, y: number, z = 0) {
      motions.push((spread) => {
        const t = MathUtils.smoothstep(spread, start, end);
        part.position.set(origin.x + x * t, origin.y + y * t, origin.z + z * t);
      });
    }

    // Offsets are relative to the parent assembly. Never unpack the consist.
    if (part.userData.train) move(.27, .88, .85, 3.2);
    else if (name.startsWith("Conductors")) move(0, .66, 0, 6.7);
    else if (name.startsWith("Contact wire")) move(.48, .85, 0, -.45);
    else if (name.startsWith("Messenger")) move(.46, .93, 0, 1.3);
    else if (name.startsWith("Station")) move(.06, .62, side * 3.75, .6, Math.sign(origin.z) * 1.3);
    else if (name.startsWith("Return conductor bracket")) move(.48, .98, -1, 1.2);
    else if (name.startsWith("Tie • upper")) move(.27, .79, .64, 1.52);
    else if (name.startsWith("Secondary cantilever")) move(.32, .82, .59, 1.9, -1.2);
    else if (name.startsWith("Cantilever")) move(.24, .76, 1.05, -.3);
    else if (name.startsWith("Rain cap")) move(.65, 1, 0, 1.1);
    else if (name.startsWith("Signal •")) move(.08, .55, side * 3.2, 1);
    else if (name.startsWith("Three-aspect")) move(.6, 1, 0, 1.4);
    else if (name.startsWith("Track")) move(.32, .88, side * .85, 0);
    else if (/^Rail \d/.test(name)) move(.36, .92, side * .42, 2.15);
    else if (name.startsWith("Rail seats")) move(.44, .96, 0, 1.08);
    else if (/^Tie \d/.test(name)) move(.57, 1, 0, 0, origin.z * .16);
    else if (name === "Roadbed") move(.28, .84, 0, -1.7);
    else if (name === "Formation") move(.52, 1, 0, -1.7);
    else if (Array.isArray(part.userData.travel)) {
      const [x, y, z] = part.userData.travel;
      if (name.startsWith("Strain insulator")) move(.43, .95, x, y, z);
      else move(.54, 1, x, y, z);
    }
  });

  return (progress: number) => {
    const { smoothstep } = MathUtils;
    const spread = smoothstep(progress, .15, .48) * (1 - smoothstep(progress, .60, .90));
    const turn = smoothstep(progress, .15, .9);
    for (const apply of motions) apply(spread);
    return {
      yaw: .82 - .28 * spread - .37 * turn,
      pitch: .41 + .11 * spread - .23 * turn,
      distance: 108 - 35 * turn,
      shadowY: -.82 - 3.4 * spread,
    };
  };
}
