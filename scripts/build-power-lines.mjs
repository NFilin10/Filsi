// Run with node scripts/build-power-lines.mjs. Dimensions are illustrative.
import { fileURLToPath } from "node:url";
import { NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression } from "@gltf-transform/extensions";
import { MeshoptEncoder } from "meshoptimizer";
import * as T from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

// GLTFExporter reads its binary blob with the browser FileReader API.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};

const scene = new T.Scene();
const sides = [-1, 1];
const up = new T.Vector3(0, 1, 0);
const cube = new T.BoxGeometry();
const rod = new T.CylinderGeometry(1, 1, 1, 16);
const nut = new T.CylinderGeometry(1, 1, 1, 6);
const rock = new T.IcosahedronGeometry();
const paint = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 });
const steel = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.62, roughness: 0.39 });
const glass = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.19, roughness: 0.15 });
const zinc = 0xc3ced3,
  iron = 0x798993,
  dark = 0x303d45,
  silver = 0xe6edf0;
const orange = 0xe56525,
  amber = 0xffb429,
  black = 0x172129;
let seed = 314;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function group(parent, name, travel, start = 0, end = 1) {
  const part = new T.Group();
  part.name = name;
  if (travel) part.userData.motion = { travel, start, end };
  parent.add(part);
  return part;
}

function shape(parent, geometry, material, color, position, size) {
  const mesh = new T.Mesh(geometry, material);
  mesh.userData.tint = color;
  mesh.position.set(...position);
  mesh.scale.set(...size);
  parent.add(mesh);
  return mesh;
}
function box(parent, color, position, size, material = paint) {
  return shape(parent, cube, material, color, position, size);
}
function beam(parent, color, from, to, width, geometry = cube, material = steel) {
  const a = new T.Vector3(...from),
    b = new T.Vector3(...to);
  const mid = a.clone().lerp(b, 0.5);
  const mesh = shape(parent, geometry, material, color, mid.toArray(), [width, a.distanceTo(b), width]);
  mesh.quaternion.setFromUnitVectors(up, b.sub(a).normalize());
  return mesh;
}

// A four-sided tapered lattice, with bolted foot plates and a peak for the shield wire.
const tower = group(scene, "Mast", [0, 1.45, 0], 0.32, 0.94);
const levels = [
  [0.49, 1.9],
  [2.7, 1.49],
  [4.85, 1.08],
  [6.9, 0.69],
  [8, 0.57],
  [9.5, 0.52],
  [11, 0.47],
  [12.5, 0.42],
  [14, 0.37],
  [15.25, 0.31],
  [16.4, 0.1],
];
for (const x of sides)
  for (const z of sides) {
    const X = 1.9 * x,
      Z = 1.9 * z;
    const foot = group(scene, "Foundation", [x * 0.48, 0, z * 0.48], 0.63, 1);
    box(foot, 0x939393, [X, 0.19, Z], [0.95, 0.48, 0.95]);
    box(foot, zinc, [X, 0.455, Z], [0.74, 0.06, 0.74], steel);
    for (const i of sides)
      for (const j of sides) {
        shape(foot, nut, steel, dark, [X + i * 0.28, 0.51, Z + j * 0.28], [0.05, 0.07, 0.05]);
        box(foot, iron, [X + i * 0.11, 0.68, Z + j * 0.11], [0.054, 0.46, 0.32], steel).rotation.y =
          i * j * 0.7;
      }
    for (let i = 1; i < levels.length; i++) {
      const [y, r] = levels[i - 1],
        [Y, R] = levels[i];
      const a = [x * r, y, z * r],
        b = [x * R, Y, z * R];
      beam(tower, zinc, a, b, i < 5 ? 0.155 : 0.11);
      box(tower, iron, a, [0.21, 0.27, 0.21], steel);
      for (const side of sides) {
        shape(
          tower,
          nut,
          steel,
          silver,
          [x * (r + 0.106), y + side * 0.074, z * r],
          [0.035, 0.032, 0.035],
        ).rotation.z = Math.PI / 2;
      }
      const next = (radius, h) => [-z * radius, h, x * radius];
      beam(tower, zinc, a, next(r, y), 0.085);
      beam(tower, iron, a, next(R, Y), 0.073);
      beam(tower, zinc, next(r, y), b, 0.067);
      if (i < 4) {
        const mid = [((x - z) * (r + R)) / 4, (y + Y) / 2, ((z + x) * (r + R)) / 4];
        for (const sign of sides) {
          const u = 0.5 + sign * 0.28;
          beam(tower, iron, mid, [r * (x * u - z * (1 - u)), y, r * (z * u + x * (1 - u))], 0.052);
        }
      }
    }
  }

function line(parent, x, height, radius, sag) {
  const points = [];
  for (let i = -16; i <= 16; i++)
    points.push(new T.Vector3(x, height - sag * (2 * Math.abs(i / 16) - (i / 16) ** 2), i * 0.75));
  const path = new T.CatmullRomCurve3(points);
  shape(parent, new T.TubeGeometry(path, 64, radius, 8), steel, zinc, [0, 0, 0], [1, 1, 1]);
}
const peak = group(tower, "Shield wire", [0, 1.8, 0], 0, 0.58);
line(peak, 0, 16.56, 0.034, 0.98);
box(tower, iron, [0, 16.45, 0], [0.35, 0.2, 0.35], steel);

for (const side of sides)
  for (const [index, y] of [8, 11, 14].entries()) {
    const span = [4.2, 4.95, 3.8][index];
    const arm = group(tower, "Crossarm", [side * 1.35, index * 0.55, 0], 0.22, 0.83);
    const reach = side * span;
    for (const z of sides) {
      const point = (t, top) => [
        side * (0.35 + (span - 0.35) * t),
        y + (top ? 1.17 * (1 - t) : 0),
        z * (0.37 - 0.24 * t),
      ];
      for (const top of [true, false]) beam(arm, zinc, point(0, top), point(1, top), 0.095);
      for (let i = 0; i < 6; i++) {
        const t = i / 6;
        beam(arm, iron, point(t, i % 2 === 0), point(t + 1 / 6, i % 2 !== 0), 0.067);
        beam(arm, zinc, point(t, false), point(t, true), 0.052);
        const [x, h, d] = point(t, false);
        beam(arm, iron, [x, h, d], [x, h, -d], 0.069);
        shape(arm, nut, steel, silver, [x, h, d + z * 0.053], [0.035, 0.035, 0.035]).rotation.x = Math.PI / 2;
      }
    }
    box(arm, iron, [reach, y, 0], [0.28, 0.17, 0.42], steel);
    const chain = group(arm, "Suspension insulators", [side * 0.64, -0.42, 0], 0.12, 0.74);
    beam(chain, zinc, [reach, y - 0.08, 0], [reach, y - 1.6, 0], 0.055, rod);
    for (let i = 0; i < 8; i++) {
      const h = y - 0.31 - i * 0.145;
      shape(chain, rod, glass, 0x498689, [reach, h, 0], [0.178, 0.064, 0.178]);
      shape(chain, rod, glass, 0x90d6cb, [reach, h - 0.034, 0], [0.196, 0.024, 0.196]);
      shape(chain, rod, steel, iron, [reach, h + 0.05, 0], [0.079, 0.062, 0.079]);
    }
    const conductor = group(chain, "Phase conductor", [side * 0.86, 0.52, 0], 0, 0.42);
    box(conductor, iron, [reach, y - 1.58, 0], [0.19, 0.18, 0.55], steel);
    for (const z of sides) {
      box(conductor, zinc, [reach, y - 1.56, z * 0.17], [0.24, 0.23, 0.055], steel);
      beam(conductor, iron, [reach, y - 1.6, z * 0.72], [reach, y - 1.84, z * 0.72], 0.024, rod);
      beam(conductor, zinc, [reach, y - 1.83, z * 0.53], [reach, y - 1.83, z * 0.91], 0.026, rod);
      for (const d of [0.54, 0.9])
        beam(conductor, dark, [reach, y - 1.83, z * d], [reach, y - 1.83, z * (d + 0.1)], 0.067, rod);
    }
    line(conductor, reach, y - 1.62, 0.043, 1.13);
  }

// A longitudinal section through the duct bank. Leave the near end exposed.
const soil = group(scene, "Subsoil", [0, -1.85, 0], 0.29, 0.91);
const surface = group(scene, "Verge");
box(soil, 0x414346, [0, -1.96, 0], [11, 0.38, 23]);
box(soil, 0x735745, [0, -1.6, 0], [11, 0.35, 23]);
box(soil, 0xb69970, [4.3, -1.33, 0], [2.4, 0.2, 23]);
box(surface, 0x826047, [-1.2, -0.89, 0], [8.6, 1.07, 23]);
box(surface, 0x483a31, [-1.2, -0.24, 0], [8.6, 0.24, 23]);
box(surface, 0x44583e, [-1.2, -0.06, 0], [8.6, 0.12, 23]);
for (let i = 0; i < 440; i++) {
  const x = random() * 8.35 - 5.38,
    z = random() * 22.7 - 11.35;
  const size = 0.05 + random() * 0.22;
  const tint = [0x465939, 0x61704d, 0x354832, 0x434c3b, 0x716e67][i % 5];
  shape(surface, rock, paint, tint, [x, 0, z], [size, random() * 0.095, size * 0.77]);
}
const blade = new T.ConeGeometry(1, 1, 3);
for (let i = 0; i < 240; i++) {
  const x = random() * 8 - 5.22,
    z = random() * 22.6 - 11.3;
  const height = 0.09 + random() * 0.2;
  for (const n of [-1, 0, 1]) {
    const tuft = shape(
      surface,
      blade,
      paint,
      n === 0 ? 0x64774b : 0x475837,
      [x + n * 0.043, height * 0.41, z],
      [0.026, height, 0.036],
    );
    tuft.rotation.z = -n * 0.38;
    tuft.rotation.x = random() * 0.45;
  }
}
for (let i = 0; i < 290; i++) {
  const atEnd = i % 2;
  const size = 0.03 + random() * 0.09;
  const position = atEnd
    ? [random() * 8.4 - 5.4, -0.48 - random() * 0.83, 11.49]
    : [5.49, -1.57, random() * 22.65 - 11.33];
  shape(atEnd ? surface : soil, rock, paint, i % 3 ? 0x544339 : 0x9b8064, position, [size, 0.046, size]);
}
for (let n = 0; n < 3; n++) {
  const x = 3.56 + n * 0.73;
  const duct = group(scene, "Cable duct", [1 + n * 0.34, -0.53, 0], 0.28 + n * 0.07, 0.88 + n * 0.05);
  beam(duct, orange, [x, -0.96, -11.5], [x, -0.96, 9.3 - n * 0.46], 0.244, rod, paint);
  for (let i = -10; i < 9; i += 3)
    beam(duct, 0xbf481f, [x, -0.96, i], [x, -0.96, i + 0.17], 0.272, rod, paint);
  const cable = group(duct, "Cable core", [0, 0, 1.15], 0.52, 1);
  for (const [color, radius, start, end] of [
    [black, 0.177, 7.9, 10.26],
    [0xc1bcb2, 0.14, 10.26, 10.62],
    [0xcb702e, 0.1, 10.62, 11.28],
  ]) {
    beam(cable, color, [x, -0.96, start], [x, -0.96, end], radius, rod, paint);
  }
}
const cover = group(scene, "Duct covers", [1.4, 1.35, -0.3], 0.09, 0.68);
for (let i = 0; i < 5; i++) {
  box(cover, 0x959b99, [4.3, -0.24, -10.35 + i * 2.3], [2.4, 0.48, 2.24]);
  for (const sign of sides) box(cover, dark, [4.3 + sign * 0.82, 0.005, -10.35 + i * 2.3], [0.08, 0.01, 0.3]);
}

// Timber cable reel and field cabinet on opposite sides of the footing.
const reel = group(surface, "Cable drum");
reel.position.set(0.55, 1.08, 6.45);
reel.rotation.z = Math.PI / 2;
for (const side of sides) {
  shape(reel, rod, paint, 0xbc854e, [0, side * 0.77, 0], [1.08, 0.12, 1.08]);
  shape(reel, rod, steel, iron, [0, side * 0.85, 0], [0.29, 0.047, 0.29]);
  shape(reel, rod, paint, black, [0, side * 0.88, 0], [0.13, 0.02, 0.13]);
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    shape(
      reel,
      nut,
      steel,
      dark,
      [Math.cos(a) * 0.74, side * 0.842, Math.sin(a) * 0.74],
      [0.043, 0.05, 0.043],
    );
  }
  for (let i = -4; i <= 4; i++) {
    box(
      reel,
      0x926036,
      [0, side * 0.831, i * 0.22],
      [2 * Math.sqrt(1.08 ** 2 - (i * 0.22) ** 2), 0.009, 0.013],
    );
  }
}
shape(reel, rod, paint, black, [0, 0, 0], [0.81, 1.45, 0.81]);
for (let i = -6; i <= 6; i++) {
  const ring = shape(
    reel,
    new T.TorusGeometry(0.83, 0.054, 8, 36),
    paint,
    dark,
    [0, i * 0.108, 0],
    [1, 1, 1],
  );
  ring.rotation.x = Math.PI / 2;
}

function warning(parent, x, y, z) {
  const sign = shape(
    parent,
    new T.CylinderGeometry(0.32, 0.32, 0.025, 3),
    paint,
    amber,
    [x, y, z],
    [1, 1, 1],
  );
  sign.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  beam(parent, black, [x + 0.021, y + 0.13, z - 0.04], [x + 0.021, y, z + 0.04], 0.042);
  beam(parent, black, [x + 0.021, y, z + 0.04], [x + 0.021, y, z - 0.045], 0.042);
  beam(parent, black, [x + 0.021, y, z - 0.045], [x + 0.021, y - 0.13, z + 0.04], 0.042);
}
const cabinet = group(surface, "Distribution cabinet");
cabinet.position.set(1.45, 0, -6.8);
box(cabinet, dark, [0, 0.2, 0], [1.09, 0.4, 2.32]);
box(cabinet, iron, [0, 1.21, 0], [1, 1.74, 2.2], steel);
box(cabinet, zinc, [0, 2.1, 0], [1.14, 0.095, 2.32], steel);
for (const side of sides) {
  box(cabinet, 0xb1babc, [0.513, 1.21, side * 0.54], [0.055, 1.59, 1.04], steel);
  box(cabinet, dark, [0.56, 1.17, side * 0.12], [0.077, 0.29, 0.05]);
  for (let i = 0; i < 5; i++) box(cabinet, dark, [0.546, 0.57 + 0.069 * i, side * 0.54], [0.026, 0.03, 0.69]);
}
warning(cabinet, 0.56, 1.53, 0.54);
box(tower, iron, [1.52, 2.7, 0], [0.055, 0.79, 0.78], steel);
warning(tower, 1.56, 2.7, 0);

// Merge fixed parts within each moving assembly to limit draw calls.
let triangles = 0;
function bake(parent) {
  const batches = new Map();
  for (const child of [...parent.children]) {
    if (child.isGroup) {
      bake(child);
      continue;
    }
    child.updateMatrix();
    const geometry = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry.clone();
    geometry.applyMatrix4(child.matrix);
    geometry.deleteAttribute("uv");
    const count = geometry.attributes.position.count;
    triangles += count / 3;
    const tint = new T.Color(child.userData.tint);
    const colors = new Uint8Array(count * 3);
    for (let i = 0; i < count; i++) colors.set([tint.r * 255, tint.g * 255, tint.b * 255], i * 3);
    geometry.setAttribute("color", new T.BufferAttribute(colors, 3, true));
    if (!batches.has(child.material)) batches.set(child.material, []);
    batches.get(child.material).push(geometry);
    parent.remove(child);
  }
  for (const [material, parts] of batches)
    parent.add(new T.Mesh(mergeVertices(mergeGeometries(parts)), material));
}
bake(scene);
const bytes = await new GLTFExporter().parseAsync(scene, { binary: true });
await MeshoptEncoder.ready;
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression])
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
const model = await io.readBinary(new Uint8Array(bytes));
model.createExtension(EXTMeshoptCompression).setRequired(true);
const output = new URL("../public/media/services/power-lines.glb", import.meta.url);
await io.write(fileURLToPath(output), model);
console.log(triangles, "triangles written to", output.pathname);
