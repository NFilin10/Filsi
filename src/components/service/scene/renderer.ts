import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { contactNetwork } from "./contact-network";
import { powerLines } from "./power-lines";
import { house } from "./house";
import { construction } from "./construction";
import { maintenance } from "./maintenance";
import { interior } from "./interior";
import { excavation } from "./excavation";
import { drawDesign } from "./design";
import { substation } from "./substation";

const animations = { construction, contactNetwork, excavation, house, interior, maintenance, powerLines, substation };
export type AnimationName = keyof typeof animations | "design";

function batchParts(model: T.Object3D, scene: T.Scene) {
  const groups = new Map<string, T.Mesh[]>();
  const batches: { draw: T.InstancedMesh; parts: T.Mesh[] }[] = [];
  const meshes: T.Mesh[] = [];
  model.updateMatrixWorld(true);
  model.traverse((mesh) => {
    if (!(mesh instanceof T.Mesh)) return;
    mesh.geometry.computeBoundingBox();
    meshes.push(mesh);
    if (mesh.matrixWorld.determinant() < 0 || Array.isArray(mesh.material)) return;
    const key = mesh.geometry.uuid + mesh.material.uuid;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(mesh);
  });
  for (const parts of groups.values()) {
    if (parts.length < 3) continue;
    const draw = new T.InstancedMesh(parts[0].geometry, parts[0].material, parts.length);
    draw.frustumCulled = false;
    draw.instanceMatrix.setUsage(T.DynamicDrawUsage);
    for (const part of parts) part.visible = false;
    scene.add(draw);
    batches.push({ draw, parts });
  }

  const transform = new T.Matrix4();
  const matrix = new T.Matrix4();
  const bounds = new T.Box3();
  const box = new T.Box3();
  function measureBounds(camera: T.PerspectiveCamera) {
    model.updateMatrixWorld(true);
    camera.updateMatrixWorld();
    transform.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    bounds.makeEmpty();
    for (const mesh of meshes) {
      matrix.multiplyMatrices(transform, mesh.matrixWorld);
      bounds.union(box.copy(mesh.geometry.boundingBox!).applyMatrix4(matrix));
    }
    return { size: bounds.getSize(new T.Vector3()), center: bounds.getCenter(new T.Vector3()) };
  }

  function updateInstances() {
    if (!batches.length) return;
    model.updateMatrixWorld(true);
    for (const { draw, parts } of batches) {
      parts.forEach((part, i) => draw.setMatrixAt(i, part.matrixWorld));
      draw.instanceMatrix.needsUpdate = true;
    }
  }

  return { measureBounds, updateInstances };
}

function disposeModel(scene: T.Object3D) {
  const resources = new Set<T.BufferGeometry | T.Material | T.Texture | T.InstancedMesh>();
  scene.traverse((node) => {
    if (!(node instanceof T.Mesh || node instanceof T.LineSegments)) return;
    if (node instanceof T.InstancedMesh) resources.add(node);
    resources.add(node.geometry);
    for (const material of [node.material].flat()) {
      resources.add(material);
      for (const value of Object.values(material)) {
        if (value instanceof T.Texture) resources.add(value);
      }
    }
  });
  for (const resource of resources) {
    resource.dispose();
    if (resource instanceof T.Texture && resource.image instanceof ImageBitmap) resource.image.close();
  }
}

export async function createScene(canvas: HTMLCanvasElement, modelUrl: string, animation: AnimationName, signal: AbortSignal) {
  const response = await fetch(modelUrl, { signal });
  if (!response.ok) throw new Error("GLB unavailable");
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene: model } = await loader.parseAsync(await response.arrayBuffer(), "");
  const scene = new T.Scene();
  scene.add(model);
  if (signal.aborted) {
    disposeModel(scene);
    return;
  }
  signal.addEventListener("abort", () => disposeModel(scene), { once: true });
  const webgl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  signal.addEventListener("abort", () => webgl.dispose(), { once: true });
  // Supersample thin drafting lines and radiator fins on standard-density displays.
  const fineDetail = ["construction", "house", "substation", "design", "excavation", "interior", "maintenance"].includes(animation);
  const pixelRatio = fineDetail ? 1.5 : Math.min(window.devicePixelRatio, 1.5);
  webgl.setPixelRatio(pixelRatio);
  webgl.toneMapping = T.ACESFilmicToneMapping;
  const draw = animation === "design"
    ? drawDesign(scene, webgl, signal)
    : solidModel(scene, model, animation, signal, webgl);
  let current = 0;
  let target = 0;
  let hasFrame = false;
  let frame = 0;
  let lastTime = 0;
  function advance(time: number) {
    const elapsed = lastTime ? time - lastTime : 16;
    lastTime = time;
    current += (target - current) * (1 - Math.exp(-elapsed / 36));
    if (Math.abs(target - current) < .001) {
      current = target;
      frame = 0;
      lastTime = 0;
    } else {
      frame = requestAnimationFrame(advance);
    }
    draw(current);
    hasFrame = true;
  }
  function render(progress: number, immediate = false) {
    target = progress;
    if (immediate) {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      current = target;
      draw(current);
      hasFrame = true;
    } else if (!frame && current !== target) {
      frame = requestAnimationFrame(advance);
    }
  }
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height || (canvas.width === Math.floor(width * pixelRatio) && canvas.height === Math.floor(height * pixelRatio))) return;
    webgl.setSize(width, height, false);
    if (hasFrame) draw(current);
  }
  const observer = new ResizeObserver(resize);
  signal.addEventListener("abort", () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  }, { once: true });
  observer.observe(canvas);
  resize();
  return render;
}

function solidModel(scene: T.Scene, model: T.Object3D, animation: keyof typeof animations, signal: AbortSignal, webgl: T.WebGLRenderer) {
  const canvas = webgl.domElement;
  const studio = new RoomEnvironment();
  const generator = new T.PMREMGenerator(webgl);
  const environment = generator.fromScene(studio, .04);
  signal.addEventListener("abort", () => environment.dispose(), { once: true });
  studio.dispose();
  generator.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = .62;
  const sun = new T.DirectionalLight(0xffebce, 2.38);
  sun.position.set(-8, 12, 7);
  if (animation !== "contactNetwork") {
    webgl.shadowMap.enabled = true;
    webgl.shadowMap.type = T.PCFShadowMap;
    sun.castShadow = true;
    sun.position.set(-14, 36, 12);
    const mobile = matchMedia("(width < 900px)").matches;
    const closeUp = animation === "excavation" || animation === "interior" || animation === "maintenance";
    const shadowSize = canvas.clientWidth < 600 ? 1024 : 2048;
    sun.shadow.mapSize.setScalar(mobile ? (closeUp ? 1024 : 768) : shadowSize);
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, far: 68 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = .025;
    sun.shadow.bias = -.00025;
    model.traverse((part) => {
      if (part instanceof T.Mesh) part.castShadow = part.receiveShadow = true;
    });
    signal.addEventListener("abort", () => sun.shadow.dispose(), { once: true });
  }
  const rim = new T.DirectionalLight(0xc5eaff, 2.15);
  rim.position.set(6, 5, -7);
  const sky = new T.HemisphereLight(0xf4fcff, 0x82919c, .51);
  if (animation === "substation") {
    // Broad skylight and a single low, raking key for the pressed steel fins.
    scene.environmentIntensity = .39;
    sky.color.setHex(0xdde8ff);
    sky.groundColor.setHex(0x80796b);
    sky.intensity = .84;
    sun.position.set(-19, 23, 16);
    sun.intensity = 3.1;
    sun.shadow.radius = 2;
    sun.shadow.normalBias = .009;
    rim.intensity = .87;
  }
  if (animation === "powerLines") {
    scene.environmentIntensity = .43;
    sky.color.setHex(0xe4ecf7);
    sky.groundColor.setHex(0x7d776a);
    sky.intensity = .75;
    sun.color.setHex(0xfff0da);
    sun.position.set(-18, 30, 12);
    sun.intensity = 2.45;
    sun.shadow.radius = 2;
    sun.shadow.normalBias = .012;
    rim.intensity = .72;
  }
  if (animation === "excavation" || animation === "interior") {
    const indoor = animation === "interior";
    const extent = indoor ? 7 : 4;
    scene.environmentIntensity = indoor ? .34 : .46;
    if (indoor) sun.position.set(-6, 7, 10);
    else sun.position.set(7, 9, 3.5);
    sun.color.setHex(0xffefd8);
    sun.intensity = indoor ? 2.28 : 2.56;
    sun.shadow.radius = 2;
    sky.color.setHex(0xe4eeff);
    sky.groundColor.setHex(0x877666);
    Object.assign(sun.shadow.camera, { left: -extent, right: extent, top: extent, bottom: -extent, far: 22 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = .006;
    rim.intensity = indoor ? 1.05 : 1.23;
    sky.intensity = indoor ? .54 : .72;
  }
  if (animation === "maintenance") {
    scene.environmentIntensity = .48;
    sun.position.set(-5, 7, 11);
    sun.intensity = 2.45;
    sun.shadow.normalBias = .006;
    sun.shadow.radius = 2;
    rim.intensity = 1.85;
    sky.intensity = .72;
  }
  if (animation === "construction") {
    scene.environmentIntensity = .39;
    sun.position.set(7, 13, 9);
    sun.intensity = 2.85;
    sun.shadow.radius = 2;
    sun.shadow.normalBias = .008;
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, far: 30 });
    sun.shadow.camera.updateProjectionMatrix();
    sky.intensity = .75;
    rim.intensity = 1.15;
  }
  if (animation === "house") {
    scene.environmentIntensity = .37;
    sun.position.set(-10, 17, 13);
    sun.intensity = 2.85;
    sun.shadow.radius = 2;
    sun.shadow.normalBias = .01;
    sky.color.setHex(0xe4efff);
    sky.groundColor.setHex(0x93806a);
    sky.intensity = .7;
    rim.intensity = .96;
  }
  // Keep the original transparent ink colours under the warm work-site lighting.
  model.traverse((part) => {
    if (!(part instanceof T.Mesh) || part.material.name !== "Filsi") return;
    const decal = part.material;
    part.material = new T.MeshBasicMaterial({ map: decal.map, transparent: true, toneMapped: false });
    part.castShadow = false;
    decal.dispose();
  });

  scene.add(sun, rim, sky);

  const footprint = new T.Box3().setFromObject(model).getSize(new T.Vector3());
  const mask = document.createElement("canvas");
  mask.width = mask.height = 128;
  const ctx = mask.getContext("2d")!;
  ctx.filter = "blur(8px)";
  ctx.fillRect(14, 14, 100, 100);
  const shadow = new T.Mesh(new T.PlaneGeometry(footprint.x * 1.3, footprint.z * 1.3),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(mask), transparent: true, opacity: .48, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);

  const camera = new T.PerspectiveCamera(26, 1, .1, 240);
  const framingCamera = camera.clone();
  const pose = animations[animation](model);
  const { measureBounds, updateInstances } = batchParts(model, scene);
  const framingSteps = 40;
  const framing = new Map<number, ReturnType<typeof measureBounds>>();

  function getFraming(step: number) {
    const cached = framing.get(step);
    if (cached) return cached;

    const { yaw, pitch, distance } = pose(step / framingSteps);
    framingCamera.position.setFromSphericalCoords(distance, Math.PI / 2 - pitch, yaw);
    framingCamera.lookAt(0, 0, 0);
    // Sample at a square aspect so the result can be reused after resizing.
    const sample = measureBounds(framingCamera);
    framing.set(step, sample);
    return sample;
  }

  return (progress: number) => {
    camera.aspect = canvas.width / canvas.height;
    const step = progress * framingSteps;
    const lower = Math.floor(step);
    const first = getFraming(lower);
    const last = getFraming(Math.ceil(step));
    const amount = step - lower;
    const { lerp } = T.MathUtils;
    const width = lerp(first.size.x, last.size.x, amount) / camera.aspect;
    const height = lerp(first.size.y, last.size.y, amount);
    const centerX = lerp(first.center.x, last.center.x, amount);
    const centerY = lerp(first.center.y, last.center.y, amount);

    const { yaw, pitch, distance, shadowY } = pose(progress);
    shadow.position.y = shadowY;
    camera.position.setFromSphericalCoords(distance, Math.PI / 2 - pitch, yaw);
    camera.lookAt(0, 0, 0);
    camera.zoom = 1.9 / Math.max(width, height);
    camera.setViewOffset(camera.aspect, 1, centerX * camera.zoom / 2, -centerY * camera.zoom / 2, camera.aspect, 1);
    updateInstances();
    webgl.render(scene, camera);
  };
}
