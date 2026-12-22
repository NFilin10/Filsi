// Cutaway electrical room. Model units are metres, dimension strings are in millimetres.
import * as T from "three";
import { group, scene, box, beam, paint, cube, rod, shape, exportModel } from "./model/assembly.mjs";

const navy = 0x173653,
  panel = 0x31608a,
  edge = 0x82bedf,
  ink = 0xbdeaff;
const cyan = paint.clone();
cyan.emissive.setHex(0x008bdd);
const light = paint.clone();
light.emissive.setHex(0xbdeeff);
const shell = group(scene, "Room");
const boards = group(scene, "Switchgear", [0, 0.62, 0], 0.32, 1);
const trays = group(scene, "Ladders", [0, 1.65, 0], 0.15, 0.95);
const wiring = group(scene, "Feeders", [0, 2.15, 0], 0.05, 0.86);
const lighting = group(scene, "Lighting", [0, 2.95, 0], 0, 0.74);

box(shell, navy, [0, -0.14, 0], [10, 0.28, 7]);
for (let x = -5; x <= 5; x += 0.5)
  box(shell, Number.isInteger(x) ? panel : 0x234362, [x, 0.001, 0], [0.012, 0.003, 7]);
for (let z = -3.5; z <= 3.5; z += 0.5) box(shell, panel, [0, 0.001, z], [10, 0.003, 0.012]);
for (const side of [-1, 1]) {
  box(shell, edge, [0, 0, side * 3.5], [10, 0.034, 0.024]);
  box(shell, edge, [side * 5, 0, 0], [0.024, 0.034, 7]);
}
// Rear facade with a continuous clerestory and structural piers.
box(shell, panel, [0, 1.22, -3.42], [10, 2.44, 0.16]);
box(shell, panel, [0, 3.8, -3.42], [10, 0.4, 0.16]);
for (const y of [2.44, 3.6, 4]) box(shell, edge, [0, y, -3.42], [10, 0.04, 0.2]);
for (let i = 0; i < 16; i++) {
  const x = -5 + 0.625 * i;
  box(shell, edge, [x, 3.02, -3.42], [0.038, 1.16, 0.09]);
  box(shell, 0x224870, [x + 0.3125, 3.02, -3.47], [0.62, 1.16, 0.018]);
}
for (const x of [-4.9, 0, 4.9]) {
  box(shell, 0x497ba2, [x, 2, -3.25], [0.2, 4, 0.32]);
  box(shell, edge, [x, 2, -3.08], [0.205, 4, 0.026]);
}
for (const [z, length] of [
  [-1.6, 3.8],
  [3, 0.99],
]) {
  box(shell, panel, [-4.91, 2, z], [0.18, 4, length]);
  box(shell, edge, [-4.91, 4, z], [0.19, 0.035, length]);
}
box(shell, panel, [-4.91, 3.15, 1.4], [0.18, 1.7, 2.2]);
box(shell, edge, [-4.91, 4, 1.4], [0.19, 0.035, 2.2]);
for (const z of [0.3, 2.5, 3.48]) box(shell, edge, [-4.91, 2, z], [0.2, 4, 0.038]);
// Door leaves, frames and opening arcs in plan.
for (const sign of [-1, 1]) {
  const hinge = 1.4 + sign * 1.1;
  box(shell, ink, [-4.32, 0.014, hinge], [1.1, 0.015, 0.03]);
  for (let i = 0; i < 24; i++) {
    const point = (t) => [-4.87 + 1.1 * Math.sin(t), 0.012, hinge - sign * 1.1 * Math.cos(t)];
    beam(shell, edge, point((i * Math.PI) / 48), point(((i + 1) * Math.PI) / 48), 0.013, cube, paint);
  }
}

// Panel bays with instruments, recessed breakers, vents and door hardware.
function switchboard(x, z, count, turn) {
  const bank = group(boards, "Distribution board");
  bank.position.set(x, 0, z);
  bank.rotation.y = turn;
  for (let i = 0; i < count; i++) {
    const u = (i - (count - 1) / 2) * 0.8;
    box(bank, navy, [u, 0.09, 0], [0.798, 0.18, 0.77]);
    box(bank, 0x477da4, [u, 1.18, 0], [0.792, 2, 0.8]);
    box(bank, 0x477495, [u, 2.19, 0], [0.797, 0.035, 0.83]);
    box(bank, navy, [u, 1.18, -0.405], [0.788, 1.99, 0.018]);
    box(bank, panel, [u, 1.18, -0.419], [0.753, 1.955, 0.018]);
    for (const height of [0.41, 1.83]) {
      for (let j = 0; j < 6; j++) box(bank, navy, [u, height + j * 0.038, -0.434], [0.51, 0.017, 0.02]);
    }
    for (const y of [0.27, 1.12, 2.08]) {
      for (const dx of [-0.34, 0.34]) box(bank, edge, [u + dx, y, -0.436], [0.023, 0.023, 0.02]);
    }
    for (const [y, h] of [
      [0.55, 0.72],
      [1.3, 0.74],
      [1.93, 0.48],
    ]) {
      box(bank, navy, [u, y, 0.407], [0.777, h, 0.026]);
      box(bank, edge, [u, y, 0.425], [0.746, h - 0.035, 0.02]);
      box(bank, panel, [u + 0.31, y, 0.45], [0.029, 0.14, 0.04]);
    }
    for (let j = 0; j < 7; j++) box(bank, navy, [u, 0.34 + j * 0.042, 0.44], [0.48, 0.017, 0.014]);
    box(bank, navy, [u, 1.37, 0.46], [0.42, 0.33, 0.06]);
    box(bank, 0x5086aa, [u, 1.39, 0.495], [0.31, 0.207, 0.018]);
    box(bank, ink, [u, 1.42, 0.51], [0.18, 0.035, 0.025]);
    box(bank, navy, [u - 0.12, 1.95, 0.45], [0.26, 0.17, 0.035]);
    box(bank, ink, [u - 0.12, 1.96, 0.473], [0.2, 0.09, 0.014], cyan);
    for (let j = 0; j < 3; j++)
      shape(
        bank,
        rod,
        paint,
        j === 0 ? ink : navy,
        [u + 0.09 + j * 0.068, 1.94, 0.456],
        [0.024, 0.035, 0.024],
      ).rotation.x = Math.PI / 2;
  }
}
switchboard(-0.25, -2.36, 9, 0);
switchboard(3.82, 1.08, 4, -Math.PI / 2);
switchboard(-1.25, 2.1, 4, 0);

// Open ladder trays and parallel, radiused cable runs.
function ladder(x, z, length, turn = 0) {
  const run = group(trays, "Tray");
  run.position.set(x, 2.95, z);
  run.rotation.y = turn;
  for (const side of [-1, 1]) {
    box(run, edge, [0, 0, side * 0.26], [length, 0.125, 0.027]);
    box(run, ink, [0, 0.06, side * 0.26], [length, 0.018, 0.05]);
  }
  for (let u = -length / 2 + 0.1; u < length / 2; u += 0.21)
    box(run, edge, [u, -0.04, 0], [0.042, 0.035, 0.51]);
}
ladder(-0.16, -2.36, 8.48);
ladder(3.82, 0.48, 5.16, Math.PI / 2);
ladder(-1.25, -0.13, 3.94, Math.PI / 2);
ladder(-1.25, 2.1, 3.2);
function cable(points, material) {
  const path = new T.CurvePath();
  let start = new T.Vector3(...points[0]);
  for (let i = 1; i < points.length - 1; i++) {
    const corner = new T.Vector3(...points[i]);
    const next = new T.Vector3(...points[i + 1]);
    const a = corner.clone().lerp(start, 0.13 / corner.distanceTo(start));
    const b = corner.clone().lerp(next, 0.13 / corner.distanceTo(next));
    path.add(new T.LineCurve3(start, a));
    path.add(new T.QuadraticBezierCurve3(a, corner, b));
    start = b;
  }
  path.add(new T.LineCurve3(start, new T.Vector3(...points.at(-1))));
  const tube = new T.TubeGeometry(path, 140, 0.03, 8);
  shape(wiring, tube, material, material === cyan ? 0x0085b5 : 0x285688, [0, 0, 0], [1, 1, 1]);
}
for (let i = 0; i < 4; i++) {
  const offset = (i - 1.5) * 0.084;
  const x = 3.82 - offset,
    z = -2.36 + offset,
    end = 2.28 - i * 0.8;
  cable(
    [
      [0.55 + i * 0.8, 2.19, z],
      [0.55 + i * 0.8, 2.99, z],
      [x, 2.99, z],
      [x, 2.99, end],
      [x, 2.19, end],
    ],
    i % 2 ? light : cyan,
  );
  const branch = -1.25 - offset,
    bay = -0.05 - i * 0.8;
  cable(
    [
      [-3.45 + i * 0.8, 2.19, z],
      [-3.45 + i * 0.8, 3.1, z],
      [branch, 3.1, z],
      [branch, 3.1, 2.1 - offset],
      [bay, 3.1, 2.1 - offset],
      [bay, 2.19, 2.1 - offset],
    ],
    i % 2 ? cyan : light,
  );
}
for (const z of [-1.12, 1.04]) {
  box(lighting, panel, [0, 3.94, z], [9.8, 0.12, 0.1]);
  for (const x of [-3.35, 0, 2.45]) {
    for (const side of [-1, 1]) box(lighting, edge, [x + side * 0.52, 3.68, z], [0.016, 0.53, 0.016]);
    box(lighting, edge, [x, 3.43, z], [1.55, 0.09, 0.16]);
    box(lighting, ink, [x, 3.38, z], [1.5, 0.04, 0.18], light);
  }
}

// Dimension chains with slash ticks and single-stroke numerals.
function dimension(x, z, length, label, rotation) {
  const line = group(shell, "Dimension");
  line.position.set(x, 0.015, z);
  line.rotation.y = rotation;
  for (const side of [-1, 1]) {
    const end = (side * length) / 2;
    box(line, edge, [end, 0, -0.38], [0.016, 0.016, 1.14]);
    box(line, ink, [end, 0, 0], [0.032, 0.02, 0.28]).rotation.y = 0.78;
    box(line, edge, [side * (length / 4 + 0.34), 0, 0], [length / 2 - 0.56, 0.014, 0.017]);
  }
  const segments = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afedcg", "abc", "abcdefg", "abcdfg"];
  for (const [i, digit] of [...label].entries()) {
    const u = (i - (label.length - 1) / 2) * 0.246;
    for (const segment of segments[Number(digit)]) {
      const index = "abcdefg".indexOf(segment);
      const dx = [0, 1, 1, 0, -1, -1, 0][index],
        dz = [-2, -1, 1, 2, 1, -1, 0][index];
      box(line, ink, [u + dx * 0.078, 0, dz * 0.075], dx ? [0.024, 0.019, 0.16] : [0.165, 0.019, 0.024]);
    }
  }
}
dimension(0, 4.42, 10, "10000", 0);
dimension(5.92, 0, 7, "7000", Math.PI / 2);
await exportModel("design.glb");
