import { readFile } from "node:fs/promises";
import { ballast, enamel } from "./surfaces.mjs";
import sharp from "sharp";
import * as T from "three";
import { MeshBVH } from "three-mesh-bvh";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// A repeatable, tileable noise field for the material maps.
function noise(u, v, n) {
  function hash(x, y) {
    let h = Math.imul(x % n, 374761393) + Math.imul(y % n, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const x = Math.floor(u * n),
    y = Math.floor(v * n);
  const a = T.MathUtils.smoothstep(u * n - x, 0, 1),
    b = T.MathUtils.smoothstep(v * n - y, 0, 1);
  return T.MathUtils.lerp(
    T.MathUtils.lerp(hash(x, y), hash(x + 1, y), a),
    T.MathUtils.lerp(hash(x, y + 1), hash(x + 1, y + 1), a),
    b,
  );
}

export async function finishMaterials(doc) {
  for (const material of doc.getRoot().listMaterials()) {
    const name = material.getName();
    if (name === "Filsi") {
      const png = await readFile(new URL("../../public/media/filsi-logo.png", import.meta.url));
      const logo = doc.createTexture(name).setImage(png).setMimeType("image/png");
      material.setBaseColorTexture(logo).setAlphaMode("BLEND");
      continue;
    }
    if (!["Concrete", "Verge", "Soil", "Timber", "Zinc", "Sand", "Enamel", "Ballast", "CutSoil"].includes(name))
      continue;
    const width = name === "Ballast" || name === "Verge" || name === "CutSoil" ? 512 : 320;
    const pixels = new Uint8ClampedArray(width * width * 3);
    const relief = new Float32Array(width * width);
    for (let i = 0; i < relief.length; i++) {
      const u = (i % width) / width,
        v = Math.floor(i / width) / width;
      const grain = noise(u, v, width),
        grit = noise(u, v, 128);
      const clouds = noise(u, v, 5) * 0.4 + noise(u, v, 14) * 0.3 + noise(u, v, 42) * 0.3;
      const detail = clouds * 0.38 + grain * 0.32 + grit * 0.3;
      let rgb,
        h = detail;
      if (name === "Ballast") {
        ({ rgb, h } = ballast(u, v, clouds, grain));
      } else if (name === "Enamel") {
        ({ rgb, h } = enamel(u, v, noise, clouds, grain));
      } else if (name === "Verge") {
        const moss = T.MathUtils.smoothstep(clouds + 0.24 * (grit - 0.5), 0.34, 0.66);
        const light = 0.37 + detail * 0.97;
        rgb = [(105 - 45 * moss) * light, (90 - 17 * moss) * light, (61 - 23 * moss) * light];
      } else if (name === "CutSoil") {
        // Fine aggregate over irregular sediment bands on the open trench face.
        const strata = noise(u, v * 5 + clouds * .25, 8);
        const gritLayer = ballast(u, v, clouds, grain);
        const stone = Math.max(0, gritLayer.h - .36);
        const value = 33 + 33 * detail + 36 * clouds + 34 * strata + 50 * stone;
        rgb = [value * 1.06, value * .84, value * .64];
        h = detail * .62 + stone * .6 + strata * .11;
      } else if (name === "Soil") {
        const band = noise(u, v * 3 + 0.06 * clouds, 9);
        const light = 0.18 + detail + band * 0.47;
        rgb = [108 * light, 80 * light, 59 * light];
      } else if (name === "Timber") {
        const rings = noise(u * 0.09, v + 0.015 * clouds, 85);
        h = rings * 0.6 + grain * 0.4;
        const light = 0.49 + h * 0.7;
        rgb = [189 * light, 146 * light, 94 * light];
      } else {
        const level = name === "Zinc" ? 220 + detail * 35 : 125 + detail * 120;
        rgb = [level, level, level];
      }
      pixels.set(rgb, i * 3);
      relief[i] = h;
    }
    const normals = new Uint8ClampedArray(pixels.length);
    const intensity = {
      Ballast: 2.4,
      Enamel: 0.48,
      Zinc: 0.28,
      Timber: 0.64,
      Concrete: 0.8,
      Verge: 2.2,
      Soil: 1.75,
      CutSoil: 1.6,
      Sand: 1.1,
    }[name];
    const normal = new T.Vector3();
    for (let i = 0; i < relief.length; i++) {
      const dx = relief[i] - relief[i % width === width - 1 ? i - width + 1 : i + 1];
      const dy = relief[i] - relief[(i + width) % relief.length];
      normal.set(dx * intensity, dy * intensity, 1).normalize();
      normals.set([(normal.x + 1) * 127.5, (normal.y + 1) * 127.5, (normal.z + 1) * 127.5], i * 3);
    }
    async function texture(buffer) {
      const jpeg = await sharp(buffer, { raw: { width, height: width, channels: 3 } })
        .jpeg({ quality: 82, chromaSubsampling: "4:4:4" })
        .toBuffer();
      return doc.createTexture().setImage(jpeg).setMimeType("image/jpeg");
    }
    material.setBaseColorTexture(await texture(pixels));
    material.setNormalTexture(await texture(normals));
  }
}

// Bake local occlusion in the assembled pose. Short rays keep detached parts
// from carrying large, stationary shadows during the exploded view.
export function bakeOcclusion(scene) {
  scene.updateMatrixWorld(true);
  const meshes = [],
    world = [];
  scene.traverse((m) => {
    if (!m.isMesh) return;
    meshes.push(m);
    const g = m.geometry.clone().applyMatrix4(m.matrixWorld);
    for (const key of Object.keys(g.attributes)) if (key !== "position") g.deleteAttribute(key);
    world.push(g);
  });
  const tree = new MeshBVH(mergeGeometries(world));
  const ray = new T.Ray(),
    normal = new T.Vector3(),
    transform = new T.Matrix3();
  const rays = Array.from({ length: 24 }, (_, i) =>
    new T.Vector3().setFromSphericalCoords(1, Math.acos(1 - (2 * i + 1) / 24), i * 2.39996323),
  );
  for (const mesh of meshes) {
    const { position, normal: normals, color } = mesh.geometry.attributes;
    transform.getNormalMatrix(mesh.matrixWorld);
    for (let i = 0; i < position.count; i++) {
      normal.fromBufferAttribute(normals, i).applyNormalMatrix(transform);
      ray.origin
        .fromBufferAttribute(position, i)
        .applyMatrix4(mesh.matrixWorld)
        .addScaledVector(normal, 0.004);
      let occlusion = 0,
        total = 0;
      for (const direction of rays) {
        const weight = direction.dot(normal);
        if (weight <= 0) continue;
        ray.direction.copy(direction);
        const hit = tree.raycastFirst(ray, T.DoubleSide, 0.001, 0.7);
        if (hit) occlusion += weight * (1 - hit.distance / 0.7);
        total += weight;
      }
      const light = 1 - ((mesh.material.name === "Zinc" ? 0.53 : 0.84) * occlusion) / total;
      color.setXYZ(i, color.getX(i) * light, color.getY(i) * light, color.getZ(i) * light);
    }
  }
}
