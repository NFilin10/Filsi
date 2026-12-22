import { bakeOcclusion, finishMaterials } from "./finish.mjs";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fileURLToPath } from "node:url";
import { NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression, KHRMeshQuantization } from "@gltf-transform/extensions";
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
const steel = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.48, roughness: 0.42 });
const glass = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.19, roughness: 0.15 });
steel.name = "Zinc";
const [soilMat, sand, concrete, timber, rubber] = ["Soil", "Sand", "Concrete", "Timber", "Rubber"].map(
  (name) => {
    const m = paint.clone();
    m.name = name;
    return m;
  },
);
rubber.roughness = 0.54;
const zinc = 0xd3dbdf,
  iron = 0x98a9af,
  dark = 0x303d45,
  silver = 0xe6edf0;
const orange = 0xb34318,
  amber = 0xffb429,
  black = 0x202c34;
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
function rounded(parent, color, pos, size, material, radius = 0.025) {
  return shape(parent, new RoundedBoxGeometry(...size, 1, radius), material, color, pos, [1, 1, 1]);
}

// Angle steel: two flanges along the length of each structural member.
const angle = mergeGeometries([
  new T.BoxGeometry(0.145, 1, 1).translate(-0.4275, 0, 0),
  new T.BoxGeometry(0.855, 1, 0.145).translate(0.0725, 0, -0.4275),
]);
function beam(parent, color, from, to, width, geometry = angle, material = steel) {
  const a = new T.Vector3(...from),
    b = new T.Vector3(...to);
  const mid = a.clone().lerp(b, 0.5);
  const mesh = shape(parent, geometry, material, color, mid.toArray(), [width, a.distanceTo(b), width]);
  mesh.quaternion.setFromUnitVectors(up, b.sub(a).normalize());
  return mesh;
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
  beam(parent, black, [x + 0.021, y + 0.13, z - 0.04], [x + 0.021, y, z + 0.04], 0.042, cube, paint);
  beam(parent, black, [x + 0.021, y, z + 0.04], [x + 0.021, y, z - 0.045], 0.042, cube, paint);
  beam(parent, black, [x + 0.021, y, z - 0.045], [x + 0.021, y - 0.13, z + 0.04], 0.042, cube, paint);
}
// Merge fixed parts within each moving assembly to limit draw calls.
let triangles = 0;
function bake(parent, textures) {
  const batches = new Map();
  for (const child of [...parent.children]) {
    if (child.isGroup) {
      bake(child, textures);
      continue;
    }
    child.updateMatrix();
    const geometry = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry.clone();
    geometry.applyMatrix4(child.matrix);
    const pos = geometry.attributes.position;
    const uv = new T.BufferAttribute(new Float32Array(pos.count * 2), 2);
    const mat = child.material.name;
    const tile = mat === "Verge" ? 6 : mat === "Soil" ? 3.5 : 1.8;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i);
      if (mat === "Ballast" && Math.abs(geometry.attributes.normal.getY(i)) < 0.5)
        uv.setXY(i, (x + z) / 3.5, y / 3.5);
      else if (mat === "Enamel") uv.setXY(i, (x + z) / 2.5, (y + z * 0.2) / 2.5);
      else if (mat === "Ballast") uv.setXY(i, x / 3.5, z / 3.5);
      else if (mat === "Timber") uv.setXY(i, x / 2.5, z / 2.5);
      else if (mat === "CutSoil") uv.setXY(i, (x + z) / 4.1, (y + parent.position.y) / 2.5);
      else if (mat === "Soil") uv.setXY(i, (x + z) / tile, y / tile);
      else uv.setXY(i, (x + y * 0.52) / tile, (z + y * 0.77) / tile);
    }
    if (["Zinc", "Concrete", "Soil", "Sand", "Timber", "Verge", "Ballast", "Enamel", "CutSoil"].includes(mat))
      geometry.setAttribute("uv", uv);
    else if (mat !== "Filsi" && !textures.has(mat)) geometry.deleteAttribute("uv");
    const count = geometry.attributes.position.count;
    triangles += count / 3;
    const tint = new T.Color(child.userData.tint);
    const colors = new Uint8Array(count * 3);
    const original = geometry.attributes.color;
    for (let i = 0; i < count; i++) {
      if (original) tint.fromBufferAttribute(original, i);
      colors.set([tint.r * 255, tint.g * 255, tint.b * 255], i * 3);
    }
    geometry.setAttribute("color", new T.BufferAttribute(colors, 3, true));
    if (!batches.has(child.material)) batches.set(child.material, []);
    batches.get(child.material).push(geometry);
    parent.remove(child);
  }
  for (const [material, parts] of batches)
    parent.add(new T.Mesh(mergeVertices(mergeGeometries(parts)), material));
}
async function exportModel(filename, textures = new Map()) {
  bake(scene, textures);
  bakeOcclusion(scene);
  const bytes = await new GLTFExporter().parseAsync(scene, { binary: true });
  await MeshoptEncoder.ready;
  const io = new NodeIO()
    .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
    .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
  const model = await io.readBinary(new Uint8Array(bytes));
  await finishMaterials(model);
  for (const material of model.getRoot().listMaterials()) {
    const png = textures.get(material.getName());
    if (png) material.setBaseColorTexture(model.createTexture().setImage(png).setMimeType("image/png"));
  }
  // Mesh leaves contain positions in metres. Store them in millimetres;
  // the motion groups above the leaves stay in their original coordinate space.
  model.createExtension(KHRMeshQuantization).setRequired(true);
  for (const node of model.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    if (node.listChildren().length) throw new Error("Expected a mesh leaf");
    for (const primitive of mesh.listPrimitives()) {
      const pos = primitive.getAttribute("POSITION"),
        normal = primitive.getAttribute("NORMAL");
      if (pos.getArray().some((v) => Math.abs(v) > 32)) throw new Error("Mesh exceeds quantization range");
      pos.setArray(Int16Array.from(pos.getArray(), (v) => Math.round(v * 1000)));
      normal.setArray(Int8Array.from(normal.getArray(), (v) => Math.round(v * 127))).setNormalized(true);
      const uv = primitive.getAttribute("TEXCOORD_0");
      if (uv) uv.setArray(uv.getArray().map((v) => Math.round(v * 2048) / 2048));
    }
    node.setScale([0.001, 0.001, 0.001]);
  }
  model.createExtension(EXTMeshoptCompression).setRequired(true);
  const output = new URL("../../public/media/services/" + filename, import.meta.url);
  await io.write(fileURLToPath(output), model);
  console.log(triangles, "triangles written to", output.pathname);
}
export {
  scene,
  sides,
  cube,
  rod,
  nut,
  rock,
  paint,
  steel,
  glass,
  soilMat,
  sand,
  concrete,
  timber,
  rubber,
  zinc,
  iron,
  dark,
  silver,
  orange,
  amber,
  black,
  random,
  group,
  shape,
  box,
  rounded,
  beam,
  warning,
  exportModel,
};
