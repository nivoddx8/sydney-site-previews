/* ==========================================================================
   NIVOD MENUSHA V5 — REAL-TIME THREE.JS + GLSL + UNREALBLOOM + WEB AUDIO STAGE
   ========================================================================== */
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const canvas = document.getElementById("webglStage");

function createFallbackAPI() {
  return {
    ready: false,
    setScrollState() {},
    setTrackTheme() {},
    setPlaying() {},
    connectAudioElement() {},
    resumeAudio() {},
    getAudioLevels() { return { bass: 0, mid: 0, treble: 0 }; }
  };
}

if (!canvas) {
  window.NivodStage = createFallbackAPI();
} else {
  initStage();
}

function initStage() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
  } catch (err) {
    console.warn("WebGL unavailable, using CSS studio fallback:", err);
    window.NivodStage = createFallbackAPI();
    return;
  }

  const isMobile = () => window.innerWidth < 768;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile() ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const bgColor = new THREE.Color("#070609");
  scene.background = bgColor;
  scene.fog = new THREE.FogExp2(0x070609, 0.048);

  const camera = new THREE.PerspectiveCamera(
    isMobile() ? 46 : 36,
    window.innerWidth / window.innerHeight,
    0.1,
    60
  );
  camera.position.set(0, 0.25, isMobile() ? 8.2 : 7.4);

  // --------------------------------------------------------------------------
  // PROCEDURAL STUDIO SOFTBOX ENVIRONMENT (for razor-sharp gold & vinyl sheen)
  // --------------------------------------------------------------------------
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x060608);

  const addSoftbox = (color, intensity, pos, scale, rot) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide
      })
    );
    m.position.set(...pos);
    m.scale.set(...scale);
    if (rot) m.rotation.set(...rot);
    envScene.add(m);
  };

  addSoftbox(0xfff1d6, 4.2, [6, 5, 5], [7, 4, 1], [0, -0.7, 0]);
  addSoftbox(0xe2b66d, 3.4, [-6, 4, 3], [6, 3.5, 1], [0, 0.85, 0]);
  addSoftbox(0xffffff, 2.8, [0, 7, -2], [9, 2.2, 1], [Math.PI / 2, 0, 0]);
  addSoftbox(0x9bb8e8, 1.8, [-4, -3, 5], [5, 2, 1], [-0.4, 0.4, 0]);
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;
  pmrem.dispose();

  // --------------------------------------------------------------------------
  // POSTPROCESSING (UnrealBloomPass + OutputPass)
  // --------------------------------------------------------------------------
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    isMobile() ? 0.28 : 0.42,
    0.58,
    0.56
  );
  composer.addPass(bloomPass);

  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  // --------------------------------------------------------------------------
  // STUDIO LIGHTING RIG
  // --------------------------------------------------------------------------
  const ambientLight = new THREE.AmbientLight(0x201c1a, 0.9);
  scene.add(ambientLight);

  const keyLight = new THREE.SpotLight(0xffe7c2, 42, 26, Math.PI / 4.2, 0.65, 1.3);
  keyLight.position.set(4.5, 6.2, 6.5);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xc83a42, 26, 20, 1.4);
  rimLight.position.set(-4.2, 2.4, -2.5);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0xd9b26f, 16, 18, 1.5);
  fillLight.position.set(3.2, -2.0, 4.2);
  scene.add(fillLight);

  // --------------------------------------------------------------------------
  // PROCEDURAL HIGH-RES VINYL MICRO-GROOVE TEXTURES (1024x1024)
  // --------------------------------------------------------------------------
  function buildVinylTextures() {
    const size = 1024;
    const bumpCanvas = document.createElement("canvas");
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bctx = bumpCanvas.getContext("2d");

    const colorCanvas = document.createElement("canvas");
    colorCanvas.width = size;
    colorCanvas.height = size;
    const cctx = colorCanvas.getContext("2d");

    const cx = size / 2;
    const cy = size / 2;
    const maxR = size * 0.495;
    const labelR = size * 0.175;

    // Base deep obsidian vinyl
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, size, size);
    cctx.fillStyle = "#0b0b0e";
    cctx.fillRect(0, 0, size, size);

    // Anisotropic bow-tie specular sheen baked subtly into color map
    for (let a = 0; a < 360; a += 1) {
      const rad = (a * Math.PI) / 180;
      const bow = Math.pow(Math.abs(Math.cos(rad * 2 - 0.65)), 7);
      if (bow > 0.04) {
        cctx.strokeStyle = `rgba(245, 224, 188, ${(bow * 0.13).toFixed(3)})`;
        cctx.lineWidth = 3;
        cctx.beginPath();
        cctx.moveTo(cx + Math.cos(rad) * labelR, cy + Math.sin(rad) * labelR);
        cctx.lineTo(cx + Math.cos(rad) * maxR, cy + Math.sin(rad) * maxR);
        cctx.stroke();
      }
    }

    // Concentric micro-grooves + track separation bands
    for (let r = labelR + 10; r < maxR - 6; r += 2.2) {
      const norm = (r - labelR) / (maxR - labelR);
      const isTrackGap =
        Math.abs(norm - 0.28) < 0.012 ||
        Math.abs(norm - 0.56) < 0.012 ||
        Math.abs(norm - 0.82) < 0.012;
      const shade = isTrackGap ? 38 : 110 + Math.sin(r * 1.9) * 44;
      bctx.strokeStyle = `rgb(${shade | 0},${shade | 0},${shade | 0})`;
      bctx.lineWidth = isTrackGap ? 2.4 : 1.05;
      bctx.beginPath();
      bctx.arc(cx, cy, r, 0, Math.PI * 2);
      bctx.stroke();

      const cVal = isTrackGap ? 24 : 11 + ((Math.sin(r * 1.7) + 1) * 5);
      cctx.strokeStyle = `rgb(${cVal | 0},${cVal | 0},${(cVal + 3) | 0})`;
      cctx.lineWidth = 1.0;
      cctx.beginPath();
      cctx.arc(cx, cy, r, 0, Math.PI * 2);
      cctx.stroke();
    }

    // Outer beveled rim glint
    cctx.strokeStyle = "rgba(217, 178, 111, 0.22)";
    cctx.lineWidth = 4;
    cctx.beginPath();
    cctx.arc(cx, cy, maxR - 3, 0, Math.PI * 2);
    cctx.stroke();

    const bumpTex = new THREE.CanvasTexture(bumpCanvas);
    bumpTex.anisotropy = 4;
    const colorTex = new THREE.CanvasTexture(colorCanvas);
    colorTex.colorSpace = THREE.SRGBColorSpace;
    colorTex.anisotropy = 4;
    return { bumpTex, colorTex };
  }

  const { bumpTex, colorTex } = buildVinylTextures();

  // --------------------------------------------------------------------------
  // HERO 3D ASSEMBLY: TURNTABLE / VINYL + GOLD TONEARM + GLOWING HALO
  // --------------------------------------------------------------------------
  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  const vinylPivot = new THREE.Group();
  stageGroup.add(vinylPivot);

  // 1. Obsidian Vinyl Platter
  const vinylGeo = new THREE.CylinderGeometry(2.02, 2.02, 0.055, 96, 1);
  vinylGeo.rotateX(Math.PI / 2); // Face camera along +Z
  const vinylMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: colorTex,
    bumpMap: bumpTex,
    bumpScale: 0.018,
    metalness: 0.28,
    roughness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
    reflectivity: 0.95
  });
  const vinylMesh = new THREE.Mesh(vinylGeo, vinylMat);
  vinylPivot.add(vinylMesh);

  // Subtle brushed-gold outer platter ring
  const platterRim = new THREE.Mesh(
    new THREE.TorusGeometry(2.03, 0.022, 24, 120),
    new THREE.MeshStandardMaterial({
      color: 0xd9b26f,
      metalness: 0.92,
      roughness: 0.24
    })
  );
  vinylPivot.add(platterRim);

  // 2. Dynamic Center Record Label (updates per track!)
  const texLoader = new THREE.TextureLoader();
  const labelCache = new Map();
  const labelMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.42,
    metalness: 0.06
  });
  const labelMesh = new THREE.Mesh(new THREE.CircleGeometry(0.72, 64), labelMat);
  labelMesh.position.z = 0.032;
  vinylPivot.add(labelMesh);

  // Gold collar around record label
  const labelRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.725, 0.014, 16, 72),
    new THREE.MeshStandardMaterial({
      color: 0xe2bd78,
      metalness: 0.95,
      roughness: 0.2
    })
  );
  labelRing.position.z = 0.034;
  vinylPivot.add(labelRing);

  // Metallic brushed-gold center spindle
  const spindle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.065, 0.18, 28),
    new THREE.MeshStandardMaterial({
      color: 0xf1d49b,
      metalness: 0.96,
      roughness: 0.15
    })
  );
  spindle.rotation.x = Math.PI / 2;
  spindle.position.z = 0.08;
  vinylPivot.add(spindle);

  function loadLabelTexture(url) {
    if (!url) return;
    if (labelCache.has(url)) {
      labelMat.map = labelCache.get(url);
      labelMat.needsUpdate = true;
      return;
    }
    texLoader.load(url, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      labelCache.set(url, tex);
      labelMat.map = tex;
      labelMat.needsUpdate = true;
    });
  }
  loadLabelTexture("assets/covers/01-rahasin.webp");

  // 3. Sculpted Brushed-Gold / Champagne-Chrome Tonearm Assembly
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe2bd78,
    metalness: 0.94,
    roughness: 0.2
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1a191f,
    metalness: 0.85,
    roughness: 0.28
  });

  const tonearmMount = new THREE.Group();
  tonearmMount.position.set(2.38, 1.38, 0.16);
  stageGroup.add(tonearmMount);

  // Base pedestal
  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.16, 40), darkMetalMat);
  basePlate.rotation.x = Math.PI / 2;
  tonearmMount.add(basePlate);

  const baseCollar = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.025, 16, 48), goldMat);
  baseCollar.position.z = 0.08;
  tonearmMount.add(baseCollar);

  const gimbal = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.26, 32), goldMat);
  gimbal.rotation.x = Math.PI / 2;
  gimbal.position.z = 0.16;
  tonearmMount.add(gimbal);

  // Pivoting arm group
  const tonearmPivot = new THREE.Group();
  tonearmPivot.position.z = 0.22;
  tonearmMount.add(tonearmPivot);

  // Rear counterweight
  const counterweight = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 28), darkMetalMat);
  counterweight.position.set(0.08, 0.42, 0);
  counterweight.rotation.z = -0.2;
  tonearmPivot.add(counterweight);

  const cwRing = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.015, 12, 32), goldMat);
  cwRing.position.set(0.08, 0.42, 0);
  cwRing.rotation.x = Math.PI / 2;
  tonearmPivot.add(cwRing);

  // S-curved champagne-gold arm tube
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.06, 0.36, 0.0),
    new THREE.Vector3(0.0, 0.0, 0.02),
    new THREE.Vector3(-0.14, -0.95, 0.04),
    new THREE.Vector3(-0.46, -1.78, 0.02),
    new THREE.Vector3(-0.92, -2.38, -0.02)
  ]);
  const armTube = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 44, 0.036, 16, false), goldMat);
  tonearmPivot.add(armTube);

  // Sculpted headshell & cartridge
  const headshell = new THREE.Group();
  headshell.position.set(-0.95, -2.42, -0.03);
  headshell.rotation.z = -0.58;
  tonearmPivot.add(headshell);

  const shellBody = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.38, 0.1), darkMetalMat);
  headshell.add(shellBody);

  const shellTrim = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.05, 0.115), goldMat);
  shellTrim.position.y = 0.14;
  headshell.add(shellTrim);

  const stylusGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffd584 })
  );
  stylusGlow.position.set(0, -0.17, -0.05);
  headshell.add(stylusGlow);

  // --------------------------------------------------------------------------
  // 4. AUDIO-REACTIVE GLOWING 3D HALO RING (KLEOS SIGNATURE) + SPECTRUM RING
  // --------------------------------------------------------------------------
  const haloUniforms = {
    uTime: { value: 0 },
    uBass: { value: 0 },
    uMid: { value: 0 },
    uTreble: { value: 0 },
    uColorA: { value: new THREE.Color("#f0c478") },
    uColorB: { value: new THREE.Color("#c83842") }
  };

  const haloMat = new THREE.ShaderMaterial({
    uniforms: haloUniforms,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      uniform float uTime;
      uniform float uBass;
      uniform float uMid;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vUv = uv;
        float angle = atan(position.y, position.x);
        float wave = sin(angle * 6.0 + uTime * 2.2) * (0.025 + uBass * 0.16)
                   + cos(angle * 12.0 - uTime * 3.1) * (0.012 + uMid * 0.09);
        vWave = wave;
        vec3 displaced = position + normal * wave;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uBass;
      uniform float uTreble;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        float mixFactor = 0.5 + 0.5 * sin(vUv.x * 6.28318 * 2.0 + uTime * 0.8);
        vec3 col = mix(uColorA, uColorB, mixFactor * 0.65);
        float boost = 1.45 + uBass * 1.3 + uTreble * 0.8 + abs(vWave) * 3.0;
        gl_FragColor = vec4(col * boost, 0.92);
      }
    `
  });

  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(2.58, 0.052, 28, 160), haloMat);
  haloRing.position.z = -0.32;
  stageGroup.add(haloRing);

  // Soft outer atmospheric halo glow disc
  const auraUniforms = {
    uTime: { value: 0 },
    uBass: { value: 0 },
    uColor: { value: new THREE.Color("#c83842") }
  };
  const auraMat = new THREE.ShaderMaterial({
    uniforms: auraUniforms,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uBass;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float ring = exp(-pow((d - 0.66) * 4.2, 2.0));
        float core = exp(-d * 2.3) * 0.35;
        float pulse = 0.85 + 0.15 * sin(uTime * 1.4) + uBass * 0.65;
        float alpha = (ring * 0.30 + core * 0.7) * pulse * smoothstep(1.0, 0.68, d);
        gl_FragColor = vec4(uColor * 1.25, alpha);
      }
    `
  });
  const auraPlane = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 8.2), auraMat);
  auraPlane.position.z = -0.62;
  stageGroup.add(auraPlane);

  // Concentric Audio-Reactive Frequency Spectrum Ring (96 radial bars)
  const SPECTRUM_COUNT = 96;
  const spectrumGeo = new THREE.BoxGeometry(0.022, 0.14, 0.022);
  const spectrumMat = new THREE.MeshBasicMaterial({
    color: 0xf0c97e,
    transparent: true,
    opacity: 0.78
  });
  const spectrumMesh = new THREE.InstancedMesh(spectrumGeo, spectrumMat, SPECTRUM_COUNT);
  spectrumMesh.position.z = -0.14;
  stageGroup.add(spectrumMesh);
  const dummy = new THREE.Object3D();

  // --------------------------------------------------------------------------
  // 5. VOLUMETRIC SPOTLIGHT CONE + REFLECTIVE STUDIO FLOOR + DUST PARTICLES
  // --------------------------------------------------------------------------
  const coneUniforms = {
    uColor: { value: new THREE.Color("#e8c382") },
    uIntensity: { value: 0.24 }
  };
  const coneMat = new THREE.ShaderMaterial({
    uniforms: coneUniforms,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float edge = pow(abs(dot(vNormal, vViewDir)), 1.6);
        float verticalFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
        float alpha = edge * verticalFade * uIntensity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `
  });
  const spotCone = new THREE.Mesh(new THREE.ConeGeometry(4.2, 9.5, 48, 1, true), coneMat);
  spotCone.position.set(1.2, 3.2, -1.6);
  spotCone.rotation.z = 0.26;
  scene.add(spotCone);

  // Subtle Reflective Obsidian Studio Floor
  const floorMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 28),
    new THREE.MeshStandardMaterial({
      color: 0x09090d,
      metalness: 0.72,
      roughness: 0.26
    })
  );
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(0, -2.75, 0);
  scene.add(floorMesh);

  // Drifting Golden Dust Particles
  const PARTICLE_COUNT = isMobile() ? 110 : 240;
  const pPos = new Float32Array(PARTICLE_COUNT * 3);
  const pSpeed = new Float32Array(PARTICLE_COUNT);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 14;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 7 - 0.5;
    pSpeed[i] = 0.08 + Math.random() * 0.22;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xf1cf8a,
    size: isMobile() ? 0.045 : 0.038,
    transparent: true,
    opacity: 0.58,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // --------------------------------------------------------------------------
  // WEB AUDIO API ANALYSER (User-Gesture Gated, fftSize 2048)
  // --------------------------------------------------------------------------
  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let audioConnected = false;

  function connectAudioElement(audioEl) {
    if (audioConnected || !audioEl) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();
      const source = audioCtx.createMediaElementSource(audioEl);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.82;
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
      audioConnected = true;
    } catch (e) {
      console.warn("Web Audio analyser fallback:", e);
    }
  }

  function resumeAudio() {
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  // --------------------------------------------------------------------------
  // REACTIVE STATE & SCROLL CHOREOGRAPHY TARGETS
  // --------------------------------------------------------------------------
  const state = {
    playing: false,
    sceneIndex: 0,
    sceneProgress: 0,
    pointerX: 0,
    pointerY: 0,
    targetStagePos: new THREE.Vector3(0, 0.06, 0),
    targetStageRot: new THREE.Vector3(0.22, -0.16, 0),
    targetStageScale: 1.0,
    targetCamZ: 7.4,
    targetColorA: new THREE.Color("#f0c478"),
    targetColorB: new THREE.Color("#b8333a"),
    targetBg: new THREE.Color("#0b0608"),
    trackFlipImpulse: 0,
    audioLevels: { bass: 0, mid: 0, treble: 0 }
  };

  function computeLayoutTargets() {
    const mobile = isMobile();
    const s = state.sceneIndex;
    const p = state.sceneProgress;

    if (s === 0) {
      // Scene 01 — Overture: monumental centered vinyl, subtle push-in as user scrolls
      state.targetStagePos.set(0, mobile ? 0.16 : 0.04, 0);
      state.targetStageRot.set(0.18 + p * 0.18, -0.14 - p * 0.2, 0);
      state.targetStageScale = mobile ? 0.78 : 1.02 + p * 0.12;
      state.targetCamZ = (mobile ? 8.3 : 7.2) - p * 0.85;
    } else if (s === 1) {
      // Scene 02 — KLEOS Color-Morphing Listening Stage: vinyl owns right (desktop) or upper-center (mobile)
      state.targetStagePos.set(mobile ? 0 : 2.15, mobile ? 1.48 : -0.04, 0.05);
      state.targetStageRot.set(0.26, mobile ? -0.14 : -0.34, 0);
      state.targetStageScale = mobile ? 0.54 : 0.84;
      state.targetCamZ = mobile ? 8.4 : 7.1;
    } else if (s === 2) {
      // Scene 03 — Films Orbital Stage: vinyl recedes behind film ribbon as glowing backdrop
      state.targetStagePos.set(mobile ? 0 : 2.4, mobile ? 1.75 : 1.15, -3.9);
      state.targetStageRot.set(0.42, -0.25, 0);
      state.targetStageScale = mobile ? 0.48 : 0.64;
      state.targetCamZ = mobile ? 8.8 : 7.9;
    } else if (s === 3) {
      // Scene 04 — Candlelit Story: warm umber shift, vinyl floats subtly on right in bokeh depth
      state.targetStagePos.set(mobile ? 0.9 : 2.55, mobile ? -1.4 : 0.15, -2.2);
      state.targetStageRot.set(0.32, -0.45, 0);
      state.targetStageScale = mobile ? 0.55 : 0.82;
      state.targetCamZ = mobile ? 8.8 : 7.8;
    } else {
      // Scene 05 — Spotlight Finale: vinyl returns to center under low spotlight
      state.targetStagePos.set(0, mobile ? 0.6 : 0.12, -1.7);
      state.targetStageRot.set(0.26, -0.1, 0);
      state.targetStageScale = mobile ? 0.68 : 0.94;
      state.targetCamZ = mobile ? 8.6 : 7.7;
    }
  }

  window.addEventListener("pointermove", (e) => {
    if (isMobile()) return;
    state.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    state.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
  }, { passive: true });

  window.addEventListener("resize", () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.fov = isMobile() ? 46 : 36;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile() ? 1.5 : 2));
    renderer.setSize(w, h);
    composer.setSize(w, h);
    bloomPass.strength = isMobile() ? 0.28 : 0.42;
    computeLayoutTargets();
  });

  // Pause rendering when tab is hidden
  let tabHidden = false;
  document.addEventListener("visibilitychange", () => {
    tabHidden = document.hidden;
  });

  // --------------------------------------------------------------------------
  // RENDER LOOP
  // --------------------------------------------------------------------------
  const clock = new THREE.Clock();
  let spinVelocity = 0.22;
  let tonearmAngle = -0.34; // Parked off record
  let tonearmLift = 0.12;

  function animate() {
    requestAnimationFrame(animate);
    if (tabHidden) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    // 1. Sample Web Audio frequency bands (or gentle idle breath)
    let bass = 0;
    let mid = 0;
    let treble = 0;
    if (state.playing && analyser && freqData) {
      analyser.getByteFrequencyData(freqData);
      let bSum = 0, mSum = 0, tSum = 0;
      for (let i = 1; i < 16; i++) bSum += freqData[i];
      for (let i = 16; i < 96; i++) mSum += freqData[i];
      for (let i = 96; i < 240; i++) tSum += freqData[i];
      bass = (bSum / (15 * 255));
      mid = (mSum / (80 * 255));
      treble = (tSum / (144 * 255));
    } else if (state.playing) {
      // Fallback reactive envelope if browser blocks analyser before gesture
      bass = 0.25 + 0.15 * Math.sin(t * 5.2);
      mid = 0.2 + 0.12 * Math.cos(t * 3.8);
      treble = 0.15 + 0.1 * Math.sin(t * 7.4);
    } else {
      // Calm breathing idle animation
      bass = 0.04 + 0.035 * Math.sin(t * 1.15);
      mid = 0.03 + 0.025 * Math.cos(t * 0.9);
      treble = 0.02 + 0.02 * Math.sin(t * 1.5);
    }

    state.audioLevels.bass = THREE.MathUtils.lerp(state.audioLevels.bass, bass, 0.16);
    state.audioLevels.mid = THREE.MathUtils.lerp(state.audioLevels.mid, mid, 0.16);
    state.audioLevels.treble = THREE.MathUtils.lerp(state.audioLevels.treble, treble, 0.16);

    // 2. Smooth color-world morphing (KLEOS & UMBER lighting)
    haloUniforms.uColorA.value.lerp(state.targetColorA, 0.055);
    haloUniforms.uColorB.value.lerp(state.targetColorB, 0.055);
    auraUniforms.uColor.value.lerp(state.targetColorB, 0.055);
    rimLight.color.lerp(state.targetColorB, 0.055);
    fillLight.color.lerp(state.targetColorA, 0.055);
    coneUniforms.uColor.value.lerp(state.targetColorA, 0.055);
    bgColor.lerp(state.targetBg, 0.045);
    scene.fog.color.copy(bgColor);

    // 3. Audio-reactive shader uniforms & lighting intensity
    haloUniforms.uTime.value = t;
    haloUniforms.uBass.value = state.audioLevels.bass;
    haloUniforms.uMid.value = state.audioLevels.mid;
    haloUniforms.uTreble.value = state.audioLevels.treble;
    auraUniforms.uTime.value = t;
    auraUniforms.uBass.value = state.audioLevels.bass;
    rimLight.intensity = 22 + state.audioLevels.bass * 34;
    coneUniforms.uIntensity.value = (state.sceneIndex === 2 ? 0.08 : 0.16) + state.audioLevels.bass * 0.18;

    // 4. Vinyl spin + track-change tilt impulse
    const targetSpin = reducedMotion
      ? 0.04
      : state.playing
        ? 1.55 + state.audioLevels.bass * 0.35
        : (state.sceneIndex === 4 ? 0.14 : 0.34);
    spinVelocity = THREE.MathUtils.lerp(spinVelocity, targetSpin, 0.045);
    vinylPivot.rotation.z -= spinVelocity * dt;

    state.trackFlipImpulse = THREE.MathUtils.lerp(state.trackFlipImpulse, 0, 0.08);

    // 5. Sculpted Gold Tonearm swing onto / off vinyl
    const targetArmAngle = state.playing ? 0.14 : -0.34;
    const targetArmLift = state.playing ? 0.0 : 0.14;
    tonearmAngle = THREE.MathUtils.lerp(tonearmAngle, targetArmAngle, 0.065);
    tonearmLift = THREE.MathUtils.lerp(tonearmLift, targetArmLift, 0.07);
    tonearmPivot.rotation.z = tonearmAngle;
    tonearmPivot.rotation.x = -tonearmLift;

    // 6. Concentric Frequency Spectrum Ring update
    const radius = 2.24;
    for (let i = 0; i < SPECTRUM_COUNT; i++) {
      const angle = (i / SPECTRUM_COUNT) * Math.PI * 2;
      let val = 0.12 + 0.08 * Math.sin(angle * 4 + t * 1.4);
      if (state.playing && freqData) {
        const bin = Math.floor((i / SPECTRUM_COUNT) * 180) + 2;
        val = 0.14 + (freqData[bin] / 255) * 1.65;
      } else if (state.playing) {
        val = 0.25 + 0.45 * Math.abs(Math.sin(angle * 5 + t * 4.2));
      }
      const r = radius + val * 0.16;
      dummy.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
      dummy.rotation.set(0, 0, angle - Math.PI / 2);
      dummy.scale.set(1, 0.45 + val * 2.2, 1);
      dummy.updateMatrix();
      spectrumMesh.setMatrixAt(i, dummy.matrix);
    }
    spectrumMesh.instanceMatrix.needsUpdate = true;
    spectrumMat.color.lerp(state.targetColorA, 0.06);

    // 7. Stage & Camera smooth interpolation + pointer parallax
    computeLayoutTargets();
    stageGroup.position.lerp(state.targetStagePos, 0.06);
    const sNow = THREE.MathUtils.lerp(stageGroup.scale.x, state.targetStageScale, 0.06);
    stageGroup.scale.setScalar(sNow);

    const pRx = state.targetStageRot.x + state.pointerY * 0.08 + state.trackFlipImpulse * 0.25;
    const pRy = state.targetStageRot.y + state.pointerX * 0.12 + state.trackFlipImpulse * 0.45;
    stageGroup.rotation.x = THREE.MathUtils.lerp(stageGroup.rotation.x, pRx, 0.06);
    stageGroup.rotation.y = THREE.MathUtils.lerp(stageGroup.rotation.y, pRy, 0.06);

    camera.position.z = THREE.MathUtils.lerp(camera.position.z, state.targetCamZ, 0.055);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, state.pointerX * 0.26, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0.18 + state.pointerY * 0.18, 0.04);
    camera.lookAt(0, 0, 0);

    // 8. Drifting Golden Dust Motes
    const posAttr = particleGeo.attributes.position;
    const driftBoost = 1.0 + state.audioLevels.bass * 2.6;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      let y = posAttr.getY(i) + pSpeed[i] * dt * driftBoost;
      if (y > 4.4) y = -4.2;
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;

    composer.render();
  }

  animate();

  // Public API for app.js
  window.NivodStage = {
    ready: true,
    setScrollState(sceneIndex, sceneProgress) {
      state.sceneIndex = sceneIndex;
      state.sceneProgress = sceneProgress;
      if (sceneIndex === 3) {
        // Scene 04 — UMBER warm candlelit story palette
        state.targetColorA.set("#e9b872");
        state.targetColorB.set("#a65b2a");
        state.targetBg.set("#110a07");
      } else if (sceneIndex === 4) {
        // Scene 05 — Low golden spotlight finale
        state.targetColorA.set("#e5be76");
        state.targetColorB.set("#7c5328");
        state.targetBg.set("#08070a");
      }
    },
    setTrackTheme({ colorA, colorB, bg, coverUrl }) {
      if (colorA) state.targetColorA.set(colorA);
      if (colorB) state.targetColorB.set(colorB);
      if (bg) state.targetBg.set(bg);
      if (coverUrl) loadLabelTexture(coverUrl);
      state.trackFlipImpulse = 1.0;
    },
    setAmbientTint({ colorA, colorB, bg }) {
      if (colorA) state.targetColorA.set(colorA);
      if (colorB) state.targetColorB.set(colorB);
      if (bg) state.targetBg.set(bg);
    },
    setPlaying(isPlaying) {
      state.playing = Boolean(isPlaying);
    },
    connectAudioElement,
    resumeAudio,
    getAudioLevels() {
      return { ...state.audioLevels };
    }
  };
}
