// Compact tracked excavator and a longitudinal cutaway through a cable trench.
// Coordinates in metres. The excavator is parked above the open trench.
import * as T from "three";
import {
  scene,
  group,
  shape,
  box,
  rounded,
  beam,
  rod,
  rock,
  sides,
  steel,
  glass,
  paint,
  rubber,
  soilMat,
  sand,
  random,
  exportModel,
} from "./model/assembly.mjs";

const enamel = paint.clone();
enamel.name = "Enamel";
enamel.roughness = 0.42;
enamel.metalness = 0.24;
const yellow = 0xd89820,
  gold = 0xad741e,
  charcoal = 0x20262a,
  frame = 0x343b3c;
const metal = 0x686a64,
  chrome = 0xc6ceca;
const pane = glass.clone();
pane.transparent = true;
pane.opacity = 0.49;
pane.depthWrite = false;
pane.side = T.DoubleSide;
const pipe = (part, color, start, end, radius, material = steel) =>
  beam(part, color, start, end, radius, rod, material);
function hose(part, points, r = 0.012, color = charcoal, material = rubber) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  shape(part, new T.TubeGeometry(curve, 24, r, 8), material, color, [0, 0, 0], [1, 1, 1]);
}
function plate(part, points, z, depth, color, material = enamel, bevel = 0.008) {
  const path = new T.Shape(points.map((p) => new T.Vector2(...p)));
  const geo = new T.ExtrudeGeometry(path, {
    depth,
    bevelSegments: 2,
    bevelSize: bevel,
    bevelThickness: bevel,
  });
  return shape(part, geo, material, color, [0, 0, z - depth / 2], [1, 1, 1]);
}
function axle(part, x, y, z, length, r, color, material = steel) {
  return pipe(part, color, [x, y, z - length / 2], [x, y, z + length / 2], r, material);
}
function pin(part, x, y, width, r) {
  axle(part, x, y, 0, width, r, charcoal);
  for (const s of sides) {
    axle(part, x, y, (s * width) / 2, 0.016, r * 0.74, metal);
    axle(part, x, y, s * (width / 2 + 0.011), 0.008, r * 0.35, chrome);
  }
}
const base = group(scene, "Undercarriage");
base.position.x = -1.68;
box(base, charcoal, [0, 0.32, 0], [1.3, 0.25, 1.2], steel);
for (const s of sides) {
  const z = s * 0.615;
  const track = group(base, "Track");
  track.position.z = z;
  rounded(track, frame, [0, 0.225, 0], [1.65, 0.285, 0.23], steel, 0.085);
  for (const side of sides) {
    const x = side * 0.785;
    axle(track, x, 0.232, 0, 0.252, 0.192, charcoal);
    axle(track, x, 0.232, s * 0.13, 0.03, 0.146, metal);
    axle(track, x, 0.232, s * 0.153, 0.025, 0.089, frame);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      axle(track, x + 0.112 * Math.cos(a), 0.232 + 0.112 * Math.sin(a), s * 0.153, 0.016, 0.013, chrome);
    }
  }
  for (let i = -2; i <= 2; i++) axle(track, i * 0.235, 0.143, 0, 0.25, 0.102, metal);
  box(track, frame, [0, 0.249, s * 0.126], [1.14, 0.178, 0.035], steel);
  for (const x of [-0.47, -0.235, 0, 0.235, 0.47]) {
    axle(track, x, 0.139, s * 0.12, 0.028, 0.065, 0x48433a);
    axle(track, x, 0.139, s * 0.14, 0.013, 0.028, 0x7d7465);
  }
  for (const x of [-0.45, 0.45]) {
    box(track, 0x484238, [x, 0.253, s * 0.152], [0.226, 0.115, 0.013], steel);
  }
  for (let i = -3; i <= 3; i++) axle(track, i * 0.166, 0.244, s * 0.15, 0.021, 0.015, metal);
  // Rubber shoes follow the straight runs and both sprocket arcs.
  function shoe(x, y, angle) {
    const tread = group(track, "Tread");
    tread.position.set(x, y, 0);
    tread.rotation.z = angle;
    box(tread, 0x222323, [0, 0, 0], [0.093, 0.052, 0.296], rubber);
    for (const dir of sides) {
      const block = box(
        tread,
        random() > 0.83 ? 0x514638 : 0x30302b,
        [dir * 0.011, 0.034, dir * 0.077],
        [0.053, 0.026, 0.148],
        rubber,
      );
      block.rotation.y = 0.23 * dir;
    }
  }
  for (let i = 0; i < 17; i++) {
    const x = ((i + 0.5) * 1.57) / 17 - 0.785;
    shoe(x, 0.434 - 0.018 * Math.cos(x * 2), 0);
    shoe(x, 0.041, Math.PI);
  }
  for (const side of sides)
    for (let i = 0; i < 7; i++) {
      const angle = ((i + 0.5) * Math.PI) / 7;
      shoe(side * (0.785 + 0.196 * Math.sin(angle)), 0.237 + 0.196 * Math.cos(angle), -side * angle);
    }
  pipe(base, frame, [0.33, 0.25, s * 0.37], [1.17, 0.155, s * 0.37], 0.057);
}
plate(
  base,
  [
    [1.19, 0.02],
    [1.14, 0.16],
    [1.145, 0.32],
    [1.19, 0.39],
    [1.22, 0.39],
    [1.2, 0.19],
    [1.25, 0.04],
  ],
  0,
  1.56,
  frame,
  steel,
);
box(base, metal, [1.22, 0.04, 0], [0.085, 0.06, 1.59], steel);
pipe(base, charcoal, [0, 0.418, 0], [0, 0.58, 0], 0.529);
pipe(base, metal, [0, 0.52, 0], [0, 0.555, 0], 0.54);

// Radiused rear counterweight, engine cowling and cooling louvers.
const body = group(base, "Carriage");
rounded(body, charcoal, [-0.09, 0.629, 0], [1.55, 0.19, 1.4], steel, 0.08);
rounded(body, yellow, [-0.47, 0.906, 0], [0.88, 0.553, 1.43], enamel, 0.16);
rounded(body, yellow, [0.084, 0.856, -0.44], [0.93, 0.394, 0.57], enamel, 0.07);
rounded(body, frame, [-0.485, 0.674, 0], [0.925, 0.23, 1.48], steel, 0.095);
for (const s of sides) {
  for (let j = 0; j < 6; j++) {
    const w = 0.41 - 0.014 * Math.abs(j - 2);
    rounded(body, 0x252928, [-0.51, 0.829 + j * 0.048, s * 0.709], [w, 0.028, 0.021], rubber, 0.008);
  }
  box(body, gold, [-0.243, 0.926, s * 0.712], [0.009, 0.343, 0.012]);
  box(body, 0xb32f14, [-0.851, 0.772, s * 0.58], [0.056, 0.058, 0.132], glass);
}
pipe(body, charcoal, [-0.606, 1.104, -0.558], [-0.606, 1.419, -0.558], 0.034);
hose(
  body,
  [
    [-0.606, 1.4, -0.558],
    [-0.62, 1.47, -0.558],
    [-0.688, 1.477, -0.558],
  ],
  0.034,
  frame,
  steel,
);
rounded(body, frame, [0.427, 0.721, 0.662], [0.56, 0.075, 0.29], steel, 0.03);
for (let i = 0; i < 10; i++) box(body, metal, [0.196 + i * 0.05, 0.76, 0.686], [0.013, 0.009, 0.212], steel);

// Glazed cab with an offset seat, controls, door seals and mirror.
const cab = group(body, "Cab");
cab.position.z = 0.273;
rounded(cab, charcoal, [0.025, 0.965, 0], [1.236, 0.328, 0.87], steel, 0.06);
rounded(cab, frame, [-0.085, 2.428, 0], [1.205, 0.11, 0.941], enamel, 0.047);
rounded(cab, 0x959b91, [-0.091, 2.476, 0], [1.16, 0.045, 0.926], enamel, 0.02);
rounded(cab, frame, [-0.162, 2.502, 0], [0.65, 0.018, 0.588], rubber, 0.008);
rounded(cab, 0x416170, [-0.162, 2.514, 0], [0.606, 0.013, 0.545], glass, 0.005);
for (const s of sides) {
  pipe(cab, metal, [-0.59, 2.5, s * 0.372], [0.373, 2.5, s * 0.372], 0.012);
  for (const x of [-0.546, 0.332]) box(cab, frame, [x, 2.5, s * 0.373], [0.041, 0.025, 0.058], steel);
}
for (const s of sides) {
  pipe(cab, metal, [0.465, 2.284, s * 0.439], [0.604, 1.137, s * 0.439], 0.012);
  pipe(cab, frame, [-0.551, 2.292, s * 0.445], [-0.567, 1.134, s * 0.445], 0.02);
}
const windowProfile = [
  [-0.558, 1.117],
  [-0.558, 2.284],
  [-0.49, 2.37],
  [0.385, 2.37],
  [0.48, 2.265],
  [0.61, 1.154],
];
for (const s of sides) {
  const z = s * 0.422;
  plate(cab, windowProfile, z, 0.008, 0x608596, pane, 0);
  for (let i = 0; i < windowProfile.length; i++) {
    pipe(
      cab,
      charcoal,
      [...windowProfile[i], z],
      [...windowProfile[(i + 1) % windowProfile.length], z],
      0.036,
    );
  }
  pipe(cab, charcoal, [-0.222, 1.12, z], [-0.222, 2.39, z], 0.02);
  pipe(cab, charcoal, [-0.22, 1.51, z], [0.569, 1.51, z], 0.014);
  pipe(cab, metal, [0.39, 1.3, z + s * 0.038], [0.39, 1.466, z + s * 0.038], 0.017);
  box(cab, frame, [0.422, 2.37, z], [0.126, 0.092, 0.098], steel);
  box(cab, 0xf4efe2, [0.488, 2.37, z], [0.012, 0.063, 0.078], glass);
}
box(cab, 0x405e6e, [-0.56, 1.72, 0], [0.012, 1.21, 0.82], pane);
box(cab, 0x6892a8, [0.545, 1.725, 0], [0.012, 1.18, 0.814], pane).rotation.z = 0.116;
for (const y of [1.14, 2.3])
  pipe(cab, charcoal, [y === 1.14 ? 0.61 : 0.483, y, -0.418], [y === 1.14 ? 0.61 : 0.483, y, 0.418], 0.033);
pipe(cab, charcoal, [0.625, 1.15, 0.22], [0.536, 2.035, -0.125], 0.009);
pipe(cab, charcoal, [0.56, 1.76, -0.125], [0.5, 2.25, -0.125], 0.014);
rounded(cab, charcoal, [-0.174, 1.351, 0], [0.435, 0.159, 0.467], rubber, 0.06);
rounded(cab, 0x596062, [-0.394, 1.632, 0], [0.113, 0.56, 0.452], rubber, 0.05).rotation.z = 0.14;
rounded(cab, charcoal, [-0.439, 1.969, 0], [0.103, 0.157, 0.296], rubber, 0.035);
for (const s of sides) {
  rounded(cab, frame, [-0.079, 1.444, s * 0.296], [0.41, 0.148, 0.104], rubber);
  pipe(cab, charcoal, [0.072, 1.482, s * 0.295], [0.112, 1.672, s * 0.298], 0.02);
}
hose(
  cab,
  [
    [0.32, 2.32, 0.421],
    [0.444, 2.27, 0.627],
    [0.524, 2.125, 0.627],
  ],
  0.014,
);
rounded(cab, charcoal, [0.526, 2.11, 0.622], [0.045, 0.205, 0.117], rubber);
box(cab, 0x879ca5, [0.552, 2.11, 0.622], [0.008, 0.172, 0.095], glass);

// Side access panel, external grab rail, wiper drive and seat padding.
rounded(cab, yellow, [0.044, 0.954, 0.438], [1.01, 0.343, 0.041], enamel, 0.019);
// The decal sits on the flat part of the access panel, clear of the grab rail.
const logo = paint.clone();
logo.name = "Filsi";
const decal = new T.PlaneGeometry(0.842, (0.842 * 57) / 177);
const uv = decal.attributes.uv;
for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
shape(cab, decal, logo, 0xffffff, [0.024, 0.954, 0.461], [1, 1, 1]);
hose(
  cab,
  [
    [0.528, 0.99, 0.461],
    [0.561, 1.079, 0.492],
    [0.559, 1.436, 0.492],
    [0.518, 1.564, 0.457],
  ],
  0.014,
  metal,
);
for (const y of [1.22, 2.18]) box(cab, metal, [-0.223, y, 0.448], [0.042, 0.109, 0.032], steel);
for (let i = 0; i < 5; i++) box(cab, 0x55595a, [-0.342, 1.484 + i * 0.069, 0], [0.029, 0.05, 0.391], rubber);
box(cab, frame, [0.542, 1.205, -0.054], [0.11, 0.135, 0.52], steel);
hose(
  body,
  [
    [-0.368, 1.184, -0.461],
    [-0.343, 1.236, -0.615],
    [0.257, 1.236, -0.615],
    [0.337, 1.01, -0.617],
  ],
  0.014,
  frame,
);

// Handrails, valve hoses and couplings at the boom foot.
for (const s of sides) {
  hose(
    body,
    [
      [0.289, 0.903, -0.228 + s * 0.171],
      [0.33, 1.103, -0.24 + s * 0.193],
      [0.508, 1.178, -0.232 + s * 0.162],
      [0.62, 1.056, -0.216 + s * 0.12],
    ],
    0.016,
  );
  pipe(body, metal, [0.281, 0.88, -0.228 + s * 0.171], [0.297, 0.97, -0.228 + s * 0.171], 0.024);
}
for (const x of [-0.425, 0.477]) {
  for (const y of [0.823, 1.082]) axle(cab, x, y, 0.458, 0.009, 0.009, metal);
}
// Boom, dipper and digging bucket.
// Hose bundles arch over the main pin, with steel crimps near the valves.
const pivot = group(base, "Kingpost");
pivot.position.set(0.54, 0.91, -0.216);
box(pivot, frame, [-0.025, -0.103, 0], [0.334, 0.4, 0.392], steel);
const boom = group(pivot, "Boom");
boom.rotation.z = 0.29;
plate(
  boom,
  [
    [-0.105, 0.056],
    [0.006, -0.107],
    [0.112, -0.05],
    [0.88, 1.117],
    [1.056, 1.234],
    [2.015, 1.526],
    [2.087, 1.664],
    [1.987, 1.721],
    [0.93, 1.599],
    [0.706, 1.399],
  ],
  0,
  0.212,
  yellow,
);
for (const s of sides) {
  const z = s * 0.115;
  plate(
    boom,
    [
      [0.16, 0.126],
      [0.839, 1.18],
      [1.04, 1.324],
      [1.73, 1.547],
      [1.02, 1.46],
      [0.82, 1.36],
    ],
    z,
    0.006,
    gold,
    enamel,
    0.002,
  );
  hose(
    boom,
    [
      [0.05, 0.17, z],
      [0.75, 1.401, z],
      [1.026, 1.56, z],
      [1.7, 1.642, z],
      [1.982, 1.581, z],
    ],
    0.013,
    frame,
  );
  hose(
    boom,
    [
      [0.057, 0.154, z],
      [0.77, 1.369, z],
      [1.06, 1.517, z],
      [1.73, 1.626, z],
    ],
    0.009,
    chrome,
    steel,
  );
  for (let i = 0; i < 3; i++)
    box(boom, charcoal, [1.15 + i * 0.218, 1.56 + i * 0.03, z], [0.032, 0.094, 0.018], steel);
}
plate(
  boom,
  [
    [0.733, 1.401],
    [0.846, 1.694],
    [0.948, 1.693],
    [1.056, 1.533],
  ],
  0,
  0.153,
  yellow,
);
plate(
  boom,
  [
    [0.818, 1.17],
    [0.956, 1.14],
    [1.085, 1.282],
    [0.864, 1.348],
  ],
  0,
  0.162,
  yellow,
);
pin(boom, 0, 0, 0.458, 0.105);
pin(boom, 2, 1.62, 0.31, 0.089);
for (const s of sides) {
  for (const z of [0.122, 0.155]) {
    hose(
      boom,
      [
        [1.56, 1.625, s * z],
        [1.82, 1.71, s * z],
        [2.044, 1.767, s * z],
        [2.162, 1.524, s * z],
        [2.154, 1.23, s * 0.104],
      ],
      0.011,
    );
    pipe(boom, metal, [1.58, 1.633, s * z], [1.662, 1.658, s * z], 0.014);
  }
  box(boom, frame, [1.74, 1.667, s * 0.14], [0.032, 0.04, 0.085], steel).rotation.z = 0.28;
}
const stick = group(boom, "Dipper");
stick.position.set(2, 1.62, 0);
plate(
  stick,
  [
    [-0.193, 0.269],
    [-0.105, 0.39],
    [0.071, 0.299],
    [0.142, 0.034],
    [0.871, -2.027],
    [0.81, -2.136],
    [0.715, -2.07],
    [-0.138, -0.015],
  ],
  0,
  0.165,
  yellow,
);
for (const s of sides) {
  hose(
    stick,
    [
      [0.044, 0.096, s * 0.106],
      [0.222, -0.56, s * 0.104],
      [0.598, -1.565, s * 0.104],
      [0.742, -1.933, s * 0.104],
    ],
    0.013,
  );
  box(stick, frame, [0.321, -0.81, s * 0.099], [0.14, 0.048, 0.025], steel).rotation.z = 0.37;
}
plate(
  stick,
  [
    [0.05, 0.091],
    [0.292, -0.073],
    [0.295, -0.143],
    [0.146, -0.289],
  ],
  0,
  0.152,
  yellow,
);
pin(stick, 0.79, -2.05, 0.338, 0.082);
const bucket = group(stick, "Bucket");
bucket.position.set(0.79, -2.05, 0);
const cheek = [
  [-0.41, -0.412],
  [-0.178, -0.291],
  [-0.074, -0.068],
  [0.129, -0.072],
  [0.219, -0.204],
  [0.188, -0.39],
  [0.062, -0.483],
  [-0.22, -0.505],
];
for (const s of sides) {
  plate(bucket, cheek, s * 0.22, 0.022, 0x47443c, steel);
  plate(
    bucket,
    [
      [-0.089, -0.175],
      [-0.081, 0.04],
      [0.164, 0.145],
      [0.218, 0.069],
      [0.14, -0.138],
    ],
    s * 0.107,
    0.033,
    frame,
    steel,
  );
}
for (let i = 3; i < cheek.length; i++) {
  const a = cheek[i],
    b = cheek[(i + 1) % cheek.length];
  box(
    bucket,
    0x423e37,
    [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0],
    [Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.015, 0.03, 0.452],
    steel,
  ).rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
}
for (let i = -2; i <= 2; i++)
  plate(
    bucket,
    [
      [-0.49, -0.41],
      [-0.43, -0.385],
      [-0.31, -0.449],
      [-0.335, -0.487],
    ],
    i * 0.096,
    0.055,
    metal,
    steel,
    0.004,
  );
for (const side of sides) {
  plate(
    bucket,
    [
      [0.061, -0.133],
      [0.145, -0.143],
      [0.194, -0.204],
      [0.154, -0.342],
      [0.103, -0.32],
    ],
    side * 0.241,
    0.009,
    metal,
    steel,
    0.002,
  );
  for (const [x, y] of [
    [0.102, -0.173],
    [0.137, -0.282],
  ])
    axle(bucket, x, y, side * 0.252, 0.01, 0.019, charcoal);
}
// Wear strips on the bucket shell and a polished cutting edge.
for (const z of [-0.157, 0, 0.157]) {
  hose(
    bucket,
    [
      [0.217, -0.219, z],
      [0.19, -0.395, z],
      [0.058, -0.489, z],
      [-0.22, -0.512, z],
      [-0.36, -0.448, z],
    ],
    0.013,
    metal,
    steel,
  );
}
for (const s of sides) {
  hose(
    bucket,
    [
      [-0.399, -0.42, 0.235 * s],
      [-0.236, -0.5, 0.235 * s],
      [0.064, -0.481, 0.235 * s],
      [0.182, -0.388, 0.235 * s],
    ],
    0.01,
    0x948977,
    steel,
  );
}
box(bucket, 0xa19886, [-0.381, -0.417, 0], [0.073, 0.022, 0.458], steel).rotation.z = -0.42;
pin(bucket, 0.168, 0.091, 0.304, 0.049);

// Barrel and piston anchors live in the parent and child joint spaces respectively.
function hydraulic(parent, joint, from, to, radius, color) {
  const actuator = group(parent, joint.name + "Cylinder");
  const a = new T.Vector3(...from);
  const end = new T.Vector3(...to).applyQuaternion(joint.quaternion).add(joint.position);
  const length = a.distanceTo(end);
  actuator.position.copy(a);
  actuator.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(a).normalize());
  pipe(actuator, color, [0, 0, 0], [0, length * 0.56, 0], radius, enamel);
  pipe(actuator, charcoal, [0, length * 0.53, 0], [0, length * 0.59, 0], radius * 1.1);
  pipe(actuator, chrome, [0, length * 0.35, 0], [0, length, 0], radius * 0.57);
  axle(actuator, 0, 0, 0, radius * 3, radius * 1.12, metal);
  axle(joint, ...to, radius * 3.1, radius * 1.1, frame);
}
hydraulic(pivot, boom, [0.227, -0.174, 0], [0.935, 1.237, 0], 0.064, charcoal);
hydraulic(boom, stick, [0.901, 1.642, 0], [-0.086, 0.306, 0], 0.054, charcoal);
// Both links share an elbow pin. Their local X axes point towards it.
const elbow = new T.Vector3(1.005, -1.692, 0);
function linkage(name, origin, offset) {
  const link = group(stick, name);
  link.position.copy(origin);
  const axis = elbow.clone().sub(origin);
  const length = axis.length();
  link.rotation.z = Math.atan2(axis.y, axis.x);
  link.userData.length = length;
  for (const side of sides) {
    const z = offset * side;
    rounded(link, frame, [length / 2, 0, z], [length, 0.073, 0.028], steel, 0.012);
    for (const x of [0, length]) axle(link, x, 0, z, 0.036, 0.054, metal);
  }
  return link;
}
const rocker = linkage("Rocker", new T.Vector3(0.685, -1.744, 0), 0.142);
pin(rocker, 0, 0, 0.343, 0.049);
pin(rocker, rocker.userData.length, 0, 0.35, 0.048);
linkage("BucketLink", bucket.position.clone().add(new T.Vector3(0.168, 0.091, 0)), 0.076);
const cylinder = group(stick, "BucketCylinder");
cylinder.position.set(0.252, -0.117, 0);
const axis = elbow.clone().sub(cylinder.position);
cylinder.rotation.z = Math.atan2(axis.y, axis.x);
pin(cylinder, 0, 0, 0.213, 0.057);
pipe(cylinder, charcoal, [0, 0, 0], [1.06, 0, 0], 0.053);
pipe(cylinder, metal, [1.035, 0, 0], [1.088, 0, 0], 0.056);
const piston = group(cylinder, "BucketRod");
piston.position.x = axis.length();
pipe(piston, chrome, [-0.98, 0, 0], [0, 0, 0], 0.028);
axle(piston, 0, 0, 0, 0.095, 0.056, frame);

// Longitudinal section. Show the start of the cable run below the bucket.
const site = group(scene, "Ground");
soilMat.name = "CutSoil";
const topsoil = paint.clone();
topsoil.name = "Verge";
box(site, 0xbfb5ac, [0, -1.34, -0.31], [6.3, 0.28, 3.54], soilMat);
function bank(x, z, w, d) {
  box(site, 0xc8bcac, [x, -0.694, z], [w, 1.012, d], soilMat);
  box(site, 0x927c69, [x, -0.103, z], [w, 0.17, d], soilMat);
  box(site, 0xdac6a9, [x, -0.011, z], [w, 0.016, d], topsoil);
}
bank(-1.765, -0.31, 2.77, 3.54);
bank(1.385, -1.456, 3.53, 1.248);
bank(-0.029, 0.938, 0.702, 1.044);
// The near bank is cut down towards the exposed end of the ducts.
const section = group(site, "Section");
section.position.y = -1.145;
const profile = [
  [0.322, 1.144],
  [0.58, 1.144],
  [0.75, 1.06],
  [1.02, 0.746],
  [1.47, 0.444],
  [1.75, 0.248],
  [2.43, 0.114],
  [3.15, 0.082],
];
plate(section, [[0.322, 0], ...profile, [3.15, 0]], 0.938, 1.044, 0xc8bcac, soilMat, 0);
for (let i = 1; i < profile.length; i++) {
  const [x, y] = profile[i - 1],
    [u, v] = profile[i];
  if (i === 1) {
    plate(
      section,
      [
        [x, y],
        [u, v],
        [u, v + 0.012],
        [x, y + 0.012],
      ],
      0.938,
      1.044,
      0xcac0ac,
      topsoil,
      0,
    );
    continue;
  }
  plate(
    section,
    [
      [x, y],
      [u, v],
      [u, v + 0.01],
      [x, y + 0.01],
    ],
    0.938,
    1.044,
    0x72583e,
    sand,
    0,
  );
  // Irregular loose earth on the sloping bank; zero displacement at the cut faces.
  function looseEarth(t, z) {
    const px = x + t * (u - x);
    const y0 = y + t * (v - y);
    const envelope = Math.sin((Math.PI * (z - 0.416)) / 1.044);
    return (
      y0 + 0.009 + envelope * (0.045 + 0.023 * Math.sin(13 * px + z * 6) + 0.016 * Math.sin(29 * z + px * 5))
    );
  }
  const slope = new T.PlaneGeometry(u - x, 1.044, Math.ceil((u - x) * 23), 24).rotateX(-Math.PI / 2);
  const vertices = slope.attributes.position;
  for (let n = 0; n < vertices.count; n++) {
    const t = vertices.getX(n) / (u - x) + 0.5;
    const z = vertices.getZ(n) + 0.938;
    vertices.setY(n, looseEarth(t, z));
  }
  slope.computeVertexNormals();
  shape(section, slope, sand, 0x76573d, [(x + u) / 2, 0, 0.938], [1, 1, 1]);
  for (let n = 0; n < Math.ceil((u - x) * 166); n++) {
    const t = random(),
      r = 0.007 + 0.039 * random() ** 3;
    const z = 0.46 + random() * 0.94;
    shape(
      section,
      rock,
      sand,
      n % 3 ? 0x73543c : 0x9c8263,
      [x + t * (u - x), looseEarth(t, z) - 0.003, z],
      [r, r * 0.73, r * 0.91],
    ).rotation.y = n;
  }
}

box(site, 0xd4b689, [1.736, -1.166, -0.208], [2.828, 0.068, 1.248], sand);
box(site, 0xbfb5ac, [1.736, -1.1725, 0.938], [2.828, 0.055, 1.044], soilMat);
for (const z of [-0.409, -0.09, 0.229]) {
  pipe(site, 0xad4a24, [2.158, -1.025, z], [3.134, -1.025, z], 0.105, rubber);
  for (let i = 0; i < 26; i++) {
    const x = 2.16 + i * 0.038;
    pipe(site, 0x88371c, [x, -1.025, z], [x + 0.017, -1.025, z], 0.11, rubber);
  }
  pipe(site, charcoal, [3.134, -1.025, z], [3.145, -1.025, z], 0.085);
  pipe(site, charcoal, [2.148, -1.025, z], [2.16, -1.025, z], 0.087);
  const tip = 1.89 + z * 0.32;
  pipe(site, 0x25282b, [tip, -1.025, z], [2.152, -1.025, z], 0.058, rubber);
  pipe(site, 0x97918a, [tip - 0.018, -1.025, z], [tip, -1.025, z], 0.048);
  pipe(site, 0xb36a37, [tip - 0.022, -1.025, z], [tip - 0.018, -1.025, z], 0.028);
}

// Vary the spoil ridge continuously, with granular edges and scattered stones.
const ridge = new T.PlaneGeometry(3.13, 1.176, 56, 22).rotateX(-Math.PI / 2);
const pos = ridge.attributes.position;
function mound(x, z) {
  return (
    Math.max(0, 1 - (z / 0.586) ** 2) *
    Math.max(0, 1 - (x / 1.56) ** 4) *
    (0.19 + 0.062 * Math.sin(6 * x) + 0.037 * Math.cos(13 * z + 2 * x))
  );
}
for (let i = 0; i < pos.count; i++) pos.setY(i, mound(pos.getX(i), pos.getZ(i)) * (0.935 + 0.13 * random()));
ridge.computeVertexNormals();
shape(site, ridge, sand, 0x775942, [1.502, 0, -1.448], [1, 1, 1]);
for (let i = 0; i < 1100; i++) {
  const x = random() * 3.04 - 1.52,
    z = random() * 1.14 - 0.57;
  const r = 0.007 + random() ** 3 * 0.049;
  shape(
    site,
    rock,
    paint,
    [0x4c3a2a, 0x76513a, 0x8c6b50, 0x64503a][i % 4],
    [x + 1.502, mound(x, z) - 0.009, z - 1.448],
    [r, 0.77 * r, r * 0.9],
  ).rotation.y = i;
}
for (let i = 0; i < 470; i++) {
  const x = 6.26 * random() - 3.13;
  const z = random() * 3.49 - 2.055;
  const r = 0.008 + 0.041 * random() ** 4;
  const y = x < -0.38 || z < -0.832 || (x < 0.322 && z > 0.416) ? -0.004 : -1.13;
  if ((x > 1.8 && z < 0.4) || (x > 0.322 && z > 0.416)) continue;
  shape(site, rock, paint, i % 3 ? 0x645442 : 0x99805e, [x, y, z], [r, 0.6 * r, r]).rotation.y = i;
}
// Plants and loose material break up the cut edge and the excavation floor.
const blades = [],
  colors = [];
for (let i = 0; i < 6500; i++) {
  const x = random() * 6.25 - 3.13,
    z = random() * 3.49 - 2.055;
  if (x > -0.4 || (z < 1.01 && z > -1.02)) continue;
  const h = 0.03 + random() ** 2 * 0.132;
  blades.push(x - 0.006, -0.007, z, x + 0.006, -0.007, z, x + 0.05 * random(), h, z + 0.04 * random());
  colors.push(0.052, 0.05, 0.018, 0.052, 0.05, 0.018, 0.19 + random() * 0.23, 0.21 + random() * 0.15, 0.06);
}
const grass = new T.BufferGeometry();
grass.setAttribute("position", new T.Float32BufferAttribute(blades, 3));
grass.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
grass.computeVertexNormals();
const leaf = paint.clone();
leaf.side = T.DoubleSide;
shape(site, grass, leaf, 0xffffff, [0, 0, 0], [1, 1, 1]);
for (let i = 0; i < 640; i++) {
  const x = random() * 3.4 - 0.31;
  const z = random() * 1.14 - 0.785;
  const r = 0.013 + random() ** 3 * 0.082;
  const edge = Math.abs(z + 0.21) > 0.46;
  if (x > 0.63 && !edge) continue;
  const h = x < 0.63 ? Math.max(-1.14, -1.082 - x * 0.29) : -1.13;
  shape(site, rock, sand, i % 3 ? 0x816347 : 0x604c3e, [x, h, z], [r, 0.82 * r, r * 0.9]).rotation.y = i;
}
for (const s of sides) {
  for (let i = 0; i < 23; i++) {
    const x = -3.11 + 0.111 * i;
    box(site, 0x64543d, [x, -0.002, s * 0.615], [0.038, 0.006, 0.264], sand).rotation.y = 0.14;
  }
}
await exportModel("excavation.glb");
