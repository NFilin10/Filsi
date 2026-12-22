import * as T from "three";
import {
  scene,
  group,
  box,
  shape,
  rounded,
  rod,
  nut,
  paint,
  steel,
  sides,
  exportModel,
} from "./model/assembly.mjs";
import { decal, panelTextures } from "./model/panel-labels.mjs";

// Dimensions in mm. Positive Z faces the viewer. Offsets describe the exploded pose.
const shell = group(scene, "Enclosure", [0, 0, -3.65], 0.12, 1);
const plate = group(scene, "Backplate", [0, 0, -0.96], 0.18, 0.98);
const rails = group(scene, "Rails", [0, 0, 0.68], 0.1, 0.94);
const harness = group(scene, "Harness", [0, 0, 2.24], 0.19, 0.96);
const white = 0xd3d9db,
  porcelain = 0xf5f5ec,
  zinc = 0xd4dce1,
  graphite = 0x323d46,
  black = 0x151b20;
const blue = 0x147ac0,
  amber = 0xeaa429,
  green = 0x218a58,
  red = 0xc6301c;
const enamel = paint.clone();
enamel.roughness = 0.43;
enamel.metalness = 0.14;
const polymer = paint.clone();
polymer.roughness = 0.53;

function cylinder(part, color, x, y, z, radius, depth, material = steel, geometry = rod) {
  return shape(part, geometry, material, color, [x, y, z], [radius, depth, radius]);
}
function disc(part, color, x, y, z, radius, depth, material = steel) {
  cylinder(part, color, x, y, z, radius, depth, material).rotation.x = Math.PI / 2;
}
function screw(part, x, y, z, radius = 3.1) {
  disc(part, graphite, x, y, z, radius * 1.23, 1.1);
  disc(part, zinc, x, y, z + 0.7, radius, 1.2);
  for (const angle of [0.41, 1.98])
    box(part, black, [x, y, z + 1.4], [radius * 1.68, radius * 0.35, 0.3]).rotation.z = angle;
}
function wire(part, color, points, radius = 1.85) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  const tube = new T.TubeGeometry(curve, points.length * 3, radius, 8);
  shape(part, tube, polymer, color, [0, 0, 0], [1, 1, 1]);
}

function enclosure() {
  rounded(shell, white, [0, 0, -104], [500, 600, 2], enamel, 0.85);
  for (const s of sides) {
    // Folded flanges around the opening and the return lip under the gasket.
    rounded(shell, white, [s * 249, 0, -11], [2, 600, 186], enamel, 0.85);
    rounded(shell, white, [0, s * 299, -11], [497, 2, 186], enamel, 0.85);
    rounded(shell, white, [s * 239, 0, 82], [22, 600, 2], enamel, 0.85);
    rounded(shell, white, [0, s * 289, 82], [456, 22, 2], enamel, 0.85);
    rounded(shell, white, [s * 228, 0, 88], [2, 557, 14], enamel, 0.85);
    rounded(shell, white, [0, s * 278, 88], [456, 2, 14], enamel, 0.85);
    rounded(shell, white, [s * 231, 0, 95], [8, 557, 2], enamel, 0.85);
    rounded(shell, white, [0, s * 281, 95], [470, 8, 2], enamel, 0.85);
    for (const t of sides) {
      const x = s * 210,
        y = t * 258;
      disc(shell, zinc, x, y, -91, 9, 24);
      disc(plate, zinc, x, y, -74.7, 9, 1.5);
      screw(plate, x, y, -73, 5);
    }
    const y = s * 208;
    cylinder(shell, graphite, 246, y, 92, 6, 56);
    cylinder(shell, zinc, 246, y, 92, 7, 28);
    box(shell, zinc, [243, y, 85], [16, 52, 10], steel);
  }
  // Removable gland plate at the base with a recessed perimeter seal.
  box(shell, graphite, [0, -297, -9], [420, 2, 130], polymer);
  box(shell, white, [0, -295, -9], [415, 2, 125], enamel);
  for (const x of [-192, 0, 192]) for (const z of [-59, 41]) cylinder(shell, zinc, x, -293, z, 4, 3);
  for (const s of sides) {
    for (let i = -9; i <= 9; i++) disc(plate, 0x555f67, s * 214, i * 25, -76.2, 2.7, 1);
    for (const t of sides) screw(shell, s * 239, t * 261, 83, 3.8);
  }
  box(plate, 0xbcc6cd, [0, 0, -78], [444, 550, 3], steel);
  for (const s of sides) box(plate, zinc, [s * 221, 0, -85], [2, 550, 15], steel);
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 46,
      r = i === 0 ? 17 : 11;
    cylinder(shell, black, x, 301, -42, r + 2, 2, polymer);
    cylinder(shell, zinc, x, 306, -42, r + 2, 8, steel, nut);
    cylinder(shell, graphite, x, 313, -42, r, 7, polymer);
    cylinder(shell, zinc, x, 320, -42, r + 1, 10, steel, nut);
    cylinder(shell, black, x, 325, -42, r * 0.7, 2, polymer);
  }
  const door = group(shell, "Door");
  door.position.set(246, 0, 92);
  door.rotation.y = 2.38;
  rounded(door, white, [-246, 0, 12], [494, 594, 2], enamel, 0.85);
  for (const s of sides) {
    rounded(door, white, [-246 + s * 246, 0, 2], [2, 594, 20], enamel, 0.85);
    rounded(door, white, [-246, s * 296, 2], [490, 2, 20], enamel, 0.85);
    box(door, graphite, [-246 + s * 231, 0, 7], [10, 570, 9], polymer);
    box(door, graphite, [-246, s * 281, 7], [456, 10, 9], polymer);
    const x = -246 + s * 179;
    box(door, zinc, [x, 0, 3], [15, 502, 16], steel);
    for (let i = -9; i <= 9; i++) disc(door, graphite, x, i * 25, -5.4, 2.6, 1);
    for (const t of sides) disc(door, 0xaab4bb, x, t * 244, -6, 4, 2);
  }
  disc(door, graphite, -452, 0, 3, 14, 39);
  disc(door, zinc, -452, 0, -17, 9, 8);
  box(door, zinc, [-469, 0, -18], [38, 14, 4], steel);
  disc(door, black, -452, 0, 23, 11, 4);
  // A spring clip and pocket keep the circuit directory on the door.
  box(door, 0xbac3cb, [-246, -57, 8], [225, 313, 5], enamel);
  decal(door, "schedule", -246, -57, 4, 210, 297, true);
  box(door, zinc, [-246, 95, 2], [74, 10, 6], steel);
  decal(door, "warning", -246, 185, 10, 168, 82, true);
  disc(door, amber, -102, -246, 5, 9, 13);
  disc(door, zinc, -102, -246, -3, 4, 6);
  // Bonding jumper from the door stud to a lug at the hinge axis.
  const strap = [
    [-102, -246, -6],
    [-86, -261, -18],
    [-54, -265, -28],
    [-22, -248, -18],
    [0, -244, 0],
  ];
  wire(door, green, strap, 3.8);
  wire(
    door,
    0xe7d33c,
    strap.map(([x, y, z]) => [x, y + 1, z - 2.6]),
    1.45,
  );
  disc(shell, zinc, 246, -244, 92, 6, 6);
  wire(
    shell,
    green,
    [
      [246, -244, 92],
      [233, -247, 101],
      [219, -249, 88],
      [220, -245, 60],
    ],
    3.8,
  );
  disc(shell, zinc, 220, -245, 59, 6, 6);
  box(shell, zinc, [233, -245, 55], [32, 14, 4], steel);
}

function rail(y) {
  box(rails, zinc, [0, y, -75], [326, 24, 2], steel);
  for (const s of sides) {
    box(rails, zinc, [0, y + s * 12, -71], [326, 1.6, 8], steel);
    box(rails, zinc, [0, y + s * 14.5, -67], [326, 6, 1.6], steel);
    screw(rails, s * 152, y, -73, 3.8);
  }
  for (const s of sides) {
    box(plate, 0x899aa4, [s * 151, y, -76], [17, 17, 1], steel);
    disc(plate, graphite, s * 151, y, -75, 3, 1);
  }
  for (let i = -5; i <= 5; i++) box(rails, graphite, [i * 25, y, -73.8], [14, 6, 0.45]);
}

function channels() {
  for (const s of sides) {
    const x = s * 187;
    box(rails, 0x697b87, [x, 0, -74], [38, 523, 4]);
    for (let i = 0; i < 52; i++) {
      for (const edge of sides) box(rails, 0xabb7bf, [x + edge * 18, i * 10 - 255, -53], [2, 6, 40]);
    }
    rounded(rails, 0x98a6ae, [x, 0, -30], [41, 524, 6], polymer, 1.5);
    for (const edge of sides) box(rails, 0x939fa7, [x + edge * 19, 0, -34], [3, 524, 6]);
  }
  for (const y of [250, 104, -41, -178]) {
    box(rails, 0x8999a4, [0, y, -74], [333, 23, 4]);
    for (let i = -16; i <= 16; i++)
      for (const s of sides) box(rails, 0xb4bdc4, [i * 10, y + s * 11, -55], [5, 1.6, 42]);
    rounded(rails, 0x9caab2, [0, y, -32], [333, 26, 5], polymer, 1.1);
    box(rails, 0x9ca8b0, [0, y + 11, -29], [332, 1, 1]);
  }
}

const phases = [0x724332, black, 0x616268, blue];
function tails(x, y, color, side, radius = 2) {
  const start = y + side * 43;
  const end = y + side * 72;
  cylinder(harness, black, x, start + side * 2, -36, radius + 1, 6, polymer);
  wire(
    harness,
    color,
    [
      [x, start, -36],
      [x, start + side * 8, -36],
      [x * 0.99, start + side * 13, -38],
      [x * 0.96, end - side * 5, -55],
      [x * 0.95, end, -60],
    ],
    radius,
  );
  cylinder(harness, porcelain, x, start + side * 8, -36, radius + 0.45, 4, polymer);
}
function wiring() {
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 46;
    wire(
      harness,
      graphite,
      [
        [x, 300, -42],
        [x, 282, -42],
        [x * 0.95, 268, -53],
        [x * 0.91, 247, -60],
      ],
      i === 0 ? 8 : 5.5,
    );
  }
  // Group the leads into looms below the slotted channel covers.
  for (const y of [250, 104, -41, -178]) {
    for (const s of sides) {
      for (let i = 0; i < 4; i++) {
        const level = y + (i - 1.5) * 4.5;
        wire(
          harness,
          s < 0 ? phases[i] : [blue, green, blue, black][i],
          [
            [s * 4, level, -59],
            [s * 88, level, -60],
            [s * 173, level, -60],
            [s * (182 + i * 5), level - 8, -60],
            [s * (182 + i * 5), y - 23, -60],
          ],
          1.95,
        );
      }
    }
    for (const x of [-128, -47, 47, 128]) box(harness, black, [x, y, -60], [4, 20, 7]);
  }
  // Parallel bundled conductors at the two risers, retained at intervals.
  for (const s of sides) {
    for (let j = 0; j < 4; j++) {
      const x = s * (209 + j * 4.4);
      wire(
        harness,
        s < 0 ? phases[j] : j === 3 ? green : blue,
        [
          [s * 126, 248, -57],
          [x - s * 14, 246, -57],
          [x, 230, -57],
          [x, -198, -57],
          [x - s * 12, -216, -56],
          [s * 133, -218, -54],
        ],
        2.04,
      );
    }
    for (const y of [204, 74, -68, -188]) box(harness, black, [s * 215.6, y, -57], [19, 4, 6]);
  }
}

// A DIN module has a recessed foot, full-height terminal shoulders and a raised 45 mm face.
function housing(parent, x, y, poles) {
  const w = poles * 17.5 - 0.55;
  rounded(parent, 0xdcded9, [x, y, -43], [w, 87.6, 38], polymer, 1.25);
  rounded(parent, porcelain, [x, y, -11.8], [w, 45, 24.8], polymer, 1.15);
  for (const s of sides) {
    box(parent, 0xc0c6c6, [x, y + s * 29, -64], [w, 22, 6], polymer);
    box(parent, white, [x, y + s * 24, -19], [w - 0.4, 4, 11], polymer);
    box(parent, graphite, [x, y + s * 19, -66], [w - 0.5, 3, 4], polymer);
  }
  for (let i = 0; i < poles; i++) {
    const xp = x + (i - (poles - 1) / 2) * 17.5;
    for (const s of sides) {
      disc(parent, black, xp, y + s * 34, -23.9, 5.1, 0.8, polymer);
      screw(parent, xp, y + s * 34, -23.3, 3.55);
      cylinder(parent, graphite, xp, y + s * 43.8, -36, 3.7, 0.7, polymer);
      box(parent, 0xb6bdbb, [xp, y + s * 41, -23.8], [9, 1, 0.6]);
    }
    box(parent, graphite, [xp, y - 43, -61], [9, 5, 4], polymer);
  }
}

function handle(parent, x, y, poles, color) {
  for (let i = 0; i < poles; i++) {
    const xp = x + (i - (poles - 1) / 2) * 17.5;
    box(parent, black, [xp, y - 5, 1.1], [12, 17, 2], polymer);
    box(parent, color, [xp, y - 4, 4], [9, 11, 7], polymer).rotation.x = -0.48;
    box(parent, red, [xp, y - 17, 1], [8, 2.4, 1], polymer);
  }
  rounded(parent, color, [x, y, 9], [poles * 17.5 - 3, 6, 6], polymer, 1);
  box(parent, 0x939fa1, [x, y + 1, 12], [poles * 17.5 - 5, 0.6, 0.35]);
}

function incomer() {
  const y = 177;
  rail(y);
  const main = group(scene, "Disconnect", [-0.62, 0.92, 4.76], 0, 0.91);
  housing(main, -112, y, 4);
  handle(main, -112, y, 4, red);
  decal(main, "63 A", -132, y + 12, 1, 13, 16);
  decal(rails, "PEALÜLITI", -112, 250, -28, 67, 11);

  const spd = group(scene, "Protection", [0.05, 1.18, 4.03], 0.09, 0.98);
  housing(spd, -20, y, 4);
  decal(rails, "LIIGPINGEKAITSE", -20, 250, -28, 79, 12);
  for (let i = 0; i < 4; i++) {
    const x = -20 + (i - 1.5) * 17.5;
    rounded(spd, graphite, [x, y, 3], [16.8, 43, 9], polymer, 1.2);
    box(spd, green, [x, y + 13, 7.7], [10, 4, 1]);
    decal(spd, "surge", x, y - 3, 8, 14, 18);
    for (const s of sides) tails(-112 + (i - 1.5) * 17.5, y, phases[i], s, 2.75);
    tails(x, y, phases[i], 1, 2.35);
  }
  tails(-46.25, y, green, -1, 2.6);
  const meter = group(scene, "Meter", [0.65, 0.85, 3.58], 0.15, 1);
  housing(meter, 89, y, 6);
  decal(rails, "ARVESTI", 89, 250, -28, 70, 11);
  rounded(meter, graphite, [89, y + 5, 2], [92, 28, 4], polymer, 1.2);
  decal(meter, "meter", 82, y + 5, 4.4, 64, 20);
  for (let i = 0; i < 3; i++)
    disc(meter, i === 0 ? red : graphite, 118 + i * 6, y - 15, 1.1, 1.8, 1, polymer);
  for (let i = 0; i < 2; i++) disc(meter, white, 125, y + 10 - i * 11, 4.4, 3.5, 1, polymer);
  for (let i = 0; i < 6; i++)
    for (const s of sides) tails(89 + (i - 2.5) * 17.5, y, phases[Math.floor(i / 2)], s, 2.2);
}

function circuits(y, row) {
  rail(y);
  const lift = row === 0 ? 0.27 : -0.38;
  const rcd = group(scene, "RCD" + row, [-0.69, lift, 4.95], 0.03, 0.96);
  housing(rcd, -112, y, 4);
  handle(rcd, -121, y, 3, graphite);
  decal(rcd, "40 A", -136, y + 12, 1, 13, 16);
  box(rcd, blue, [-87, y - 1, 2], [12, 13, 4], polymer);
  disc(rcd, 0xc5e1ef, -87, y - 1, 4, 3.6, 1, polymer);
  decal(rails, row ? "PISTIKUPESAD" : "VALGUSTUS", -112, y - 72, -28, 66, 10);
  for (let i = 0; i < 4; i++) for (const s of sides) tails(-112 + (i - 1.5) * 17.5, y, phases[i], s, 2.25);
  // Individual breakers leave the rail in three banks. The ID strip stays on the channel.
  for (let bank = 0; bank < 3; bank++) {
    const breakers = group(
      scene,
      "Breakers" + row + bank,
      [-0.25 + bank * 0.44, lift, 4.55 - bank * 0.49],
      0.02 + bank * 0.045,
      1,
    );
    for (let i = 0; i < 4; i++) {
      const n = bank * 4 + i;
      const x = -59 + n * 17.5;
      housing(breakers, x, y, 1);
      handle(breakers, x, y, 1, graphite);
      decal(breakers, row ? "C16" : "B10", x, y + 12, 1, 13, 16);
      decal(rails, "F" + (row * 12 + n + 1), x, y - 72, -28, 12, 12);
      tails(x, y, phases[n % 3], 1);
      tails(x, y, phases[n % 3], -1);
    }
    box(rails, white, [-32.75 + bank * 70, y - 72, -29], [69, 14, 1.5]);
  }
}

function terminals() {
  const y = -229;
  rail(y);
  for (let i = 0; i < 3; i++) {
    const strip = group(
      scene,
      "Terminals" + i,
      [(i - 1) * 0.52, -1, 4.55 - i * 0.55],
      0.03 + i * 0.045,
      0.95,
    );
    const x = (i - 1) * 103;
    const color = [0xb8c0c6, blue, amber][i];
    for (let j = 0; j < 12; j++) {
      const xp = x + (j - 5.5) * 7.5;
      box(strip, color, [xp, y, -43], [7.1, 52, 43], polymer);
      box(strip, i === 2 ? green : color, [xp, y, -18], [7.1, 23, 10], polymer);
      box(strip, porcelain, [xp, y, -12.5], [6.9, 6, 1]);
      for (const s of sides) {
        disc(strip, black, xp, y + s * 18, -21, 2.6, 1);
        screw(strip, xp, y + s * 18, -20.4, 1.8);
      }
      const dx = (j - 5.5) * 0.8;
      wire(
        harness,
        [phases[j % 3], blue, green][i],
        [
          [xp, y + 25, -40],
          [xp, y + 33, -40],
          [xp + dx, -188, -50],
          [xp + dx, -178, -58],
        ],
        1.6,
      );
    }
    for (const s of sides) box(strip, graphite, [x + s * 48, y, -47], [5, 46, 37], polymer);
    decal(rails, ["KLEMMID", "N", "PE"][i], x, y - 32, -20, i ? 10 : 50, 9);
    box(rails, porcelain, [x, y - 32, -48], [i ? 14 : 52, 11, 53]);
  }
}

enclosure();
channels();
wiring();
incomer();
circuits(32, 0);
circuits(-113, 1);
terminals();

// The shared exporter stores three decimal places. One scene unit is 100 mm here.
scene.traverse((node) => {
  node.position.multiplyScalar(0.01);
  if (node.isMesh) node.scale.multiplyScalar(0.01);
});
await exportModel("panel.glb", await panelTextures());
