import * as T from "three";

// The cut faces stay vertical. The surface varies gradually around the pads.
export function buildVerge(parent, shape, random, paint) {
  const ground = paint.clone();
  ground.name = "Verge";
  const tracks = (x, z) => {
    const center = -3.2 + 0.19 * Math.sin(z * 0.29);
    return Math.max(...[-0.48, 0.48].map((offset) => 1 - T.MathUtils.smoothstep(Math.abs(x - center - offset), 0.08, 0.32)));
  };
  const height = (x, z) => {
    const pad = Math.max(Math.abs(x) - 2.4, Math.abs(z) - 2.4);
    const edge = Math.min(x + 5.5, 3.1 - x, 11.5 - Math.abs(z), pad);
    return (
      T.MathUtils.smoothstep(edge, 0, 0.8) *
      (0.05 + 0.035 * Math.sin(x * 3 + z) * Math.cos(1.7 * z) + 0.025 * Math.sin(z * 5.3 + x))
    ) - 0.035 * tracks(x, z);
  };
  const top = new T.PlaneGeometry(8.6, 23, 52, 124).rotateX(-Math.PI / 2);
  const p = top.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i) - 1.2, p.getZ(i)));
  top.computeVertexNormals();
  shape(parent, top, ground, 0xffffff, [-1.2, 0, 0], [1, 1, 1]);

  // Individual tapering blades in patches, with a sparser service path.
  const positions = [],
    colors = [];
  const base = new T.Color(),
    tip = new T.Color();
  for (let i = 0; i < 8600; i++) {
    const x = random() * 8.42 - 5.41,
      z = random() * 22.84 - 11.42;
    const y = height(x, z);
    if (Math.abs(Math.abs(x) - 1.9) < 0.58 && Math.abs(Math.abs(z) - 1.9) < 0.58) continue;
    if (random() < tracks(x, z) * 0.96) continue;
    const meadow = x < -2.55 || Math.abs(z) > 8.35;
    if (!meadow && random() > 0.16) continue;
    const clump = 0.5 + 0.3 * Math.cos(2.5 * x + z) + 0.2 * Math.sin(z * 4.6 - x * 1.5);
    const length = (meadow ? 0.14 : 0.05) + clump * random() * (meadow ? 0.42 : 0.09);
    base.setHex(0x303620);
    tip.setHex(random() > 0.71 ? 0x9b8a66 : 0x707a4e).multiplyScalar(0.5 + random() * 0.72);
    for (let j = 0; j < 4; j++) {
      const a = random() * Math.PI * 2;
      const dx = Math.cos(a),
        dz = Math.sin(a);
      const w = 0.009 + random() * 0.012;
      const X = x + dx * 0.045,
        Z = z + dz * 0.045;
      positions.push(
        X - w * dz,
        y - 0.03,
        Z + w * dx,
        X + w * dz,
        y - 0.03,
        Z - w * dx,
        X + dx * length * 0.55 + 0.03,
        y + length * (0.6 + 0.4 * random()),
        Z + dz * length * 0.55,
      );
      colors.push(...base.toArray(), ...base.toArray(), ...tip.toArray());
    }
  }
  const grass = new T.BufferGeometry();
  grass.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  grass.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  grass.computeVertexNormals();
  const blades = paint.clone();
  blades.side = T.DoubleSide;
  shape(parent, grass, blades, 0xffffff, [0, 0, 0], [1, 1, 1]);
  const stone = new T.IcosahedronGeometry();
  for (let i = 0; i < 590; i++) {
    const x = random() * 8.28 - 5.35,
      z = random() * 22.7 - 11.35;
    const size = 0.03 + random() ** 4 * 0.22;
    const tint = [0x675e51, 0x554937, 0x7d7a71, 0x4c4940][i % 4];
    shape(parent, stone, paint, tint, [x, height(x, z), z], [size, size * 0.58, size * 0.86]).rotation.y = i;
  }
}
