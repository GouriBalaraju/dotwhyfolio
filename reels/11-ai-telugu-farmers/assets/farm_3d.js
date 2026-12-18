import * as THREE from 'three';

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function makeCanvasTex(w, h, drawFn, repeat = [1, 1]) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 4;
  return t;
}

function makeTextures() {
  // 1. Furrowed rich Deccan red/black agricultural loam soil
  const soil = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#5c4028';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 24) {
      ctx.fillStyle = y % 48 === 0 ? 'rgba(72,49,31,0.55)' : 'rgba(110,76,46,0.35)';
      ctx.fillRect(0, y, w, 12);
    }
    for (let i = 0; i < 4000; i++) {
      const x = hash2(i, 2.1) * w;
      const y = hash2(i, 6.7) * h;
      const n = hash2(i, 9.3);
      ctx.fillStyle = n > 0.65 ? 'rgba(142,102,65,0.28)' : 'rgba(42,27,16,0.32)';
      ctx.fillRect(x, y, 2 + n * 4, 2 + n * 3);
    }
  }, [12, 12]);

  // 2. Chili & groundnut leaf canopy speckle
  const leaf = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1f6f34';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const x = hash2(i, 3.1) * w;
      const y = hash2(i, 8.2) * h;
      const n = hash2(i, 4.9);
      ctx.fillStyle = n > 0.5 ? '#2b8a42' : '#155425';
      ctx.beginPath();
      ctx.arc(x, y, 3 + n * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [1, 1]);

  return { soil, leaf };
}

export function initFarmWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(1);
  renderer.setSize(1080, 1920, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#d7ecfa');
  scene.fog = new THREE.Fog('#e4f1fa', 38, 130);

  const camera = new THREE.PerspectiveCamera(42, 1080 / 1920, 0.25, 220);
  const tex = makeTextures();

  // Warm Morning Sun + Sky Bounce
  const hemi = new THREE.HemisphereLight('#eef7ff', '#7d623b', 1.1);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#fff2cf', 2.35);
  sun.position.set(16, 28, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  scene.add(sun);

  const fill = new THREE.DirectionalLight('#b9ddff', 0.65);
  fill.position.set(-16, 12, -12);
  scene.add(fill);

  // Morning Sun Sphere
  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(3.8, 20, 20),
    new THREE.MeshBasicMaterial({ color: '#ffe58f' })
  );
  sunOrb.position.set(14, 24, -54);
  scene.add(sunOrb);

  // Farmland Ground
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 160),
    new THREE.MeshStandardMaterial({ map: tex.soil, roughness: 0.92 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Rolling Deccan Hill Silhouettes in Background
  const hillMat = new THREE.MeshStandardMaterial({ color: '#8fa876', roughness: 0.96 });
  for (let i = 0; i < 6; i++) {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(16 + (i % 3) * 4, 8 + (i % 2) * 3, 7), hillMat);
    hill.position.set(-36 + i * 15, 2.5, -42 - (i % 2) * 8);
    scene.add(hill);
  }

  // ═══════════════════════════════════════════════════════════
  // 1. LUSH CROP ROWS (Groundnut & Chili Plots)
  // ═══════════════════════════════════════════════════════════
  const ridgeMat = new THREE.MeshStandardMaterial({ color: '#4c3420', roughness: 0.92 });
  const leafMat = new THREE.MeshStandardMaterial({ map: tex.leaf, roughness: 0.65 });
  const chiliMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.32, metalness: 0.08 });
  const dripMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 });

  for (let row = -3; row <= 3; row++) {
    const rz = row * 2.5;
    // Raised soil ridge
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(20, 0.28, 0.95), ridgeMat);
    ridge.position.set(0, 0.14, rz);
    ridge.receiveShadow = true;
    scene.add(ridge);

    // Drip irrigation pipe along each ridge
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 20, 8), dripMat);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(0, 0.30, rz + 0.25);
    scene.add(pipe);

    // Plants along the row
    for (let x = -8.5; x <= 8.5; x += 1.45) {
      // Skip center spots reserved for Soil Probe (-4.5, 0) & Leaf Scan (4.5, 0)
      if (row === 0 && (Math.abs(x + 4.5) < 0.8 || Math.abs(x - 4.5) < 0.8)) continue;
      const h = 0.65 + hash2(x, row) * 0.28;
      const plant = new THREE.Group();
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), leafMat);
      bush.scale.set(1.15, h, 1.0);
      bush.position.y = 0.48;
      bush.castShadow = true;
      plant.add(bush);

      // Red chilies on front/right plots
      if (row >= -1 && row <= 2) {
        for (let k = 0; k < 3; k++) {
          const pod = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 6), chiliMat);
          pod.rotation.z = Math.PI + (k - 1) * 0.25;
          pod.position.set((k - 1) * 0.18, 0.45 + (k % 2) * 0.12, 0.26);
          plant.add(pod);
        }
      }
      plant.position.set(x, 0.12, rz);
      scene.add(plant);
    }
  }

  // ═══════════════════════════════════════════════════════════
  // 2. BEAT 1: MOISTURE / RAIN PARTICLES (14..41s)
  // ═══════════════════════════════════════════════════════════
  const rainDrops = [];
  const rainMat = new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.0 });
  for (let i = 0; i < 42; i++) {
    const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 6), rainMat.clone());
    drop.userData = {
      tx: -8.0 + hash2(i, 1.1) * 16.0,
      tz: -6.0 + hash2(i, 5.3) * 12.0,
      phase: hash2(i, 9.7)
    };
    scene.add(drop);
    rainDrops.push(drop);
  }

  // ═══════════════════════════════════════════════════════════
  // 3. BEAT 2A: RAPID 1-HR SOIL PROBE STATION (x=-4.5, z=0)
  // ═══════════════════════════════════════════════════════════
  const probeGroup = new THREE.Group();
  probeGroup.position.set(-4.5, 0, 0);
  const probeShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.05, 1.85, 12),
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.7, roughness: 0.25 })
  );
  probeShaft.position.y = 0.92;
  probeGroup.add(probeShaft);

  const probeHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.48, 0.45),
    new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.35, metalness: 0.3 })
  );
  probeHead.position.y = 1.95;
  probeGroup.add(probeHead);

  const probeScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.30),
    new THREE.MeshBasicMaterial({ color: '#22d3ee' })
  );
  probeScreen.position.set(0, 1.95, 0.23);
  probeGroup.add(probeScreen);

  const soilRings = [];
  for (let r = 0; r < 3; r++) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.45 + r * 0.45, 0.58 + r * 0.45, 32),
      new THREE.MeshBasicMaterial({ color: '#06b6d4', side: THREE.DoubleSide, transparent: true, opacity: 0.0 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.32;
    ring.userData = { phase: r / 3 };
    probeGroup.add(ring);
    soilRings.push(ring);
  }
  scene.add(probeGroup);

  // ═══════════════════════════════════════════════════════════
  // 4. BEAT 2B: CHILI LEAF PHONE CAMERA SCANNER (x=4.5, z=0)
  // ═══════════════════════════════════════════════════════════
  const scanGroup = new THREE.Group();
  scanGroup.position.set(4.5, 0, 0);

  // Hero target chili bush
  const targetBush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 1), leafMat);
  targetBush.position.y = 0.72;
  targetBush.castShadow = true;
  scanGroup.add(targetBush);

  for (let k = 0; k < 4; k++) {
    const pod = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.32, 8), chiliMat);
    pod.rotation.z = Math.PI + (k - 1.5) * 0.2;
    pod.position.set((k - 1.5) * 0.22, 0.72, 0.42);
    scanGroup.add(pod);
  }

  // Floating Smartphone Scanning Rig
  const phoneBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.08, 1.75),
    new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.5, roughness: 0.25 })
  );
  phoneBody.position.set(0, 2.25, 0.25);
  phoneBody.rotation.x = 0.22;
  scanGroup.add(phoneBody);

  const scanBeam = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 0.08),
    new THREE.MeshBasicMaterial({ color: '#10b981', side: THREE.DoubleSide, transparent: true, opacity: 0.0 })
  );
  scanBeam.rotation.x = -Math.PI / 2;
  scanBeam.position.set(0, 1.45, 0.2);
  scanGroup.add(scanBeam);

  const scanBox = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.55, 1.15, 1.45)),
    new THREE.LineBasicMaterial({ color: '#10b981', transparent: true, opacity: 0.0 })
  );
  scanBox.position.set(0, 0.85, 0);
  scanGroup.add(scanBox);
  scene.add(scanGroup);

  // ═══════════════════════════════════════════════════════════
  // 5. BEAT 3: AI CHILI QUALITY GRADING STATION (z=-11.5)
  // ═══════════════════════════════════════════════════════════
  const gradeGroup = new THREE.Group();
  gradeGroup.position.set(0, 0, -11.5);

  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(8.6, 0.45, 2.2),
    new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.5, metalness: 0.3 })
  );
  belt.position.y = 0.95;
  belt.castShadow = true;
  gradeGroup.add(belt);

  // Conveyor support legs (strictly below belt top)
  for (const lx of [-3.6, 3.6]) {
    for (const lz of [-0.85, 0.85]) {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.95, 8),
        new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.6 })
      );
      leg.position.set(lx, 0.47, lz);
      gradeGroup.add(leg);
    }
  }

  // AI Overhead Vision Gantry
  const gantry = new THREE.Group();
  for (const gx of [-1.4, 1.4]) {
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 2.5, 0.16),
      new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.5 })
    );
    post.position.set(gx, 2.2, 0);
    gantry.add(post);
  }
  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.22, 0.35),
    new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.5 })
  );
  bar.position.set(0, 3.45, 0);
  gantry.add(bar);

  const camLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.22, 0.28, 16),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.6 })
  );
  camLens.position.set(0, 3.24, 0);
  gantry.add(camLens);

  const visionCone = new THREE.Mesh(
    new THREE.ConeGeometry(1.15, 2.1, 4, 1, true),
    new THREE.MeshBasicMaterial({ color: '#38bdf8', wireframe: true, transparent: true, opacity: 0.0 })
  );
  visionCone.position.set(0, 2.2, 0);
  visionCone.rotation.y = Math.PI / 4;
  gantry.add(visionCone);
  gradeGroup.add(gantry);

  // Moving Chilies on Conveyor Belt
  const beltPods = [];
  for (let i = 0; i < 14; i++) {
    const isGradeA = i % 3 !== 0;
    const pod = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.11, 0.36, 4, 8),
      new THREE.MeshStandardMaterial({ color: isGradeA ? '#dc2626' : '#f59e0b', roughness: 0.35 })
    );
    pod.rotation.z = Math.PI / 2;
    pod.userData = { phase: i / 14, offsetZ: ((i % 3) - 1) * 0.45 };
    gradeGroup.add(pod);
    beltPods.push(pod);
  }
  scene.add(gradeGroup);

  // ═══════════════════════════════════════════════════════════
  // FRAME UPDATE
  // ═══════════════════════════════════════════════════════════
  function update(t) {
    // 1. Rain / Moisture particles during Sowing SMS beat (14..41s)
    const rainActive = t >= 14.3 && t <= 41.2;
    rainDrops.forEach((d) => {
      const cycle = (t * 0.85 + d.userData.phase) % 1;
      d.position.set(d.userData.tx, 5.8 - cycle * 5.2, d.userData.tz);
      d.material.opacity = rainActive ? Math.sin(cycle * Math.PI) * 0.78 : 0.0;
    });

    // 2. Soil probe concentric rings (41..55s)
    const soilActive = t >= 41.2 && t <= 56.0;
    soilRings.forEach((ring) => {
      const cycle = (t * 0.7 + ring.userData.phase) % 1;
      const sc = 0.6 + cycle * 1.4;
      ring.scale.set(sc, sc, 1);
      ring.material.opacity = soilActive ? (1 - cycle) * 0.85 : 0.0;
    });

    // 3. Leaf camera scan laser & bounding box (53..68s)
    const leafActive = t >= 53.0 && t <= 68.5;
    scanBeam.position.z = Math.sin(t * 4.2) * 0.55;
    scanBeam.material.opacity = leafActive ? 0.82 : 0.0;
    scanBox.material.opacity = leafActive ? 0.90 : 0.0;

    // 4. Chili conveyor belt sorting (68..87s)
    const gradeActive = t >= 67.5 && t <= 87.5;
    visionCone.material.opacity = gradeActive ? 0.52 : 0.0;
    beltPods.forEach((pod) => {
      const cycle = (t * 0.25 + pod.userData.phase) % 1;
      pod.position.set(-3.8 + cycle * 7.6, 1.28, pod.userData.offsetZ);
    });

    // Camera choreography aligned to exact 109.41s audio beats
    if (t < 14.3) {
      // Reveal green farmland under 2D map dissolve
      const u = Math.max(0, (t - 7.5) / 6.8);
      camera.position.set(-7.0 + u * 5.0, 7.6 - u * 1.4, 15.0 - u * 3.0);
      camera.lookAt(0, 0.8, -1.0);
    } else if (t < 41.2) {
      // ICRISAT Sowing SMS: Sweeping groundnut & moisture panorama
      const u = (t - 14.3) / 26.9;
      camera.position.set(-4.0 + u * 8.0, 5.8 - u * 0.8, 12.0 - u * 2.5);
      camera.lookAt(0.0, 0.9, -1.0);
    } else if (t < 53.5) {
      // Khammam 1-Hr Soil Probe Macro (x=-4.5, z=0)
      const u = (t - 41.2) / 12.3;
      camera.position.set(-6.8 + u * 1.6, 3.2 - u * 0.3, 5.4 - u * 0.9);
      camera.lookAt(-4.5, 1.1, 0.0);
    } else if (t < 68.0) {
      // Chili Leaf AI Camera Scanner (x=4.5, z=0)
      const u = (t - 53.5) / 14.5;
      camera.position.set(2.2 + u * 1.8, 3.3, 5.2 - u * 1.0);
      camera.lookAt(4.5, 1.1, 0.0);
    } else if (t < 86.8) {
      // AI Chili Quality Grading Conveyor (x=0, z=-11.5)
      const u = (t - 68.0) / 18.8;
      camera.position.set(-2.2 + u * 4.4, 3.8, -3.5 - u * 0.8);
      camera.lookAt(0.0, 1.6, -11.5);
    } else {
      // Bhashini Voice AI + Golden Farmland Finale Flyover (86.8..111.0s)
      const u = Math.min(1, (t - 86.8) / 24.2);
      camera.position.set(-8.0 + u * 14.0, 8.8 - u * 1.6, 13.5 - u * 5.5);
      camera.lookAt(0, 1.2, -3.5);
    }

    renderer.render(scene, camera);
  }

  function project(wx, wy, wz) {
    const v = new THREE.Vector3(wx, wy, wz).project(camera);
    if (v.z > 1) return null;
    return [(v.x * 0.5 + 0.5) * 1080, (-v.y * 0.5 + 0.5) * 1920];
  }

  return { update, camera, project, dispose: () => renderer.dispose() };
}
