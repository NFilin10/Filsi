import * as T from "three";
import {
  scene,
  group,
  shape,
  box,
  rounded,
  beam,
  paint,
  steel,
  glass,
  rubber,
  timber,
  concrete,
  rod,
  nut,
  cube,
  sides,
  exportModel,
} from "./model/assembly.mjs";

// A cutaway of one industrial bay. The finished floor is the local zero.
const hall = group(scene, "Hall");
hall.position.y = -3;
const iron = 0x465862,
  graphite = 0x253139,
  black = 0x171f26,
  zinc = 0xc9d2d6,
  white = 0xe6e9e7;
const yellow = 0xf6a60f,
  orange = 0xc35a1d;
const enamel = paint.clone();
enamel.roughness = 0.48;
enamel.metalness = 0.19;
const pane = glass.clone();
pane.emissive.setHex(0x456479);
const lamp = paint.clone();
lamp.emissive.setHex(0xfff3d9);

function pipe(parent, color, from, to, radius, material = steel) {
  beam(parent, color, from, to, radius, rod, material);
}
function curve(parent, color, points, radius, material = rubber) {
  const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  shape(
    parent,
    new T.TubeGeometry(path, points.length * 5, radius, 10),
    material,
    color,
    [0, 0, 0],
    [1, 1, 1],
  );
}

function foundation() {
  rounded(hall, 0x899093, [0, -0.52, 0], [10.8, 0.26, 7.6], concrete, 0.025);
  box(hall, graphite, [0, -0.65, 0], [10.62, 0.08, 7.46], steel);
  // Expose the cable trench on the front section of the slab.
  for (const [x, z, width, depth] of [
    [-4.45, 0, 1.9, 7.6],
    [1.45, 0, 7.9, 7.6],
    [-3, -2.36, 1, 2.88],
  ]) {
    rounded(hall, 0xc0c6c7, [x, -0.195, z], [width, 0.39, depth], concrete, 0.012);
  }
  for (const x of [-4.25, -1.7, 0.95, 3.55]) box(hall, 0x777e81, [x, 0.001, 0], [0.013, 0.003, 7.58]);
  for (const z of [-1.88, 0, 1.88]) {
    box(hall, 0x777e81, [1.45, 0.001, z], [7.87, 0.003, 0.014]);
    box(hall, 0x777e81, [-4.45, 0.001, z], [1.87, 0.003, 0.014]);
  }
  for (const s of sides) box(hall, zinc, [-3 + s * 0.49, -0.025, 1.43], [0.064, 0.06, 4.73], steel);
  for (let i = 0; i < 5; i++) {
    const x = -3.36 + i * 0.18;
    const color = i < 3 ? black : orange;
    pipe(hall, color, [x, -0.27, -0.82], [x, -0.27, 3.8], 0.078, rubber);
    pipe(hall, 0x10171b, [x, -0.27, 3.8], [x, -0.27, 3.81], 0.062, rubber);
    for (let j = 0; j < 20; j++)
      pipe(hall, color, [x, -0.27, 2.38 + j * 0.07], [x, -0.27, 2.41 + j * 0.07], 0.084, rubber);
  }
  for (let i = 0; i < 3; i++) {
    const z = 0.5 + i * 0.61;
    for (const s of sides) box(hall, iron, [-3, -0.052, z + s * 0.284], [0.98, 0.081, 0.028], steel);
    for (let j = 0; j < 18; j++) box(hall, zinc, [-3.46 + j * 0.054, -0.032, z], [0.021, 0.07, 0.58], steel);
    for (const offset of [-0.15, 0, 0.15])
      box(hall, iron, [-3, -0.05, z + offset], [0.96, 0.03, 0.024], steel);
  }
  rounded(hall, 0xedebe3, [-1.8, 0.132, -0.78], [3.92, 0.264, 1.57], concrete, 0.022);
  for (const z of [-1.3, -0.26]) box(hall, iron, [-1.8, 0.282, z], [3.72, 0.036, 0.105], steel);
  for (const x of [-3, -1.8, -0.6]) {
    box(hall, graphite, [x, 0.266, -0.78], [0.72, 0.009, 0.4]);
    for (const dx of [-0.24, 0, 0.24]) pipe(hall, black, [x + dx, 0.262, -0.78], [x + dx, 0.28, -0.78], 0.09);
  }
  // Painted access lane around the switchboard.
  for (const x of [-4.12, 0.52]) box(hall, yellow, [x, 0.005, -0.59], [0.065, 0.009, 3.35]);
  for (const x of [-3.8, -1.02])
    box(hall, yellow, [x, 0.005, 1.05], [x === -3.8 ? 0.68 : 3.13, 0.009, 0.065]);
  for (const x of [-4.05, 0.44]) {
    box(hall, graphite, [x, 0.025, 0.66], [0.3, 0.05, 0.3], steel);
    pipe(hall, yellow, [x, 0.05, 0.66], [x, 0.9, 0.66], 0.077, enamel);
    for (const y of [0.5, 0.69]) pipe(hall, black, [x, y, 0.66], [x, y + 0.095, 0.66], 0.08, rubber);
    for (const s of sides)
      for (const t of sides)
        pipe(
          hall,
          zinc,
          [x + s * 0.11, 0.05, 0.66 + t * 0.11],
          [x + s * 0.11, 0.081, 0.66 + t * 0.11],
          0.024,
        );
  }
}

function building() {
  // Ribbed wall panels, high windows and a steel lintel.
  for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * 1.04;
    box(hall, 0x778893, [x, 1.82, -3.58], [1.035, 3.64, 0.15], steel);
    for (let j = 0; j < 6; j++)
      box(hall, 0x91a0a9, [x - 0.444 + j * 0.175, 1.82, -3.49], [0.054, 3.64, 0.051], steel);
    box(hall, 0x8db0c0, [x, 4.45, -3.555], [1.024, 1.58, 0.04], pane);
    box(hall, graphite, [x - 0.52, 4.45, -3.51], [0.062, 1.66, 0.125], steel);
    box(hall, 0x526673, [x, 5.69, -3.58], [1.033, 0.88, 0.15], steel);
  }
  for (const y of [3.65, 4.48, 5.25, 6.11]) box(hall, graphite, [0, y, -3.515], [10.46, 0.081, 0.218], steel);
  for (const s of sides) {
    const x = s * 4.86;
    // Columns with paired flanges, foot plates, anchor nuts and crane corbels.
    for (const z of [-3.23, 3.12]) {
      rounded(hall, 0xd1d2ce, [x, 0.21, z], [0.81, 0.42, 0.81], concrete, 0.02);
      box(hall, iron, [x, 0.45, z], [0.68, 0.06, 0.65], steel);
      box(hall, iron, [x, 3.07, z], [0.36, 5.24, 0.05], steel);
      for (const a of sides) {
        box(hall, 0x708590, [x + a * 0.18, 3.07, z], [0.045, 5.24, 0.36], steel);
        for (const b of sides) {
          const p = [x + a * 0.265, 0.48, z + b * 0.24];
          beam(hall, zinc, p, [p[0], 0.57, p[2]], 0.047, nut, steel);
        }
      }
      box(hall, iron, [x - s * 0.18, 5.08, z], [0.82, 0.14, 0.42], steel);
      for (const t of sides)
        beam(hall, iron, [x, 4.47, z + t * 0.15], [x - s * 0.51, 5.05, z + t * 0.15], 0.11, cube, steel);
    }
    const railX = s * 4.51;
    box(hall, iron, [railX, 5.38, 0], [0.07, 0.46, 7.12], steel);
    for (const y of [5.17, 5.61]) box(hall, 0x92a4ac, [railX, y, 0], [0.35, 0.055, 7.12], steel);
    box(hall, zinc, [railX, 5.67, 0], [0.09, 0.08, 7.12], steel);
    for (let i = 0; i < 12; i++) box(hall, iron, [railX, 5.39, -3.3 + i * 0.6], [0.3, 0.41, 0.026], steel);
    for (const z of [-3.45, 3.45]) box(hall, orange, [railX, 5.78, z], [0.23, 0.3, 0.11], enamel);
  }
  for (const s of sides) pipe(hall, zinc, [-4.84, 0.85, s * 3.17], [-4.84, 4.85, -s * 3.17], 0.038);
  box(hall, 0xaab4b8, [0, 0.39, -3.41], [10.27, 0.78, 0.22], concrete);
  // Roller shutter and personnel door.
  for (const x of [1.01, 4.18]) box(hall, graphite, [x, 1.68, -3.35], [0.13, 3.36, 0.18], steel);
  for (let i = 0; i < 24; i++)
    box(hall, 0xa9b8bf, [2.595, 0.067 + i * 0.135, -3.38], [3.08, 0.129, 0.072], steel);
  box(hall, iron, [2.595, 3.34, -3.35], [3.38, 0.29, 0.26], steel);
  for (const x of [1.65, 2.59, 3.53]) {
    rounded(hall, graphite, [x, 1.73, -3.33], [0.82, 0.35, 0.049], rubber, 0.023);
    rounded(hall, 0x426073, [x, 1.73, -3.3], [0.72, 0.26, 0.021], glass, 0.01);
  }
  box(hall, graphite, [-0.14, 1.17, -3.32], [1.19, 2.34, 0.19], steel);
  box(hall, 0x4a6977, [-0.14, 1.14, -3.209], [1.05, 2.25, 0.04], enamel);
  box(hall, zinc, [0.23, 1, -3.15], [0.19, 0.04, 0.08], steel);
  for (const x of [-2.7, 2.55]) {
    box(hall, graphite, [x, 3.58, -3.24], [2.46, 0.13, 0.25], steel);
    box(hall, white, [x, 3.545, -3.115], [2.32, 0.081, 0.064], lamp);
  }
}

function cabinet(parent, name, x, y, z) {
  const unit = group(parent, name);
  unit.position.set(x, y, z);
  box(unit, graphite, [0, 0.1, 0], [1.16, 0.2, 1.15], steel);
  rounded(unit, 0xc0cacf, [0, 1.19, 0], [1.185, 2.1, 1.13], enamel, 0.016);
  box(unit, graphite, [0, 1.2, 0.574], [1.17, 2.04, 0.032], steel);
  for (const s of sides) {
    const dx = s * 0.287;
    rounded(unit, white, [dx, 1.19, 0.601], [0.557, 2.01, 0.04], enamel, 0.012);
    for (const dy of [0.4, 1.2, 1.98]) box(unit, iron, [s * 0.561, dy, 0.628], [0.023, 0.102, 0.026], steel);
    box(unit, graphite, [dx, 1.73, 0.63], [0.5, 0.57, 0.027], enamel);
    box(unit, 0x849398, [dx, 1.79, 0.653], [0.32, 0.19, 0.04], steel);
    box(unit, 0x234453, [dx, 1.795, 0.679], [0.244, 0.113, 0.028], glass);
    box(unit, 0xc2ded8, [dx, 1.8, 0.695], [0.18, 0.026, 0.008]);
    for (let i = 0; i < 3; i++)
      pipe(
        unit,
        [0x40b27e, 0xb42d18, yellow][i],
        [dx - 0.105 + i * 0.105, 1.555, 0.64],
        [dx - 0.105 + i * 0.105, 1.555, 0.68],
        0.029,
        enamel,
      );
    rounded(unit, graphite, [dx - s * 0.196, 1.07, 0.649], [0.06, 0.312, 0.061], rubber, 0.019);
    for (let j = 0; j < 7; j++) box(unit, iron, [dx, 0.29 + j * 0.039, 0.628], [0.42, 0.022, 0.024], steel);
    for (const t of sides) {
      const eye = new T.TorusGeometry(0.051, 0.014, 8, 18);
      shape(unit, eye, steel, zinc, [s * 0.49, 2.38, t * 0.46], [1, 1, 1]);
      box(unit, iron, [s * 0.49, 2.342, t * 0.46], [0.105, 0.023, 0.075], steel);
    }
    for (let i = 0; i < 8; i++) {
      box(unit, 0x69757a, [s * 0.594, 0.42 + i * 0.043, 0], [0.008, 0.022, 0.67], steel);
    }
    for (const dz of [-0.49, 0.49]) box(unit, 0x939fa4, [s * 0.594, 1.19, dz], [0.007, 2.02, 0.024], steel);
  }
  box(unit, zinc, [0.31, 1.237, 0.627], [0.24, 0.088, 0.008], steel);
  for (let i = 0; i < 3; i++) box(unit, graphite, [0.31, 1.21 + i * 0.024, 0.633], [0.18, 0.01, 0.004]);
  const sign = shape(
    unit,
    new T.CylinderGeometry(0.13, 0.13, 0.013, 3),
    paint,
    yellow,
    [-0.3, 1.19, 0.636],
    [1, 1, 1],
  );
  sign.rotation.x = -Math.PI / 2;
  for (const s of sides)
    beam(unit, black, [-0.3, 1.19 + s * 0.054, 0.644], [-0.3 - s * 0.024, 1.19, 0.644], 0.015, cube, paint);
  box(unit, black, [-0.3, 1.19, 0.644], [0.06, 0.014, 0.014]);
}

function cableRoute() {
  // Ladder rack turns down the wall to the rear of the switchboard.
  for (const edge of sides) {
    const z = -2.84 + edge * 0.21;
    box(hall, zinc, [-2.65, 3.23, z], [3.58, 0.116, 0.045], steel);
    box(hall, zinc, [-3.97, 1.735, z], [0.045, 2.95, 0.116], steel);
  }
  for (let i = 0; i < 17; i++) box(hall, iron, [-4.31 + i * 0.21, 3.21, -2.84], [0.043, 0.037, 0.42], steel);
  for (let i = 0; i < 13; i++) box(hall, iron, [-3.96, 0.42 + i * 0.22, -2.84], [0.044, 0.045, 0.41], steel);
  for (const x of [-4.25, -2.91, -1.23]) {
    box(hall, iron, [x, 3.12, -3], [0.08, 0.104, 0.92], steel);
    beam(hall, zinc, [x, 2.65, -3.49], [x, 3.12, -2.65], 0.058, cube, steel);
  }
  box(hall, graphite, [-1.31, 3.27, -3.46], [0.71, 0.31, 0.11], steel);
  for (let i = 0; i < 5; i++) {
    const z = -2.994 + i * 0.078;
    curve(
      hall,
      [black, orange, black, 0x316891, black][i],
      [
        [-1.12 - i * 0.09, 3.27, -3.48],
        [-1.12 - i * 0.09, 3.27, z - 0.15],
        [-1.24 - i * 0.09, 3.27, z],
        [-3.49, 3.27, z],
        [-3.72, 3.22, z],
        [-3.85, 3.02, z],
        [-3.87, 0.59, z],
        [-3.75, 0.28, z],
        [-3.56, 0.16, z + 0.13],
        [-3.23 + i * 0.1, 0.13, -1.49],
      ],
      0.035,
    );
  }
}

function reel() {
  const drum = group(hall, "CableDrum");
  drum.position.set(3.47, 0.88, 1.67);
  drum.rotation.y = -0.44;
  const wood = 0xffeed9;
  const cheek = new T.CylinderGeometry(0.814, 0.814, 0.078, 72);
  for (const s of sides) {
    shape(drum, cheek, timber, wood, [0, 0, s * 0.526], [1, 1, 1]).rotation.x = Math.PI / 2;
    for (let j = -6; j <= 6; j++) {
      const y = j * 0.124;
      const chord = 2 * Math.sqrt(0.814 ** 2 - y * y);
      box(drum, 0xb7a787, [0, y, s * 0.566], [chord, 0.006, 0.003], timber);
    }
    shape(drum, new T.TorusGeometry(0.798, 0.014, 6, 72), steel, iron, [0, 0, s * 0.566], [1, 1, 1]);
    pipe(drum, iron, [0, 0, s * 0.556], [0, 0, s * 0.581], 0.177);
    pipe(drum, black, [0, 0, s * 0.58], [0, 0, s * 0.59], 0.092);
    for (let j = 0; j < 8; j++) {
      const x = Math.sin((j * Math.PI) / 4) * 0.43,
        y = Math.cos((j * Math.PI) / 4) * 0.43;
      beam(drum, zinc, [x, y, s * 0.56], [x, y, s * 0.61], 0.043, nut, steel);
    }
    box(drum, wood, [s * 0.54, -0.784, 0], [0.23, 0.19, 1.34], timber);
  }
  for (let i = 0; i < 14; i++) {
    shape(
      drum,
      new T.TorusGeometry(0.672, 0.036, 10, 56),
      rubber,
      0x21272a,
      [0, 0, -0.453 + i * 0.07],
      [1, 1, 1],
    );
  }
}

function liftingGear(trolley) {
  // The ropes share their upper pivot. Only their free length changes.
  const ropes = group(trolley, "Ropes");
  ropes.position.y = 6.3;
  const load = group(trolley, "Load");
  load.position.y = 1.42;
  for (const s of sides) {
    for (const t of sides) {
      const x = s * 0.127,
        z = t * 0.087;
      pipe(ropes, graphite, [x, 0, z], [x, -1, z], 0.015);
      pipe(load, 0xb88b41, [s * 0.49, 2.41, t * 0.46], [s * 0.034, 3.37, t * 0.026], 0.025);
    }
    pipe(load, black, [s * 0.126, 3.8, -0.109], [s * 0.126, 3.8, 0.109], 0.118);
    rounded(load, yellow, [0, 3.79, s * 0.12], [0.513, 0.32, 0.052], enamel, 0.025);
    for (let i = -1; i <= 1; i++)
      box(load, black, [i * 0.138, 3.79, s * 0.15], [0.066, 0.29, 0.012]).rotation.z = -0.42;
  }
  pipe(load, iron, [0, 3.58, 0], [0, 3.72, 0], 0.07);
  curve(
    load,
    graphite,
    [
      [0, 3.63, 0],
      [0, 3.55, 0],
      [-0.087, 3.46, 0],
      [-0.067, 3.37, 0],
      [0.029, 3.354, 0],
      [0.109, 3.447, 0],
    ],
    0.04,
    steel,
  );
  cabinet(load, "IncomingSection", 0, 0, 0);
}

function crane() {
  const bridge = group(hall, "Bridge");
  bridge.position.z = 0.83;
  for (const side of sides) {
    const x = side * 4.51;
    rounded(bridge, 0xcf790d, [x, 5.91, 0], [0.41, 0.295, 2.33], enamel, 0.022);
    for (const s of sides) {
      pipe(bridge, graphite, [x - 0.16, 5.847, s * 0.9], [x + 0.16, 5.847, s * 0.9], 0.139);
      box(bridge, black, [x, 5.92, s * 1.194], [0.319, 0.2, 0.08], rubber);
    }
    const z = side * 0.525;
    box(bridge, yellow, [0, 6.105, z], [8.93, 0.596, 0.334], enamel);
    for (const y of [5.82, 6.406]) box(bridge, 0xf1a11b, [0, y, z], [9.06, 0.05, 0.418], enamel);
    box(bridge, zinc, [0, 6.45, z], [8.59, 0.055, 0.086], steel);
    for (let i = -5; i <= 5; i++)
      box(bridge, 0xc68013, [i * 0.766, 6.1, z + side * 0.176], [0.035, 0.535, 0.035], enamel);
    for (const end of sides) {
      for (let i = 0; i < 4; i++)
        box(
          bridge,
          graphite,
          [end * (3.28 + i * 0.243), 6.112, z + side * 0.2],
          [0.11, 0.488, 0.018],
        ).rotation.z = -0.44;
    }
  }
  // Maintenance walkway and handrail along the rear girder.
  box(bridge, iron, [0, 6.27, -0.993], [8.93, 0.063, 0.583], steel);
  for (let i = -6; i <= 6; i++)
    pipe(bridge, yellow, [i * 0.707, 6.29, -1.225], [i * 0.707, 7.16, -1.225], 0.026, enamel);
  for (const y of [6.711, 7.153]) pipe(bridge, yellow, [-4.27, y, -1.225], [4.27, y, -1.225], 0.024, enamel);
  box(bridge, graphite, [0, 6.115, 0.743], [1.63, 0.515, 0.053], enamel);
  const logo = paint.clone();
  logo.name = "Filsi";
  const label = new T.PlaneGeometry(1.31, (1.31 * 57) / 177);
  const uv = label.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  shape(bridge, label, logo, 0xffffff, [0, 6.113, 0.774], [1, 1, 1]);

  const trolley = group(bridge, "Trolley");
  trolley.position.x = 1.77;
  for (const s of sides) {
    for (const t of sides)
      pipe(
        trolley,
        graphite,
        [s * 0.57, 6.593, t * 0.52 - 0.065],
        [s * 0.57, 6.593, t * 0.52 + 0.065],
        0.119,
      );
    box(trolley, iron, [0, 6.683, s * 0.513], [1.56, 0.17, 0.22], steel);
    box(trolley, 0xbf7316, [s * 0.462, 6.802, 0], [0.077, 0.543, 1.106], enamel);
  }
  pipe(trolley, graphite, [-0.413, 6.81, 0], [0.414, 6.81, 0], 0.267);
  for (let i = -9; i <= 9; i++)
    pipe(trolley, zinc, [i * 0.041, 6.81, 0], [i * 0.041 + 0.024, 6.81, 0], 0.275);
  pipe(trolley, iron, [0.48, 6.81, 0], [1.02, 6.81, 0], 0.226);
  for (let i = 0; i < 10; i++)
    pipe(trolley, 0x7f9199, [0.57 + i * 0.042, 6.81, 0], [0.589 + i * 0.042, 6.81, 0], 0.246);
  rounded(trolley, yellow, [-0.741, 6.82, 0.12], [0.461, 0.495, 0.625], enamel, 0.04);
  for (const z of [-0.25, 0.25]) box(trolley, iron, [0, 6.51, z], [0.19, 0.54, 0.046], steel);
  pipe(trolley, graphite, [0, 6.295, -0.24], [0, 6.295, 0.24], 0.18);
  liftingGear(trolley);
}

foundation();
building();
cabinet(hall, "SectionOne", -3, 0.3, -0.78);
cabinet(hall, "SectionTwo", -1.8, 0.3, -0.78);
cableRoute();
reel();
crane();
await exportModel("construction.glb");
