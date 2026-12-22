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
enamel.name = "Zinc";
enamel.metalness = 0.29;
enamel.roughness = 0.38;
const copper = steel.clone();
copper.name = "Copper";
copper.metalness = 0.66;
const blue = 0x648992,
  pale = 0x9bb7bc,
  slate = 0x384e57,
  brass = 0xbf7945;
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
rounded(bed, dark, [0, -0.6, 0], [14, 0.25, 10], steel, 0.065);
rounded(bed, 0x928e84, [0, -0.396, 0], [13.93, 0.176, 9.94], concrete, 0.04);
rounded(bed, 0x716e67, [0, -0.19, -0.46], [13.82, 0.26, 8.94], concrete);
rounded(bed, 0x928e84, [0, -0.19, 4.885], [13.82, 0.26, 0.13], concrete);
for (const x of sides) box(bed, iron, [x * 6.72, -0.19, 4.43], [0.225, 0.26, 0.83], steel);
for (let i = 0; i < 4650; i++) {
  const x = random() * 13.56 - 6.78,
    z = random() * 9.58 - 4.79;
  if ((x > -4.55 && x < 2.9 && z > -2.22 && z < 3.96) || Math.abs(z - 4.43) < 0.41) continue;
  const r = 0.038 + 0.097 * random();
  const color = [0x726f66, 0x85847e, 0x565754, 0x4c4947, 0x8e8d86][i % 5];
  shape(bed, rock, paint, color, [x, -0.06, z], [r, r * 0.68, r * 0.75]).rotation.y = i;
}
const covers = group(scene, "Cable trench lids", [0, 0.7, 0.76], 0.23, 0.86);
for (let i = 0; i < 12; i++) {
  const x = 1.1 * (i - 5.5);
  rounded(covers, 0xb6b4ae, [x, 0.04, 4.43], [1.08, 0.2, 0.77], concrete);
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
rounded(unit, 0xada99f, [0, 0.09, 0.19], [7.38, 0.3, 6.06], concrete, 0.05);
box(unit, 0x585956, [0, 0.25, 0.19], [7.08, 0.05, 5.75], concrete);
for (const s of sides) {
  box(unit, 0xbdb9b2, [s * 3.59, 0.31, 0.19], [0.18, 0.24, 6.04], concrete);
  box(unit, 0xbdb9b2, [0, 0.31, 0.19 + s * 2.94], [7.2, 0.24, 0.18], concrete);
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
      i % 4 === 0 ? 0xc57138 : 0xe69750,
      [x, y, 0],
      [1, 1, 1],
    );
  }
  for (const y of [1.53, 2.79, 4.06])
    pipe(coil, 0xe2be87, [x, y - 0.046, 0], [x, y + 0.046, 0], 0.738, paint);
  for (const s of sides) box(coil, 0xb98955, [x + s * 0.49, 2.8, 0.53], [0.054, 2.58, 0.054]);
}

function fan(parent, x, y, z) {
  const rotor = group(parent, "Fan and protective grille");
  rotor.position.set(x, y, z);
  pipe(rotor, black, [0, 0, -0.11], [0, 0, 0.01], 0.47);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const blade = box(
      rotor,
      iron,
      [0.265 * Math.cos(a), 0.265 * Math.sin(a), 0.06],
      [0.35, 0.107, 0.04],
      steel,
    );
    blade.rotation.set(0.3, 0, a + 0.26, "ZXY");
  }
  pipe(rotor, slate, [0, 0, 0], [0, 0, 0.16], 0.127);
  for (let i = 0; i < 6; i++) ring(rotor, zinc, [0, 0, 0.18], 0.157 + i * 0.063, 0.011);
  ring(rotor, pale, [0, 0, 0.1], 0.499, 0.045, enamel);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 4;
    pipe(
      rotor,
      iron,
      [-0.5 * Math.cos(a), -0.5 * Math.sin(a), 0.175],
      [0.5 * Math.cos(a), 0.5 * Math.sin(a), 0.175],
      0.011,
    );
  }
}
const rear = group(unit, "Rear tank wall", [0, 0, -1.02], 0.3, 0.85);
box(rear, blue, [0, 2.875, -1.34], [5.76, 3.55, 0.14], enamel);
for (const s of sides) {
  const panel = group(unit, "Tank side", [s * 3.15, 0, 0], 0.19, 0.84);
  rounded(panel, blue, [s * 1.44, 2.875, 1.34], [2.88, 3.55, 0.14], enamel);
  rounded(panel, blue, [s * 2.814, 2.875, 0], [0.14, 3.55, 2.58], enamel);
  for (let i = -2; i <= 2; i++) box(panel, pale, [s * 2.93, 2.875, i * 0.54], [0.16, 3.55, 0.084], enamel);
  for (const y of [1.21, 4.53]) box(panel, slate, [s * 3, y, 0], [0.125, 0.11, 2.8], enamel);
  // Oil valves, service pipe and nameplate on the front tank seam.
  const px = s * 0.197;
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
  const center = s * 1.46;
  for (const y of [1.53, 4.19]) {
    pipe(cooler, pale, [center - 1.22, y, 1.94], [center + 1.22, y, 1.94], 0.116, enamel);
    for (const dir of sides) {
      const x = center + dir * 0.92;
      pipe(cooler, blue, [x, y, 1.37], [x, y, 1.95], 0.105, enamel);
      pipe(cooler, iron, [x, y, 1.54], [x, y, 1.63], 0.158);
    }
  }
  for (let i = -8; i <= 8; i++) {
    const x = center + i * 0.135;
    box(cooler, i % 2 ? blue : pale, [x, 2.86, 1.97], [0.058, 2.58, 0.68], enamel);
    box(cooler, pale, [x, 2.86, 2.315], [0.065, 2.54, 0.034], enamel);
  }
  for (const y of [1.88, 2.99]) box(cooler, slate, [center, y, 2.37], [2.32, 0.074, 0.073], enamel);
  for (const d of sides) fan(cooler, center + d * 0.57, 2.43, 2.47);
  for (const y of [1.45, 4.07]) {
    pipe(panel, zinc, [s * 3.14, y, -1.02], [s * 3.14, y, 1.29], 0.047);
    pipe(panel, zinc, [s * 2.87, y, 1.29], [s * 3.14, y, 1.29], 0.047);
  }
  pipe(panel, zinc, [s * 3.14, 1.45, 1.29], [s * 3.14, 4.07, 1.29], 0.047);
  rounded(panel, pale, [s * 3.13, 2.81, 0.06], [0.44, 1.36, 1.23], enamel, 0.04);
  box(panel, dark, [s * 3.367, 2.81, 0.06], [0.032, 1.27, 1.13]);
  box(panel, iron, [s * 3.398, 2.81, 0.06], [0.046, 1.23, 1.09], steel);
  if (s > 0) warning(panel, 3.43, 2.95, 0.06);
  for (let j = 0; j < 4; j++) box(panel, slate, [s * 3.43, 2.31 + j * 0.052, 0.06], [0.024, 0.019, 0.61]);
  for (const z of [-0.3, 0, 0.3]) pipe(panel, black, [s * 3.17, 2.14, z], [s * 3.17, 1.07, z], 0.05, rubber);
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
  box(vessel, blue, [-2.68, 5.25, z * 0.91], [0.17, 0.92, 0.16], enamel);
  box(vessel, blue, [-3.04, 5.68, z * 0.91], [0.91, 0.145, 0.16], enamel);
  ring(vessel, iron, [-3.2, 6.17, z * 0.91], 0.516, 0.035);
  pipe(vessel, pale, [-3.2, 6.17, z * 1.42], [-3.2, 6.17, z * 1.495], 0.537, enamel);
}
pipe(vessel, blue, [-3.2, 6.17, -1.46], [-3.2, 6.17, 1.46], 0.507, enamel);
pipe(vessel, slate, [-3.2, 6.17, 1.49], [-3.2, 6.17, 1.56], 0.238);
pipe(vessel, silver, [-3.2, 6.17, 1.56], [-3.2, 6.17, 1.58], 0.19, paint);
pipe(vessel, 0xb32e1c, [-3.2, 6.17, 1.59], [-3.1, 6.28, 1.59], 0.019, paint);
bend(
  vessel,
  blue,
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
const phaseColors = [0xf1ba35, 0x498981, 0xb74931];
function bushing(parent, x, y, z, height, count, color, scale = 1) {
  const part = group(parent, "Porcelain bushing");
  part.position.set(x, y, z);
  part.scale.set(scale, 1, scale);
  const glaze = 0x552f26;
  pipe(part, iron, [0, 0, 0], [0, 0.12, 0], 0.31);
  for (let i = 0; i < 8; i++)
    bolt(part, 0.258 * Math.cos((i * Math.PI) / 4), 0.135, 0.258 * Math.sin((i * Math.PI) / 4));
  pipe(part, blue, [0, 0.1, 0], [0, 0.35, 0], 0.218, enamel);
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
  box(part, brass, [0, height - 0.03, 0], [0.134, 0.17, 0.22], copper);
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
  rounded(portal, 0xbdb9b2, [x, 0.28, z], [1.08, 0.68, 1.08], concrete);
  box(portal, iron, [x, 0.66, z], [0.92, 0.09, 0.92], steel);
  for (const a of sides)
    for (const b of sides) {
      const dx = x + a * 0.307,
        dz = z + b * 0.307;
      bolt(portal, dx, 0.73, dz);
      beam(portal, zinc, [dx, 0.7, dz], [dx, 9.79, dz], 0.097);
      for (let i = 0; i < 9; i++) {
        const y = 0.72 + i;
        const next = [x - b * 0.307, y, z + a * 0.307];
        beam(portal, iron, [dx, y, dz], next, 0.058);
        beam(portal, zinc, [dx, y, dz], [next[0], y + 1, next[2]], 0.056);
        beam(portal, iron, [dx, y + 1, dz], next, 0.052);
      }
    }
  box(portal, iron, [x, 9.82, z], [0.75, 0.12, 0.75], steel);
  pipe(portal, zinc, [x, 9.88, z], [x, 10.75, z], 0.038);
}
for (const s of sides) {
  const z = -3.48 + s * 0.28;
  for (const y of [8.62, 9.26]) beam(portal, zinc, [-5.25, y, z], [5.25, y, z], 0.106);
  for (let i = 0; i < 18; i++) {
    const x = -5.25 + (i * 10.5) / 18;
    beam(portal, iron, [x, i % 2 ? 8.62 : 9.26, z], [x + 10.5 / 18, i % 2 ? 9.26 : 8.62, z], 0.071);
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
      [terminal, 7.94, -0.08],
      [x, 8.19, -1.72],
      [x, 7.86, -3.48],
      [x, 7.71, -5.7],
    ],
    0.041,
  );
  pipe(portal, iron, [x, 7.86, -3.48], [x, 8.66, -3.48], 0.068);
  for (let i = 0; i < 5; i++)
    pipe(portal, 0x528883, [x, 8 + i * 0.118, -3.48], [x, 8.054 + i * 0.118, -3.48], 0.169, glass);
  box(portal, slate, [x, 7.86, -3.48], [0.2, 0.16, 0.29], steel);
}

// Outdoor switchgear on a common support, with a drive cabinet.
const bay = group(scene, "Switchgear bay", [2.8, 0, -0.52], 0.02, 0.61);
for (const z of [-1.6, 1.6]) {
  rounded(bay, 0xc0b9ab, [4.88, 0.24, z], [1.52, 0.62, 1.19], concrete);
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
  box(switchUnit, brass, [4.88, 4.46, z], [1.26, 0.084, 0.144], copper);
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
placard(bay, 4.88, 1.63, 2.32);
for (let i = 0; i < 4; i++) box(bay, dark, [4.88, 1 + i * 0.054, 2.304], [0.57, 0.026, 0.014]);
for (const s of sides)
  pipe(bay, black, [4.88 + s * 0.23, 0.76, 1.98], [4.88 + s * 0.23, 0.04, 1.98], 0.049, rubber);

await exportModel("substation.glb");
