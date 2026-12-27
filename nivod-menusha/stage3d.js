import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

(function initStage3D() {
  const canvas = document.getElementById("stage3d");
  if (!canvas) return;

  const state = {
    webglReady: false,
    scrollTarget: 0,
    scroll: 0,
    chapter: 0,
    pointerX: 0,
    pointerY: 0,
    smoothPX: 0,
    smoothPY: 0,
    bass: 0,
    mid: 0,
    treble: 0,
    energy: 0,
    accentTarget: new THREE.Color(0xe6b85c),
    accent: new THREE.Color(0xe6b85c)
  };

  window.__STAGE3D__ = {
    get webglReady() { return state.webglReady; },
    setScrollProgress(p) {
      state.scrollTarget = Math.max(0, Math.min(1, Number(p) || 0));
    },
    setChapter(idx) {
      state.chapter = Math.max(0, Math.min(5, Number(idx) || 0));
    },
    setAudioEnergy(a) {
      if (!a) return;
      state.bass = Number(a.bass) || 0;
      state.mid = Number(a.mid) || 0;
      state.treble = Number(a.treble) || 0;
      state.energy = Number(a.energy) || 0;
    },
    setAccentColor(hex) {
      try {
        state.accentTarget.set(hex);
      } catch (_e) {}
    }
  };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
  } catch (_err) {
    return;
  }

  const isMobile = window.innerWidth < 768;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x050507, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050507, 0.024);

  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 160);
  camera.position.set(0, 2.3, 14.5);

  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.30,
    0.55,
    0.74
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  // ------------------------------------------------------------------
  // 1. CURVED OBSIDIAN STUDIO CYCLORAMA
  // ------------------------------------------------------------------
  const cycUniforms = {
    uGlowColor: { value: new THREE.Color(0x6b3d0f) },
    uGlowStrength: { value: 0.28 },
    uScroll: { value: 0 },
    uEnergy: { value: 0 }
  };

  const cycGeo = new THREE.CylinderGeometry(32, 32, 38, 96, 1, true, Math.PI * 0.45, Math.PI * 1.1);
  const cycMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: cycUniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uGlowColor;
      uniform float uGlowStrength;
      uniform float uScroll;
      uniform float uEnergy;
      varying vec2 vUv;
      void main() {
        float v = smoothstep(0.0, 0.78, vUv.y);
        vec3 base = mix(vec3(0.006, 0.006, 0.009), vec3(0.018, 0.016, 0.022), v);
        float gx = 0.5 + sin(uScroll * 4.5) * 0.12;
        float gy = 0.44 + cos(uScroll * 3.0) * 0.05;
        float spot = exp(-pow((vUv.x - gx) * 3.0, 2.0)) * exp(-pow((vUv.y - gy) * 2.4, 2.0));
        float halo = exp(-pow((vUv.y - 0.24) * 4.8, 2.0)) * 0.26;
        vec3 col = base + uGlowColor * (spot * (uGlowStrength + uEnergy * 0.24) + halo * 0.35);
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const cyc = new THREE.Mesh(cycGeo, cycMat);
  cyc.position.set(0, 12, 0);
  scene.add(cyc);

  // ------------------------------------------------------------------
  // 2. MIRRORED OBSIDIAN STUDIO FLOOR
  // ------------------------------------------------------------------
  const FLOOR_Y = -2.45;
  const floorUniforms = {
    uTime: { value: 0 },
    uGlowColor: { value: new THREE.Color(0xc98a2e) },
    uGlowStrength: { value: 0.24 },
    uEnergy: { value: 0 }
  };

  const floorGeo = new THREE.PlaneGeometry(140, 140);
  const floorMat = new THREE.ShaderMaterial({
    uniforms: floorUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uGlowColor;
      uniform float uGlowStrength;
      uniform float uEnergy;
      varying vec3 vWorld;
      void main() {
        float dist = length(vWorld.xz * vec2(0.065, 0.095));
        float pool = exp(-dist * dist * 1.45);
        float sheen = 0.94 + 0.06 * sin(vWorld.x * 1.4 + uTime * 0.5) * cos(vWorld.z * 0.8);
        vec3 obsidian = vec3(0.011, 0.010, 0.014);
        vec3 col = obsidian + uGlowColor * pool * (uGlowStrength + uEnergy * 0.25) * sheen;
        float fogFade = smoothstep(38.0, 6.0, length(vWorld.xz));
        col = mix(vec3(0.006, 0.006, 0.009), col, fogFade);
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR_Y;
  scene.add(floor);

  // ------------------------------------------------------------------
  // 3. SCULPTED MOLTEN-GOLD PRIMARY RIBBON + TWIN HARMONIC RIBBONS
  //    + SYNCHRONIZED FLOOR REFLECTION RIBBONS
  // ------------------------------------------------------------------
  const sharedRibbonUniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uBass: { value: 0 },
    uMid: { value: 0 },
    uTreble: { value: 0 },
    uTension: { value: 1.0 },
    uSpread: { value: 1.0 },
    uAccent: { value: new THREE.Color(0xe6b85c) }
  };

  const ribbonVertexChunk = /* glsl */ `
    vec3 evalRibbon(vec2 uv, float t, float phase, float yOffset, float zOffset, float widthScale, float ampScale, float tension, float spread, vec2 ptr, float bass, float mid) {
      float x = (uv.x - 0.5) * 28.0;
      float v = (uv.y - 0.5) * 2.0;

      float k1 = 0.28 * tension;
      float wave1 = sin(x * k1 + t * 0.78 + phase) * 1.38 * ampScale;
      float wave2 = cos(x * 0.52 - t * 0.56 + phase * 1.7) * 0.56 * ampScale;
      float wave3 = sin(x * 0.94 + t * 1.35 + phase * 0.5) * (0.14 + bass * 0.52) * ampScale;

      float centerFalloff = exp(-pow(x * 0.085, 2.0));
      float pointerLift = ptr.y * 0.9 * centerFalloff + sin(x * 0.22 + ptr.x * 1.8) * 0.24 * abs(ptr.x);

      float yCenter = 1.65 + yOffset * spread + wave1 + wave2 + wave3 + pointerLift;
      float zCenter = zOffset + cos(x * 0.26 + t * 0.52 + phase) * 1.95 * spread + sin(x * 0.14 - t * 0.35) * 0.85;

      float twist = x * (0.17 + 0.05 * tension) + t * 0.42 + phase + sin(x * 0.32 + t * 0.6) * 0.55;
      float halfWidth = (0.78 + 0.34 * sin(uv.x * 3.14159) + mid * 0.22) * widthScale;

      float dy = v * halfWidth * cos(twist);
      float dz = v * halfWidth * sin(twist);

      return vec3(x, yCenter + dy, zCenter + dz);
    }
  `;

  function createRibbonMaterial(opts) {
    return new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      transparent: opts.transparent || false,
      depthWrite: opts.depthWrite !== undefined ? opts.depthWrite : true,
      blending: opts.blending || THREE.NormalBlending,
      uniforms: {
        uTime: sharedRibbonUniforms.uTime,
        uScroll: sharedRibbonUniforms.uScroll,
        uPointer: sharedRibbonUniforms.uPointer,
        uBass: sharedRibbonUniforms.uBass,
        uMid: sharedRibbonUniforms.uMid,
        uTreble: sharedRibbonUniforms.uTreble,
        uTension: sharedRibbonUniforms.uTension,
        uSpread: sharedRibbonUniforms.uSpread,
        uAccent: sharedRibbonUniforms.uAccent,
        uPhase: { value: opts.phase },
        uYOffset: { value: opts.yOffset },
        uZOffset: { value: opts.zOffset },
        uWidthScale: { value: opts.widthScale },
        uAmpScale: { value: opts.ampScale },
        uTintA: { value: new THREE.Color(opts.tintA) },
        uTintB: { value: new THREE.Color(opts.tintB) },
        uOpacity: { value: opts.opacity },
        uIsReflection: { value: opts.isReflection ? 1.0 : 0.0 },
        uFloorY: { value: FLOOR_Y }
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform vec2 uPointer;
        uniform float uBass;
        uniform float uMid;
        uniform float uTension;
        uniform float uSpread;
        uniform float uPhase;
        uniform float uYOffset;
        uniform float uZOffset;
        uniform float uWidthScale;
        uniform float uAmpScale;
        uniform float uIsReflection;
        uniform float uFloorY;

        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vNormalDir;
        varying float vHeightAboveFloor;

        ${ribbonVertexChunk}

        void main() {
          vUv = uv;
          float eps = 0.004;
          vec3 p = evalRibbon(uv, uTime, uPhase, uYOffset, uZOffset, uWidthScale, uAmpScale, uTension, uSpread, uPointer, uBass, uMid);
          vec3 pu = evalRibbon(uv + vec2(eps, 0.0), uTime, uPhase, uYOffset, uZOffset, uWidthScale, uAmpScale, uTension, uSpread, uPointer, uBass, uMid);
          vec3 pv = evalRibbon(uv + vec2(0.0, eps), uTime, uPhase, uYOffset, uZOffset, uWidthScale, uAmpScale, uTension, uSpread, uPointer, uBass, uMid);

          vec3 n = normalize(cross(pu - p, pv - p));
          vHeightAboveFloor = max(0.0, p.y - uFloorY);

          if (uIsReflection > 0.5) {
            p.y = uFloorY - (p.y - uFloorY) * 0.72;
            n.y = -n.y;
          }

          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          vNormalDir = normalize(mat3(modelMatrix) * n);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uTreble;
        uniform float uBass;
        uniform vec3 uAccent;
        uniform vec3 uTintA;
        uniform vec3 uTintB;
        uniform float uOpacity;
        uniform float uIsReflection;

        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vNormalDir;
        varying float vHeightAboveFloor;

        void main() {
          vec3 N = normalize(vNormalDir);
          if (!gl_FrontFacing) N = -N;
          vec3 V = normalize(cameraPosition - vWorldPos);

          vec3 L1 = normalize(vec3(0.45, 0.85, 0.65));
          vec3 L2 = normalize(vec3(-0.75, 0.35, 0.55));
          vec3 H1 = normalize(L1 + V);
          vec3 H2 = normalize(L2 + V);

          // Anisotropic brushed-gold longitudinal grooves
          float groove = sin(vUv.y * 46.0 + sin(vUv.x * 12.0 + uTime * 0.4) * 0.6) * 0.5 + 0.5;
          float fineGroove = sin(vUv.y * 120.0) * 0.5 + 0.5;

          float diff1 = max(dot(N, L1), 0.0);
          float diff2 = max(dot(N, L2), 0.0);
          float spec1 = pow(max(dot(N, H1), 0.0), 34.0) * (0.75 + 0.45 * groove);
          float spec2 = pow(max(dot(N, H2), 0.0), 18.0) * 0.55;
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);

          vec3 baseGold = mix(uTintA, uTintB, diff1 * 0.72 + groove * 0.28);
          baseGold = mix(baseGold, uAccent, 0.22);

          vec3 lit = baseGold * (0.28 + diff1 * 0.88 + diff2 * 0.34);
          lit += vec3(1.0, 0.94, 0.78) * (spec1 * 1.15 + spec2 * 0.45);
          lit += uTintB * fresnel * (0.68 + uTreble * 0.55 + uBass * 0.25);
          lit += vec3(1.0, 0.9, 0.68) * fineGroove * 0.06;

          // Edge fade at ribbon ends
          float endFade = smoothstep(0.0, 0.09, vUv.x) * smoothstep(1.0, 0.91, vUv.x);
          float edgeSoft = smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.94, vUv.y);
          float alpha = uOpacity * endFade * (0.65 + 0.35 * edgeSoft);

          if (uIsReflection > 0.5) {
            float reflFade = exp(-vHeightAboveFloor * 0.30) * 0.34;
            lit *= 0.85;
            alpha *= reflFade;
          }

          gl_FragColor = vec4(lit, alpha);
        }
      `
    });
  }

  const primaryGeo = new THREE.PlaneGeometry(1, 1, isMobile ? 150 : 220, isMobile ? 28 : 44);
  const harmonicGeo = new THREE.PlaneGeometry(1, 1, isMobile ? 110 : 160, 14);

  const ribbonConfigs = [
    {
      geo: primaryGeo,
      phase: 0.0,
      yOffset: 0.0,
      zOffset: 0.0,
      widthScale: 1.08,
      ampScale: 1.0,
      tintA: 0x7c4e12,
      tintB: 0xfbe5a8,
      opacity: 0.97,
      transparent: true
    },
    {
      geo: harmonicGeo,
      phase: 1.55,
      yOffset: 1.25,
      zOffset: -1.65,
      widthScale: 0.34,
      ampScale: 0.86,
      tintA: 0x996926,
      tintB: 0xfff0c8,
      opacity: 0.72,
      transparent: true
    },
    {
      geo: harmonicGeo,
      phase: -1.35,
      yOffset: -0.95,
      zOffset: 1.15,
      widthScale: 0.28,
      ampScale: 0.78,
      tintA: 0x6b3a16,
      tintB: 0xe6a856,
      opacity: 0.64,
      transparent: true
    }
  ];

  const ribbonGroup = new THREE.Group();
  scene.add(ribbonGroup);

  ribbonConfigs.forEach((cfg) => {
    const mainMesh = new THREE.Mesh(cfg.geo, createRibbonMaterial({ ...cfg, isReflection: false }));
    ribbonGroup.add(mainMesh);

    const reflMesh = new THREE.Mesh(
      cfg.geo,
      createRibbonMaterial({
        ...cfg,
        isReflection: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    ribbonGroup.add(reflMesh);
  });

  // ------------------------------------------------------------------
  // 4. VOLUMETRIC ATMOSPHERIC CONCERT LIGHT SHAFTS (GOD-RAYS)
  // ------------------------------------------------------------------
  const beamGroup = new THREE.Group();
  scene.add(beamGroup);

  const beamUniforms = {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(0xf0bd66) },
    uOpacity: { value: 0.14 },
    uEnergy: { value: 0 }
  };

  const beamMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: beamUniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uEnergy;
      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying vec3 vWorldPos;
      void main() {
        vec3 V = normalize(cameraPosition - vWorldPos);
        float edge = pow(abs(dot(normalize(vNormalWorld), V)), 2.2);
        float vert = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
        float shimmer = 0.85 + 0.15 * sin(vUv.x * 18.0 + uTime * 0.45 + vUv.y * 6.0);
        float a = edge * vert * shimmer * (uOpacity + uEnergy * 0.08);
        gl_FragColor = vec4(uColor, a);
      }
    `
  });

  const beamSpecs = [
    { pos: [-7.2, 8.8, -5.5], rotZ: -0.36, rotX: 0.08, rTop: 0.35, rBot: 4.8, h: 24 },
    { pos: [-1.8, 9.5, -7.2], rotZ: -0.14, rotX: 0.12, rTop: 0.45, rBot: 5.8, h: 25 },
    { pos: [4.2, 9.2, -6.2], rotZ: 0.22, rotX: 0.1, rTop: 0.4, rBot: 5.2, h: 24 },
    { pos: [8.6, 8.4, -4.8], rotZ: 0.4, rotX: 0.06, rTop: 0.3, rBot: 4.4, h: 23 }
  ];

  const beams = beamSpecs.map((b) => {
    const geo = new THREE.CylinderGeometry(b.rTop, b.rBot, b.h, 32, 1, true);
    const mesh = new THREE.Mesh(geo, beamMat);
    mesh.position.set(b.pos[0], b.pos[1], b.pos[2]);
    mesh.rotation.set(b.rotX, 0, b.rotZ);
    beamGroup.add(mesh);
    return { mesh, baseRotZ: b.rotZ };
  });

  // ------------------------------------------------------------------
  // 5. AUDIO-REACTIVE SPECTRAL PARTICLE FIELD (720 GOLDEN MOTES)
  // ------------------------------------------------------------------
  const particleCount = isMobile ? 420 : 720;
  const pPos = new Float32Array(particleCount * 3);
  const pSeed = new Float32Array(particleCount);
  const pSize = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 34;
    pPos[i * 3 + 1] = Math.random() * 13.5 - 2.2;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 18 - 1.5;
    pSeed[i] = Math.random() * Math.PI * 2;
    pSize[i] = 4 + Math.random() * 11;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute("aSeed", new THREE.BufferAttribute(pSeed, 1));
  pGeo.setAttribute("aSize", new THREE.BufferAttribute(pSize, 1));

  const pUniforms = {
    uTime: { value: 0 },
    uBass: { value: 0 },
    uTreble: { value: 0 },
    uColor: { value: new THREE.Color(0xf7d794) }
  };

  const pMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: pUniforms,
    vertexShader: /* glsl */ `
      attribute float aSeed;
      attribute float aSize;
      uniform float uTime;
      uniform float uBass;
      uniform float uTreble;
      varying float vAlpha;
      void main() {
        vec3 pos = position;
        pos.y = mod(pos.y + uTime * (0.14 + uBass * 0.28) + 2.2, 13.5) - 2.2;
        pos.x += sin(uTime * 0.35 + aSeed) * 0.42;
        pos.z += cos(uTime * 0.28 + aSeed * 1.3) * 0.35;
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (aSize * (1.0 + uTreble * 0.45)) * (12.0 / max(2.0, -mv.z));
        vAlpha = 0.28 + 0.55 * (0.5 + 0.5 * sin(uTime * 1.4 + aSeed * 3.0));
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        float glow = smoothstep(0.5, 0.04, d);
        glow = pow(glow, 1.8);
        gl_FragColor = vec4(uColor, glow * vAlpha * 0.54);
      }
    `
  });

  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // ------------------------------------------------------------------
  // 6. ACOUSTIC RESONANCE WAVE FILAMENTS (OPEN 3D SINUSOIDAL CURVES)
  // ------------------------------------------------------------------
  const filamentUniforms = {
    uTime: { value: 0 },
    uBass: { value: 0 },
    uMid: { value: 0 },
    uColor: { value: new THREE.Color(0xe6b85c) }
  };

  const filaments = [];
  for (let f = 0; f < 3; f++) {
    const segs = 120;
    const pts = new Float32Array((segs + 1) * 3);
    const fUv = new Float32Array(segs + 1);
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      pts[i * 3] = (u - 0.5) * 30;
      pts[i * 3 + 1] = 2.0 + (f - 1) * 1.45;
      pts[i * 3 + 2] = -3.8 - f * 1.5;
      fUv[i] = u;
    }
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    fGeo.setAttribute("aU", new THREE.BufferAttribute(fUv, 1));

    const fMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: filamentUniforms.uTime,
        uBass: filamentUniforms.uBass,
        uMid: filamentUniforms.uMid,
        uColor: filamentUniforms.uColor,
        uIndex: { value: f }
      },
      vertexShader: /* glsl */ `
        attribute float aU;
        uniform float uTime;
        uniform float uBass;
        uniform float uMid;
        uniform float uIndex;
        varying float vU;
        void main() {
          vU = aU;
          vec3 p = position;
          float env = sin(aU * 3.14159);
          p.y += sin(p.x * (0.36 + uIndex * 0.12) + uTime * (0.85 + uIndex * 0.2)) * (0.55 + uBass * 0.85) * env;
          p.z += cos(p.x * 0.24 - uTime * 0.5 + uIndex) * (0.4 + uMid * 0.6) * env;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vU;
        void main() {
          float fade = smoothstep(0.0, 0.18, vU) * smoothstep(1.0, 0.82, vU);
          gl_FragColor = vec4(uColor, fade * 0.32);
        }
      `
    });

    const line = new THREE.Line(fGeo, fMat);
    scene.add(line);
    filaments.push(line);
  }

  // ------------------------------------------------------------------
  // 7. SIX-CHAPTER CAMERA & ATMOSPHERE CHOREOGRAPHY
  // ------------------------------------------------------------------
  const chapters = [
    // 0: Hero : Wide regal front-3/4, sweeping molten gold
    {
      cam: new THREE.Vector3(0.0, 2.35, 14.4),
      look: new THREE.Vector3(0.0, 1.65, 0.0),
      tension: 1.0,
      spread: 1.0,
      beamOpacity: 0.075,
      beamColor: new THREE.Color(0xf2bf66),
      cycColor: new THREE.Color(0x6e3f0f),
      cycStrength: 0.28
    },
    // 1: Featured Release (Rahasin) : Intimate right sweep, soaring vocal crest
    {
      cam: new THREE.Vector3(3.1, 1.85, 11.4),
      look: new THREE.Vector3(-0.6, 1.75, 0.0),
      tension: 1.24,
      spread: 0.88,
      beamOpacity: 0.095,
      beamColor: new THREE.Color(0xffb84d),
      cycColor: new THREE.Color(0x7d420c),
      cycStrength: 0.32
    },
    // 2: Discography : High crane angle, wide acoustic mixing stage
    {
      cam: new THREE.Vector3(-2.6, 4.45, 13.2),
      look: new THREE.Vector3(0.3, 1.35, 0.0),
      tension: 0.88,
      spread: 1.34,
      beamOpacity: 0.07,
      beamColor: new THREE.Color(0xdcc292),
      cycColor: new THREE.Color(0x403324),
      cycStrength: 0.26
    },
    // 3: Selected Films : Deep cinema darkroom, quiet golden horizon
    {
      cam: new THREE.Vector3(0.5, 1.55, 15.8),
      look: new THREE.Vector3(0.0, 1.85, 0.0),
      tension: 0.78,
      spread: 0.92,
      beamOpacity: 0.055,
      beamColor: new THREE.Color(0xc9a05b),
      cycColor: new THREE.Color(0x3a2612),
      cycStrength: 0.18
    },
    // 4: Artist Profile (The Voice) : Intimate left sculptural profile
    {
      cam: new THREE.Vector3(-3.3, 1.75, 11.9),
      look: new THREE.Vector3(0.5, 1.75, 0.0),
      tension: 1.15,
      spread: 1.06,
      beamOpacity: 0.085,
      beamColor: new THREE.Color(0xf6d899),
      cycColor: new THREE.Color(0x633c18),
      cycStrength: 0.28
    },
    // 5: Press & Bookings : Grand symmetric spotlight finale
    {
      cam: new THREE.Vector3(0.0, 3.05, 13.6),
      look: new THREE.Vector3(0.0, 1.65, 0.0),
      tension: 1.05,
      spread: 1.15,
      beamOpacity: 0.095,
      beamColor: new THREE.Color(0xf5c872),
      cycColor: new THREE.Color(0x734414),
      cycStrength: 0.32
    }
  ];

  const camPos = new THREE.Vector3().copy(chapters[0].cam);
  const camLook = new THREE.Vector3().copy(chapters[0].look);
  const tmpColorA = new THREE.Color();
  const tmpColorB = new THREE.Color();

  window.addEventListener("pointermove", (e) => {
    state.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    state.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
  }, { passive: true });

  window.addEventListener("resize", () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
  });

  const clock = new THREE.Clock();
  let running = true;

  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) clock.getDelta();
  });

  function animate() {
    requestAnimationFrame(animate);
    if (!running) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    state.scroll += (state.scrollTarget - state.scroll) * Math.min(1, dt * 5.2);
    state.smoothPX += (state.pointerX - state.smoothPX) * Math.min(1, dt * 4.0);
    state.smoothPY += (state.pointerY - state.smoothPY) * Math.min(1, dt * 4.0);
    state.accent.lerp(state.accentTarget, Math.min(1, dt * 3.0));

    // Interpolate between adjacent chapter keyframes
    const fIdx = state.scroll * (chapters.length - 1);
    const idxA = Math.min(chapters.length - 1, Math.floor(fIdx));
    const idxB = Math.min(chapters.length - 1, idxA + 1);
    const mixT = fIdx - idxA;
    const easeT = mixT * mixT * (3 - 2 * mixT);

    const chA = chapters[idxA];
    const chB = chapters[idxB];

    camPos.lerpVectors(chA.cam, chB.cam, easeT);
    camLook.lerpVectors(chA.look, chB.look, easeT);

    camera.position.set(
      camPos.x + state.smoothPX * 0.68,
      camPos.y + state.smoothPY * 0.36 + Math.sin(t * 0.4) * 0.08,
      camPos.z
    );
    camera.lookAt(camLook.x + state.smoothPX * 0.22, camLook.y + state.smoothPY * 0.14, camLook.z);

    // Update ribbon uniforms
    sharedRibbonUniforms.uTime.value = t;
    sharedRibbonUniforms.uScroll.value = state.scroll;
    sharedRibbonUniforms.uPointer.value.set(state.smoothPX, state.smoothPY);
    sharedRibbonUniforms.uBass.value += (state.bass - sharedRibbonUniforms.uBass.value) * 0.18;
    sharedRibbonUniforms.uMid.value += (state.mid - sharedRibbonUniforms.uMid.value) * 0.18;
    sharedRibbonUniforms.uTreble.value += (state.treble - sharedRibbonUniforms.uTreble.value) * 0.18;
    sharedRibbonUniforms.uTension.value = THREE.MathUtils.lerp(chA.tension, chB.tension, easeT);
    sharedRibbonUniforms.uSpread.value = THREE.MathUtils.lerp(chA.spread, chB.spread, easeT);
    sharedRibbonUniforms.uAccent.value.copy(state.accent);

    // Update cyclorama & floor
    tmpColorA.copy(chA.cycColor).lerp(chB.cycColor, easeT);
    cycUniforms.uGlowColor.value.copy(tmpColorA);
    cycUniforms.uGlowStrength.value = THREE.MathUtils.lerp(chA.cycStrength, chB.cycStrength, easeT);
    cycUniforms.uScroll.value = state.scroll;
    cycUniforms.uEnergy.value = state.energy;

    floorUniforms.uTime.value = t;
    floorUniforms.uGlowColor.value.copy(state.accent).multiplyScalar(0.75);
    floorUniforms.uGlowStrength.value = 0.20 + 0.12 * (1.0 - Math.abs(state.scroll - 0.5));
    floorUniforms.uEnergy.value = state.energy;

    // Update volumetric concert light shafts
    tmpColorB.copy(chA.beamColor).lerp(chB.beamColor, easeT);
    beamUniforms.uTime.value = t;
    beamUniforms.uColor.value.copy(tmpColorB);
    beamUniforms.uOpacity.value = THREE.MathUtils.lerp(chA.beamOpacity, chB.beamOpacity, easeT);
    beamUniforms.uEnergy.value = state.energy;

    beams.forEach((b, i) => {
      b.mesh.rotation.z = b.baseRotZ + Math.sin(t * 0.25 + i * 1.3) * 0.045 + (state.scroll - 0.5) * 0.09;
    });

    // Update spectral particles & resonance filaments
    pUniforms.uTime.value = t;
    pUniforms.uBass.value = sharedRibbonUniforms.uBass.value;
    pUniforms.uTreble.value = sharedRibbonUniforms.uTreble.value;

    filamentUniforms.uTime.value = t;
    filamentUniforms.uBass.value = sharedRibbonUniforms.uBass.value;
    filamentUniforms.uMid.value = sharedRibbonUniforms.uMid.value;
    filamentUniforms.uColor.value.copy(state.accent);

    composer.render();
  }

  state.webglReady = true;
  animate();
})();
