/**
 * Bastion Tech Solutions LLC — Tactical 3D Cyber-Earth Globe
 * Procedural PBR equirectangular continent map (albedo, bump, glowing phosphor green
 * coastlines & tactical dot matrix), 3D lat/lon node beacons centered on Washington D.C. (DMV),
 * elevated geodesic telemetry arcs with live packets, and scroll-choreographed camera motion.
 * 100% self-hosted Three.js — zero external CDN or texture dependencies.
 */
import * as THREE from "./assets/vendor/three.module.min.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Stylized accurate continent polygons in [lon, lat] degrees
const CONTINENTS = [
  // North America
  [[-168,66],[-162,60],[-150,60],[-138,59],[-130,54],[-125,49],[-124,40],[-117,32],[-110,24],[-105,20],[-97,18],[-90,15],[-84,10],[-78,9],[-82,15],[-88,21],[-97,22],[-97,26],[-90,29],[-82,25],[-80,31],[-75,35],[-74,40],[-70,42],[-65,45],[-60,47],[-55,52],[-64,59],[-78,62],[-82,68],[-96,70],[-115,70],[-135,70],[-156,71],[-166,69]],
  // Greenland
  [[-52,60],[-42,60],[-34,68],[-20,76],[-22,82],[-42,83],[-62,80],[-60,72],[-54,66]],
  // South America
  [[-80,9],[-74,11],[-62,10],[-50,2],[-35,-6],[-38,-15],[-42,-23],[-52,-33],[-62,-40],[-67,-54],[-73,-52],[-74,-42],[-71,-30],[-71,-18],[-81,-5],[-79,2]],
  // Europe
  [[-9,37],[-9,43],[-2,43],[-5,48],[2,51],[8,54],[10,58],[5,62],[14,68],[28,71],[42,67],[58,69],[60,55],[46,46],[38,44],[29,41],[24,38],[16,40],[12,44],[5,43],[-1,38],[-5,36]],
  // UK & Ireland
  [[-6,50],[-1,51],[1,53],[-2,58],[-6,57],[-5,53]],
  // Africa
  [[-17,15],[-12,28],[-5,35],[10,37],[15,32],[25,31],[33,31],[42,12],[51,11],[41,-2],[40,-15],[33,-26],[20,-35],[15,-28],[12,-14],[9,-1],[4,5],[-8,5],[-15,10]],
  // Madagascar
  [[44,-25],[47,-25],[50,-15],[48,-12],[44,-18]],
  // Asia
  [[28,41],[36,37],[35,31],[44,13],[58,22],[66,25],[72,21],[77,8],[82,16],[88,22],[96,17],[101,3],[104,10],[109,13],[108,21],[118,24],[122,31],[120,38],[127,36],[130,42],[138,48],[142,56],[162,60],[176,66],[160,70],[135,72],[105,76],[80,73],[62,70],[58,55],[48,46],[38,44]],
  // Japan
  [[130,31],[136,34],[141,38],[145,44],[141,45],[138,39],[132,34]],
  // Indonesia / Sumatra / Java / Borneo
  [[96,5],[104,-5],[114,-8],[118,-8],[112,-6],[104,-2],[98,2]],
  [[109,1],[117,5],[118,-2],[112,-3]],
  // Australia
  [[114,-22],[122,-17],[131,-12],[136,-15],[142,-11],[149,-20],[153,-28],[150,-37],[140,-38],[132,-32],[122,-34],[115,-34],[113,-26]],
  // New Zealand
  [[167,-46],[174,-41],[178,-37],[174,-35],[172,-41],[166,-45]],
];

function lonLatToXY(lon, lat, W, H) {
  const x = ((lon + 180) / 360) * W;
  const y = ((90 - lat) / 180) * H;
  return [x, y];
}

function latLonToVec3(lat, lon, r) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

function generateGlobeTextures() {
  const isMobile = window.innerWidth < 768;
  const W = isMobile ? 1024 : 2048;
  const H = isMobile ? 512 : 1024;

  const albedoC = document.createElement("canvas");
  const bumpC = document.createElement("canvas");
  const emissiveC = document.createElement("canvas");
  [albedoC, bumpC, emissiveC].forEach((c) => {
    c.width = W;
    c.height = H;
  });

  const aCtx = albedoC.getContext("2d");
  const bCtx = bumpC.getContext("2d");
  const eCtx = emissiveC.getContext("2d");

  // 1. Deep matte obsidian ocean
  aCtx.fillStyle = "#0e1311";
  aCtx.fillRect(0, 0, W, H);
  bCtx.fillStyle = "#505050";
  bCtx.fillRect(0, 0, W, H);
  eCtx.fillStyle = "#000000";
  eCtx.fillRect(0, 0, W, H);

  // 2. Tactical Lat/Lon Graticule Grid (every 15 deg)
  aCtx.strokeStyle = "rgba(57, 255, 136, 0.08)";
  aCtx.lineWidth = 1.2;
  eCtx.strokeStyle = "rgba(34, 197, 94, 0.14)";
  eCtx.lineWidth = 1;
  for (let lon = -180; lon <= 180; lon += 15) {
    const [x] = lonLatToXY(lon, 0, W, H);
    aCtx.beginPath(); aCtx.moveTo(x, 0); aCtx.lineTo(x, H); aCtx.stroke();
    eCtx.beginPath(); eCtx.moveTo(x, 0); eCtx.lineTo(x, H); eCtx.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const [, y] = lonLatToXY(0, lat, W, H);
    aCtx.beginPath(); aCtx.moveTo(0, y); aCtx.lineTo(W, y); aCtx.stroke();
    eCtx.beginPath(); eCtx.moveTo(0, y); eCtx.lineTo(W, y); eCtx.stroke();
  }

  // 3. Draw raised landmass silhouettes + phosphor green coastlines
  const drawPolygons = (ctx) => {
    ctx.beginPath();
    CONTINENTS.forEach((poly) => {
      poly.forEach(([lon, lat], i) => {
        const [x, y] = lonLatToXY(lon, lat, W, H);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
    });
  };

  // Fill land on albedo & bump
  aCtx.save();
  drawPolygons(aCtx);
  aCtx.fillStyle = "#1a2821";
  aCtx.fill();
  aCtx.clip();

  // Tactical matrix dots clipped strictly inside continents!
  aCtx.fillStyle = "rgba(57, 255, 136, 0.28)";
  for (let y = 10; y < H; y += 12) {
    for (let x = 10; x < W; x += 12) {
      aCtx.fillRect(x, y, 2.5, 2.5);
    }
  }
  aCtx.restore();

  // Raised continent relief on bump map
  bCtx.save();
  drawPolygons(bCtx);
  bCtx.fillStyle = "#d4d4d4";
  bCtx.fill();
  bCtx.strokeStyle = "#ffffff";
  bCtx.lineWidth = 3;
  bCtx.stroke();
  bCtx.restore();

  // Glowing phosphor green coastlines & clipped matrix on emissive map
  eCtx.save();
  drawPolygons(eCtx);
  eCtx.fillStyle = "rgba(34, 197, 94, 0.24)";
  eCtx.fill();
  eCtx.save();
  eCtx.clip();
  eCtx.fillStyle = "rgba(57, 255, 136, 0.62)";
  for (let y = 8; y < H; y += 12) {
    for (let x = 8; x < W; x += 12) {
      eCtx.fillRect(x, y, 3.0, 3.0);
    }
  }
  eCtx.restore();
  eCtx.strokeStyle = "#39ff88";
  eCtx.lineWidth = 4.2;
  eCtx.stroke();
  eCtx.restore();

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
    emissiveMap: makeTex(emissiveC, true),
  };
}

function mountFallbackGlobe() {
  document.body.classList.add("no-webgl");
  if (document.getElementById("globe-fallback")) return;
  const el = document.createElement("div");
  el.id = "globe-fallback";
  el.className = "globe-fallback";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<svg viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="200" cy="200" r="165" stroke="#39ff88" stroke-opacity="0.35" stroke-width="1.5"/>
    <ellipse cx="200" cy="200" rx="165" ry="60" stroke="#39ff88" stroke-opacity="0.22" stroke-width="1"/>
    <ellipse cx="200" cy="200" rx="75" ry="165" stroke="#39ff88" stroke-opacity="0.22" stroke-width="1"/>
    <line x1="35" y1="200" x2="365" y2="200" stroke="#39ff88" stroke-opacity="0.18" stroke-width="1"/>
    <line x1="200" y1="35" x2="200" y2="365" stroke="#39ff88" stroke-opacity="0.18" stroke-width="1"/>
    <circle cx="152" cy="148" r="6" fill="#39ff88" fill-opacity="0.9"/>
    <circle cx="152" cy="148" r="16" stroke="#39ff88" stroke-opacity="0.45" stroke-width="1.5"/>
  </svg>`;
  document.body.prepend(el);
}

function initCyberGlobe() {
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
    mountFallbackGlobe();
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 0, 7.6);

  // Studio + cyber rim lighting
  scene.add(new THREE.AmbientLight(0xdcfce7, 0.55));
  const keyLight = new THREE.DirectionalLight(0xeafff2, 2.1);
  keyLight.position.set(4.5, 5.0, 6.0);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x39ff88, 2.2);
  rimLight.position.set(-5.2, -2.5, 3.2);
  scene.add(rimLight);

  const globeRoot = new THREE.Group();
  scene.add(globeRoot);

  const R = 2.34;
  const textures = generateGlobeTextures();
  const globeGeo = new THREE.SphereGeometry(R, 72, 72);
  const globeMat = new THREE.MeshStandardMaterial({
    map: textures.map,
    bumpMap: textures.bumpMap,
    bumpScale: 0.045,
    roughness: 0.82,
    metalness: 0.35,
    emissive: new THREE.Color(0x39ff88),
    emissiveMap: textures.emissiveMap,
    emissiveIntensity: 0.52,
  });
  const globeMesh = new THREE.Mesh(globeGeo, globeMat);
  globeRoot.add(globeMesh);

  // Subtle outer wireframe geodesic shell
  const wireMesh = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(R * 1.032, 2)),
    new THREE.LineBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.1 })
  );
  globeRoot.add(wireMesh);

  // Tilted orbital satellite telemetry ring
  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(R * 1.24, 0.008, 8, 140),
    new THREE.MeshBasicMaterial({ color: 0x39ff88, transparent: true, opacity: 0.28 })
  );
  orbitRing.rotation.set(Math.PI * 0.42, 0.22, 0);
  globeRoot.add(orbitRing);

  // Strategic nodes (DMV HQ + Defense / Global Relay Points)
  const NODES = [
    { name: "DMV_HQ", lat: 38.9, lon: -77.0, primary: true },
    { name: "NORFOLK", lat: 36.85, lon: -76.28 },
    { name: "COLORADO", lat: 38.83, lon: -104.82 },
    { name: "SAN_DIEGO", lat: 32.71, lon: -117.16 },
    { name: "LONDON", lat: 51.5, lon: -0.12 },
    { name: "FRANKFURT", lat: 50.11, lon: 8.68 },
    { name: "TOKYO", lat: 35.68, lon: 139.69 },
    { name: "HONOLULU", lat: 21.3, lon: -157.85 },
  ];

  const nodeVecs = NODES.map((n) => latLonToVec3(n.lat, n.lon, R * 1.01));
  let hqPulseRing = null;

  NODES.forEach((n, idx) => {
    const pos = nodeVecs[idx];
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(n.primary ? 0.055 : 0.032, 12, 12),
      new THREE.MeshBasicMaterial({ color: n.primary ? 0xbbf7d0 : 0x39ff88 })
    );
    dot.position.copy(pos);
    globeRoot.add(dot);

    if (n.primary) {
      hqPulseRing = new THREE.Mesh(
        new THREE.RingGeometry(0.07, 0.1, 32),
        new THREE.MeshBasicMaterial({ color: 0x39ff88, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      hqPulseRing.position.copy(pos.clone().multiplyScalar(1.015));
      hqPulseRing.lookAt(pos.clone().multiplyScalar(2));
      globeRoot.add(hqPulseRing);
    }
  });

  // Geodesic telemetry arcs radiating from DMV HQ (index 0)
  const packets = [];
  for (let i = 1; i < nodeVecs.length; i++) {
    const start = nodeVecs[0];
    const end = nodeVecs[i];
    const dist = start.distanceTo(end);
    const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(R + Math.min(1.05, dist * 0.28));
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(44));
    const arcLine = new THREE.Line(
      arcGeo,
      new THREE.LineBasicMaterial({ color: 0x39ff88, transparent: true, opacity: 0.72 })
    );
    globeRoot.add(arcLine);

    const pkt = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xdcfce7 })
    );
    globeRoot.add(pkt);
    packets.push({ mesh: pkt, curve, offset: i * 0.14 });
  }

  // Thin atmospheric outer ring behind globe
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(R * 1.03, R * 1.055, 96),
    new THREE.MeshBasicMaterial({ color: 0x39ff88, transparent: true, opacity: 0.14, side: THREE.DoubleSide })
  );
  halo.position.z = -0.5;
  scene.add(halo);

  // Scroll keyframes: [scrollRatio, x, y, scale, emissiveIntensity]
  const KEYS = [
    [0.0, 1.35, -0.35, 1.08, 0.68],  // Hero: right-offset showing North America / DMV
    [0.16, 0.12, -0.05, 1.14, 0.92], // Who We Serve: subtle balanced contrast behind frosted list
    [0.36, 0.1, -0.45, 1.04, 0.65],  // What We Deliver: tucked beneath frosted horizontal panels
    [0.58, -1.32, 0.04, 0.98, 0.82], // Sectors & Process: left-offset
    [0.78, 1.22, -0.08, 1.02, 0.68], // GovCon & Security: right-offset
    [1.0, 0.88, -0.3, 1.1, 0.9],     // Contact: glowing global uplink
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

  // Initial Y rotation puts Washington D.C. / North America facing front-left
  const BASE_ROT_Y = -0.35;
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

    globeRoot.position.x += (targetX - globeRoot.position.x) * 0.08;
    globeRoot.position.y += (targetY - globeRoot.position.y) * 0.08;
    globeRoot.scale.setScalar(globeRoot.scale.x + (targetScale - globeRoot.scale.x) * 0.08);

    globeRoot.rotation.y = BASE_ROT_Y + t * 0.11 + smoothScroll * Math.PI * 2.1 + pointer.x * 0.32;
    globeRoot.rotation.x = 0.28 + Math.sin(smoothScroll * Math.PI) * 0.22 + pointer.y * 0.2;

    orbitRing.rotation.z = t * 0.18;

    if (hqPulseRing) {
      const p = (t * 0.75) % 1;
      hqPulseRing.scale.setScalar(1 + p * 2.6);
      hqPulseRing.material.opacity = (1 - p) * 0.85;
    }

    packets.forEach((pk) => {
      const u = (t * 0.34 + pk.offset) % 1;
      pk.mesh.position.copy(pk.curve.getPointAt(u));
    });

    const pulse = Math.sin(t * 1.6) * 0.07;
    globeMat.emissiveIntensity += (kf.emissive + pulse - globeMat.emissiveIntensity) * 0.08;

    halo.position.x = globeRoot.position.x;
    halo.position.y = globeRoot.position.y;
    halo.scale.setScalar(globeRoot.scale.x * 1.03);

    renderer.render(scene, camera);
  }

  animate();
}

initCyberGlobe();
