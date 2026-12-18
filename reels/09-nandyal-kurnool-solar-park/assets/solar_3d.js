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
  // 1. Silicon monocrystalline/polycrystalline solar cell wafer grid
  const pvWafer = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#081b44';
    ctx.fillRect(0, 0, w, h);
    const cols = 6, rows = 10;
    const cw = w / cols, ch = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#0d2b6b' : '#0a2359';
        ctx.fillRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);
      }
    }
    // Fine silver busbars
    ctx.strokeStyle = 'rgba(195,225,255,0.52)';
    ctx.lineWidth = 2;
    for (let c = 1; c < cols; c++) {
      ctx.beginPath(); ctx.moveTo(c * cw, 0); ctx.lineTo(c * cw, h); ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      ctx.beginPath(); ctx.moveTo(0, r * ch); ctx.lineTo(w, r * ch); ctx.stroke();
    }
    // Thin vertical collector traces inside cells
    ctx.strokeStyle = 'rgba(130,185,255,0.22)';
    ctx.lineWidth = 1;
    for (let c = 0; c < cols; c++) {
      ctx.beginPath(); ctx.moveTo(c * cw + cw * 0.5, 0); ctx.lineTo(c * cw + cw * 0.5, h); ctx.stroke();
    }
  }, [1, 1]);

  // 2. Rayalaseema arid ochre-red earth & gravel scrubland
  const desert = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c9a977';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4500; i++) {
      const x = hash2(i, 1.3) * w;
      const y = hash2(i, 7.1) * h;
      const n = hash2(i, 3.7);
      ctx.fillStyle = n > 0.65 ? 'rgba(162,118,68,0.28)' : n > 0.3 ? 'rgba(218,191,142,0.32)' : 'rgba(110,92,62,0.22)';
      ctx.fillRect(x, y, 2 + n * 4, 2 + n * 2);
    }
  }, [8, 8]);

  return { pvWafer, desert };
}

export function initSolarWorld(canvas) {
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
  scene.background = new THREE.Color('#d2e8fa');
  scene.fog = new THREE.Fog('#dfeef9', 48, 145);

  const camera = new THREE.PerspectiveCamera(42, 1080 / 1920, 0.25, 260);
  const tex = makeTextures();

  // Warm Rayalaseema Sun + Crisp Sky Bounce
  const hemi = new THREE.HemisphereLight('#e5f3ff', '#b39564', 1.05);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#fff2d1', 2.4);
  sun.position.set(18, 32, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  scene.add(sun);

  const fill = new THREE.DirectionalLight('#b7dcff', 0.65);
  fill.position.set(-18, 14, -14);
  scene.add(fill);

  // Glowing Sun Sphere in Sky
  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 24, 24),
    new THREE.MeshBasicMaterial({ color: '#ffe58f' })
  );
  sunOrb.position.set(14, 26, -55);
  scene.add(sunOrb);

  // Ground Plane (Gani-Sakunala Semi-Arid Plain)
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 180),
    new THREE.MeshStandardMaterial({ map: tex.desert, roughness: 0.94 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Distant Nallamala / Erramala low ridgeline silhouettes on horizon
  const ridgeMat = new THREE.MeshStandardMaterial({ color: '#9c8c74', roughness: 0.96 });
  for (let i = -5; i <= 5; i++) {
    const hill = new THREE.Mesh(
      new THREE.ConeGeometry(16 + (i % 3) * 5, 5.5 + Math.abs(i % 2) * 3, 7),
      ridgeMat
    );
    hill.position.set(i * 15, 2.2, -58 - (Math.abs(i) % 3) * 6);
    scene.add(hill);
  }

  // Shared materials
  const pvMat = new THREE.MeshStandardMaterial({
    map: tex.pvWafer,
    roughness: 0.14,
    metalness: 0.72,
    emissive: '#061a40',
    emissiveIntensity: 0.28
  });
  const frameMat = new THREE.MeshStandardMaterial({ color: '#d8e0e8', metalness: 0.85, roughness: 0.25 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.78, roughness: 0.30 });

  // ═══════════════════════════════════════════════════════════
  // 1. FOUR APSPCL PLUG-AND-PLAY SOLAR BLOCKS (Centered around z=0)
  // ═══════════════════════════════════════════════════════════
  const solarParkGroup = new THREE.Group();
  scene.add(solarParkGroup);

  // Subtle color strip along rack backs to visually distinguish 4 IPP blocks
  const blockColors = ['#16a34a', '#0284c7', '#d97706', '#dc2626']; // Greenko, SB Energy, Azure, Adani
  for (let row = -5; row <= 4; row++) {
    for (let col = -4; col <= 4; col++) {
      const unit = new THREE.Group();
      unit.position.set(col * 3.9, 1.05, row * 3.4);

      const panel = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.08, 2.0), pvMat);
      panel.rotation.x = 0.42;
      panel.castShadow = true;
      unit.add(panel);

      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.05, 2.1), frameMat);
      frame.rotation.x = 0.42;
      frame.position.y = -0.025;
      unit.add(frame);

      // Post strictly underneath panel so top NEVER pokes through!
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.13, 0.92, 8), steelMat);
      post.position.y = -0.62;
      unit.add(post);

      // Subtle color tag underneath panel front lip identifying developer block
      const bIdx = (col < 0 ? 0 : 1) + (row < 0 ? 0 : 2);
      const tag = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.06, 0.08),
        new THREE.MeshBasicMaterial({ color: blockColors[bIdx] })
      );
      tag.position.set(0, -0.35, 0.85);
      unit.add(tag);

      solarParkGroup.add(unit);
    }
  }

  // ═══════════════════════════════════════════════════════════
  // 2. HERO MACRO PV + ANIMATED PHOTONS & DC CURRENT PULSES (43..55s)
  // ═══════════════════════════════════════════════════════════
  const photonGroup = new THREE.Group();
  scene.add(photonGroup);
  const photons = [];
  for (let i = 0; i < 24; i++) {
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 1.4, 8),
      new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.0 })
    );
    beam.rotation.z = -0.45;
    beam.userData = {
      tx: (hash2(i, 2.1) - 0.5) * 6.5,
      tz: (hash2(i, 5.4) - 0.5) * 5.0,
      phase: hash2(i, 9.1)
    };
    photonGroup.add(beam);
    photons.push(beam);
  }

  // Underground DC cables glowing along ground conduits into Combiner Box
  const dcPulses = [];
  for (let i = 0; i < 12; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 10),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.0 })
    );
    p.userData = { row: (i % 3) - 1, phase: (i / 12) };
    scene.add(p);
    dcPulses.push(p);
  }

  // ═══════════════════════════════════════════════════════════
  // 3. CENTRAL INVERTER STATION & 220/400 kV SUBSTATION YARD (x=0, z=-18..+10)
  // ═══════════════════════════════════════════════════════════
  // Place Central Inverter Hub clearly on east corridor x = 10.5, z = 1.5
  const inverterGroup = new THREE.Group();
  inverterGroup.position.set(11.5, 0, 1.5);
  scene.add(inverterGroup);

  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 0.28, 7.2),
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.85 })
  );
  pad.position.y = 0.14;
  inverterGroup.add(pad);

  // Two twin inverter containers
  const invMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35, metalness: 0.25 });
  const accentBlueMat = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.3, metalness: 0.4 });
  for (let i = -1; i <= 1; i += 2) {
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.8, 2.1), invMat);
    cabin.position.set(0, 1.15, i * 1.65);
    cabin.castShadow = true;
    inverterGroup.add(cabin);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.84, 0.28, 2.14), accentBlueMat);
    stripe.position.set(0, 1.85, i * 1.65);
    inverterGroup.add(stripe);

    // Step-up transformer ceramic bushings
    for (let b = -1; b <= 1; b++) {
      const bush = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.75, 10), steelMat);
      bush.position.set(b * 0.75, 2.4, i * 1.65);
      inverterGroup.add(bush);
    }
  }

  // 4 × 220 kV Pooling Yards + Main 400 kV Grid Tower (z = -17)
  const gridGroup = new THREE.Group();
  gridGroup.position.set(0, 0, -18.5);
  scene.add(gridGroup);

  // Concrete substation apron
  const subPad = new THREE.Mesh(
    new THREE.BoxGeometry(22, 0.3, 6.5),
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.85 })
  );
  subPad.position.y = 0.15;
  gridGroup.add(subPad);

  // Four 220/33 kV Pooling Transformer Bays
  [-7.5, -2.5, 2.5, 7.5].forEach((bx, idx) => {
    const bay = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.9, 2.2),
      new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.55, roughness: 0.35 })
    );
    bay.position.set(bx, 1.1, 0.8);
    gridGroup.add(bay);

    const status = new THREE.Mesh(
      new THREE.BoxGeometry(2.85, 0.25, 2.25),
      new THREE.MeshBasicMaterial({ color: blockColors[idx] })
    );
    status.position.set(bx, 1.95, 0.8);
    gridGroup.add(status);
  });

  // Main 400 kV Lattice Transmission Towers
  function buildPylon(px, pz) {
    const tGroup = new THREE.Group();
    tGroup.position.set(px, 0, pz);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 1.35, 10.5, 4), steelMat);
    trunk.rotation.y = Math.PI / 4;
    trunk.position.y = 5.25;
    tGroup.add(trunk);

    [6.6, 8.8].forEach((hy, j) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(4.6 - j * 0.9, 0.22, 0.28), steelMat);
      arm.position.y = hy;
      tGroup.add(arm);
    });

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 10),
      new THREE.MeshBasicMaterial({ color: '#ef4444' })
    );
    beacon.position.y = 10.6;
    tGroup.add(beacon);

    gridGroup.add(tGroup);
  }
  buildPylon(-3.8, -2.2);
  buildPylon(3.8, -2.2);

  // High-Voltage 400 kV Overhead Power Lines + Flowing Clean Energy Spheres
  const acCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-12.0, 9.2, -20.7),
    new THREE.Vector3(-3.8, 8.8, -20.7),
    new THREE.Vector3(0, 7.6, -20.7),
    new THREE.Vector3(3.8, 8.8, -20.7),
    new THREE.Vector3(12.0, 9.2, -20.7)
  ]);
  scene.add(new THREE.Mesh(
    new THREE.TubeGeometry(acCurve, 40, 0.055, 6, false),
    new THREE.MeshBasicMaterial({ color: '#0284c7' })
  ));

  const gridPulses = [];
  for (let i = 0; i < 8; i++) {
    const gp = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 10, 10),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.0 })
    );
    gp.userData = { phase: i / 8 };
    scene.add(gp);
    gridPulses.push(gp);
  }

  // ═══════════════════════════════════════════════════════════
  // FRAME UPDATE
  // ═══════════════════════════════════════════════════════════
  function update(t) {
    // 1. Photon beam rainfall during Photovoltaic beat (43..55s)
    const pvActive = t >= 42.8 && t <= 56.0;
    photons.forEach((b) => {
      const cycle = (t * 0.75 + b.userData.phase) % 1;
      b.position.set(b.userData.tx - cycle * 2.2, 6.2 - cycle * 4.8, b.userData.tz);
      b.material.opacity = pvActive ? Math.sin(cycle * Math.PI) * 0.92 : 0.0;
    });

    // 2. DC pulses traveling along solar rows toward central inverters (46..66s)
    const dcActive = t >= 46.0 && t <= 67.0;
    dcPulses.forEach((p) => {
      const cycle = (t * 0.45 + p.userData.phase) % 1;
      p.position.set(-10.0 + cycle * 21.0, 0.28, p.userData.row * 3.4);
      p.material.opacity = dcActive ? 0.95 : 0.0;
    });

    // 3. 400 kV AC Clean Energy packets along high-voltage line (82..98s & 115..129s)
    const acActive = (t >= 80.0 && t <= 98.0) || t >= 115.0;
    gridPulses.forEach((gp) => {
      const cycle = (t * 0.35 + gp.userData.phase) % 1;
      gp.position.copy(acCurve.getPoint(cycle));
      gp.material.opacity = acActive ? 0.95 : 0.0;
    });

    // Camera choreography aligned to exact 127.27s Voiceover beats
    if (t < 15.8) {
      // Reveal solar park under 2D map transition (0..15.8s)
      const u = Math.max(0, (t - 7.5) / 8.3);
      camera.position.set(-8.0 + u * 6.0, 9.2 - u * 1.4, 17.5 - u * 3.5);
      camera.lookAt(0, 1.0, -2.5);
    } else if (t < 43.2) {
      // 2017 Scale + 300+ Sunny Days wide panorama
      const u = (t - 15.8) / 27.4;
      camera.position.set(-4.5 + u * 9.0, 7.6 - u * 1.2, 14.5 - u * 3.5);
      camera.lookAt(0.5, 1.2, -3.5);
    } else if (t < 55.0) {
      // Macro Silicon PV Wafer + Falling Sun Photons
      const u = (t - 43.2) / 11.8;
      camera.position.set(-2.5 + u * 3.8, 3.6 - u * 0.4, 5.2 - u * 1.2);
      camera.lookAt(0.0, 1.05, 0.0);
    } else if (t < 65.5) {
      // Central Inverter & Combiner Hub (x=11.5, z=1.5)
      const u = (t - 55.0) / 10.5;
      camera.position.set(4.5 + u * 2.5, 4.4, 9.5 - u * 2.2);
      camera.lookAt(11.0, 1.6, 1.2);
    } else if (t < 83.8) {
      // 4-Block APSPCL Plug-and-Play Overhead Cutaway (Greenko, SB, Azure, Adani -> Pooling)
      const u = (t - 65.5) / 18.3;
      camera.position.set(-9.5 + u * 14.0, 13.5 - u * 2.0, 13.0 - u * 6.5);
      camera.lookAt(0, 1.0, -7.0);
    } else if (t < 97.4) {
      // 400 kV Pylons & Grid Evacuation Substation (z=-18.5) framed cleanly in 9:16 FOV
      const u = (t - 83.8) / 13.6;
      camera.position.set(-2.2 + u * 4.4, 7.2 + u * 1.0, 2.5 - u * 3.5);
      camera.lookAt(0, 5.2, -20.2);
    } else {
      // Golden Finale Aerial Flyover (97.4..129s)
      const u = Math.min(1, (t - 97.4) / 31.6);
      camera.position.set(-10.0 + u * 18.0, 10.2 - u * 1.8, 16.0 - u * 7.0);
      camera.lookAt(0, 1.8, -5.0);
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
