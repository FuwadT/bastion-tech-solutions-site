/**
 * Bastion Tech Solutions LLC — Tactile Procedural Three.js Circuit Sphere
 * Inspired by industrial basalt/anodized charcoal metalwork with engraved orthogonal
 * circuit channels and scroll-driven burnt-copper energy illumination (#d07033).
 * Zero external CDN or asset dependencies — 100% self-hosted Three.js + procedural PBR textures.
 */
import * as THREE from "./assets/vendor/three.module.min.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function generateCircuitTextures() {
  const W = 2048;
  const H = 1024;

  const albedoC = document.createElement("canvas");
  const bumpC = document.createElement("canvas");
  const roughC = document.createElement("canvas");
  const emissiveC = document.createElement("canvas");
  [albedoC, bumpC, roughC, emissiveC].forEach((c) => {
    c.width = W;
    c.height = H;
  });

  const aCtx = albedoC.getContext("2d");
  const bCtx = bumpC.getContext("2d");
  const rCtx = roughC.getContext("2d");
  const eCtx = emissiveC.getContext("2d");

  // 1. Matte anodized basalt-graphite base + subtle surface mottling
  aCtx.fillStyle = "#2b2b2f";
  aCtx.fillRect(0, 0, W, H);
  bCtx.fillStyle = "#909090";
  bCtx.fillRect(0, 0, W, H);
  rCtx.fillStyle = "#d8d8d8"; // matte ~0.85 roughness
  rCtx.fillRect(0, 0, W, H);
  eCtx.fillStyle = "#000000";
  eCtx.fillRect(0, 0, W, H);

  // Subtle organic slate mottling patches
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 420; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const rad = 24 + rand() * 110;
    const shade = Math.floor(34 + rand() * 20);
    const g = aCtx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(${shade}, ${shade}, ${shade + 2}, 0.24)`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    aCtx.fillStyle = g;
    aCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);

    const bShade = Math.floor(132 + rand() * 26);
    bCtx.fillStyle = `rgba(${bShade},${bShade},${bShade},0.16)`;
    bCtx.beginPath();
    bCtx.arc(x, y, rad * 0.55, 0, Math.PI * 2);
    bCtx.fill();
  }

  // 2. Faint machined latitude/longitude architectural panel seams
  aCtx.strokeStyle = "rgba(255,255,255,0.055)";
  aCtx.lineWidth = 1.5;
  bCtx.strokeStyle = "#626262";
  bCtx.lineWidth = 2;
  for (let gx = 0; gx < W; gx += 256) {
    aCtx.beginPath(); aCtx.moveTo(gx, 0); aCtx.lineTo(gx, H); aCtx.stroke();
    bCtx.beginPath(); bCtx.moveTo(gx, 0); bCtx.lineTo(gx, H); bCtx.stroke();
  }
  for (let gy = 128; gy < H; gy += 128) {
    aCtx.beginPath(); aCtx.moveTo(0, gy); aCtx.lineTo(W, gy); aCtx.stroke();
    bCtx.beginPath(); bCtx.moveTo(0, gy); bCtx.lineTo(W, gy); bCtx.stroke();
  }

  // 3. Engraved Orthogonal Circuit Crosses, Traces & Machined Metallic Terminal Pads
  const padCenters = [];
  const clusters = 34;

  for (let c = 0; c < clusters; c++) {
    const cx = Math.floor(80 + rand() * (W - 160));
    const cy = Math.floor(110 + rand() * (H - 220));
    const armL = Math.floor(60 + rand() * 190);
    const armR = Math.floor(60 + rand() * 190);
    const armU = Math.floor(45 + rand() * 130);
    const armD = Math.floor(45 + rand() * 130);

    const segs = [
      [cx - armL, cy, cx + armR, cy],
      [cx, cy - armU, cx, cy + armD],
    ];
    // Optional elbow branch
    if (rand() > 0.35) {
      const bx = cx + armR;
      const by = cy + (rand() > 0.5 ? 1 : -1) * Math.floor(55 + rand() * 110);
      segs.push([bx, cy, bx, by]);
      padCenters.push([bx, by, 7 + rand() * 6]);
    }

    padCenters.push(
      [cx, cy, 8 + rand() * 5],
      [cx - armL, cy, 6 + rand() * 5],
      [cx + armR, cy, 6 + rand() * 5],
      [cx, cy - armU, 6 + rand() * 5],
      [cx, cy + armD, 6 + rand() * 5]
    );

    segs.forEach(([x1, y1, x2, y2]) => {
      // Recessed dark channel on albedo
      aCtx.strokeStyle = "#141416";
      aCtx.lineWidth = 4;
      aCtx.beginPath(); aCtx.moveTo(x1, y1); aCtx.lineTo(x2, y2); aCtx.stroke();

      // Deep engraving on bump
      bCtx.strokeStyle = "#181818";
      bCtx.lineWidth = 5;
      bCtx.beginPath(); bCtx.moveTo(x1, y1); bCtx.lineTo(x2, y2); bCtx.stroke();

      // Glossy channel edge on roughness
      rCtx.strokeStyle = "#525252";
      rCtx.lineWidth = 4;
      rCtx.beginPath(); rCtx.moveTo(x1, y1); rCtx.lineTo(x2, y2); rCtx.stroke();

      // Burnt copper trace on emissive map
      eCtx.strokeStyle = "#d97536";
      eCtx.lineWidth = 3.5;
      eCtx.beginPath(); eCtx.moveTo(x1, y1); eCtx.lineTo(x2, y2); eCtx.stroke();
    });
  }

  // Draw circular terminal pads (polished brass/metal look in roughness + warm copper emissive)
  padCenters.forEach(([px, py, pr]) => {
    aCtx.fillStyle = "#181615";
    aCtx.beginPath(); aCtx.arc(px, py, pr + 2, 0, Math.PI * 2); aCtx.fill();
    aCtx.fillStyle = "#564336";
    aCtx.beginPath(); aCtx.arc(px, py, pr * 0.72, 0, Math.PI * 2); aCtx.fill();

    bCtx.fillStyle = "#121212";
    bCtx.beginPath(); bCtx.arc(px, py, pr + 2, 0, Math.PI * 2); bCtx.fill();
    bCtx.fillStyle = "#b8b8b8";
    bCtx.beginPath(); bCtx.arc(px, py, pr * 0.65, 0, Math.PI * 2); bCtx.fill();

    // High-gloss metallic reflection on pads so rim light glints sharply
    rCtx.fillStyle = "#202020";
    rCtx.beginPath(); rCtx.arc(px, py, pr, 0, Math.PI * 2); rCtx.fill();

    // Copper pad glow
    const eg = eCtx.createRadialGradient(px, py, 0, px, py, pr * 1.45);
    eg.addColorStop(0, "#ffb074");
    eg.addColorStop(0.55, "#d07033");
    eg.addColorStop(1, "rgba(0,0,0,0)");
    eCtx.fillStyle = eg;
    eCtx.beginPath(); eCtx.arc(px, py, pr * 1.45, 0, Math.PI * 2); eCtx.fill();
  });

  const makeTex = (canvas, isColor = false) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 8;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    map: makeTex(albedoC, true),
    bumpMap: makeTex(bumpC, false),
    roughnessMap: makeTex(roughC, false),
    emissiveMap: makeTex(emissiveC, true),
  };
}

function initSphereStage() {
  const canvas = document.getElementById("stage-canvas");
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 0, 7.6);

  // Studio 3-point lighting matching industrial dark metalwork
  const ambient = new THREE.AmbientLight(0xffffff, 0.55);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.6);
  keyLight.position.set(4.5, 5.2, 6.2);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xd07033, 2.2);
  rimLight.position.set(-5.5, -2.8, 3.2);
  scene.add(rimLight);

  const topSpec = new THREE.PointLight(0xffd2a6, 6.5, 18);
  topSpec.position.set(2.2, 2.6, 4.4);
  scene.add(topSpec);

  // Build textured engraved sphere
  const textures = generateCircuitTextures();
  const sphereGeo = new THREE.SphereGeometry(2.38, 72, 72);
  const sphereMat = new THREE.MeshStandardMaterial({
    map: textures.map,
    bumpMap: textures.bumpMap,
    bumpScale: 0.055,
    roughnessMap: textures.roughnessMap,
    roughness: 0.92,
    metalness: 0.62,
    emissive: new THREE.Color(0xffb978),
    emissiveMap: textures.emissiveMap,
    emissiveIntensity: 0.14,
  });

  const sphere = new THREE.Mesh(sphereGeo, sphereMat);
  scene.add(sphere);

  // Subtle ambient warm copper halo ring tucked behind the sphere
  const haloGeo = new THREE.RingGeometry(2.42, 2.45, 96);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xd07033,
    transparent: true,
    opacity: 0.09,
    side: THREE.DoubleSide,
  });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  halo.position.z = -0.6;
  scene.add(halo);

  // Scroll keyframes: [scrollRatio, x, y, scale, emissiveIntensity]
  const KEYS = [
    [0.0, 1.35, -0.45, 1.08, 0.12],  // Hero: right-offset dark basalt
    [0.14, 0.08, -0.05, 1.18, 1.32], // Who We Serve: centered + circuits ignite copper!
    [0.34, 0.12, -0.48, 1.06, 0.45], // What We Deliver: tucked beneath horizontal showcase
    [0.56, -1.35, 0.05, 0.98, 0.95], // Sectors & Process: left-offset glowing
    [0.78, 1.25, -0.1, 1.02, 0.35],  // GovCon & Security: right-offset subtle glint
    [1.0, 0.85, -0.35, 1.12, 1.05],  // Contact: warm copper close
  ];

  function sampleKeyframes(r) {
    for (let i = 0; i < KEYS.length - 1; i++) {
      const a = KEYS[i];
      const b = KEYS[i + 1];
      if (r >= a[0] && r <= b[0]) {
        const u = (r - a[0]) / Math.max(0.0001, b[0] - a[0]);
        const s = u * u * (3 - 2 * u);
        return {
          x: a[1] + (b[1] - a[1]) * s,
          y: a[2] + (b[2] - a[2]) * s,
          scale: a[3] + (b[3] - a[3]) * s,
          emissive: a[4] + (b[4] - a[4]) * s,
        };
      }
    }
    const last = KEYS[KEYS.length - 1];
    return { x: last[1], y: last[2], scale: last[3], emissive: last[4] };
  }

  const pointer = { tx: 0, ty: 0, x: 0, y: 0 };
  window.addEventListener(
    "mousemove",
    (e) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true }
  );

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  let smoothScroll = 0;
  const clock = new THREE.Clock();

  function animate() {
    if (!reducedMotion) requestAnimationFrame(animate);
    if (document.hidden) return;

    const t = clock.getElapsedTime();
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const targetScroll = Math.min(1, Math.max(0, window.scrollY / docH));
    smoothScroll += (targetScroll - smoothScroll) * (reducedMotion ? 1 : 0.08);

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    const desktop = window.innerWidth > 900;
    const kf = sampleKeyframes(smoothScroll);

    const targetX = desktop ? kf.x : 0;
    const targetY = desktop ? kf.y : -0.75;
    const targetScale = desktop ? kf.scale : 0.72;

    sphere.position.x += (targetX - sphere.position.x) * 0.08;
    sphere.position.y += (targetY - sphere.position.y) * 0.08;
    sphere.scale.setScalar(sphere.scale.x + (targetScale - sphere.scale.x) * 0.08);

    // Continuous smooth rotation + scroll spin + pointer tilt
    sphere.rotation.y = t * 0.095 + smoothScroll * Math.PI * 2.4 + pointer.x * 0.35;
    sphere.rotation.x = 0.22 + smoothScroll * 0.85 + pointer.y * 0.22;

    // Modulate copper circuit illumination
    const pulse = Math.sin(t * 1.4) * 0.08;
    sphereMat.emissiveIntensity += (kf.emissive + pulse - sphereMat.emissiveIntensity) * 0.08;

    // Glint specular highlight across machined pads as pointer moves
    topSpec.position.x = 2.2 + pointer.x * 2.4;
    topSpec.position.y = 2.4 - pointer.y * 1.8;

    halo.position.x = sphere.position.x;
    halo.position.y = sphere.position.y;
    halo.scale.setScalar(sphere.scale.x * 1.04);
    haloMat.opacity = 0.04 + kf.emissive * 0.08;

    renderer.render(scene, camera);
  }

  animate();
}

initSphereStage();
