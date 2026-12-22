/*
  Sanmik botanical ambient stage.
  Organic spice dust, drifting leaf seeds and warm light motes behind the hero product stage.
  No geometric primitives: every particle is a soft shader sprite (round mote or leaf seed silhouette).
*/
import * as THREE from './vendor/three.module.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let current = null;

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  uniform float uPointerForce;
  attribute float aSize;
  attribute float aSeed;
  attribute float aKind;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vKind;
  varying float vAlpha;
  varying float vRot;

  void main() {
    vec3 p = position;
    float t = uTime * (0.18 + aSeed * 0.22);
    // slow upward thermal drift with organic sway, wrapped vertically
    p.y = mod(p.y + uTime * (0.05 + aSeed * 0.11) + 3.2, 6.4) - 3.2;
    p.x += sin(t + aSeed * 12.0) * 0.28 + sin(t * 0.37 + p.y * 1.3) * 0.16;
    p.z += cos(t * 0.8 + aSeed * 7.0) * 0.2;

    // pointer reactive: motes part gently around the cursor like dust in a light beam
    vec2 d = p.xy - uPointer;
    float dist = length(d);
    float push = smoothstep(1.6, 0.0, dist) * uPointerForce;
    p.xy += normalize(d + 0.0001) * push * 0.55;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (6.0 / -mv.z);

    vColor = aColor;
    vKind = aKind;
    vRot = aSeed * 6.2831 + uTime * (aSeed - 0.5) * 0.6;
    float fadeEdge = smoothstep(3.2, 2.2, abs(p.y));
    vAlpha = 0.72 * fadeEdge * (0.3 + 0.7 * fract(aSeed * 31.7)) * (0.75 + 0.25 * sin(uTime * 1.3 + aSeed * 40.0));
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vKind;
  varying float vAlpha;
  varying float vRot;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float a = 0.0;
    if (vKind < 0.5) {
      // soft glowing light mote
      float r = length(uv);
      a = smoothstep(0.5, 0.0, r);
      a = pow(a, 1.8);
    } else if (vKind < 1.5) {
      // leaf seed: rotated almond silhouette with a faint midrib
      float c = cos(vRot), s = sin(vRot);
      vec2 q = vec2(c * uv.x - s * uv.y, s * uv.x + c * uv.y);
      float leaf = 1.0 - smoothstep(0.0, 0.04, abs(q.x) - (0.16 * (1.0 - pow(abs(q.y) * 2.1, 2.0))));
      leaf *= step(abs(q.y), 0.47);
      float rib = 1.0 - smoothstep(0.0, 0.02, abs(q.x));
      a = leaf * (0.85 - rib * 0.35);
    } else {
      // spice dust grain: tiny crisp speck
      float r = length(uv);
      a = smoothstep(0.32, 0.12, r);
    }
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`;

function createStage(host) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'low-power' });
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.className = 'gl-canvas';
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 50);
  camera.position.set(0, 0, 6);

  const small = window.innerWidth < 720;
  const COUNT = small ? 320 : 680;
  const positions = new Float32Array(COUNT * 3);
  const sizes = new Float32Array(COUNT);
  const seeds = new Float32Array(COUNT);
  const kinds = new Float32Array(COUNT);
  const colors = new Float32Array(COUNT * 3);

  const palette = {
    leaf: new THREE.Color('#68A840'),
    canopy: new THREE.Color('#3E7F3A'),
    gold: new THREE.Color('#F8D818'),
    cream: new THREE.Color('#F7F2E8'),
    spice: new THREE.Color('#C98A3A')
  };

  for (let i = 0; i < COUNT; i++) {
    const r = Math.random();
    positions[i * 3] = (Math.random() - 0.5) * 11;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 6.4;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
    seeds[i] = Math.random();
    let col;
    if (r < 0.14) {
      kinds[i] = 1; // leaf seed
      sizes[i] = 26 + Math.random() * 30;
      col = Math.random() < 0.7 ? palette.leaf : palette.canopy;
    } else if (r < 0.42) {
      kinds[i] = 0; // light mote
      sizes[i] = 14 + Math.random() * 34;
      col = Math.random() < 0.55 ? palette.gold : palette.cream;
    } else {
      kinds[i] = 2; // spice dust
      sizes[i] = 6 + Math.random() * 10;
      col = Math.random() < 0.5 ? palette.spice : palette.cream;
    }
    colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geo.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1));
  geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: dpr },
    uPointer: { value: new THREE.Vector2(99, 99) },
    uPointerForce: { value: 0 }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, vertexShader, fragmentShader,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  const pointerTarget = new THREE.Vector2(99, 99);
  let forceTarget = 0;
  let camTX = 0, camTY = 0;

  function resize() {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  function onMove(e) {
    const rect = host.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    const halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    pointerTarget.set(nx * halfH * camera.aspect, ny * halfH);
    forceTarget = 1;
    camTX = nx * 0.35; camTY = ny * 0.2;
  }
  function onLeave() { forceTarget = 0; camTX = 0; camTY = 0; }
  const stageEl = host.closest('.hero-stage') || host;
  stageEl.addEventListener('pointermove', onMove, { passive: true });
  stageEl.addEventListener('pointerleave', onLeave, { passive: true });

  let visible = true;
  const io = new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; });
  io.observe(host);

  const clock = new THREE.Clock();
  let raf = 0;
  function frame() {
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    uniforms.uTime.value += dt;
    uniforms.uPointer.value.lerp(pointerTarget, 0.08);
    uniforms.uPointerForce.value += (forceTarget - uniforms.uPointerForce.value) * 0.06;
    camera.position.x += (camTX - camera.position.x) * 0.04;
    camera.position.y += (camTY - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }

  if (reduceMotion) {
    uniforms.uTime.value = 12;
    renderer.render(scene, camera);
  } else {
    frame();
  }
  host.classList.add('gl-ready');

  return {
    host,
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      stageEl.removeEventListener('pointermove', onMove);
      stageEl.removeEventListener('pointerleave', onLeave);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}

function mount(host) {
  if (!host) return;
  if (current && current.host === host) return;
  unmount();
  try {
    current = createStage(host);
  } catch (err) {
    // WebGL unavailable: the CSS gradient stage remains as a graceful fallback
    host.classList.add('gl-fallback');
    current = null;
  }
}

function unmount() {
  if (current) { current.destroy(); current = null; }
}

window.SanmikStage = { mount, unmount };
window.addEventListener('sanmik:hero-mounted', (e) => mount(e.detail && e.detail.host));
window.addEventListener('sanmik:hero-unmounted', unmount);

const existing = document.getElementById('heroGL');
if (existing) mount(existing);
