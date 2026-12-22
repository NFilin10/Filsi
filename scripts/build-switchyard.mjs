// Orthogonal steel portals and three-phase outdoor switchgear, drawn in metres.
// Export only the drafting strokes, without the triangulation of solid meshes.
import { Document, NodeIO, Primitive } from "@gltf-transform/core";
import { fileURLToPath } from "node:url";

const document = new Document();
const scene = document.createScene("Outdoor switchyard");
const buffer = document.createBuffer();
const layers = new Map();

function layer(name, color) {
  const strokes = [];
  layers.set(name, { strokes, color });
  return (a, b) => strokes.push(...a, ...b);
}

const outline = layer("Steel", [0.42, 0.84, 1]);
const brace = layer("Bracing", [0.16, 0.56, 0.87]);
const detail = layer("Equipment", [0.12, 0.53, 0.86]);
const bus = layer("Conductors", [0.56, 0.89, 1]);
const grid = layer("Grid", [0.008, 0.033, 0.09]);
const pad = layer("Foundation", [0.04, 0.29, 0.66]);
const sides = [-1, 1];

function rectangle(draw, x, y, z, w, d) {
  for (const sign of sides) {
    draw([x - w / 2, y, z + (sign * d) / 2], [x + w / 2, y, z + (sign * d) / 2]);
    draw([x + (sign * w) / 2, y, z - d / 2], [x + (sign * w) / 2, y, z + d / 2]);
  }
}
function box(draw, x, y, z, w, h, d) {
  rectangle(draw, x, y, z, w, d);
  rectangle(draw, x, y + h, z, w, d);
  for (const a of sides)
    for (const b of sides)
      draw([x + (a * w) / 2, y, z + (b * d) / 2], [x + (a * w) / 2, y + h, z + (b * d) / 2]);
}

function ring(draw, x, y, z, r) {
  const point = (angle) => [x + r * Math.cos(angle), y, z + r * Math.sin(angle)];
  for (let i = 0; i < 12; i++) draw(point((i * Math.PI) / 6), point(((i + 1) * Math.PI) / 6));
}
function bushing(x, y, z, height, radius) {
  const count = Math.ceil(height / 0.14);
  for (let i = 0; i <= count; i++) ring(detail, x, y + (height * i) / count, z, radius * (i % 2 ? 0.82 : 1));
  for (const sign of sides) {
    const u = x + sign * radius * 0.58;
    outline([u, y, z], [u, y + height, z]);
  }
  ring(bus, x, y + height, z, radius * 0.65);
}

// Each shaft has four tapered faces with alternating diagonal ties.
function mast(x, z, height, base, top, sections) {
  box(pad, x, 0, z, base + 0.32, 0.24, base + 0.32);
  for (let level = 0; level < sections; level++) {
    const corner = (n, a, b) => {
      const t = n / sections,
        r = (base + (top - base) * t) / 2;
      return [x + a * r, 0.24 + (height - 0.24) * t, z + b * r];
    };
    for (const a of sides)
      for (const b of sides) {
        const bottom = corner(level, a, b),
          next = corner(level + 1, a, b);
        outline(bottom, next);
        brace(bottom, corner(level, -b, a));
        brace(bottom, corner(level + 1, -b, a));
        if (base > 1) brace(next, corner(level, -b, a));
      }
  }
  rectangle(outline, x, height, z, top, top);
}

function portal(z) {
  for (const x of [-16, 0, 16]) {
    mast(x, z, 11.8, 1.3, 0.72, 9);
    outline([x, 11.8, z], [x, 13.2, z]);
  }
  for (const side of sides) {
    for (const y of [10.6, 11.65]) outline([-16, y, z + side * 0.4], [16, y, z + side * 0.4]);
    for (let i = 0; i < 32; i++) {
      const x = i - 16,
        edge = z + side * 0.4;
      brace([x, 10.6, edge], [x, 11.65, edge]);
      brace([x, i % 2 ? 10.6 : 11.65, edge], [x + 1, i % 2 ? 11.65 : 10.6, edge]);
      brace([x, 10.6, edge], [x + 1, 10.6, z - side * 0.4]);
    }
  }
}

function span(x, y, from, to, sag) {
  const point = (t) => [x, y - 4 * sag * t * (1 - t), from + (to - from) * t];
  for (let i = 0; i < 32; i++) bus(point(i / 32), point((i + 1) / 32));
}
function jumper(x, z1, y1, z2, y2) {
  const point = (t) => [x, y1 + (y2 - y1) * t - 0.55 * 4 * t * (1 - t), z1 + (z2 - z1) * t];
  for (let i = 0; i < 12; i++) bus(point(i / 12), point((i + 1) / 12));
}

for (let x = -19; x <= 19; x++) grid([x, 0, -18], [x, 0, 13]);
for (let z = -18; z <= 13; z++) grid([-19, 0, z], [19, 0, z]);
box(pad, 0, -0.8, -2.5, 38, 0.78, 31);
for (const y of [-0.08, -0.2, -0.68]) pad([-19, y, 13], [19, y, 13]);
for (let i = 0; i < 190; i++) {
  const x = i * 0.2 - 19;
  grid([x, -0.68, 13], [x, -0.24, 13]);
  if (i % 5 === 0) pad([x, 0, 13], [x, 0, 13.32]);
}

const portals = [-16, -4, 9];
for (const z of portals) portal(z);
for (const x of [-16, 0, 16]) {
  span(x, 13.2, -16, -4, 0.64);
  span(x, 13.2, -4, 9, 0.72);
  span(x, 13.2, 9, 54, 1.29);
}

function breaker(x, z) {
  mast(x, z, 2.4, 0.74, 0.46, 4);
  box(outline, x, 2.4, z, 0.66, 0.42, 0.68);
  box(detail, x, 1.34, z + 0.38, 0.43, 0.66, 0.24);
  bushing(x, 2.82, z, 1.64, 0.24);
  box(outline, x, 4.46, z, 0.42, 0.36, 0.91);
  for (const side of sides) {
    const terminal = z + side * 0.36;
    bushing(x, 4.82, terminal, 1.12, 0.18);
    bus([x, 5.94, terminal], [x, 6.12, terminal]);
  }
}
function isolator(x, z) {
  mast(x, z, 2.75, 0.7, 0.44, 4);
  box(outline, x, 2.75, z, 0.5, 0.18, 2.36);
  for (const dz of [-0.96, 0, 0.96]) bushing(x, 2.93, z + dz, 1.68, 0.176);
  for (const side of sides) bus([x + side * 0.06, 4.62, z - 0.99], [x + side * 0.06, 4.62, z + 0.99]);
  detail([x + 0.29, 0.9, z], [x + 0.29, 2.93, z]);
  box(detail, x + 0.29, 0.82, z, 0.3, 0.44, 0.28);
}

function transformer(x, z) {
  box(pad, x, 0, z, 7, 0.26, 4.8);
  box(outline, x, 0.4, z, 5.4, 3.8, 2.52);
  box(outline, x, 4.2, z, 5.68, 0.2, 2.8);
  for (const side of sides) {
    for (let i = 0; i < 22; i++) {
      const u = x - 2.43 + i * 0.23;
      rectangle(detail, u, 3.62, z + side * 1.6, 0.096, 0.64);
      detail([u, 0.78, z + side * 1.92], [u, 3.62, z + side * 1.92]);
      detail([u, 0.78, z + side * 1.92], [u, 0.78, z + side * 1.28]);
    }
    for (const y of [0.78, 3.62]) outline([x - 2.53, y, z + side * 1.92], [x + 2.53, y, z + side * 1.92]);
  }
  for (const offset of [-1.8, 0, 1.8]) bushing(x + offset, 4.4, z + 0.55, 1.92, 0.21);
  box(detail, x + 2.8, 1, z + 0.3, 0.56, 1.65, 1.12);
  for (let i = 0; i < 4; i++) bushing(x - 1.6 + i * 0.92, 4.4, z - 0.63, 0.72, 0.16);
}

for (const bay of [-8, 8]) {
  transformer(bay, -11.2);
  for (const phase of [-1, 0, 1]) {
    const x = bay + phase * 4;
    for (const z of portals) bushing(x, 8.94, z, 1.66, 0.14);
    span(x, 8.94, -16, -4, 1.03);
    span(x, 8.94, -4, 9, 1.26);
    span(x, 8.94, 9, 54, 1.58);
    isolator(x, 6.4);
    breaker(x, 2.4);
    isolator(x, -1.62);
    jumper(x, 9, 8.94, 7.36, 4.62);
    jumper(x, 5.44, 4.62, 2.76, 6.12);
    jumper(x, 2.04, 6.12, -0.66, 4.62);
    jumper(x, -2.58, 4.62, -4, 8.94);
    bus([x, 8.94, -4], [bay + phase * 1.8, 6.32, -10.65]);
    mast(x, 10.74, 2.55, 0.62, 0.34, 4);
    bushing(x, 2.55, 10.74, 2.12, 0.17);
    ring(outline, x, 4.72, 10.74, 0.35);
    jumper(x, 9, 8.94, 10.74, 4.72);
  }
  for (const z of [-1.62, 6.4]) {
    rectangle(pad, bay, 0.02, z, 10.5, 3.3);
    detail([bay - 4, 0.93, z], [bay + 4, 0.93, z]);
  }
  for (const x of [bay - 5.62, bay + 5.62]) {
    box(detail, x, 0.1, 3.2, 1.22, 1.85, 0.78);
    rectangle(pad, x, 0.04, 3.2, 1.63, 1.12);
    for (let i = 0; i < 5; i++) detail([x - 0.36, 0.4 + i * 0.076, 3.61], [x + 0.36, 0.4 + i * 0.076, 3.61]);
  }
}

for (const [name, { strokes, color }] of layers) {
  const positions = document
    .createAccessor()
    .setType("VEC3")
    .setArray(new Float32Array(strokes))
    .setBuffer(buffer);
  const material = document.createMaterial(name).setBaseColorFactor([...color, 1]);
  const primitive = document
    .createPrimitive()
    .setMode(Primitive.Mode.LINES)
    .setAttribute("POSITION", positions)
    .setMaterial(material);
  const mesh = document.createMesh(name).addPrimitive(primitive);
  scene.addChild(document.createNode(name).setMesh(mesh));
}
await new NodeIO().write(
  fileURLToPath(new URL("../public/media/services/switchyard.glb", import.meta.url)),
  document,
);
