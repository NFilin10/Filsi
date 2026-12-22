import * as T from "three";
import {
  scene,
  group,
  shape,
  box,
  rounded,
  beam,
  rod,
  paint,
  steel,
  glass,
  timber,
  concrete,
  rubber,
  random,
  sides,
  exportModel,
} from "./model/assembly.mjs";

const graphite = 0x263139,
  ink = 0x151d22,
  zinc = 0xc3cdd0,
  porcelain = 0xf6f5ee;
const blue = 0x2488b0,
  copper = 0xd78038;
const led = paint.clone();
led.name = "Diffuser";
led.emissive.setHex(0xfff0d7);

// Work in metres from the finished floor, with the back wall at z = -1.6.
const room = group(scene, "Office");
room.position.y = -1.45;
function pipe(parent, color, start, end, radius, material = steel) {
  return beam(parent, color, start, end, radius, rod, material);
}
function cable(parent, color, points, radius = 0.009) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  shape(parent, new T.TubeGeometry(curve, 22, radius, 6), paint, color, [0, 0, 0], [1, 1, 1]);
}

function shell() {
  box(room, ink, [0, -0.214, 0], [5.16, 0.11, 3.43], steel);
  rounded(room, 0xb7bdbe, [0, -0.104, 0], [5.3, 0.16, 3.56], concrete, 0.012);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++) {
      box(
        room,
        i % 2 === j % 2 ? 0xbcc4c5 : 0xb8bfc2,
        [-2.2 + i * 0.88, -0.012, -1.32 + j * 0.88],
        [0.876, 0.024, 0.876],
        concrete,
      );
    }
  box(room, graphite, [0, 1.56, -1.72], [5.3, 3.12, 0.12]);
  for (let col = 0; col < 4; col++) {
    const x = -1.98 + col * 1.32;
    rounded(room, 0xfaf8f3, [x, 1.55, -1.635], [1.314, 3.1, 0.07], concrete, 0.008);
    for (const side of sides)
      for (const y of [0.24, 1.55, 2.88]) {
        pipe(room, 0x899190, [x + side * 0.49, y, -1.602], [x + side * 0.49, y, -1.598], 0.017, concrete);
      }
  }
  // Oak acoustic battens behind the work surface.
  box(room, ink, [-1.53, 1.54, -1.588], [1.97, 3.08, 0.025]);
  for (let i = 0; i < 33; i++)
    box(room, i % 3 ? 0xfff0de : 0xdfdbcc, [-2.49 + i * 0.06, 1.54, -1.554], [0.041, 3.08, 0.048], timber);
  box(room, graphite, [0, 0.065, -1.515], [5.26, 0.13, 0.046], steel);
  box(room, graphite, [0, 3.1, -1.67], [5.3, 0.065, 0.24], steel);
  box(room, graphite, [2.614, 1.54, -1.675], [0.072, 3.08, 0.21], steel);

  // The cut edge of the glazed facade and the three window bays.
  const glazing = glass.clone();
  glazing.name = "Glazing";
  glazing.emissive.setHex(0x41586a);
  for (let i = 0; i < 3; i++) {
    const z = -1.05 + i * 1.11;
    box(room, 0x87a9b9, [-2.595, 1.565, z], [0.022, 3.03, 1.1], glazing);
    for (const side of sides) box(room, ink, [-2.56, 1.56, z + side * 0.518], [0.086, 3.1, 0.035], steel);
  }
  for (const z of [-1.6, -0.495, 0.615, 1.725])
    box(room, graphite, [-2.565, 1.56, z], [0.17, 3.12, 0.084], steel);
  for (const y of [0.05, 0.91, 2.58, 3.08])
    box(room, graphite, [-2.565, y, 0.06], [0.174, 0.095, 3.44], steel);
  for (let i = 0; i < 9; i++)
    box(room, 0xa5afb4, [-2.46, 3.02 - i * 0.048, 0.05], [0.069, 0.008, 3.27], steel).rotation.z = -0.49;
}

function cabinet() {
  const panel = group(room, "Distribution");
  panel.position.set(1.63, 1.45, -1.59);
  box(panel, graphite, [0, 0, 0.033], [0.98, 1.36, 0.066], steel);
  box(panel, 0xa4aeb1, [0, 0, 0.075], [0.948, 1.325, 0.03], steel);
  for (const side of sides) {
    box(panel, porcelain, [side * 0.475, 0, 0.15], [0.036, 1.36, 0.25], steel);
    box(panel, porcelain, [0, side * 0.664, 0.15], [0.95, 0.032, 0.25], steel);
    box(panel, graphite, [side * 0.429, 0, 0.15], [0.05, 1.3, 0.075]);
  }
  for (let row = 0; row < 4; row++) {
    const y = 0.44 - row * 0.29;
    box(panel, graphite, [0, y, 0.145], [0.84, 0.184, 0.073]);
    box(panel, zinc, [0, y, 0.19], [0.84, 0.066, 0.03], steel);
    box(panel, porcelain, [0, y - 0.098, 0.204], [0.82, 0.028, 0.045]);
    for (let i = 0; i < 12; i++) {
      const x = -0.361 + Math.floor(i / 4) * 0.26 + (i % 4) * 0.061;
      const color = [blue, ink, copper, ink][i % 4];
      cable(
        panel,
        color,
        [
          [x, y + 0.055, 0.203],
          [x, y + 0.113, 0.188],
          [x * 0.87, y + 0.13, 0.118],
          [Math.sign(x) * 0.42, y + 0.13, 0.111],
        ],
        0.008,
      );
      box(panel, porcelain, [x, y, 0.208], [0.057, 0.151, 0.078]);
      box(panel, 0x919ba1, [x, y + 0.036, 0.248], [0.042, 0.016, 0.005]);
      box(
        panel,
        row === 0 ? 0xc0451e : i % 4 === 0 ? blue : ink,
        [x, y - 0.006, 0.257],
        [0.044, 0.039, 0.037],
      );
      box(panel, graphite, [x, y - 0.053, 0.249], [0.039, 0.006, 0.003]);
    }
  }
  for (let i = 0; i < 21; i++)
    box(panel, i % 3 === 0 ? blue : 0xd9b94e, [-0.36 + i * 0.036, -0.583, 0.165], [0.033, 0.067, 0.067]);
  const door = group(panel, "PanelDoor");
  door.position.set(0.49, 0, 0.277);
  box(door, 0xe4e9e9, [-0.49, 0, 0], [0.98, 1.36, 0.032], steel);
  for (const side of sides) {
    box(door, zinc, [-0.49, side * 0.642, -0.033], [0.93, 0.038, 0.045], steel);
    pipe(panel, graphite, [0.49, side * 0.47 - 0.066, 0.277], [0.49, side * 0.47 + 0.066, 0.277], 0.021);
  }
  box(door, ink, [-0.905, 0, 0.034], [0.049, 0.196, 0.042], steel);
  box(door, porcelain, [-0.46, 0.17, -0.019], [0.62, 0.66, 0.008]);
  for (let i = 0; i < 14; i++) box(door, 0x72828c, [-0.46, 0.45 - i * 0.043, -0.025], [0.54, 0.006, 0.005]);
  for (const x of [-0.68, -0.58, -0.34, -0.24]) box(door, 0x72828c, [x, 0.17, -0.025], [0.005, 0.56, 0.005]);
  door.rotation.y = 2.03;
}

function wiring() {
  // Galvanised tray, retaining clips and radiused cable entries into the panel.
  for (const z of [-1.47, -1.265]) box(room, graphite, [0, 2.72, z], [4.72, 0.092, 0.026], steel);
  for (let i = 0; i < 30; i++) box(room, zinc, [-2.3 + i * 0.158, 2.693, -1.37], [0.033, 0.023, 0.24], steel);
  for (const x of [-2.04, -0.76, 0.49, 1.98]) {
    box(room, graphite, [x, 2.658, -1.43], [0.06, 0.04, 0.35], steel);
    box(room, graphite, [x, 2.59, -1.569], [0.06, 0.16, 0.069], steel);
  }
  for (let i = 0; i < 8; i++) {
    const x = 1.28 + i * 0.091,
      z = -1.44 + i * 0.021,
      y = 2.74 + i * 0.016;
    const dest = [-2.26, -1.87, -1.28, -0.35, 0.2, 0.29, 0.65, 0.76][i];
    cable(
      room,
      [ink, blue, copper, ink][i % 4],
      [
        [x, 2.1, z],
        [x, y - 0.12, z],
        [x - 0.03, y - 0.033, z],
        [x - 0.126, y, z],
        [dest + 0.115, y, z],
        [dest, y - 0.032, z],
        [dest, 2.6, -1.456],
      ],
      0.014,
    );
    pipe(room, zinc, [x, 2.13, z], [x, 2.19, z], 0.027);
  }
  for (const x of [-2.26, -1.87, -1.28, -0.35, 0.2, 0.29, 0.65, 0.76]) {
    const y = x > 0.6 ? 1.19 : 1.04;
    pipe(room, zinc, [x, y, -1.456], [x, 2.62, -1.456], 0.023);
    for (const h of [1.32, 2.37]) box(room, graphite, [x, h, -1.515], [0.067, 0.037, 0.168], steel);
  }
  box(room, graphite, [-1.05, 1.04, -1.482], [2.85, 0.158, 0.147], steel);
  for (const x of [-2.24, -1.86, -1.48, -0.35, 0.03, 0.27]) {
    rounded(room, porcelain, [x, 1.04, -1.395], [0.159, 0.146, 0.039], paint, 0.01);
    pipe(room, 0xacb2b1, [x, 1.04, -1.377], [x, 1.04, -1.37], 0.051, paint);
    for (const side of sides)
      pipe(room, ink, [x + side * 0.021, 1.04, -1.37], [x + side * 0.021, 1.04, -1.365], 0.009, paint);
  }
  box(room, graphite, [0.705, 1.17, -1.51], [0.289, 0.18, 0.18], steel);
  for (const x of [0.64, 0.77]) box(room, porcelain, [x, 1.17, -1.4], [0.118, 0.133, 0.036]);
  // Two parallel suspended channels, each supplied from a ceiling rail.
  for (const x of [-1.87, -0.35]) {
    box(room, graphite, [x, 3.02, -0.18], [0.055, 0.084, 2.87], steel);
    box(room, zinc, [x, 2.965, -0.18], [0.028, 0.027, 2.86], steel);
    pipe(room, ink, [x, 2.59, -1.46], [x, 3, -1.46], 0.017);
    for (const z of [-0.77, 1.04]) pipe(room, graphite, [x, 2.58, z], [x, 3, z], 0.008);
  }
  for (const z of [-0.77, 1.04]) {
    rounded(room, ink, [-1.11, 2.57, z], [2.09, 0.088, 0.134], steel, 0.009);
    box(room, porcelain, [-1.11, 2.518, z], [2.042, 0.033, 0.125], led);
  }
}

function workstation() {
  const desk = group(room, "Desk");
  desk.position.set(-1.11, 0, -0.8);
  rounded(desk, 0xfff3e5, [0, 0.755, 0], [2.24, 0.058, 0.92], timber, 0.012);
  for (const side of sides) {
    const x = side * 0.932;
    rounded(desk, graphite, [x, 0.04, 0], [0.105, 0.056, 0.79], steel, 0.018);
    box(desk, graphite, [x, 0.39, 0], [0.117, 0.68, 0.119], steel);
    box(desk, zinc, [x, 0.626, 0], [0.105, 0.19, 0.127], steel);
    box(desk, graphite, [x, 0.69, 0], [0.09, 0.072, 0.77], steel);
    const display = group(desk, "Display" + (side + 1));
    display.position.set(side * 0.351, 0.785, -0.229);
    display.rotation.y = -side * 0.19;
    rounded(display, graphite, [0, 0.012, 0], [0.302, 0.023, 0.191], steel, 0.01);
    box(display, graphite, [0, 0.181, 0], [0.06, 0.357, 0.042], steel);
    rounded(display, ink, [0, 0.378, 0.037], [0.697, 0.41, 0.054], rubber, 0.013);
    box(display, 0x1a4657, [0, 0.382, 0.066], [0.674, 0.376, 0.006], glass);
    for (let i = 0; i < 6; i++) box(display, 0x548394, [0, 0.273 + i * 0.045, 0.07], [0.556, 0.003, 0.002]);
    for (let i = 0; i < 9; i++) box(display, 0x548394, [-0.24 + i * 0.06, 0.384, 0.07], [0.003, 0.26, 0.002]);
    for (const dir of sides)
      box(display, 0x9ecbd7, [dir * 0.087, 0.386, 0.073], [0.212, 0.01, 0.004]).rotation.z = dir * 0.57;
    cable(
      display,
      ink,
      [
        [0, 0.315, 0],
        [0.077, 0.148, -0.024],
        [0, 0.04, -0.131],
        [0, -0.05, -0.136],
      ],
      0.006,
    );
  }
  box(desk, graphite, [0, 0.792, 0.235], [1.08, 0.01, 0.339], rubber);
  box(desk, 0x667277, [-0.09, 0.813, 0.235], [0.5, 0.028, 0.17], steel);
  for (let i = 0; i < 15; i++)
    for (let j = 0; j < 5; j++)
      box(desk, ink, [-0.314 + i * 0.032, 0.832, 0.178 + j * 0.029], [0.028, 0.012, 0.024]);
  rounded(desk, ink, [0.304, 0.82, 0.238], [0.092, 0.052, 0.154], rubber, 0.026);
  for (let i = 0; i < 3; i++)
    box(
      desk,
      [0xce7139, porcelain, graphite][i],
      [0.856, 0.801 + i * 0.035, 0.124],
      [0.285, 0.034, 0.36],
    ).rotation.y = i * 0.081;
  cable(
    desk,
    ink,
    [
      [-0.76, 0.714, -0.36],
      [-0.81, 0.59, -0.41],
      [-0.765, 0.824, -0.55],
      [-0.75, 1.04, -0.51],
    ],
    0.012,
  );
  pipe(desk, ink, [-0.75, 1.04, -0.51], [-0.75, 1.04, -0.57], 0.052, paint);

  const chair = group(room, "Chair");
  chair.position.set(-0.86, 0, 0.371);
  chair.rotation.y = -0.59;
  pipe(chair, zinc, [0, 0.099, 0], [0, 0.461, 0], 0.042);
  for (let i = 0; i < 5; i++) {
    const x = 0.317 * Math.sin(i * Math.PI * 0.4),
      z = 0.317 * Math.cos(i * Math.PI * 0.4);
    pipe(chair, graphite, [0, 0.15, 0], [x, 0.092, z], 0.028);
    pipe(chair, ink, [x - 0.034, 0.047, z], [x + 0.034, 0.047, z], 0.047, rubber);
  }
  rounded(chair, graphite, [0, 0.48, 0], [0.576, 0.114, 0.537], rubber, 0.056);
  rounded(chair, ink, [0, 0.839, 0.271], [0.534, 0.682, 0.103], rubber, 0.051).rotation.x = 0.13;
  for (let i = 0; i < 18; i++)
    box(chair, 0x354752, [0, 0.61 + i * 0.03, 0.298 + i * 0.004], [0.464, 0.013, 0.012]);
  for (const side of sides) {
    pipe(chair, graphite, [side * 0.265, 0.449, 0.076], [side * 0.31, 0.695, 0.076], 0.021);
    rounded(chair, ink, [side * 0.31, 0.704, 0.025], [0.078, 0.047, 0.303], rubber, 0.02);
    pipe(chair, graphite, [0, 0.435, 0.194], [side * 0.176, 0.905, 0.351], 0.022);
  }
}

function plant() {
  const pot = group(room, "Planter");
  pot.position.set(-2.024, 0, 1.1);
  shape(pot, new T.CylinderGeometry(0.235, 0.176, 0.399, 32), concrete, 0xd1d2c8, [0, 0.2, 0], [1, 1, 1]);
  pipe(pot, 0x463c2f, [0, 0.399, 0], [0, 0.404, 0], 0.211, paint);
  const blade = new T.SphereGeometry(1, 10, 8);
  for (let i = 0; i < 29; i++) {
    const a = i * 2.4,
      radius = 0.17 + random() * 0.29,
      h = 1.85 - radius * 2 + random() * 0.27;
    const x = Math.sin(a),
      z = Math.cos(a);
    const angle = radius * 2.18;
    const base = radius - Math.sin(angle) * 0.28;
    pipe(
      pot,
      0x445431,
      [x * 0.04, 0.38, z * 0.04],
      [base * x, h - 0.28 * Math.cos(angle), base * z],
      0.007,
      paint,
    );
    const leaf = shape(
      pot,
      blade,
      paint,
      i % 2 ? 0x405e39 : 0x68834c,
      [x * radius, h, z * radius],
      [0.084, 0.317, 0.015],
    );
    leaf.rotation.set(angle, a, 0, "YXZ");
  }
}

shell();
cabinet();
wiring();
workstation();
plant();
await exportModel("interior.glb");
