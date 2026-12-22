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
  timber,
  concrete,
  rubber,
  rod,
  rock,
  sand,
  sides,
  random,
  exportModel,
} from "./model/assembly.mjs";

// A two-storey masonry shell. Dimensions in metres, with the front facing +Z.
const site = group(scene, "Site");
site.position.y = -4.1;
const house = group(site, "House");
house.position.z = -0.8;
const clay = paint.clone();
clay.name = "CutSoil";
const pane = glass.clone();
pane.emissive.setHex(0x15252e);
const pine = 0xfff9e4,
  zinc = 0xd1dadc,
  iron = 0x55666c,
  black = 0x222c32,
  orange = 0xe36717,
  blue = 0x236586;
const pipe = (part, color, start, end, radius, material = steel) =>
  beam(part, color, start, end, radius, rod, material);

function plot() {
  rounded(site, 0xe7d2b8, [0, -0.415, 0], [13.2, 0.69, 11.8], clay, 0.06);
  rounded(site, 0xc0ad95, [0, -0.095, 0], [13.19, 0.18, 11.78], concrete, 0.035);
  for (let i = 0; i < 680; i++) {
    const x = (random() - 0.5) * 13,
      z = (random() - 0.5) * 11.6;
    if (Math.abs(x) < 4.32 && Math.abs(z + 0.8) < 3.75) continue;
    const r = 0.015 + random() ** 3 * 0.087;
    const stone = shape(
      site,
      rock,
      concrete,
      random() < 0.5 ? 0xb5aa94 : 0x81796a,
      [x, -0.008, z],
      [r, r * 0.53, r * 0.85],
    );
    stone.rotation.set(0.32, random() * 6, 0.22);
  }
  rounded(house, 0xb0b3b0, [0, 0.15, 0], [8.49, 0.42, 7.29], concrete, 0.017);
  box(house, black, [0, 0.354, 0], [8.43, 0.017, 7.24], rubber);
  for (const [height, thickness] of [
    [3.225, 0.23],
    [6.18, 0.18],
  ]) {
    box(house, 0xd1d2cc, [0, height, 0], [8.42, thickness, 7.22], concrete);
    for (let i = -6; i <= 6; i++) {
      pipe(house, 0x767976, [i * 0.635, height, 3.61], [i * 0.635, height, 3.618], 0.018);
      pipe(house, 0x767976, [4.21, height, i * 0.55], [4.218, height, i * 0.55], 0.018);
    }
  }
  for (let i = 0; i < 2; i++)
    box(
      site,
      0xb2b3ad,
      [0.48, 0.085 + i * 0.083, 3.34 - i * 0.18],
      [1.84, 0.17 + i * 0.166, 1.08 - i * 0.36],
      concrete,
    );
}

// Lay each course in running bond, clipping individual blocks at the window reveals.
function wall(name, x, z, angle, length, openings) {
  const face = group(house, name);
  face.position.set(x, 0, z);
  face.rotation.y = angle;
  const half = length / 2;
  for (const [level, base] of [0.36, 3.34].entries()) {
    const windows = openings[level];
    for (let row = 0; row < 11; row++) {
      const gaps = windows.filter(([, , sill]) => row >= sill && row <= 9);
      let cursor = -half;
      for (const [left, right] of [...gaps, [half, half]]) {
        while (cursor < left - 0.001) {
          const offset = (row % 2) * 0.3;
          const next = Math.min(
            left,
            (Math.floor((cursor + half + offset + 0.001) / 0.6) + 1) * 0.6 - half - offset,
          );
          const shade = [0xf9f6ec, 0xf1f0eb, 0xe9ebe6, 0xfffcf4][Math.floor(random() * 4)];
          box(
            face,
            shade,
            [(cursor + next) / 2, base + 0.125 + row * 0.25, 0],
            [next - cursor - 0.009, 0.241, 0.298],
            concrete,
          );
          cursor = next;
        }
        cursor = right;
      }
    }
    for (const [left, right, sill, fitted] of windows) {
      const mid = (left + right) / 2,
        w = right - left,
        bottom = base + sill * 0.25;
      const h = 2.25 - sill * 0.25;
      box(face, 0xcacbc6, [mid, base + 2.375, 0], [w + 0.005, 0.245, 0.303], concrete);
      if (fitted) {
        box(face, 0x4d7181, [mid, bottom + h / 2, -0.035], [w, h, 0.035], pane);
        box(face, iron, [mid, bottom + h - 0.26, 0.004], [w, 0.029, 0.067], steel);
        for (const y of [bottom + 0.041, bottom + h - 0.041])
          box(face, black, [mid, y, 0.008], [w, 0.08, 0.113], steel);
        const count = Math.ceil(w / 1.35);
        for (let i = 0; i <= count; i++)
          box(
            face,
            black,
            [left + 0.04 + (i * (w - 0.08)) / count, bottom + h / 2, 0.006],
            [0.078, h, 0.118],
            steel,
          );
        box(face, iron, [mid, bottom + 0.01, 0.106], [w + 0.06, 0.036, 0.217], steel);
      } else if (level === 1) {
        for (const y of [0.89, 1.31])
          box(face, pine, [mid, base + y, -0.174], [w + 0.36, 0.106, 0.045], timber);
      }
    }
  }
}

function masonry() {
  wall("Front", 0, 3.45, 0, 8.4, [
    [
      [-3.6, -0.6, 0, true],
      [0, 1.2, 0],
      [1.8, 3.6, 3, true],
    ],
    [
      [-3.6, -1.2, 3],
      [1.2, 3.6, 3],
    ],
  ]);
  wall("Rear", 0, -3.45, Math.PI, 8.4, [
    [
      [-3.6, -1.2, 3, true],
      [0.6, 3, 3, true],
    ],
    [
      [-3, -1.2, 3],
      [0.6, 2.4, 3],
    ],
  ]);
  for (const s of sides)
    wall(s === 1 ? "East" : "West", s * 4.05, 0, (s * Math.PI) / 2, 6.6, [
      [
        [-2.7, -0.9, 3, true],
        [0.9, 2.7, 3, true],
      ],
      [
        [-2.7, -0.9, 3],
        [0.9, 2.7, 3],
      ],
    ]);
  for (const y of [0.36, 3.34]) {
    box(house, 0xc6c5bd, [-0.39, y + 1.375, 0.5], [0.175, 2.75, 5.6], concrete);
    box(house, 0xafb1af, [1.34, y + 1.375, -1.36], [5, 2.75, 0.18], concrete);
  }
  // Protected service entries in the exposed foundation.
  for (let i = 0; i < 3; i++) {
    const x = -1.52 + i * 0.15;
    const path = new T.CatmullRomCurve3(
      [
        [x, 0.25, 3.58],
        [x, 0.25, 3.82],
        [x, 0.21, 3.98],
        [x, -0.02, 4.14],
      ].map((p) => new T.Vector3(...p)),
    );
    shape(house, new T.TubeGeometry(path, 18, 0.057, 10), paint, orange, [0, 0, 0], [1, 1, 1]);
    pipe(house, black, [x, 0.25, 3.61], [x, 0.25, 3.71], 0.072, rubber);
  }
}

function truss(parent, z) {
  const frame = group(parent, "Rafter");
  frame.position.set(0, 6.41, z);
  function member(x, y, x2, y2, h) {
    const length = Math.hypot(x2 - x, y2 - y);
    box(frame, pine, [(x + x2) / 2, (y + y2) / 2, 0], [length, h, 0.088], timber).rotation.z = Math.atan2(
      y2 - y,
      x2 - x,
    );
  }
  member(-4.18, 0.087, 4.18, 0.087, 0.174);
  for (const s of sides) {
    member(s * 4.68, -0.102, 0, 2.73, 0.19);
    member(s * 1.35, 0.105, s * 2.39, 1.28, 0.116);
    member(s * 1.35, 0.105, 0, 2.68, 0.125);
    for (const [x, y, w, h] of [
      [s * 4, 0.135, 0.38, 0.175],
      [s * 1.35, 0.16, 0.34, 0.18],
      [s * 2.39, 1.25, 0.25, 0.19],
    ]) {
      for (const side of sides) box(frame, 0x96a1a0, [x, y, side * 0.046], [w, h, 0.011], steel);
    }
  }
  for (const s of sides) box(frame, zinc, [0, 2.58, s * 0.047], [0.36, 0.21, 0.012], steel);
}

function roof() {
  for (const s of sides) box(house, pine, [s * 4.05, 6.34, 0], [0.192, 0.14, 7.2], timber);
  const frames = group(house, "Trusses", [0, 1.14, 0], 0.37, 0.99);
  for (let i = 0; i <= 10; i++) truss(frames, -3.45 + i * 0.69);
  for (const s of sides) {
    box(frames, pine, [s * 2.8, 7.296, 0], [0.09, 0.1, 7], timber);
    box(frames, pine, [s * 4.68, 6.3, 0], [0.043, 0.239, 7.46], timber);
  }
  const pitch = Math.atan2(2.832, 4.68);
  for (const s of sides) {
    // Offsets on the parent are vertical, independent of the slope of each roof face.
    const battens = group(house, s === 1 ? "EastBattens" : "WestBattens", [0, 2.08, 0], 0.18, 0.89);
    const cover = group(house, s === 1 ? "EastRoof" : "WestRoof", [0, 3.05, 0], 0, 0.74);
    const length = s === 1 ? 3.12 : 5.25;
    for (const layer of [battens, cover]) {
      layer.position.set(0, 9.14, 0);
      layer.rotation.z = -s * pitch;
    }
    for (let i = 0; i < 16; i++)
      box(battens, pine, [s * (0.1 + i * 0.354), 0.13, -0.41], [0.089, 0.065, 6.72], timber);
    const center = -3.78 + length / 2;
    box(cover, 0x354956, [s * 2.78, 0.197, center], [5.49, 0.065, length], steel);
    for (let i = 0; i <= Math.round(length / 0.52); i++)
      box(
        cover,
        0x718793,
        [s * 2.78, 0.256, -3.78 + (length * i) / Math.round(length / 0.52)],
        [5.49, 0.063, 0.029],
        steel,
      );
    box(cover, 0x435762, [s * 5.52, 0.134, center], [0.049, 0.205, length], steel);
  }
}

function scaffolding() {
  const scaffold = group(house, "Scaffold");
  const posts = [-3.66, -1.22, 1.22, 3.66];
  for (const z of posts) {
    for (const x of [4.49, 5.41]) {
      box(scaffold, pine, [x, 0.038, z], [0.39, 0.088, 0.59], timber);
      box(scaffold, iron, [x, 0.109, z], [0.21, 0.042, 0.21], steel);
      pipe(scaffold, zinc, [x, 0.11, z], [x, 6.04, z], 0.037);
      for (const h of [0.31, 1.87, 3.42, 4.95])
        pipe(scaffold, iron, [x, h - 0.055, z], [x, h + 0.055, z], 0.059);
    }
    for (const y of [0.31, 1.87, 3.42, 4.95, 5.45, 6])
      pipe(scaffold, zinc, [4.48, y, z], [5.44, y, z], 0.032);
    for (const y of [1.87, 4.95]) pipe(scaffold, iron, [4.06, y, z * 0.95], [4.5, y, z], 0.028);
  }
  for (const y of [1.87, 3.42, 4.95]) {
    for (let i = 0; i < 4; i++)
      box(scaffold, 0xd9d4c7, [4.63 + i * 0.214, y + 0.057, 0], [0.203, 0.063, 7.36], timber);
    box(scaffold, 0xc06725, [5.35, y + 0.156, 0], [0.046, 0.145, 7.36], timber);
    for (const h of [0.53, 1.02]) pipe(scaffold, zinc, [5.41, y + h, -3.66], [5.41, y + h, 3.66], 0.028);
  }
  for (let i = 0; i < 3; i++) {
    pipe(
      scaffold,
      zinc,
      [5.46, i === 1 ? 3.42 : 0.31, posts[i]],
      [5.46, i === 1 ? 0.31 : 3.42, posts[i + 1]],
      0.03,
    );
    pipe(
      scaffold,
      zinc,
      [5.46, i === 1 ? 4.95 : 3.42, posts[i]],
      [5.46, i === 1 ? 3.42 : 4.95, posts[i + 1]],
      0.03,
    );
  }
  const banner = group(scaffold, "Banner");
  banner.position.set(5.52, 4.27, 0);
  banner.rotation.y = Math.PI / 2;
  box(banner, 0x1b2d36, [0, 0, 0], [2.31, 1.04, 0.024]);
  const logo = paint.clone();
  logo.name = "Filsi";
  const label = new T.PlaneGeometry(1.86, (1.86 * 57) / 177);
  const uv = label.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  shape(banner, label, logo, 0xffffff, [0, 0, 0.019], [1, 1, 1]);
  for (const s of sides)
    for (const t of sides) pipe(banner, zinc, [1.1 * s, 0.45 * t, 0.021], [1.22 * s, 0.49 * t, -0.11], 0.016);
}

function supplies() {
  // Banded blocks on site pallets, plus a short stack of sawn timber.
  for (const [i, x] of [2.41, 3.98].entries()) {
    const pallet = group(site, "Pallet" + i);
    pallet.position.set(x, 0, 4.32 - i * 0.21);
    pallet.rotation.y = i ? 0.07 : -0.1;
    for (const z of [-0.47, 0, 0.47]) box(pallet, pine, [0, 0.072, z], [1.34, 0.14, 0.12], timber);
    for (let j = 0; j < 7; j++)
      box(pallet, pine, [j * 0.195 - 0.585, 0.163, 0], [0.151, 0.044, 1.14], timber);
    const rows = i ? 5 : 3;
    for (let row = 0; row < rows; row++)
      for (const s of sides)
        for (let k = 0; k < 4; k++) {
          box(
            pallet,
            0xf5f2ea,
            [s * 0.307, 0.31 + row * 0.251, (k - 1.5) * 0.264],
            [0.605, 0.244, 0.257],
            concrete,
          );
        }
    const height = rows * 0.251 + 0.185;
    for (const x of [-0.4, 0.4]) {
      for (const s of sides)
        box(pallet, blue, [x, (height + 0.14) / 2, s * 0.528], [0.039, height - 0.14, 0.008]);
      box(pallet, blue, [x, height, 0], [0.039, 0.009, 1.057]);
    }
  }
  for (const s of sides) box(site, pine, [-3.72 + s * 1.17, 0.071, 4.98], [0.14, 0.14, 0.83], timber);
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 5; i++)
      box(
        site,
        pine,
        [-3.74 + random() * 0.2, 0.184 + i * 0.09, 4.64 + j * 0.163],
        [4.34, 0.089, 0.15],
        timber,
      );
  for (const s of sides) {
    box(site, iron, [-3.7 + s * 1.39, 0.592, 4.962], [0.052, 0.009, 0.82], steel);
    for (const z of [4.55, 5.37]) box(site, iron, [-3.7 + s * 1.39, 0.365, z], [0.052, 0.45, 0.009], steel);
  }
  // An aluminium ladder leans against the edge of the first floor slab.
  const ladder = group(site, "Ladder");
  ladder.position.set(-0.74, 0.04, 4.05);
  ladder.rotation.x = -0.312;
  for (const s of sides) {
    box(ladder, zinc, [s * 0.245, 1.92, 0], [0.058, 3.84, 0.092], steel);
    box(ladder, black, [s * 0.245, 0.06, 0], [0.071, 0.135, 0.11], rubber);
    box(ladder, blue, [s * 0.245, 3.804, 0], [0.067, 0.084, 0.099]);
  }
  for (let i = 1; i <= 13; i++) box(ladder, zinc, [0, i * 0.271, 0], [0.49, 0.044, 0.051], steel);
}

function mixer() {
  const cart = group(site, "Mixer");
  cart.position.set(-4.39, 0, 3.56);
  cart.rotation.y = -0.59;
  for (const s of sides) {
    const x = s * 0.48;
    pipe(cart, black, [x - 0.062, 0.209, -0.32], [x + 0.062, 0.209, -0.32], 0.209, rubber);
    pipe(cart, zinc, [x - 0.071, 0.209, -0.32], [x + 0.071, 0.209, -0.32], 0.112);
    pipe(cart, iron, [x - 0.096, 0.209, -0.32], [x + 0.096, 0.209, -0.32], 0.047);
    pipe(cart, orange, [s * 0.39, 0.204, -0.32], [s * 0.39, 0.204, 0.48], 0.042, paint);
    pipe(cart, orange, [s * 0.39, 0.204, 0.45], [s * 0.39, 0.017, 0.45], 0.04, paint);
    pipe(cart, orange, [s * 0.39, 0.2, -0.32], [s * 0.5, 1.01, 0], 0.042, paint);
    pipe(cart, orange, [s * 0.39, 0.2, 0.44], [s * 0.5, 1.01, 0], 0.042, paint);
  }
  pipe(cart, iron, [-0.5, 0.209, -0.32], [0.5, 0.209, -0.32], 0.05);
  pipe(cart, iron, [-0.61, 1.01, 0], [0.7, 1.01, 0], 0.052);
  rounded(cart, 0xca5712, [-0.634, 0.961, -0.04], [0.28, 0.45, 0.53], paint, 0.05);
  for (let i = 0; i < 5; i++) box(cart, black, [-0.635, 0.87 + i * 0.042, 0.228], [0.15, 0.016, 0.009]);
  const drum = group(cart, "Barrel");
  drum.position.y = 1.05;
  drum.rotation.x = 1.01;
  const section = [
    [0, -0.55],
    [0.23, -0.52],
    [0.421, -0.28],
    [0.45, -0.08],
    [0.438, 0.13],
    [0.308, 0.45],
    [0.274, 0.59],
    [0.244, 0.59],
    [0.23, 0.43],
    [0.38, 0.05],
    [0, -0.07],
  ];
  const shell = new T.LatheGeometry(
    section.map(([x, y]) => new T.Vector2(x, y)),
    48,
  );
  shape(drum, shell, paint, orange, [0, 0, 0], [1, 1, 1]);
  pipe(drum, 0x44332a, [0, 0.411, 0], [0, 0.465, 0], 0.237, rubber);
  for (const [y, r] of [
    [-0.12, 0.458],
    [0.09, 0.446],
    [0.579, 0.268],
  ]) {
    shape(drum, new T.TorusGeometry(r, 0.024, 8, 48), steel, iron, [0, y, 0], [1, 1, 1]).rotation.x =
      Math.PI / 2;
  }
  shape(cart, new T.TorusGeometry(0.292, 0.027, 8, 40), steel, orange, [0.7, 1.01, 0], [1, 1, 1]).rotation.y =
    Math.PI / 2;
  for (let i = 0; i < 3; i++)
    pipe(
      cart,
      orange,
      [0.7, 1.01, 0],
      [0.7, 1.01 + 0.29 * Math.sin(i * 2.094), 0.29 * Math.cos(i * 2.094)],
      0.019,
    );
}

function sitePower() {
  const panel = group(site, "SitePower");
  panel.position.set(-2.16, 0, 3.54);
  for (const s of sides) {
    pipe(panel, iron, [s * 0.3, 0.03, -0.31], [s * 0.3, 0.87, 0], 0.028);
    pipe(panel, iron, [s * 0.3, 0.03, 0.31], [s * 0.3, 0.87, 0], 0.028);
    pipe(panel, zinc, [s * 0.3, 0.03, -0.34], [s * 0.3, 0.03, 0.34], 0.035);
  }
  rounded(panel, 0xe68b22, [0, 1.08, 0], [0.73, 0.85, 0.39], paint, 0.046);
  box(panel, black, [0, 1.32, 0.196], [0.53, 0.168, 0.034], steel);
  for (let i = 0; i < 8; i++) {
    box(panel, 0xe3e2d9, [(i - 3.5) * 0.056, 1.32, 0.217], [0.05, 0.128, 0.021]);
    box(panel, iron, [(i - 3.5) * 0.056, 1.322, 0.237], [0.035, 0.039, 0.025]);
  }
  for (const x of [-0.209, 0, 0.209]) {
    pipe(panel, iron, [x, 0.982, 0.173], [x, 0.982, 0.24], 0.091);
    pipe(panel, x > 0 ? 0xbc3320 : blue, [x, 0.982, 0.24], [x, 0.982, 0.31], 0.078, paint);
  }
  pipe(panel, black, [-0.209, 0.982, 0.25], [-0.209, 0.982, 0.422], 0.053, rubber);
  const lead = new T.CatmullRomCurve3(
    [
      [-2.369, 0.982, 3.95],
      [-2.37, 0.913, 4.03],
      [-2.52, 0.17, 4.04],
      [-2.69, 0.041, 4.06],
      [-3.23, 0.035, 4.21],
      [-4.02, 0.04, 4.33],
      [-4.92, 0.033, 4.03],
      [-5.19, 0.049, 3.52],
      [-5.02, 0.19, 3.25],
      [-4.89, 0.865, 3.19],
    ].map((p) => new T.Vector3(...p)),
  );
  shape(site, new T.TubeGeometry(lead, 72, 0.019, 8), rubber, black, [0, 0, 0], [1, 1, 1]);
}

function sandPile() {
  const geo = new T.ConeGeometry(1.05, 0.82, 48, 9, true);
  const positions = geo.getAttribute("position");
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i),
      z = positions.getZ(i),
      y = positions.getY(i);
    const ripple = 0.045 * Math.sin(x * 11 + z * 13) + 0.061 * Math.cos(z * 7);
    positions.setXYZ(i, x * (1 + ripple), y + ripple * 0.57, z * (1 + ripple));
  }
  geo.computeVertexNormals();
  shape(site, geo, sand, 0xd1ae77, [-5.43, 0.37, 1.29], [0.93, 1, 1.28]);
  pipe(site, pine, [-5.42, 0.51, 1.68], [-5.79, 1.73, 1.88], 0.035, timber);
  rounded(site, iron, [-5.43, 0.52, 1.68], [0.28, 0.41, 0.054], steel, 0.018).rotation.z = 0.294;
  pipe(site, black, [-5.91, 1.73, 1.88], [-5.66, 1.73, 1.88], 0.04, rubber);
}

plot();
sandPile();
sitePower();
masonry();
roof();
scaffolding();
supplies();
mixer();
await exportModel("house.glb");
