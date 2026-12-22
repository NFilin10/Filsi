// Run with node scripts/build-substation.mjs. Illustrative outdoor transformer bay.
import * as T from "three";
import {
  scene,
  sides,
  rod,
  nut,
  rock,
  paint,
  steel,
  glass,
  concrete,
  rubber,
  soilMat,
  zinc,
  iron,
  dark,
  silver,
  black,
  random,
  group,
  shape,
  box,
  rounded,
  beam,
  warning,
  exportModel,
} from "./model/assembly.mjs";

const enamel = paint.clone();
enamel.name = "Enamel";
const gravel = paint.clone();
gravel.name = "Ballast";
enamel.metalness = 0.16;
enamel.roughness = 0.62;
const copper = steel.clone();
copper.name = "Copper";
copper.metalness = 0.66;
const tank = 0x839794,
  pale = 0xb0bcb8,
  slate = 0x425453,
  brass = 0x92633e;
const phases = [-1, 0, 1];
const pipe = (parent, color, a, b, r, material = steel) => beam(parent, color, a, b, r, rod, material);
function bend(parent, color, points, r, material = steel) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  shape(parent, new T.TubeGeometry(curve, 24, r, 8), material, color, [0, 0, 0], [1, 1, 1]);
}
function ring(parent, color, center, r, wire, material = steel) {
  return shape(parent, new T.TorusGeometry(r, wire, 6, 36), material, color, center, [1, 1, 1]);
}
function bolt(parent, x, y, z) {
  shape(parent, nut, steel, silver, [x, y, z], [0.042, 0.054, 0.042]);
}
function placard(parent, x, y, z) {
  const plate = group(parent, "Warning sign");
  plate.position.set(x, y, z);
  plate.rotation.y = -Math.PI / 2;
  warning(plate, 0, 0, 0);
}

// Ballast, concrete bund and cable duct beside the transformer.
const bed = group(scene, "Cable foundation", [0, -0.8, 0], 0.46, 0.92);
box(bed, 0x888481, [0, -0.55, 0], [13.93, 0.35, 9.94], soilMat);
box(bed, 0x64635e, [0, -0.35, 0], [13.94, 0.09, 9.94], concrete);
box(bed, 0xd4d3cf, [0, -0.19, -0.46], [13.91, 0.26, 9.0], gravel);
rounded(bed, 0x767675, [0, -0.19, 4.885], [13.82, 0.26, 0.13], concrete);
for (const x of sides) box(bed, iron, [x * 6.72, -0.19, 4.43], [0.225, 0.26, 0.83], steel);
for (let i = 0; i < 4650; i++) {
  const x = random() * 13.56 - 6.78,
    z = random() * 9.58 - 4.79;
  if ((x > -4.55 && x < 2.9 && z > -2.22 && z < 3.96) || Math.abs(z - 4.43) < 0.41) continue;
  const r = 0.017 + 0.055 * random();
  const color = [0x69696a, 0x737572, 0x525458, 0x474846, 0x81847f][i % 5];
  shape(bed, rock, paint, color, [x, -0.06, z], [r, r * 0.68, r * 0.75]).rotation.y = i;
}
const covers = group(scene, "Cable trench lids", [0, 0.7, 0.76], 0.23, 0.86);
for (let i = 0; i < 12; i++) {
  const x = 1.1 * (i - 5.5);
  rounded(covers, 0x918e87, [x, 0.04, 4.43], [1.08, 0.2, 0.77], concrete);
  for (const sign of sides) box(covers, dark, [x + sign * 0.36, 0.142, 4.43], [0.06, 0.01, 0.14]);
}
for (const phase of phases)
  pipe(
    group(scene, "Feeder cable", [0, -0.19, 0.23 * phase], 0.38, 0.94),
    0xaa461e,
    [-6.58, -0.18, 4.43 + 0.22 * phase],
    [6.58, -0.18, 4.43 + 0.22 * phase],
    0.095,
    rubber,
  );

const unit = group(scene, "Power transformer");
unit.position.set(-0.85, 0, 0.68);
rounded(unit, 0x95948c, [0, 0.09, 0.19], [7.38, 0.3, 6.06], concrete, 0.05);
box(unit, 0x81817c, [0, 0.25, 0.19], [7.08, 0.05, 5.75], gravel);
// Shallow galvanised drainage grates between the rails.
for (let j = 0; j < 4; j++) {
  const x = (j - 1.5) * 1.69;
  for (let i = -16; i <= 16; i++)
    box(unit, 0x616969, [x + i * 0.049, 0.293, 0.19], [0.012, 0.042, 5.5], steel);
  for (let i = -5; i <= 5; i++) box(unit, 0x555d5d, [x, 0.286, 0.19 + i * 0.54], [1.65, 0.048, 0.02], steel);
}
for (const s of sides) {
  box(unit, 0x96948b, [s * 3.59, 0.31, 0.19], [0.18, 0.24, 6.04], concrete);
  box(unit, 0x96948b, [0, 0.31, 0.19 + s * 2.94], [7.2, 0.24, 0.18], concrete);
  for (const z of [-1.4, 1.4]) {
    box(unit, slate, [s * 1.94, 0.66, z], [0.62, 0.39, 0.45], enamel);
    box(unit, iron, [s * 1.94, 0.68, z + 0.24], [0.39, 0.24, 0.048], steel);
    for (const dir of sides)
      pipe(
        unit,
        dark,
        [s * 1.94 + dir * 0.125, 0.67, z + 0.25],
        [s * 1.94 + dir * 0.125, 0.67, z + 0.301],
        0.035,
      );
  }
  for (const y of [0.31, 0.45]) box(unit, iron, [s * 1.94, y, 0.19], [0.24, 0.043, 5.62], steel);
  box(unit, dark, [s * 1.94, 0.38, 0.19], [0.08, 0.14, 5.62], steel);
  box(unit, slate, [s * 1.94, 0.831, 0], [0.47, 0.177, 2.88], enamel);
  for (const z of sides) {
    pipe(unit, dark, [s * 1.94 - 0.16, 0.64, z * 0.88], [s * 1.94 + 0.16, 0.64, z * 0.88], 0.18);
    box(unit, slate, [s * 1.94, 0.86, z * 0.88], [0.5, 0.22, 0.46], enamel);
  }
}
rounded(unit, slate, [0, 1, 0], [5.98, 0.2, 3.04], enamel);

// A three-limb magnetic core with separate banks of copper windings.
const core = group(unit, "Active part", [0, 0.68, 0], 0.36, 0.97);
for (const y of [1.32, 4.29]) {
  box(core, dark, [0, y, 0], [4.92, 0.36, 0.78], steel);
  for (const s of sides) {
    box(core, iron, [0, y, s * 0.429], [4.96, 0.28, 0.075], steel);
    for (let i = -5; i <= 5; i++)
      shape(core, nut, steel, silver, [i * 0.44, y, s * 0.49], [0.055, 0.046, 0.055]).rotation.x =
        Math.PI / 2;
  }
}
for (const phase of phases) {
  const x = phase * 1.65;
  const coil = group(core, "Copper windings", [phase * 0.26, 0, 0], 0.55, 1);
  box(coil, dark, [x, 2.77, 0], [0.74, 2.8, 0.74], steel);
  pipe(coil, 0x814828, [x, 1.51, 0], [x, 4.1, 0], 0.665, copper);
  for (let i = 0; i < 32; i++) {
    const y = 1.58 + i * 0.079;
    shape(
      coil,
      new T.CylinderGeometry(0.706, 0.706, 0.068, 32),
      copper,
      i % 4 === 0 ? 0x914726 : 0xc07746,
      [x, y, 0],
      [1, 1, 1],
    );
  }
  for (const y of [1.53, 2.79, 4.06])
    pipe(coil, 0xb29a73, [x, y - 0.046, 0], [x, y + 0.046, 0], 0.738, paint);
  for (const s of sides) box(coil, 0xb98955, [x + s * 0.49, 2.8, 0.53], [0.054, 2.58, 0.054]);
}

// Two pressed plate packs share a pair of flanged oil headers.
function radiator(parent, center) {
  for (const height of [1.49, 4.2]) {
    pipe(parent, tank, [center - 1.21, height, 1.97], [center + 1.21, height, 1.97], 0.087, enamel);
    for (const direction of sides) {
      const x = center + direction * 0.9;
      pipe(parent, tank, [x, height, 1.36], [x, height, 1.98], 0.078, enamel);
      for (const depth of [1.54, 1.58]) {
        pipe(parent, iron, [x, height, depth], [x, height, depth + 0.024], 0.123);
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          pipe(
            parent,
            dark,
            [x + 0.101 * Math.cos(a), height + 0.101 * Math.sin(a), depth - 0.012],
            [x + 0.101 * Math.cos(a), height + 0.101 * Math.sin(a), depth + 0.044],
            0.013,
          );
        }
      }
    }
  }
  const count = 15;
  for (const sign of sides) {
    const mid = center + sign * 0.609;
    for (let i = 0; i < count; i++) {
      const x = mid + (i - 7) * 0.073;
      const finish = [0x778784, 0x84948e, 0x7d8c88, 0x7f908c][i % 4];
      box(parent, finish, [x, 2.85, 1.99], [0.021, 2.47, 0.74], enamel);
      box(parent, 0x98a49e, [x, 2.85, 2.365], [0.024, 2.38, 0.023], enamel);
      for (const edge of sides) {
        box(parent, finish, [x, 2.85 + edge * 1.275, 1.98], [0.021, 0.17, 0.45], enamel);
      }
    }
    for (const y of [1.76, 3.98]) {
      box(parent, 0x767f77, [mid, y, 2.389], [1.105, 0.04, 0.034], enamel);
      for (const end of sides)
        pipe(parent, iron, [mid + end * 0.515, y, 2.405], [mid + end * 0.515, y, 2.43], 0.021);
    }
  }
}

function gauge(parent, x, y, z, r) {
  pipe(parent, slate, [x, y, z], [x, y, z + 0.052], r);
  pipe(parent, 0xbcbeb0, [x, y, z + 0.052], [x, y, z + 0.062], r * 0.84, paint);
  ring(parent, iron, [x, y, z + 0.063], r * 0.9, 0.008);
  for (let n = 0; n < 11; n++) {
    const a = 3.94 - n * 0.47;
    const dx = Math.cos(a) * r,
      dy = Math.sin(a) * r;
    pipe(
      parent,
      dark,
      [x + dx * 0.6, y + dy * 0.6, z + 0.065],
      [x + dx * 0.79, y + dy * 0.79, z + 0.065],
      r * 0.026,
    );
  }
  pipe(parent, black, [x, y, z + 0.068], [x + r * 0.34, y + r * 0.49, z + 0.068], 0.008, paint);
}
const rear = group(unit, "Rear tank wall", [0, 0, -1.02], 0.3, 0.85);
box(rear, tank, [0, 2.875, -1.34], [5.76, 3.55, 0.14], enamel);
for (const s of sides) {
  const panel = group(unit, "Tank side", [s * 3.15, 0, 0], 0.19, 0.84);
  rounded(panel, tank, [s * 1.44, 2.875, 1.34], [2.88, 3.55, 0.14], enamel);
  rounded(panel, tank, [s * 2.814, 2.875, 0], [0.14, 3.55, 2.58], enamel);
  for (let i = -2; i <= 2; i++) box(panel, pale, [s * 2.93, 2.875, i * 0.54], [0.16, 3.55, 0.084], enamel);
  for (const y of [1.21, 4.53]) box(panel, slate, [s * 3, y, 0], [0.125, 0.11, 2.8], enamel);
  // Oil valves, service pipe and nameplate on the front tank seam.
  const px = s * 0.13;
  pipe(panel, iron, [px, 1.14, 1.49], [px, 4.44, 1.49], 0.036);
  for (const y of [1.32, 2.67, 4.25]) {
    pipe(panel, zinc, [px, y, 1.39], [px, y, 1.54], 0.053);
    bolt(panel, px, y + 0.068, 1.49);
  }
  pipe(panel, brass, [px, 1.6, 1.49], [px, 1.6, 1.76], 0.067, copper);
  ring(panel, 0xa5442c, [px, 1.6, 1.78], 0.103, 0.019, paint);
  if (s > 0) {
    box(panel, dark, [0.35, 3.8, 1.436], [0.46, 0.31, 0.05], steel);
    for (let i = 0; i < 5; i++) box(panel, zinc, [0.36, 3.7 + 0.047 * i, 1.47], [0.31, 0.016, 0.017], steel);
  }
  const cooler = group(panel, "Cooling bank", [s * 0.15, 0, 0.84], 0.06, 0.53);
  radiator(cooler, s * 1.46);
  for (const y of [1.13, 4.54]) {
    box(panel, slate, [s * 1.44, y, 1.45], [2.84, 0.086, 0.084], enamel);
    for (let j = 1; j <= 12; j++)
      pipe(panel, iron, [s * j * 0.219, y, 1.49], [s * j * 0.219, y, 1.52], 0.022);
  }
  // Instrument leads, clamps, conduit and grounding strap.
  for (let j = 0; j < 4; j++) {
    const z = -0.43 + j * 0.225;
    bend(
      panel,
      0x343737,
      [
        [s * 3.13, 2.18, z],
        [s * 3.13, 1.67, z],
        [s * 3.08, 1.17, z - 0.11],
        [s * 2.85, 0.99, z - 0.23],
      ],
      0.021,
      rubber,
    );
    pipe(panel, iron, [s * 3.13, 2.02, z], [s * 3.13, 2.16, z], 0.05);
  }
  for (const y of [1.34, 1.88]) box(panel, iron, [s * 3.155, y, -0.15], [0.026, 0.061, 0.9], steel);
  bend(
    panel,
    0x77583e,
    [
      [s * 2.84, 1.06, 1.34],
      [s * 2.85, 0.89, 1.47],
      [s * 2.51, 0.79, 1.46],
      [s * 1.98, 0.86, 1.4],
    ],
    0.022,
    copper,
  );
  for (const y of [1.45, 4.07]) {
    pipe(panel, zinc, [s * 3.14, y, -1.02], [s * 3.14, y, 1.29], 0.026);
    pipe(panel, zinc, [s * 2.87, y, 1.29], [s * 3.14, y, 1.29], 0.026);
  }
  pipe(panel, zinc, [s * 3.14, 1.45, 1.29], [s * 3.14, 4.07, 1.29], 0.026);
  rounded(panel, pale, [s * 3.13, 2.81, 0.06], [0.44, 1.36, 1.23], enamel, 0.04);
  box(panel, dark, [s * 3.367, 2.81, 0.06], [0.032, 1.27, 1.13]);
  box(panel, iron, [s * 3.398, 2.81, 0.06], [0.046, 1.23, 1.09], steel);
  const decal = group(panel, "Electrical hazard");
  decal.position.set(s * 3.43, 2.95, 0.06);
  decal.rotation.y = s > 0 ? 0 : Math.PI;
  decal.scale.setScalar(0.59);
  warning(decal, 0, 0, 0);
  for (const y of [2.4, 3.2]) box(panel, iron, [s * 3.44, y, 0.55], [0.05, 0.128, 0.045], steel);
  box(panel, dark, [s * 3.45, 2.76, -0.38], [0.036, 0.19, 0.04], steel);
  for (let j = 0; j < 4; j++) box(panel, slate, [s * 3.43, 2.31 + j * 0.052, 0.06], [0.024, 0.019, 0.61]);
}

// Oil conservator, connecting pipe and level indicator.
const lid = group(unit, "Transformer cover", [0, 2.44, 0], 0.08, 0.72);
rounded(lid, slate, [0, 4.676, 0], [6, 0.097, 3.04], enamel);
rounded(lid, pale, [0, 4.78, 0], [6.02, 0.12, 3.06], enamel);
for (const s of sides) {
  for (let i = -9; i <= 9; i++) bolt(lid, i * 0.314, 4.865, s * 1.445);
  for (let i = -4; i <= 4; i++) bolt(lid, s * 2.9, 4.865, i * 0.29);
}
const vessel = group(lid, "Oil conservator", [-1.21, 0.32, 0], 0.34, 0.9);
for (const z of sides) {
  box(vessel, tank, [-2.68, 5.25, z * 0.91], [0.17, 0.92, 0.16], enamel);
  box(vessel, tank, [-3.04, 5.68, z * 0.91], [0.91, 0.145, 0.16], enamel);
  ring(vessel, iron, [-3.2, 6.17, z * 0.91], 0.516, 0.035);
  pipe(vessel, pale, [-3.2, 6.17, z * 1.42], [-3.2, 6.17, z * 1.495], 0.537, enamel);
}
pipe(vessel, tank, [-3.2, 6.17, -1.46], [-3.2, 6.17, 1.46], 0.507, enamel);
gauge(vessel, -3.2, 6.17, 1.49, 0.182);
for (let j = 0; j < 16; j++) {
  const a = (j * Math.PI) / 8;
  pipe(
    vessel,
    iron,
    [-3.2 + 0.49 * Math.cos(a), 6.17 + 0.49 * Math.sin(a), 1.497],
    [-3.2 + 0.49 * Math.cos(a), 6.17 + 0.49 * Math.sin(a), 1.526],
    0.021,
  );
}
pipe(vessel, tank, [-3.2, 6.68, -0.58], [-3.2, 6.84, -0.58], 0.083, enamel);
pipe(vessel, slate, [-3.2, 6.84, -0.58], [-3.2, 6.88, -0.58], 0.115);
bend(
  vessel,
  iron,
  [
    [-3.2, 6.02, 1.5],
    [-3.23, 5.87, 1.62],
    [-3.63, 5.77, 1.6],
    [-3.72, 5.31, 1.6],
    [-3.72, 3.56, 1.6],
  ],
  0.028,
);
pipe(vessel, 0x85683a, [-3.72, 3.04, 1.6], [-3.72, 3.57, 1.6], 0.085, glass);
for (const y of [3.04, 3.55]) pipe(vessel, iron, [-3.72, y, 1.6], [-3.72, y + 0.065, 1.6], 0.108);
bend(
  vessel,
  tank,
  [
    [-3.2, 5.8, 1.23],
    [-3.19, 5.21, 1.23],
    [-2.97, 5.07, 1.23],
    [-2.3, 5.07, 1.23],
    [-2.2, 4.8, 1.23],
  ],
  0.075,
  enamel,
);
pipe(vessel, iron, [-2.95, 5.07, 1.23], [-2.63, 5.07, 1.23], 0.135);

// Revolved porcelain bushings with cast flanges, phase rings and terminals.
const phaseColors = [0xc49432, 0x466763, 0x874238];
function bushing(parent, x, y, z, height, count, color, scale = 1) {
  const part = group(parent, "Porcelain bushing");
  part.position.set(x, y, z);
  part.scale.set(scale, 1, scale);
  const glaze = 0x291e1a;
  pipe(part, iron, [0, 0, 0], [0, 0.12, 0], 0.31);
  for (let i = 0; i < 8; i++)
    bolt(part, 0.258 * Math.cos((i * Math.PI) / 4), 0.135, 0.258 * Math.sin((i * Math.PI) / 4));
  pipe(part, tank, [0, 0.1, 0], [0, 0.35, 0], 0.218, enamel);
  pipe(part, glaze, [0, 0.35, 0], [0, height - 0.24, 0], 0.126, glass);
  const profile = [[0.125, 0.34]];
  const pitch = (height - 0.63) / count;
  for (let i = 0; i < count; i++) {
    const h = 0.36 + pitch * i;
    profile.push(
      [0.126, h],
      [0.25 - i * 0.002, h + 0.012],
      [0.253 - i * 0.002, h + 0.038],
      [0.141, h + pitch * 0.78],
    );
  }
  profile.push([0.125, height - 0.25]);
  shape(
    part,
    new T.LatheGeometry(
      profile.map((p) => new T.Vector2(...p)),
      20,
    ),
    glass,
    glaze,
    [0, 0, 0],
    [1, 1, 1],
  );
  pipe(part, zinc, [0, height - 0.27, 0], [0, height - 0.08, 0], 0.161);
  pipe(part, color, [0, height - 0.22, 0], [0, height - 0.153, 0], 0.165, paint);
  box(part, iron, [0, height - 0.03, 0], [0.118, 0.16, 0.17], steel);
  for (const s of sides) {
    box(part, zinc, [s * 0.069, height + 0.028, 0], [0.034, 0.095, 0.15], steel);
    pipe(part, dark, [s * 0.08, height + 0.04, -0.04], [s * 0.105, height + 0.04, -0.04], 0.019);
  }
  pipe(part, silver, [-0.115, height, 0], [0.115, height, 0], 0.036);
}
for (const phase of phases) {
  const high = group(lid, "High side terminal", [phase * 0.32, 0.8, 0], 0.19, 0.88);
  const low = group(lid, "Low side terminal", [phase * 0.16, 0.47, 0.29], 0.3, 0.96);
  bushing(high, phase * 1.75, 4.85, -0.65, 2.65, 14, phaseColors[phase + 1]);
  bushing(low, phase * 1.23, 4.85, 0.85, 1.54, 8, phaseColors[phase + 1], 0.79);
  bend(
    low,
    black,
    [
      [phase * 1.23, 6.39, 0.85],
      [phase * 1.23 + 0.32, 6.48, 0.9],
      [phase * 1.23 + 0.45, 6.15, 0.84],
      [phase * 1.23 + 0.45, 4.88, 0.84],
    ],
    0.046,
    rubber,
  );
  pipe(low, iron, [phase * 1.23 + 0.45, 4.84, 0.84], [phase * 1.23 + 0.45, 5.12, 0.84], 0.085);
}

// Lattice gantry and three flexible connections to the incoming line.
const portal = group(scene, "Line gantry", [0, 3.73, -1.78], 0, 0.67);
for (const s of sides) {
  const x = s * 5.25,
    z = -3.48;
  rounded(portal, 0x96948b, [x, 0.28, z], [1.08, 0.68, 1.08], concrete);
  box(portal, iron, [x, 0.66, z], [0.92, 0.09, 0.92], steel);
  for (const a of sides)
    for (const b of sides) {
      const dx = x + a * 0.307,
        dz = z + b * 0.307;
      bolt(portal, dx, 0.73, dz);
      for (let j = 1; j < 10; j++) {
        const h = j + 0.72;
        box(portal, iron, [dx, h, dz], [0.102, 0.184, 0.102], steel);
        pipe(portal, zinc, [dx, h, dz + 0.05], [dx, h, dz + 0.075], 0.026);
      }
      beam(portal, zinc, [dx, 0.7, dz], [dx, 9.79, dz], 0.069);
      for (let i = 0; i < 9; i++) {
        const y = 0.72 + i;
        const next = [x - b * 0.307, y, z + a * 0.307];
        beam(portal, iron, [dx, y, dz], next, 0.041);
        beam(portal, zinc, [dx, y, dz], [next[0], y + 1, next[2]], 0.038);
        beam(portal, iron, [dx, y + 1, dz], next, 0.035);
      }
    }
  box(portal, iron, [x, 9.82, z], [0.75, 0.12, 0.75], steel);
  pipe(portal, zinc, [x, 9.88, z], [x, 10.75, z], 0.038);
}
for (const s of sides) {
  const z = -3.48 + s * 0.28;
  for (const y of [8.62, 9.26]) beam(portal, zinc, [-5.25, y, z], [5.25, y, z], 0.074);
  for (let i = 0; i < 18; i++) {
    const x = -5.25 + (i * 10.5) / 18;
    beam(portal, iron, [x, i % 2 ? 8.62 : 9.26, z], [x + 10.5 / 18, i % 2 ? 9.26 : 8.62, z], 0.046);
    beam(portal, iron, [x, 8.62, z], [x, 8.62, -3.48 - s * 0.28], 0.059);
  }
}
for (const phase of phases) {
  const x = phase * 2.75 - 0.55;
  const terminal = phase * 1.75 - 0.85;
  const line = group(scene, "Flexible jumper", [phase * 0.24, 3.56, -0.32], 0, 0.67);
  bend(
    line,
    zinc,
    [
      [terminal, 7.5, 0.03],
      [terminal, 7.83, -0.12],
      [x, 7.99, -1.74],
      [x, 7.86, -3.48],
      [x, 7.53, -6.12],
    ],
    0.024,
  );
  for (const z of [-3.6, -3.39]) {
    pipe(portal, zinc, [x - 0.09, 7.86, z], [x + 0.09, 7.86, z], 0.039);
    box(portal, iron, [x, 7.84, z], [0.09, 0.12, 0.052], steel);
  }
  pipe(portal, iron, [x, 7.86, -3.48], [x, 8.66, -3.48], 0.068);
  for (let i = 0; i < 5; i++)
    pipe(portal, 0x46605d, [x, 8 + i * 0.118, -3.48], [x, 8.054 + i * 0.118, -3.48], 0.169, glass);
  box(portal, slate, [x, 7.86, -3.48], [0.2, 0.16, 0.29], steel);
}

// A return beam carries the three take-offs over the disconnector bank.
// Keep this bay independent of the tank during the exploded view.
const returnBeam = group(scene, "Bus support", [2.61, 2.38, -0.2], 0.01, 0.67);
const postX = 6.44,
  postZ = 2.86;
rounded(returnBeam, 0x96948b, [postX, 0.2, postZ], [0.86, 0.52, 0.86], concrete);
box(returnBeam, iron, [postX, 0.51, postZ], [0.63, 0.1, 0.63], steel);
for (const s of sides) {
  box(returnBeam, zinc, [postX + s * 0.135, 3.98, postZ], [0.028, 6.91, 0.295], steel);
  for (const d of sides) bolt(returnBeam, postX + s * 0.22, 0.59, postZ + d * 0.22);
  for (const y of [6.8, 7.29])
    beam(returnBeam, zinc, [postX + s * 0.16, y, postZ], [postX + s * 0.16, y, -3.48], 0.062);
  for (let i = 0; i < 13; i++) {
    const z = postZ - (i * (postZ + 3.48)) / 13;
    beam(
      returnBeam,
      iron,
      [postX + s * 0.16, i % 2 ? 7.29 : 6.8, z],
      [postX + s * 0.16, i % 2 ? 6.8 : 7.29, z - (postZ + 3.48) / 13],
      0.043,
    );
    beam(returnBeam, iron, [postX - 0.16, 6.8, z], [postX + 0.16, 6.8, z], 0.042);
  }
  beam(returnBeam, iron, [postX, 6.8, -3.48 + s * 0.16], [5.25, 6.8, -3.48 + s * 0.16], 0.084);
  beam(returnBeam, iron, [postX, 6.8, -3.48 + s * 0.16], [5.25, 5.91, -3.48 + s * 0.16], 0.08);
}
box(returnBeam, iron, [postX, 3.98, postZ], [0.27, 6.91, 0.028], steel);
beam(returnBeam, zinc, [postX, 5.94, postZ], [postX, 6.8, postZ - 1.04], 0.095);
for (const phase of phases) {
  const z = phase * 1.61;
  pipe(returnBeam, iron, [postX, 6.84, z], [postX, 6.09, z], 0.054);
  for (let i = 0; i < 5; i++)
    pipe(returnBeam, 0x4c6761, [postX, 6.21 + i * 0.108, z], [postX, 6.27 + i * 0.108, z], 0.142, glass);
  box(returnBeam, iron, [postX, 6.09, z], [0.164, 0.167, 0.164], steel);
  bend(
    returnBeam,
    iron,
    [
      [4.4, 4.46, z],
      [4.4, 5.12, z],
      [4.71, 5.87, z],
      [5.52, 6.12, z],
      [postX, 6.09, z],
      [7.54, 5.89, z],
    ],
    0.022,
  );
}
// Outdoor switchgear on a common support, with a drive cabinet.
const bay = group(scene, "Switchgear bay", [2.42, 0, -0.52], 0.02, 0.61);
for (const z of [-1.6, 1.6]) {
  rounded(bay, 0x9d9b93, [4.88, 0.24, z], [1.52, 0.62, 1.19], concrete);
  for (const s of sides) {
    box(bay, iron, [4.88 + s * 0.49, 1.44, z], [0.124, 1.82, 0.124], steel);
    box(bay, zinc, [4.88 + s * 0.49, 0.585, z], [0.36, 0.1, 0.38], steel);
    beam(bay, zinc, [4.88 + s * 0.49, 0.72, z], [4.88 - s * 0.49, 2.15, z], 0.074);
  }
}
for (const s of sides) box(bay, iron, [4.88 + s * 0.49, 2.34, 0], [0.15, 0.21, 4.66], steel);
for (const phase of phases) {
  const z = phase * 1.61;
  box(bay, zinc, [4.88, 2.49, z], [1.44, 0.14, 0.87], steel);
  pipe(bay, iron, [5.37, 2.37, z], [5.95, 2.37, z], 0.05);
  pipe(bay, dark, [5.95, 2.37, z], [5.95, 2.56, z], 0.085, rubber);

  const switchUnit = group(bay, "Disconnect switch", [0.35, 0.96, phase * 0.24], 0.31, 0.91);
  for (const s of sides)
    bushing(switchUnit, 4.88 + s * 0.48, 2.56, z, 1.89, 10, phaseColors[phase + 1], 0.72);
  for (const d of sides) {
    box(switchUnit, iron, [4.88, 4.48, z + d * 0.076], [1.17, 0.064, 0.036], steel);
    box(switchUnit, brass, [4.88 + d * 0.49, 4.46, z], [0.18, 0.142, 0.192], copper);
    pipe(switchUnit, iron, [4.88 + d * 0.49, 4.46, z - 0.13], [4.88 + d * 0.49, 4.46, z + 0.13], 0.036);
  }
  pipe(bay, iron, [4.44, 2.46, z], [4.44, 1.94, z], 0.056);
  pipe(bay, slate, [4.44, 1.94, z], [4.91, 1.94, z], 0.04);
  for (let k = 0; k < 4; k++) box(bay, iron, [4.89, 2.46, z - 0.29 + k * 0.19], [1.42, 0.062, 0.047], steel);

  bend(
    switchUnit,
    dark,
    [
      [5.36, 4.46, z],
      [5.82, 4.44, z],
      [5.95, 3.92, z],
      [5.95, 2.56, z],
    ],
    0.045,
    rubber,
  );
}
rounded(bay, slate, [4.88, 1.39, 1.96], [1.03, 1.32, 0.56], enamel);
rounded(bay, iron, [4.88, 1.39, 2.268], [0.976, 1.25, 0.065], steel);
const badge = group(bay, "Cabinet warning");
badge.position.set(4.88, 1.63, 2.32);
badge.scale.setScalar(0.51);
placard(badge, 0, 0, 0);
for (const x of [4.5, 5.26]) box(bay, slate, [x, 1.38, 2.305], [0.02, 1.16, 0.025], steel);
box(bay, iron, [4.88, 2.09, 1.96], [1.16, 0.048, 0.79], steel);
for (let i = 0; i < 4; i++) box(bay, dark, [4.88, 1 + i * 0.054, 2.304], [0.57, 0.026, 0.014]);
for (const s of sides)
  pipe(bay, black, [4.88 + s * 0.23, 0.76, 1.98], [4.88 + s * 0.23, 0.04, 1.98], 0.049, rubber);

pipe(bay, iron, [4.91, 1.94, -1.7], [4.91, 1.94, 1.94], 0.036);
await exportModel("substation-v2.glb");
