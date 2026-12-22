// Wrap each stone at the texture boundary, including the smaller fragments.
const fract = (x) => x - Math.floor(x);
const hash = (x, y) => fract(Math.sin(x * 103.7 + y * 311.9) * 43758.5453);

function stone(u, v, count) {
  const x = u * count,
    y = v * count;
  let nearest = 4,
    second = 4,
    tone = 0,
    slope = 0;
  for (let i = Math.floor(x) - 1; i <= Math.floor(x) + 1; i++) {
    for (let j = Math.floor(y) - 1; j <= Math.floor(y) + 1; j++) {
      const a = (i + count) % count,
        b = (j + count) % count;
      const dx = x - i - 0.1 - 0.8 * hash(a, b);
      const dy = y - j - 0.1 - 0.8 * hash(b, a + 47);
      const distance = dx * dx + dy * dy;
      if (distance < nearest) {
        second = nearest;
        nearest = distance;
        tone = hash(a + 11, b + 29);
        slope = dx * (tone - 0.5) + dy * (hash(b + 81, a) - 0.5);
      } else if (distance < second) second = distance;
    }
  }
  const ridge = Math.min(1, 5 * (Math.sqrt(second) - Math.sqrt(nearest)));
  return { ridge, tone, slope };
}

export function ballast(u, v, clouds, grain) {
  const coarse = stone(u, v, 42);
  const fine = stone(u, v, 96);
  const fragment = coarse.ridge < 0.45 ? fine : coarse;
  const h = fragment.ridge * 0.35 + coarse.ridge * 0.24 + fragment.slope * 0.48 + grain * 0.14;
  const light = 35 + fragment.tone * 54 + clouds * 33 + h * 72 - 32 * (1 - coarse.ridge);
  const warm = (fragment.tone - 0.5) * 16;
  return { rgb: [light + warm, light, light - warm], h };
}

export function enamel(u, v, noise, clouds, grain) {
  const drips = noise(u, v * 0.075, 94) * 0.6 + noise(u, v * 0.25, 37) * 0.4;
  const stain = Math.max(0, 0.68 - drips) * Math.max(0, 0.78 - clouds);
  const level = 213 + clouds * 26 + grain * 13 - stain * 88;
  return {
    rgb: [level + stain * 31, level, level - stain * 22],
    h: grain * 0.08 + clouds * 0.18 + drips * 0.19,
  };
}
