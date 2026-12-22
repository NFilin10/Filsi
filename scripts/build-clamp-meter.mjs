import * as T from "three";
import sharp from "sharp";
import {
  scene,
  group,
  box,
  shape,
  rounded,
  beam,
  rod,
  paint,
  steel,
  rubber,
  sides,
  exportModel,
} from "./model/assembly.mjs";

// Millimetres, with the instrument face along +Z and the conductor along Z at the jaw centre.
const casing = paint.clone();
casing.roughness = 0.43;
const ink = paint.clone();
ink.name = "InstrumentPrint";
const gunmetal = 0x323d46,
  black = 0x171f25,
  yellow = 0xf5ab16,
  orange = 0xc0350f,
  silver = 0xb9c3c6;
const frame = group(scene, "Frame");
frame.rotation.z = -0.36;
const meter = group(frame, "Meter");
const artwork = [];

function print(part, x, y, z, width, height, top, content, fill = "#323d46") {
  const w = Math.round(width * 10),
    h = Math.round(height * 10);
  artwork.push(
    `<g transform="translate(0 ${top})"><rect width="${w}" height="${h}" fill="${fill}"/>${content}</g>`,
  );
  const quad = new T.PlaneGeometry();
  const uv = quad.getAttribute("uv");
  for (let i = 0; i < 4; i++)
    uv.setXY(i, (1 + uv.getX(i) * (w - 2)) / 1024, (top + h - 1 - uv.getY(i) * (h - 2)) / 2048);
  shape(part, quad, ink, 0xffffff, [x, y, z], [width, height, 1]);
}
const text = (x, y, size, value, color = "#f7fafb") =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle">${value}</text>`;

function profile(part, outline, depth, z, color, material, bevel) {
  const geo = new T.ExtrudeGeometry(outline, {
    depth: depth - 2 * bevel,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
    curveSegments: 18,
  });
  return shape(part, geo, material, color, [0, 0, z - depth / 2 + bevel], [1, 1, 1]);
}
const diskGeometry = new T.CylinderGeometry(1, 1, 1, 64);
function disc(part, x, y, z, r, depth, color, material = casing) {
  shape(part, diskGeometry, material, color, [x, y, z], [r, depth, r]).rotation.x = Math.PI / 2;
}
function screw(part, x, y, z) {
  disc(part, x, y, z, 2.1, 0.5, black);
  disc(part, x, y, z + 0.3, 1.52, 0.55, silver, steel);
  for (const a of [0.4, 1.97]) box(part, black, [x, y, z + 0.62], [2.5, 0.51, 0.15]).rotation.z = a;
}

function jaw(s) {
  const pivot = group(meter, s < 0 ? "LeftJaw" : "RightJaw");
  pivot.position.set(s * 13, 44, 0);
  // A tapered nose and a separate inset pole face at the split in the core.
  const path = new T.Shape();
  path.moveTo(-s * 8, -7);
  path.lineTo(s * 8, -7);
  path.bezierCurveTo(s * 12, 6, s * 22, 12, s * 22, 33);
  path.bezierCurveTo(s * 22, 50, s * 10, 60, -s * 10.8, 66);
  path.lineTo(-s * 10.8, 51);
  path.bezierCurveTo(s * 2, 47, s * 6, 42, s * 6, 32);
  path.bezierCurveTo(s * 6, 20, s * 2, 16, -s * 8, 12);
  path.closePath();
  profile(pivot, path, 19.5, 0, orange, casing, 1.45);
  rounded(pivot, black, [-s * 11.9, 58.4, 0], [2, 15.5, 17], rubber, 0.45);
  box(pivot, silver, [-s * 12.85, 58.35, 0], [0.28, 13, 14], steel);
  for (const z of [-9.9, 9.9]) {
    box(pivot, 0xffd294, [s * 18, 31, z], [10, 1, 0.32]);
    box(pivot, 0xffd294, [s * 14, 31, z], [1, 4, 0.32]);
  }
  for (const y of [17, 20, 23, 39, 42, 45]) {
    const x = s * (19.6 - Math.abs(31 - y) * 0.34);
    rounded(pivot, 0xa42a0f, [x, y, 9.9], [7, 0.66, 0.48], casing, 0.2);
  }
  disc(pivot, 0, 0, 10, 5, 2, black);
}

function body() {
  const outline = new T.Shape();
  outline.moveTo(-21, 45);
  outline.lineTo(21, 45);
  outline.quadraticCurveTo(32, 45, 32, 28);
  outline.lineTo(32, -12);
  outline.bezierCurveTo(32, -25, 27, -32, 29, -52);
  outline.lineTo(30, -105);
  outline.quadraticCurveTo(30, -119, 20, -119);
  outline.lineTo(-20, -119);
  outline.quadraticCurveTo(-30, -119, -30, -105);
  outline.lineTo(-29, -52);
  outline.bezierCurveTo(-27, -32, -32, -25, -32, -12);
  outline.lineTo(-32, 28);
  outline.quadraticCurveTo(-32, 45, -21, 45);
  rounded(meter, 0x922511, [0, 47, 0], [24, 18, 16], casing, 3);
  profile(meter, outline, 31, -3, yellow, casing, 3.8);
  profile(meter, outline, 2, 6, black, rubber, 0.5);
  profile(meter, outline, 9, 13, gunmetal, rubber, 1.45);
  rounded(meter, black, [0, 32, 0], [77, 6, 40], rubber, 2.5);
  rounded(meter, yellow, [0, 33, 0], [78, 3, 40.5], casing, 1.25);
  for (const s of sides) {
    disc(meter, s * 13, 43, 17, 5.6, 2, black);
    screw(meter, s * 13, 43, 18.1);
    rounded(meter, black, [s * 30, -82, -3], [9, 73, 28], rubber, 4);
    for (let i = 0; i < 12; i++)
      rounded(meter, gunmetal, [s * 33.5, -108 + i * 4.85, -3], [3.3, 1.8, 21], rubber, 0.7);
    for (const y of [-111, 22]) screw(meter, s * 25, y, 17.6);
  }
  const trigger = group(meter, "Trigger");
  trigger.position.set(-30, 25, 0);
  const grip = group(trigger, "Grip");
  grip.position.set(-8, -16, 0);
  grip.rotation.z = -0.17;
  rounded(grip, orange, [0, 0, 0], [13, 41, 20], casing, 4);
  for (let i = -3; i <= 3; i++) rounded(grip, 0x982e17, [-6.4, i * 4, 0], [1.4, 1.4, 12], casing, 0.5);
  rounded(meter, black, [0, -59, -18], [48, 101, 5], rubber, 2.5);
  for (const s of sides) for (const y of [-97, 14]) screw(meter, s * 18, y, -22);
}

function selector() {
  const y = -6;
  disc(meter, 0, y, 18, 29, 1.2, black);
  disc(meter, 0, y, 18.8, 27.7, 1, gunmetal);
  let scale = "";
  const modes = ["OFF", "A~", "V~", "V⎓", "Ω", "Hz", "°C"];
  for (let i = 0; i < modes.length; i++) {
    const angle = (i - 3) * 0.65;
    scale += text(
      290 + 239 * Math.sin(angle),
      298 - 239 * Math.cos(angle),
      i === 0 ? 23 : 28,
      modes[i],
      i === 1 ? "#ffbf2c" : "#f1f3f5",
    );
  }
  scale += text(290, 531, 21, "TRUE RMS", "#bcc7cc");
  print(meter, 0, y, 19.4, 58, 58, 0, scale);
  const knob = group(meter, "Dial");
  knob.position.set(0, y, 0);
  knob.rotation.z = 1.3;
  disc(knob, 0, 0, 20.5, 19, 2, black);
  disc(knob, 0, 0, 23, 17, 5, 0x465059);
  for (let i = 0; i < 48; i++) {
    const angle = (i * Math.PI) / 24;
    box(knob, black, [Math.sin(angle) * 16.8, Math.cos(angle) * 16.8, 23], [0.92, 1.3, 4.5]).rotation.z =
      -angle;
  }
  disc(knob, 0, 0, 25.4, 15.8, 1, black);
  rounded(knob, 0x424e57, [0, 0, 27], [13, 34, 8], rubber, 3);
  rounded(knob, yellow, [0, 13, 31], [3, 7, 1], casing, 0.4);
  for (let i = -3; i <= 3; i++) box(knob, black, [0, i * 2.7 - 1, 31], [8, 0.8, 0.55]);
  print(
    meter,
    0,
    26.4,
    17.8,
    47,
    6,
    600,
    text(105, 41, 36, "FILSI", "#ffbb25") + text(331, 39, 25, "CLAMP METER"),
  );
  for (const [i, name] of ["HOLD", "MIN MAX", "ZERO"].entries()) {
    const x = (i - 1) * 18;
    rounded(meter, black, [x, -43, 18], [17, 10, 3], rubber, 1.35);
    rounded(meter, i === 0 ? yellow : 0x56616b, [x, -43, 20.4], [15.4, 8.5, 4], rubber, 1.9);
    print(
      meter,
      x,
      -43,
      22.55,
      13,
      5,
      680 + i * 60,
      text(65, 32, 22, name, i === 0 ? "#191e22" : "#ffffff"),
      i === 0 ? "#f5ab16" : "#56616b",
    );
  }
}

function display() {
  rounded(meter, black, [0, -69, 18], [58, 35, 3.2], rubber, 1.5);
  rounded(meter, 0x647078, [0, -69, 19.3], [54, 31, 1.6], casing, 0.7);
  const digits = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgecd", "abc", "abcdefg", "abcdfg"];
  const segments = ["M7 3H47", "M50 6V45", "M50 53V92", "M7 95H47", "M4 53V92", "M4 6V45", "M7 49H47"];
  for (const [i, value] of ["0000", "1842"].entries()) {
    let svg =
      text(59, 42, 28, "AC", "#123131") +
      text(256, 42, 23, "AUTO", "#123131") +
      text(428, 42, 23, "DEMO", "#123131") +
      text(448, 167, 59, "A", "#123131");
    for (let j = 0; j < 4; j++) {
      const enabled = digits[Number(value[j])];
      svg += `<g transform="translate(${42 + j * 90} 65) skewX(-5) scale(1.37)" stroke-width="7">`;
      segments.forEach((path, k) => {
        const on = enabled.includes("abcdefg"[k]) && (i || j);
        svg += `<path d="${path}" stroke="${on ? "#122428" : "#93a9a0"}"/>`;
      });
      svg += "</g>";
    }
    svg += '<circle cx="206" cy="193" r="7" fill="#132329"/>';
    for (let k = 0; k < 36; k++)
      svg += `<rect x="${32 + k * 12}" y="229" width="8" height="${k % 5 ? 10 : 17}" fill="${i && k < 23 ? "#142428" : "#899a91"}"/>`;
    print(
      group(meter, i ? "Reading" : "Idle"),
      0,
      -69,
      20.3,
      50,
      27,
      880 + i * 290,
      svg,
      i ? "#bce3de" : "#abbfb0",
    );
  }
  print(meter, 0, -94, 17.85, 51, 7, 1480, text(106, 45, 29, "COM") + text(406, 45, 29, "V   Ω   Hz"));
  for (const s of sides) {
    const x = s * 15;
    disc(meter, x, -107, 18, 8.4, 2, black);
    disc(meter, x, -107, 19.5, 7, 3, s < 0 ? 0x41494e : 0xbd2316);
    disc(meter, x, -107, 21, 4.6, 0.6, black);
    disc(meter, x, -107, 21.4, 2.65, 0.3, 0x8f7255, steel);
    disc(meter, x, -107, 21.6, 1.8, 0.24, black);
  }
}

function conductor() {
  const cable = group(frame, "Conductor");
  const points = [
    [-100, 64, -51],
    [-69, 64, -51],
    [-29, 68, -45],
    [-5, 73, -28],
    [0, 74, 0],
    [7, 74, 28],
    [28, 72, 45],
    [68, 64, 51],
    [100, 64, 51],
  ];
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  shape(cable, new T.TubeGeometry(curve, 84, 7, 32), rubber, 0x445464, [0, 0, 0], [1, 1, 1]);
  for (const s of sides) {
    const z = s * 51;
    const ring = (x, width, r, color, material) =>
      beam(cable, color, [s * (x - width / 2), 64, z], [s * (x + width / 2), 64, z], r, rod, material);
    ring(83, 31, 7.5, 0x873d26, casing);
    for (const x of [70, 73, 93, 96]) ring(x, 1, 7.7, 0x51231b, rubber);
    ring(83, 15, 7.8, 0xece7db, casing);
    print(
      cable,
      s * 83,
      64,
      z + 7.86,
      10,
      5,
      1580 + (s + 1) * 30,
      text(50, 40, 44, "L1", "#162028"),
      "#edece3",
    );
    ring(102, 5, 7.2, black, rubber);
    for (let i = 0; i < 19; i++) {
      const radius = i === 0 ? 0 : i < 7 ? 2.16 : 4.22;
      const a = (i * Math.PI) / (i < 7 ? 3 : 6);
      const y = 64 + Math.sin(a) * radius,
        offset = z + Math.cos(a) * radius;
      beam(cable, 0xcd8750, [s * 104, y, offset], [s * 105, y, offset], 1.04, rod, steel);
    }
  }
}

body();
for (const s of sides) jaw(s);
selector();
display();
conductor();
// Bake the millimetre geometry into scene units before quantisation.
scene.traverse((node) => {
  node.position.multiplyScalar(1 / 30);
  if (node.isMesh) node.scale.multiplyScalar(1 / 30);
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="2048" font-family="Arial, sans-serif" font-weight="bold">${artwork.join("")}</svg>`;
const labels = await sharp(Buffer.from(svg)).png({ palette: true }).toBuffer();
await exportModel("clamp-meter.glb", new Map([[ink.name, labels]]));
