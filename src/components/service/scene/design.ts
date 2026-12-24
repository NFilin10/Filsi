import * as T from "three";

// Draw at screen resolution, then collect a soft halo from the lower mip levels.
const fragmentShader = `
  uniform sampler2D drawing;
  varying vec2 uvScreen;
  void main() {
    vec2 uv = uvScreen;
    vec3 core = texture2D(drawing, uv).rgb;
    vec3 haze = textureLod(drawing, uv, 2.0).rgb * .66
              + textureLod(drawing, uv, 4.0).rgb * .69
              + textureLod(drawing, uv, 6.0).rgb * .64;
    vec3 light = core * 1.18 + haze * vec3(.055, .38, .77);
    vec2 edge = min(uv, 1. - uv);
    float fade = smoothstep(0., .09, edge.x) * smoothstep(0., .13, edge.y);
    float alpha = min(1., light.b * 1.36);
    gl_FragColor = vec4(light, alpha);
    #include <colorspace_fragment>
    gl_FragColor.rgb = min(gl_FragColor.rgb, vec3(alpha));
    // Blend a deep blue backdrop into the surrounding page at the edges.
    gl_FragColor += vec4(.016, .043, .095, .74) * (1. - alpha);
    gl_FragColor *= fade;
  }
`;

export function drawDesign(scene: T.Scene, webgl: T.WebGLRenderer, signal: AbortSignal) {
  const camera = new T.PerspectiveCamera(42, 1, 0.1, 150);
  const target = new T.WebGLRenderTarget(1, 1, {
    samples: 4,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
    depthBuffer: false,
  });
  const screen = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { drawing: { value: target.texture } },
      vertexShader: `
      varying vec2 uvScreen;
      void main() {
        uvScreen = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }
    `,
      fragmentShader,
    }),
  );
  signal.addEventListener(
    "abort",
    () => {
      target.dispose();
      screen.geometry.dispose();
      screen.material.dispose();
    },
    { once: true },
  );

  const fog = new T.Fog(0x000000, 13, 59);
  scene.fog = fog;
  const reflections = new T.Group();
  scene.traverse((part) => {
    if (!(part instanceof T.LineSegments)) return;
    part.material.toneMapped = false;
    part.material.blending = T.AdditiveBlending;
    part.material.transparent = true;
    if (part.name === "Grid" || part.name === "Foundation") return;
    const mirrored = part.clone();
    mirrored.material = part.material.clone();
    mirrored.material.opacity = 0.055;
    mirrored.scale.y = -0.36;
    reflections.add(mirrored);
  });
  scene.add(reflections);

  // Pool reflected light under the six rows of equipment.
  const floor = new T.Mesh(
    new T.PlaneGeometry(38, 31),
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      vertexShader: `
      varying vec2 ground;
      void main() {
        ground = vec2(position.x, -position.y - 2.5);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
      fragmentShader: `
      varying vec2 ground;
      void main() {
        float x = abs(ground.x);
        float dx = min(abs(x - 4.), min(abs(x - 8.), abs(x - 12.)));
        float dz = abs(mod(ground.y + 3.6, 4.) - 2.);
        float glow = exp(-dx * dx * 1.8 - dz * dz * .52);
        float shade = smoothstep(-9., 0., ground.y) * (1. - smoothstep(11., 13., ground.y));
        gl_FragColor = vec4(vec3(.002, .015, .048) + vec3(.022, .155, .26) * glow * shade, 1.);
      }
    `,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = -2.5;
  scene.add(floor);

  return (progress: number) => {
    const { width, height } = webgl.domElement;
    if (target.width !== width || target.height !== height) {
      target.setSize(width, height);
      camera.aspect = width / height;
      camera.fov = 2 * T.MathUtils.radToDeg(Math.atan(0.49 / Math.min(camera.aspect, 1.48)));
      camera.updateProjectionMatrix();
    }
    const orbit = T.MathUtils.smoothstep(progress, 0, 1);
    const elevation = T.MathUtils.smoothstep(progress, 0.34, 1);
    const distance = 33 + 12 * elevation;
    fog.near = 12 + elevation * 19;
    fog.far = 54 + elevation * 30;
    const angle = 0.67 - 1.09 * orbit;
    camera.position.set(distance * Math.sin(angle), 6.7 + 23 * elevation, distance * Math.cos(angle));
    camera.lookAt(0, 5.3 - 2 * elevation, 0);
    webgl.setRenderTarget(target);
    webgl.render(scene, camera);
    webgl.setRenderTarget(null);
    webgl.render(screen, camera);
  };
}
