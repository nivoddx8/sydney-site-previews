import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const canvas = document.getElementById("stage3d");

const state = {
  webglReady: false,
  scrollProgress: 0,
  sceneIndex: 0,
  bass: 0,
  mid: 0,
  vocal: 0,
  pointerX: 0,
  pointerY: 0,
  accentColor: new THREE.Color(0xdfb15b),
  accentTarget: new THREE.Color(0xdfb15b),
  accentMix: 0,
  accentMixTarget: 0
};

window.__STAGE3D__ = {
  get webglReady() { return state.webglReady; },
  setScrollProgress(p) { state.scrollProgress = Math.max(0, Math.min(1, p)); },
  setSceneIndex(idx) { state.sceneIndex = idx; },
  setAudioLevels(bass, mid, vocal) {
    state.bass = bass;
    state.mid = mid;
    state.vocal = vocal;
  },
  setAccentColor(hex, mix = 0.28) {
    state.accentTarget.set(hex);
    state.accentMixTarget = mix;
  }
};

function initStage() {
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
  } catch (err) {
    console.warn("WebGL2 unavailable:", err);
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x060608, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x060608, 0.022);

  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 140);
  camera.position.set(0, 2.35, 14.8);
  camera.lookAt(0, 2.4, 0);

  // Curved obsidian studio cyclorama with warm amber back-glow
  const cycUniforms = {
    uGlowColor: { value: new THREE.Color(0x4a2a0b) },
    uGlowStrength: { value: 0.42 },
    uScroll: { value: 0 }
  };

  const cycGeo = new THREE.CylinderGeometry(28, 28, 34, 96, 1, true, Math.PI * 0.52, Math.PI * 0.96);
  const cycMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: cycUniforms,
    vertexShader: [
      "varying vec2 vUv;",
      "void main() {",
      "  vUv = uv;",
      "  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);",
      "}"
    ].join("\n"),
    fragmentShader: [
      "uniform vec3 uGlowColor;",
      "uniform float uGlowStrength;",
      "uniform float uScroll;",
      "varying vec2 vUv;",
      "void main() {",
      "  float v = smoothstep(0.0, 0.72, vUv.y);",
      "  vec3 base = mix(vec3(0.008, 0.008, 0.011), vec3(0.022, 0.020, 0.024), v);",
      "  float gx = 0.5 + sin(uScroll * 3.14159) * 0.08;",
      "  float spot = exp(-pow((vUv.x - gx) * 3.1, 2.0)) * exp(-pow((vUv.y - 0.42) * 2.5, 2.0));",
      "  vec3 col = base + uGlowColor * spot * uGlowStrength;",
      "  gl_FragColor = vec4(col, 1.0);",
      "}"
    ].join("\n")
  });
  const cyc = new THREE.Mesh(cycGeo, cycMat);
  cyc.position.set(0, 11, 0);
  scene.add(cyc);

  // Subtle dark studio floor plane
  const floorGeo = new THREE.PlaneGeometry(140, 140);
  const floorMat = new THREE.ShaderMaterial({
    vertexShader: [
      "varying vec3 vWorld;",
      "void main() {",
      "  vec4 wp = modelMatrix * vec4(position, 1.0);",
      "  vWorld = wp.xyz;",
      "  gl_Position = projectionMatrix * viewMatrix * wp;",
      "}"
    ].join("\n"),
    fragmentShader: [
      "varying vec3 vWorld;",
      "void main() {",
      "  float d = length(vWorld.xz);",
      "  float pool = exp(-d * 0.085);",
      "  vec3 col = mix(vec3(0.007, 0.007, 0.009), vec3(0.036, 0.024, 0.011), pool * 0.75);",
      "  gl_FragColor = vec4(col, 1.0);",
      "}"
    ].join("\n")
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  scene.add(floor);

  // Sculpted 3D Liquid-Gold Vocal Waveform Ribbon Geometry
  function buildRibbonGeometry(scaleY = 1.0, widthScale = 1.0, zOffset = 0, phaseOffset = 0, segments = 640, widthSeg = 26) {
    const pts = [];
    const N = 30;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const x = -21 + t * 42;
      const env = 0.52 + 0.48 * Math.sin(t * Math.PI);
      const y = 3.25 + scaleY * env * (
        1.55 * Math.sin(t * Math.PI * 3.0 + 0.35 + phaseOffset) +
        0.52 * Math.sin(t * Math.PI * 7.2 + 1.15 - phaseOffset) +
        0.22 * Math.sin(t * Math.PI * 13.0 + phaseOffset)
      );
      const z = -6.8 + zOffset + 3.0 * Math.sin(t * Math.PI * 1.55 + 0.3) + 1.8 * t;
      pts.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.5);
    const frames = curve.computeFrenetFrames(segments, false);
    const pos = [];
    const uv = [];
    const idx = [];

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const p = curve.getPointAt(t);
      const n = frames.normals[i];
      const bb = frames.binormals[i];
      const width = widthScale * (0.16 + 0.94 * Math.pow(Math.sin(t * Math.PI), 0.72) * (0.82 + 0.18 * Math.sin(t * 28.0)));
      const twist = t * Math.PI * 2.35 + 0.55 + phaseOffset;
      const up = new THREE.Vector3().copy(n).multiplyScalar(Math.cos(twist)).addScaledVector(bb, Math.sin(twist)).normalize();
      const side = new THREE.Vector3().copy(frames.tangents[i]).cross(up).normalize();

      for (let j = 0; j <= widthSeg; j++) {
        const s = j / widthSeg - 0.5;
        const camber = (0.25 - s * s) * 0.34 * widthScale;
        const v = new THREE.Vector3().copy(p).addScaledVector(up, s * width * 2.0).addScaledVector(side, camber);
        pos.push(v.x, v.y, v.z);
        uv.push(t, j / widthSeg);
      }
    }

    for (let i = 0; i < segments; i++) {
      for (let j = 0; j < widthSeg; j++) {
        const a = i * (widthSeg + 1) + j;
        const b = a + widthSeg + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }

  // True Linear-Space Molten Liquid-Gold Shader (no double gamma!)
  function createGoldRibbonMaterial(fadeValue = 1.0, isReflection = false) {
    return new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      transparent: isReflection,
      depthWrite: !isReflection,
      uniforms: {
        uTime: { value: 0 },
        uFade: { value: fadeValue },
        uCam: { value: camera.position.clone() },
        uBass: { value: 0 },
        uVocal: { value: 0 },
        uScrollAmp: { value: 1.0 },
        uAccent: { value: new THREE.Color(0xdfb15b) },
        uAccentMix: { value: 0.0 }
      },
      vertexShader: [
        "uniform float uTime;",
        "uniform float uBass;",
        "uniform float uVocal;",
        "uniform float uScrollAmp;",
        "varying vec2 vRUv;",
        "varying vec3 vN;",
        "varying vec3 vW;",
        "void main() {",
        "  vRUv = uv;",
        "  vec3 p = position;",
        "  float audioLift = 1.0 + uBass * 2.4 + uVocal * 1.9;",
        "  float wave1 = sin(uv.x * 28.0 - uTime * 1.45) * 0.095;",
        "  float wave2 = sin(uv.x * 68.0 + uTime * 2.1) * 0.032 * (1.0 + uVocal * 2.5);",
        "  float breath = sin(uv.x * 9.0 + uTime * 0.6) * 0.14 * uScrollAmp;",
        "  p.y += breath * sin(uv.x * 3.14159);",
        "  p += normal * (wave1 + wave2) * audioLift * sin(uv.y * 3.14159);",
        "  vec4 wp = modelMatrix * vec4(p, 1.0);",
        "  vW = wp.xyz;",
        "  vN = normalize(mat3(modelMatrix) * normal);",
        "  gl_Position = projectionMatrix * viewMatrix * wp;",
        "}"
      ].join("\n"),
      fragmentShader: [
        "uniform float uTime;",
        "uniform float uFade;",
        "uniform vec3 uCam;",
        "uniform float uVocal;",
        "uniform vec3 uAccent;",
        "uniform float uAccentMix;",
        "varying vec2 vRUv;",
        "varying vec3 vN;",
        "varying vec3 vW;",
        "void main() {",
        "  vec3 N = normalize(vN);",
        "  if (!gl_FrontFacing) N = -N;",
        "  vec3 V = normalize(uCam - vW);",
        "  vec3 L1 = normalize(vec3(-0.55, 0.82, 0.58));",
        "  vec3 L2 = normalize(vec3(0.76, 0.36, 0.52));",
        "  vec3 L3 = normalize(vec3(0.05, -0.55, 0.85));",
        "  vec3 H1 = normalize(L1 + V);",
        "  vec3 H2 = normalize(L2 + V);",
        "  vec3 H3 = normalize(L3 + V);",
        "  float ndv = max(dot(N, V), 0.0);",
        "  float diff = 0.12 + 0.58 * max(dot(N, L1), 0.0) + 0.28 * max(dot(N, L2), 0.0);",
        "  float s1 = pow(max(dot(N, H1), 0.0), 72.0);",
        "  float s2 = pow(max(dot(N, H2), 0.0), 30.0);",
        "  float s3 = pow(max(dot(N, H3), 0.0), 150.0);",
        "  float fres = pow(1.0 - ndv, 2.8);",
        "  float u = vRUv.x;",
        "  float v = vRUv.y;",
        "  float flow = 0.5 + 0.5 * sin(u * 22.0 - uTime * 0.8 + sin(v * 6.2831) * 1.4);",
        "  float rimline = smoothstep(0.055, 0.0, min(v, 1.0 - v));",
        "  vec3 obsidianBronze = vec3(0.045, 0.018, 0.003);",
        "  vec3 richGold = vec3(0.68, 0.36, 0.045);",
        "  vec3 moltenGold = vec3(1.12, 0.72, 0.15);",
        "  vec3 champagne = vec3(1.65, 1.32, 0.72);",
        "  vec3 base = mix(obsidianBronze, richGold, clamp(diff * (0.72 + 0.38 * flow), 0.0, 1.0));",
        "  base = mix(base, moltenGold, smoothstep(0.55, 1.0, diff) * 0.45);",
        "  base = mix(base, uAccent * 0.85, uAccentMix * 0.42);",
        "  vec3 col = base;",
        "  col += champagne * s1 * (1.25 + uVocal * 0.7);",
        "  col += moltenGold * s2 * 0.42;",
        "  col += vec3(1.5, 1.35, 1.05) * s3 * 0.85;",
        "  col += moltenGold * fres * 0.48;",
        "  col += champagne * rimline * 0.65;",
        "  float flute = pow(0.5 + 0.5 * sin(v * 34.0 + sin(u * 8.0) * 1.5), 7.0);",
        "  col += moltenGold * flute * 0.24 * ndv;",
        "  float ends = smoothstep(0.0, 0.08, u) * smoothstep(1.0, 0.92, u);",
        "  col *= mix(0.18, 1.0, ends);",
        "  gl_FragColor = vec4(col, uFade);",
        "}"
      ].join("\n")
    });
  }

  const ribbonGroup = new THREE.Group();
  scene.add(ribbonGroup);

  const mainGeo = buildRibbonGeometry(1.0, 1.0, 0, 0, 640, 26);
  const mainMat = createGoldRibbonMaterial(1.0, false);
  const mainRibbon = new THREE.Mesh(mainGeo, mainMat);
  ribbonGroup.add(mainRibbon);

  // Delicate secondary harmonic overtone strand
  const overtoneGeo = buildRibbonGeometry(0.76, 0.28, -2.4, 1.2, 420, 12);
  const overtoneMat = createGoldRibbonMaterial(0.88, false);
  const overtoneRibbon = new THREE.Mesh(overtoneGeo, overtoneMat);
  overtoneRibbon.position.y = 0.55;
  ribbonGroup.add(overtoneRibbon);

  // Mirrored obsidian floor reflection of main ribbon
  const reflMat = createGoldRibbonMaterial(0.24, true);
  reflMat.depthTest = true;
  const reflRibbon = new THREE.Mesh(mainGeo, reflMat);
  reflRibbon.scale.y = -1;
  reflRibbon.position.y = -0.05;
  ribbonGroup.add(reflRibbon);

  // Atmospheric warm-gold studio dust motes
  const particleCount = 240;
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 34;
    pPos[i * 3 + 1] = Math.random() * 9 + 0.3;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 18 - 3;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xeec46d,
    size: 0.055,
    transparent: true,
    opacity: 0.38,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // Postprocessing: RenderPass + controlled UnrealBloomPass + OutputPass
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.34,
    0.55,
    0.72
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  // Chapter camera keyframes (0..5 across scroll progress)
  const camKeyframes = [
    { pos: new THREE.Vector3(0.0, 2.35, 14.8), look: new THREE.Vector3(0.0, 2.45, 0.0), ry: 0.0, elev: 0.0 },
    { pos: new THREE.Vector3(-2.6, 2.7, 11.8), look: new THREE.Vector3(-0.4, 2.6, -1.0), ry: 0.14, elev: 0.25 },
    { pos: new THREE.Vector3(3.1, 2.55, 12.2), look: new THREE.Vector3(0.4, 2.5, -1.2), ry: -0.16, elev: 0.12 },
    { pos: new THREE.Vector3(0.0, 4.3, 16.4), look: new THREE.Vector3(0.0, 1.5, -2.0), ry: 0.0, elev: -1.1 },
    { pos: new THREE.Vector3(-2.9, 2.4, 13.8), look: new THREE.Vector3(0.0, 2.3, -1.0), ry: 0.1, elev: -0.35 },
    { pos: new THREE.Vector3(0.0, 2.85, 15.4), look: new THREE.Vector3(0.0, 2.1, -0.5), ry: 0.0, elev: -0.45 }
  ];

  const targetPos = new THREE.Vector3();
  const targetLook = new THREE.Vector3();
  const currentLook = new THREE.Vector3(0, 2.45, 0);

  window.addEventListener("pointermove", (e) => {
    state.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    state.pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  window.addEventListener("resize", () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
  });

  const clock = new THREE.Clock();
  state.webglReady = true;

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Interpolate camera across 6 chapters
    const scaled = state.scrollProgress * (camKeyframes.length - 1);
    const i0 = Math.floor(scaled);
    const i1 = Math.min(camKeyframes.length - 1, i0 + 1);
    const f = scaled - i0;
    const smoothF = f * f * (3 - 2 * f);

    const k0 = camKeyframes[i0];
    const k1 = camKeyframes[i1];

    targetPos.lerpVectors(k0.pos, k1.pos, smoothF);
    targetPos.x += state.pointerX * 0.45;
    targetPos.y -= state.pointerY * 0.25;

    targetLook.lerpVectors(k0.look, k1.look, smoothF);

    camera.position.lerp(targetPos, 0.06);
    currentLook.lerp(targetLook, 0.06);
    camera.lookAt(currentLook);

    const targetRy = THREE.MathUtils.lerp(k0.ry, k1.ry, smoothF);
    const targetElev = THREE.MathUtils.lerp(k0.elev, k1.elev, smoothF);
    ribbonGroup.rotation.y += (targetRy - ribbonGroup.rotation.y) * 0.05;
    ribbonGroup.position.y += (targetElev - ribbonGroup.position.y) * 0.05;

    // Smooth accent color transition
    state.accentColor.lerp(state.accentTarget, 0.04);
    state.accentMix += (state.accentMixTarget - state.accentMix) * 0.04;

    const mats = [mainMat, overtoneMat, reflMat];
    for (const m of mats) {
      m.uniforms.uTime.value = t;
      m.uniforms.uCam.value.copy(camera.position);
      m.uniforms.uBass.value = state.bass;
      m.uniforms.uVocal.value = state.vocal;
      m.uniforms.uAccent.value.copy(state.accentColor);
      m.uniforms.uAccentMix.value = state.accentMix;
    }

    cycUniforms.uScroll.value = state.scrollProgress;
    cycUniforms.uGlowStrength.value = 0.42 + state.bass * 0.35;

    particles.rotation.y = t * 0.015;
    particles.position.y = Math.sin(t * 0.35) * 0.18;

    composer.render();
  }

  animate();
}

initStage();
