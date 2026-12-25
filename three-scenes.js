/**
 * Bastion Tech Solutions LLC — Next-Gen Multi-Scene Three.js WebGL Architecture (v4)
 *
 * 1. #stage-canvas (Fixed Persistent Scroll-Choreographed 3D Stage):
 *    - 1,050 morphing 3D particles smoothly interpolating across 6 distinct mathematical formations
 *      as the user scrolls through the site:
 *        Stage 0 (#top)       : Geodesic Defense Shield Sphere & Starfield
 *        Stage 1 (#services)  : 3D Architectural Hex-Lattice Matrix
 *        Stage 2 (#govcon)    : Double-Helix Federal Compliance Strand
 *        Stage 3 (#leadership): Cleared KMP Command Tetrahedron (interactive founder focus!)
 *        Stage 4 (#agents)    : Zero-Trust Neural Vortex Ring
 *        Stage 5 (#contact)   : Comms Uplink Beacon Array
 *    - Central morphing geodesic wireframe core + 3 gyroscopic orbital rings + 4 clearance beacons
 *    - Click/Warp radial 3D shockwave impulse + smooth camera choreography + mouse parallax
 *
 * 2. #capability-canvas (Interactive 3D Capability Hologram inside #services Explorer):
 *    - 4 distinct interactive 3D models (MSP Torus-Knot Shield, Cloud Octahedron Mesh,
 *      Cyber Concentric Vault, Hardware Modular Blade Array)
 *    - Spring-animated explode/spin/reassemble morph transitions on tab switch + pointer drag orbit
 *
 * 3. #dmv-radar-canvas (Interactive 3D National Capital Region / DMV Tactical Dispatch Radar):
 *    - Tilted 3D holographic radar disc, sweeping luminous beam, 3D glowing beacons for
 *      Pentagon/NoVA, Washington D.C. Federal Core, and Fort Meade/MD Cyber Corridor,
 *      plus animated parabolic 3D dispatch arcs with live data packets
 *
 * 4. #wave-canvas (Interactive 3D Zero-Trust Cyber-Wave Terrain in #agents):
 *    - Real-time undulating cobalt wireframe + gold vertex matrix with localized mouse-ripple waves
 *      and rising vertical telemetry light-columns
 *
 * Performance & Accessibility:
 * - Respects prefers-reduced-motion (renders single crisp frame, no RAF loop)
 * - Uses IntersectionObserver to pause off-screen section canvases
 * - Graceful no-op fallback if WebGL is unavailable
 */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function createGlowTexture() {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.28, "rgba(210, 235, 255, 0.85)");
  grad.addColorStop(0.62, "rgba(96, 165, 250, 0.25)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

const glowSprite = createGlowTexture();

function createVisibilityTracker(el) {
  let visible = true;
  if ("IntersectionObserver" in window && el) {
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
      },
      { rootMargin: "120px 0px" }
    );
    io.observe(el);
  }
  return () => visible;
}

/* ==========================================================================
   SCENE 1: PERSISTENT SCROLL-MORPHING 3D TACTICAL STAGE (#stage-canvas)
   ========================================================================== */
function initGlobalStage() {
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

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x030914, 0.036);

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 120);
  camera.position.set(0, 0.4, 10.2);

  // Central morphing tactical core group
  const coreGroup = new THREE.Group();
  scene.add(coreGroup);

  const shieldGeo = new THREE.IcosahedronGeometry(2.3, 2);
  const shieldMat = new THREE.LineBasicMaterial({
    color: 0x3b82f6,
    transparent: true,
    opacity: 0.34,
  });
  const shieldWire = new THREE.LineSegments(new THREE.WireframeGeometry(shieldGeo), shieldMat);
  coreGroup.add(shieldWire);

  const innerCoreMat = new THREE.MeshBasicMaterial({
    color: 0x60a5fa,
    wireframe: true,
    transparent: true,
    opacity: 0.18,
  });
  const innerCore = new THREE.Mesh(new THREE.OctahedronGeometry(1.45, 1), innerCoreMat);
  coreGroup.add(innerCore);

  // 3 Gyroscopic Orbital Rings
  const ring1Mat = new THREE.MeshBasicMaterial({ color: 0xf0b446, transparent: true, opacity: 0.52 });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(3.25, 0.015, 10, 128), ring1Mat);
  ring1.rotation.set(Math.PI * 0.36, Math.PI * 0.12, 0);
  coreGroup.add(ring1);

  const ring2Mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.36 });
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(4.0, 0.012, 10, 140), ring2Mat);
  ring2.rotation.set(-Math.PI * 0.3, Math.PI * 0.24, 0.45);
  coreGroup.add(ring2);

  const ring3Mat = new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.2 });
  const ring3 = new THREE.Mesh(new THREE.TorusGeometry(4.8, 0.009, 8, 160), ring3Mat);
  ring3.rotation.set(Math.PI * 0.54, -Math.PI * 0.18, 0);
  coreGroup.add(ring3);

  // 4 Orbiting Cleared Partner Beacons
  const beacons = [];
  const beaconColors = [0x60a5fa, 0x38bdf8, 0xfcd34d, 0x4ade80];
  for (let i = 0; i < 4; i++) {
    const bMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 12, 12),
      new THREE.MeshBasicMaterial({ color: beaconColors[i] })
    );
    const pivot = new THREE.Group();
    pivot.rotation.set(i * 0.65, i * 1.15, i * 0.35);
    bMesh.position.set(3.25 + (i % 2) * 0.75, 0, 0);
    pivot.add(bMesh);
    coreGroup.add(pivot);
    beacons.push({ pivot, speed: 0.26 + i * 0.08 });
  }

  // 1,050 Morphing Particles across 6 mathematical formations
  const COUNT = 1050;
  const formations = Array.from({ length: 6 }, () => new Float32Array(COUNT * 3));
  const currentPos = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);

  const cBlue = new THREE.Color(0x60a5fa);
  const cCyan = new THREE.Color(0x38bdf8);
  const cGold = new THREE.Color(0xfcd34d);
  const cWhite = new THREE.Color(0xe2e8f0);

  // Tetrahedron vertices for Stage 3 (4 Cleared Founders)
  const tetraVerts = [
    new THREE.Vector3(0, 3.0, 0),
    new THREE.Vector3(-2.8, -1.7, 2.2),
    new THREE.Vector3(2.8, -1.7, 2.2),
    new THREE.Vector3(0, -1.7, -3.1),
  ];

  for (let i = 0; i < COUNT; i++) {
    const i3 = i * 3;
    const t = i / COUNT;

    // Color distribution
    const pick = i % 9 === 0 ? cGold : i % 4 === 0 ? cCyan : i % 3 === 0 ? cWhite : cBlue;
    colors[i3] = pick.r;
    colors[i3 + 1] = pick.g;
    colors[i3 + 2] = pick.b;

    // Stage 0: Geodesic Defense Sphere + Deep Starfield Halo
    const r0 = i < 420 ? 3.55 + Math.sin(i * 1.7) * 0.28 : 5.2 + ((i * 73) % 100) * 0.095;
    const phi0 = Math.acos(1 - 2 * ((i + 0.5) / COUNT));
    const theta0 = Math.PI * (1 + Math.sqrt(5)) * i;
    formations[0][i3] = r0 * Math.sin(phi0) * Math.cos(theta0);
    formations[0][i3 + 1] = r0 * Math.sin(phi0) * Math.sin(theta0) * 0.85;
    formations[0][i3 + 2] = r0 * Math.cos(phi0) * 0.85;

    // Stage 1: 3D Architectural Hex-Lattice Matrix (Capabilities)
    const layer = i % 3;
    const idx1 = Math.floor(i / 3);
    const cols1 = 19;
    const gx = (idx1 % cols1) - cols1 / 2;
    const gz = Math.floor(idx1 / cols1) - 9;
    formations[1][i3] = gx * 0.72 + (layer % 2) * 0.36;
    formations[1][i3 + 1] = (layer - 1) * 1.85 + Math.sin(gx * 0.45 + gz * 0.45) * 0.4;
    formations[1][i3 + 2] = gz * 0.65 - 1.2;

    // Stage 2: Double-Helix Federal Compliance Strand (GovCon)
    const strand = i % 2;
    const angle2 = t * Math.PI * 10 + strand * Math.PI;
    const rad2 = 2.6 + Math.sin(t * Math.PI * 4) * 0.55;
    formations[2][i3] = Math.cos(angle2) * rad2 + (i % 11 === 0 ? (Math.random() - 0.5) * 3.5 : 0);
    formations[2][i3 + 1] = (t - 0.5) * 11.5;
    formations[2][i3 + 2] = Math.sin(angle2) * rad2;

    // Stage 3: 4-Founder Cleared KMP Command Tetrahedron (Leadership)
    const edgeIdx = i % 6;
    const pairs = [
      [0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [3, 1],
    ];
    const [va, vb] = pairs[edgeIdx];
    const frac = ((i * 17) % 100) / 100;
    const vA = tetraVerts[va];
    const vB = tetraVerts[vb];
    const jitter = i % 5 === 0 ? 0.42 : 0.14;
    formations[3][i3] = vA.x + (vB.x - vA.x) * frac + Math.sin(i * 3.1) * jitter;
    formations[3][i3 + 1] = vA.y + (vB.y - vA.y) * frac + Math.cos(i * 2.7) * jitter;
    formations[3][i3 + 2] = vA.z + (vB.z - vA.z) * frac + Math.sin(i * 4.3) * jitter;

    // Stage 4: Zero-Trust Neural Vortex Ring (AI Agent Interoperability)
    const spiral = t * Math.PI * 14;
    const ringR = 2.5 + t * 5.8;
    formations[4][i3] = Math.cos(spiral) * ringR;
    formations[4][i3 + 1] = Math.sin(spiral * 0.5) * 1.9;
    formations[4][i3 + 2] = Math.sin(spiral) * ringR * 0.72 - 1.5;

    // Stage 5: Comms Uplink Beacon Sphere (Contact)
    const shell = i % 3;
    const r5 = 2.0 + shell * 1.55;
    formations[5][i3] = r5 * Math.sin(phi0) * Math.cos(theta0);
    formations[5][i3 + 1] = r5 * Math.cos(phi0);
    formations[5][i3 + 2] = r5 * Math.sin(phi0) * Math.sin(theta0);

    // Initialize current positions to Stage 0
    currentPos[i3] = formations[0][i3];
    currentPos[i3 + 1] = formations[0][i3 + 1];
    currentPos[i3 + 2] = formations[0][i3 + 2];
  }

  const ptsGeo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(currentPos, 3);
  ptsGeo.setAttribute("position", posAttr);
  ptsGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const ptsMat = new THREE.PointsMaterial({
    size: 0.19,
    map: glowSprite,
    alphaTest: 0.01,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particleCloud = new THREE.Points(ptsGeo, ptsMat);
  scene.add(particleCloud);

  // Dynamic constellation links between first 180 core particles
  const linkCount = 150;
  const linkPositions = new Float32Array(linkCount * 6);
  const linkGeo = new THREE.BufferGeometry();
  linkGeo.setAttribute("position", new THREE.BufferAttribute(linkPositions, 3));
  const linkMat = new THREE.LineBasicMaterial({
    color: 0x3b82f6,
    transparent: true,
    opacity: 0.14,
  });
  const linkLines = new THREE.LineSegments(linkGeo, linkMat);
  scene.add(linkLines);

  // Per-stage camera targets & palette accents
  const STAGE_CONFIG = [
    { name: "01 // GEODESIC SHIELD", camX: 0.0, camY: 0.35, camZ: 10.0, coreX: 2.55, coreScale: 1.0, color: 0x3b82f6 },
    { name: "02 // TOPOLOGY MATRIX", camX: -0.9, camY: 1.25, camZ: 11.2, coreX: -3.2, coreScale: 0.72, color: 0x38bdf8 },
    { name: "03 // COMPLIANCE HELIX", camX: 0.85, camY: 0.15, camZ: 10.6, coreX: 3.1, coreScale: 0.76, color: 0xf0b446 },
    { name: "04 // KMP TETRAHEDRON", camX: 0.0, camY: 0.65, camZ: 9.8, coreX: 0.0, coreScale: 0.84, color: 0x60a5fa },
    { name: "05 // ZERO-TRUST VORTEX", camX: 0.45, camY: 0.9, camZ: 11.5, coreX: -2.8, coreScale: 0.65, color: 0x38bdf8 },
    { name: "06 // COMMS UPLINK", camX: -0.35, camY: 0.2, camZ: 9.6, coreX: 2.6, coreScale: 0.82, color: 0xf0b446 },
  ];

  const sectionIds = ["top", "services", "govcon", "leadership", "agents", "contact"];
  let activeStage = 0;
  let lastBroadcastStage = -1;
  let warpEnergy = 0;
  let founderFocus = -1;
  const targetColor = new THREE.Color(STAGE_CONFIG[0].color);

  // Compute continuous scroll progress mapped across sections
  function getStageProgress() {
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / docH));

    // Also inspect section bounds so stage labels always match visible section
    let current = 0;
    const mid = window.innerHeight * 0.42;
    sectionIds.forEach((id, idx) => {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= mid) current = idx;
    });
    activeStage = current;
    if (activeStage !== lastBroadcastStage) {
      lastBroadcastStage = activeStage;
      window.dispatchEvent(
        new CustomEvent("bastion:stage-change", {
          detail: { index: activeStage, label: STAGE_CONFIG[activeStage].name },
        })
      );
    }
    return ratio * (STAGE_CONFIG.length - 1);
  }

  // Interactive Warp & Founder Focus events
  window.addEventListener("bastion:warp", () => {
    warpEnergy = 1.0;
  });
  window.addEventListener("bastion:focus-founder", (e) => {
    founderFocus = typeof e.detail?.index === "number" ? e.detail.index : -1;
    if (founderFocus >= 0) warpEnergy = Math.max(warpEnergy, 0.35);
  });

  // Mouse parallax + click impulse on hero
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

  const clock = new THREE.Clock();

  function renderFrame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();
    const prog = getStageProgress();
    const sA = Math.floor(prog);
    const sB = Math.min(STAGE_CONFIG.length - 1, sA + 1);
    const blend = prog - sA;
    // Smoothstep blend
    const smooth = blend * blend * (3 - 2 * blend);

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    warpEnergy = Math.max(0, warpEnergy - dt * 1.45);

    const cfgA = STAGE_CONFIG[sA];
    const cfgB = STAGE_CONFIG[sB];
    const isDesktop = window.innerWidth > 960;

    // Smooth camera choreography + founder focus override
    let targetCamX = THREE.MathUtils.lerp(cfgA.camX, cfgB.camX, smooth) + pointer.x * 0.65;
    let targetCamY = THREE.MathUtils.lerp(cfgA.camY, cfgB.camY, smooth) - pointer.y * 0.45;
    let targetCamZ = THREE.MathUtils.lerp(cfgA.camZ, cfgB.camZ, smooth) - warpEnergy * 2.1;

    if (founderFocus >= 0 && activeStage === 3) {
      const fv = tetraVerts[founderFocus % 4];
      targetCamX = fv.x * 0.65;
      targetCamY = fv.y * 0.45 + 0.5;
      targetCamZ = 8.4;
    }

    camera.position.x += (targetCamX - camera.position.x) * 0.06;
    camera.position.y += (targetCamY - camera.position.y) * 0.06;
    camera.position.z += (targetCamZ - camera.position.z) * 0.06;

    const targetCoreX = isDesktop ? THREE.MathUtils.lerp(cfgA.coreX, cfgB.coreX, smooth) : 0;
    const targetCoreScale = (isDesktop ? 1 : 0.68) * THREE.MathUtils.lerp(cfgA.coreScale, cfgB.coreScale, smooth) * (1 + warpEnergy * 0.22);
    coreGroup.position.x += (targetCoreX - coreGroup.position.x) * 0.06;
    coreGroup.scale.setScalar(coreGroup.scale.x + (targetCoreScale - coreGroup.scale.x) * 0.08);

    // Smoothly shift core wireframe tint per stage
    targetColor.setHex(founderFocus === 2 ? 0xfcd34d : STAGE_CONFIG[activeStage].color);
    shieldMat.color.lerp(targetColor, 0.05);
    linkMat.color.lerp(targetColor, 0.05);

    // Morph all 1,050 particles toward interpolated formation + shockwave burst
    const fA = formations[sA];
    const fB = formations[sB];
    const lerpSpeed = reducedMotion ? 1.0 : 0.085;
    const shockBoost = 1 + warpEnergy * 0.42;

    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      const tx = (fA[i3] + (fB[i3] - fA[i3]) * smooth) * shockBoost;
      const ty = (fA[i3 + 1] + (fB[i3 + 1] - fA[i3 + 1]) * smooth) * shockBoost;
      const tz = (fA[i3 + 2] + (fB[i3 + 2] - fA[i3 + 2]) * smooth) * shockBoost;

      currentPos[i3] += (tx - currentPos[i3]) * lerpSpeed;
      currentPos[i3 + 1] += (ty - currentPos[i3 + 1]) * lerpSpeed;
      currentPos[i3 + 2] += (tz - currentPos[i3 + 2]) * lerpSpeed;
    }
    posAttr.needsUpdate = true;

    // Update subtle dynamic constellation edges on the first 150 pairs
    for (let i = 0; i < linkCount; i++) {
      const a = (i * 3) % COUNT;
      const b = (i * 3 + 7) % COUNT;
      const k = i * 6;
      linkPositions[k] = currentPos[a * 3];
      linkPositions[k + 1] = currentPos[a * 3 + 1];
      linkPositions[k + 2] = currentPos[a * 3 + 2];
      linkPositions[k + 3] = currentPos[b * 3];
      linkPositions[k + 4] = currentPos[b * 3 + 1];
      linkPositions[k + 5] = currentPos[b * 3 + 2];
    }
    linkGeo.attributes.position.needsUpdate = true;

    // Kinetic rotations
    shieldWire.rotation.y = t * 0.14 + pointer.x * 0.4 + prog * 0.65;
    shieldWire.rotation.x = t * 0.08 + pointer.y * 0.25;
    innerCore.rotation.y = -t * 0.24 - warpEnergy * 1.5;
    innerCore.rotation.z = t * 0.15;

    ring1.rotation.z = t * 0.22 + warpEnergy * 0.8;
    ring2.rotation.z = -t * 0.16;
    ring3.rotation.y = t * 0.11;

    for (const b of beacons) {
      b.pivot.rotation.y += (0.009 + warpEnergy * 0.03) * b.speed;
      b.pivot.rotation.z += 0.004 * b.speed;
    }

    particleCloud.rotation.y = t * 0.035 + pointer.x * 0.14;
    particleCloud.rotation.x = Math.sin(t * 0.12) * 0.06;
    linkLines.rotation.copy(particleCloud.rotation);

    camera.lookAt(coreGroup.position.x * 0.25, 0, 0);
    renderer.render(scene, camera);

    if (!reducedMotion) requestAnimationFrame(renderFrame);
  }

  renderFrame();
}

/* ==========================================================================
   SCENE 2: INTERACTIVE 3D CAPABILITY HOLOGRAM (#capability-canvas)
   ========================================================================== */
function initCapabilityHologram() {
  const canvas = document.getElementById("capability-canvas");
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const isVisible = createVisibilityTracker(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 40);
  camera.position.set(0, 0.2, 5.4);

  const stage = new THREE.Group();
  scene.add(stage);

  // Subtle holographic floor grid ring
  const baseRing = new THREE.Mesh(
    new THREE.RingGeometry(1.75, 1.82, 64),
    new THREE.MeshBasicMaterial({ color: 0x3b82f6, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
  );
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = -1.55;
  scene.add(baseRing);

  // Helper to build 4 distinct 3D models
  function buildMspModel() {
    const g = new THREE.Group();
    const knot = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.TorusKnotGeometry(0.95, 0.28, 96, 14)),
      new THREE.LineBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.82 })
    );
    g.add(knot);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.65, 0.02, 10, 90),
      new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.65 })
    );
    halo.rotation.x = Math.PI * 0.42;
    g.add(halo);
    return g;
  }

  function buildCloudModel() {
    const g = new THREE.Group();
    const nodes = [
      [0, 0.7, 0, 0.72],
      [-1.05, -0.35, 0.55, 0.5],
      [1.05, -0.35, 0.55, 0.5],
      [0, -0.45, -1.0, 0.54],
    ];
    nodes.forEach(([x, y, z, r], idx) => {
      const m = new THREE.LineSegments(
        new THREE.WireframeGeometry(new THREE.OctahedronGeometry(r, 1)),
        new THREE.LineBasicMaterial({ color: idx === 0 ? 0x38bdf8 : 0x93c5fd, transparent: true, opacity: 0.85 })
      );
      m.position.set(x, y, z);
      g.add(m);
    });
    // Data beam connectors
    const beamVerts = [
      0, 0.7, 0, -1.05, -0.35, 0.55,
      0, 0.7, 0, 1.05, -0.35, 0.55,
      0, 0.7, 0, 0, -0.45, -1.0,
      -1.05, -0.35, 0.55, 1.05, -0.35, 0.55,
    ];
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute("position", new THREE.Float32BufferAttribute(beamVerts, 3));
    g.add(new THREE.LineSegments(bGeo, new THREE.LineBasicMaterial({ color: 0xf0b446, transparent: true, opacity: 0.75 })));
    return g;
  }

  function buildCyberModel() {
    const g = new THREE.Group();
    const outer = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.DodecahedronGeometry(1.38, 0)),
      new THREE.LineBasicMaterial({ color: 0xf0b446, transparent: true, opacity: 0.88 })
    );
    const inner = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(0.78, 0)),
      new THREE.LineBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.9 })
    );
    const scanRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.62, 0.022, 10, 96),
      new THREE.MeshBasicMaterial({ color: 0xfcd34d, transparent: true, opacity: 0.8 })
    );
    scanRing.name = "scanRing";
    g.add(outer, inner, scanRing);
    return g;
  }

  function buildHardwareModel() {
    const g = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(2.05, 0.3, 1.3)),
        new THREE.LineBasicMaterial({ color: i % 2 === 0 ? 0x60a5fa : 0x38bdf8, transparent: true, opacity: 0.88 })
      );
      blade.position.y = (i - 1.5) * 0.55;
      g.add(blade);
      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 10, 10),
        new THREE.MeshBasicMaterial({ color: i === 0 ? 0x4ade80 : 0xfcd34d })
      );
      led.position.set(0.82, blade.position.y, 0.66);
      g.add(led);
    }
    return g;
  }

  const models = {
    msp: buildMspModel(),
    cloud: buildCloudModel(),
    cyber: buildCyberModel(),
    hardware: buildHardwareModel(),
  };

  Object.entries(models).forEach(([k, m]) => {
    m.visible = k === "msp";
    stage.add(m);
  });

  let activeKey = "msp";
  let transitionPulse = 0;
  let dragRotY = 0;
  let dragRotX = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  window.addEventListener("bastion:service-change", (e) => {
    const next = e.detail?.key;
    if (!next || !models[next] || next === activeKey) return;
    Object.entries(models).forEach(([k, m]) => {
      m.visible = k === next;
    });
    activeKey = next;
    transitionPulse = 1.0;
  });

  // Direct pointer drag-to-orbit on the hologram canvas
  canvas.style.pointerEvents = "auto";
  canvas.style.cursor = "grab";
  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.style.cursor = "grabbing";
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    dragRotY += (e.clientX - lastX) * 0.012;
    dragRotX = Math.max(-0.85, Math.min(0.85, dragRotX + (e.clientY - lastY) * 0.01));
    lastX = e.clientX;
    lastY = e.clientY;
  });
  window.addEventListener("pointerup", () => {
    dragging = false;
    canvas.style.cursor = "grab";
  });

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || 340;
    const h = parent.clientHeight || 290;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  const clock = new THREE.Clock();
  function animate() {
    if (!reducedMotion) requestAnimationFrame(animate);
    if (!isVisible()) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();
    transitionPulse = Math.max(0, transitionPulse - dt * 2.4);

    // Spring-bounce scale + spin burst during tab transition
    const scale = 1 - Math.sin(transitionPulse * Math.PI) * 0.34;
    stage.scale.setScalar(scale);
    stage.rotation.y = t * 0.45 + dragRotY + transitionPulse * 2.6;
    stage.rotation.x = Math.sin(t * 0.35) * 0.18 + dragRotX;

    const cyberRing = models.cyber.getObjectByName("scanRing");
    if (cyberRing && activeKey === "cyber") {
      cyberRing.rotation.x = Math.PI / 2 + Math.sin(t * 1.4) * 0.65;
      cyberRing.position.y = Math.sin(t * 1.9) * 0.65;
    }

    renderer.render(scene, camera);
  }
  animate();
}

/* ==========================================================================
   SCENE 3: 3D NATIONAL CAPITAL REGION (DMV) TACTICAL RADAR (#dmv-radar-canvas)
   ========================================================================== */
function initDmvRadarScene() {
  const canvas = document.getElementById("dmv-radar-canvas");
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const isVisible = createVisibilityTracker(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
  camera.position.set(0, 4.4, 6.2);
  camera.lookAt(0, 0, 0);

  const radarGroup = new THREE.Group();
  scene.add(radarGroup);

  // Concentric radar range rings + crosshairs
  [1.1, 2.0, 2.9, 3.7].forEach((r, idx) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(r - 0.02, r, 80),
      new THREE.MeshBasicMaterial({
        color: idx === 3 ? 0xf0b446 : 0x3b82f6,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: idx === 3 ? 0.5 : 0.28,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    radarGroup.add(ring);
  });

  // Polar grid lines
  const gridVerts = [];
  for (let a = 0; a < 8; a++) {
    const rad = (a / 8) * Math.PI * 2;
    gridVerts.push(0, 0, 0, Math.cos(rad) * 3.7, 0, Math.sin(rad) * 3.7);
  }
  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(gridVerts, 3));
  radarGroup.add(new THREE.LineSegments(gridGeo, new THREE.LineBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.2 })));

  // Sweeping luminous radar wedge
  const sweepGeo = new THREE.CircleGeometry(3.68, 42, 0, Math.PI * 0.28);
  sweepGeo.rotateX(-Math.PI / 2);
  const sweep = new THREE.Mesh(
    sweepGeo,
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.19,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  sweep.position.y = 0.02;
  radarGroup.add(sweep);

  // 3 DMV Operational Hubs: Pentagon/NoVA, Washington D.C. Core, Fort Meade/MD
  const hubs = [
    { key: "nova", pos: new THREE.Vector3(-1.35, 0, 1.05), color: 0xfcd34d, h: 1.05 },
    { key: "dc", pos: new THREE.Vector3(0.15, 0, -0.25), color: 0x38bdf8, h: 1.35 },
    { key: "md", pos: new THREE.Vector3(1.65, 0, -1.45), color: 0x4ade80, h: 1.15 },
  ];

  const pulseRings = [];
  hubs.forEach((hub) => {
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.075, hub.h, 12),
      new THREE.MeshBasicMaterial({ color: hub.color, transparent: true, opacity: 0.85 })
    );
    beam.position.set(hub.pos.x, hub.h / 2, hub.pos.z);
    radarGroup.add(beam);

    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 14, 14),
      new THREE.MeshBasicMaterial({ color: hub.color })
    );
    orb.position.set(hub.pos.x, hub.h, hub.pos.z);
    radarGroup.add(orb);

    const pRing = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.24, 32),
      new THREE.MeshBasicMaterial({ color: hub.color, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
    );
    pRing.rotation.x = -Math.PI / 2;
    pRing.position.set(hub.pos.x, 0.03, hub.pos.z);
    radarGroup.add(pRing);
    pulseRings.push(pRing);
  });

  // Parabolic Dispatch Arcs + Traveling Packets
  const arcPairs = [[0, 1], [1, 2], [0, 2]];
  const packets = [];
  arcPairs.forEach(([a, b], idx) => {
    const start = hubs[a].pos.clone().setY(hubs[a].h);
    const end = hubs[b].pos.clone().setY(hubs[b].h);
    const mid = start.clone().lerp(end, 0.5);
    mid.y += 1.45;
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const pts = curve.getPoints(36);
    const arcGeo = new THREE.BufferGeometry().setFromPoints(pts);
    radarGroup.add(
      new THREE.Line(
        arcGeo,
        new THREE.LineBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.52 })
      )
    );
    const pkt = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xfcd34d })
    );
    radarGroup.add(pkt);
    packets.push({ mesh: pkt, curve, offset: idx * 0.33 });
  });

  // Interactive camera focus per DMV hub
  let targetCam = new THREE.Vector3(0, 4.4, 6.2);
  let targetLook = new THREE.Vector3(0, 0.2, 0);

  window.addEventListener("bastion:radar-focus", (e) => {
    const key = e.detail?.key;
    const found = hubs.find((h) => h.key === key);
    if (found) {
      targetCam.set(found.pos.x * 1.45, 3.3, found.pos.z + 4.3);
      targetLook.set(found.pos.x * 0.65, 0.4, found.pos.z * 0.65);
    } else {
      targetCam.set(0, 4.4, 6.2);
      targetLook.set(0, 0.2, 0);
    }
  });

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || 500;
    const h = parent.clientHeight || 300;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  const curLook = new THREE.Vector3(0, 0.2, 0);
  const clock = new THREE.Clock();

  function animate() {
    if (!reducedMotion) requestAnimationFrame(animate);
    if (!isVisible()) return;

    const t = clock.getElapsedTime();
    sweep.rotation.y = -t * 1.25;
    radarGroup.rotation.y = Math.sin(t * 0.22) * 0.24;

    pulseRings.forEach((r, idx) => {
      const p = (t * 0.65 + idx * 0.33) % 1;
      r.scale.setScalar(1 + p * 2.8);
      r.material.opacity = (1 - p) * 0.72;
    });

    packets.forEach((p) => {
      const u = (t * 0.36 + p.offset) % 1;
      p.mesh.position.copy(p.curve.getPointAt(u));
    });

    camera.position.lerp(targetCam, 0.06);
    curLook.lerp(targetLook, 0.06);
    camera.lookAt(curLook);
    renderer.render(scene, camera);
  }
  animate();
}

/* ==========================================================================
   SCENE 4: 3D ZERO-TRUST CYBER-WAVE TERRAIN + DATA BEAMS (#wave-canvas)
   ========================================================================== */
function initWaveScene() {
  const canvas = document.getElementById("wave-canvas");
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const isVisible = createVisibilityTracker(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 80);
  camera.position.set(0, 4.3, 9.8);
  camera.lookAt(0, -0.4, 0);

  const planeGeo = new THREE.PlaneGeometry(26, 15, 52, 30);
  planeGeo.rotateX(-Math.PI / 2.25);

  const posAttr = planeGeo.attributes.position;
  const baseY = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) baseY[i] = posAttr.getY(i);

  const mesh = new THREE.Mesh(
    planeGeo,
    new THREE.MeshBasicMaterial({ color: 0x2563eb, wireframe: true, transparent: true, opacity: 0.26 })
  );
  mesh.position.y = -1.2;
  scene.add(mesh);

  const pts = new THREE.Points(
    planeGeo,
    new THREE.PointsMaterial({
      color: 0xfcd34d,
      size: 0.16,
      map: glowSprite,
      alphaTest: 0.01,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  pts.position.y = -1.2;
  scene.add(pts);

  // Rising vertical telemetry data pillars
  const pillars = [];
  for (let i = 0; i < 14; i++) {
    const h = 1.6 + (i % 4) * 0.9;
    const p = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, h, 6),
      new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xfcd34d : 0x38bdf8, transparent: true, opacity: 0.42 })
    );
    p.position.set((i - 6.5) * 1.65, -0.4 + (i % 3) * 0.4, -2.5 + (i % 5) * 1.1);
    scene.add(p);
    pillars.push({ mesh: p, baseY: p.position.y, speed: 0.9 + (i % 4) * 0.35 });
  }

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || window.innerWidth;
    const h = parent.clientHeight || 560;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  let mouseX = 0;
  let mouseZ = 0;
  window.addEventListener(
    "mousemove",
    (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 12;
      mouseZ = (e.clientY / window.innerHeight - 0.5) * 7;
    },
    { passive: true }
  );

  const clock = new THREE.Clock();
  function animate() {
    if (!reducedMotion) requestAnimationFrame(animate);
    if (!isVisible()) return;

    const t = clock.getElapsedTime();
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const dist = Math.hypot(x - mouseX, z - mouseZ);
      const ripple = Math.exp(-dist * 0.32) * Math.sin(dist * 1.6 - t * 4.2) * 0.65;
      const wave = Math.sin(x * 0.4 + t * 1.15) * 0.42 + Math.cos(z * 0.48 + t * 0.88) * 0.34 + ripple;
      posAttr.setY(i, baseY[i] + wave);
    }
    posAttr.needsUpdate = true;

    pillars.forEach((p, idx) => {
      p.mesh.position.y = p.baseY + Math.sin(t * p.speed + idx) * 0.55;
    });

    camera.position.x += (mouseX * 0.16 - camera.position.x) * 0.04;
    camera.lookAt(0, -0.45, 0);
    renderer.render(scene, camera);
  }
  animate();
}

initGlobalStage();
initCapabilityHologram();
initDmvRadarScene();
initWaveScene();
