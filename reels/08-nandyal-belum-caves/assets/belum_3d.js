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
  // 1. Narji Black Cuddapah Limestone strata
  const limestone = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#1d2228';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) {
      const n = hash2(y, 3.1);
      ctx.fillStyle = n > 0.55 ? 'rgba(54,62,70,0.42)' : 'rgba(14,17,21,0.46)';
      ctx.fillRect(0, y, w, 3 + n * 4);
    }
    for (let i = 0; i < 4200; i++) {
      const x = hash2(i, 1.3) * w;
      const y = hash2(i, 7.9) * h;
      const v = 22 + Math.floor(hash2(i, 2.7) * 44);
      ctx.fillStyle = `rgba(${v},${v + 3},${v + 8},0.28)`;
      ctx.fillRect(x, y, 2 + hash2(i, 5.1) * 3, 2);
    }
    // Fine white/calcite vein cracks
    ctx.strokeStyle = 'rgba(205,212,218,0.16)';
    ctx.lineWidth = 1.2;
    for (let k = 0; k < 22; k++) {
      ctx.beginPath();
      let sx = hash2(k, 8.2) * w;
      let sy = hash2(k, 4.4) * h;
      ctx.moveTo(sx, sy);
      for (let s = 0; s < 5; s++) {
        sx += 18 + hash2(k + s, 9.1) * 28;
        sy += (hash2(k, s + 3.2) - 0.5) * 14;
        ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }
  }, [2, 2]);

  // 2. Damp stalactite/stalagmite mineral rock (grey-amber calcite sheen)
  const speleothem = makeCanvasTex(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#3a342c');
    g.addColorStop(0.5, '#594e40');
    g.addColorStop(1, '#292724');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      const x = hash2(i, 1.9) * w;
      ctx.fillStyle = i % 2 ? 'rgba(218,195,152,0.14)' : 'rgba(20,18,16,0.22)';
      ctx.fillRect(x, 0, 2 + hash2(i, 6.2) * 3, h);
    }
  }, [1, 1]);

  // 3. Flowing cyan Patalaganga water texture
  const water = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#09384a';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      const x = hash2(i, 1.1) * w;
      const y = hash2(i, 5.2) * h;
      const len = 18 + hash2(i, 8.3) * 44;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(130,235,255,0.28)' : 'rgba(28,165,205,0.22)';
      ctx.fillRect(x, y, len, 2.5);
    }
  }, [3, 2]);

  // 4. Solar PV cell blue wafer grid for Ep 5 Tease
  const solarCell = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#0b1e48';
    ctx.fillRect(0, 0, w, h);
    const cols = 8, rows = 12;
    const cw = w / cols, ch = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#112c68' : '#0e2558';
        ctx.fillRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);
      }
    }
    ctx.strokeStyle = 'rgba(170,210,255,0.45)';
    ctx.lineWidth = 2;
    for (let c = 1; c < cols; c++) {
      ctx.beginPath(); ctx.moveTo(c * cw, 0); ctx.lineTo(c * cw, h); ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      ctx.beginPath(); ctx.moveTo(0, r * ch); ctx.lineTo(w, r * ch); ctx.stroke();
    }
  }, [1, 1]);

  return { limestone, speleothem, water, solarCell };
}

export function initBelumWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.setSize(1080, 1920, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#090d12');
  scene.fog = new THREE.FogExp2('#090d12', 0.015);

  const camera = new THREE.PerspectiveCamera(42, 1080 / 1920, 0.2, 220);

  const tex = makeTextures();

  // Lighting
  const hemi = new THREE.HemisphereLight('#78a6c8', '#2a2218', 0.85);
  scene.add(hemi);

  const caveBounce = new THREE.DirectionalLight('#9dc2df', 0.55);
  caveBounce.position.set(4, 12, 14);
  scene.add(caveBounce);

  const sunLight = new THREE.DirectionalLight('#ffe4b5', 0.0);
  sunLight.position.set(16, 28, 12);
  scene.add(sunLight);

  const caveAmber1 = new THREE.PointLight('#ffaa44', 52, 36, 1.35);
  caveAmber1.position.set(-4, 2.2, 4.5);
  scene.add(caveAmber1);

  const caveAmber2 = new THREE.PointLight('#ff9436', 48, 34, 1.35);
  caveAmber2.position.set(5.5, 1.8, -3.5);
  scene.add(caveAmber2);

  const patalCyan = new THREE.PointLight('#38e2ff', 42, 26, 1.4);
  patalCyan.position.set(0, -4.2, 1.5);
  scene.add(patalCyan);

  const buddhaGold = new THREE.PointLight('#ffd272', 32, 20, 1.5);
  buddhaGold.position.set(-7.5, -0.5, -2.5);
  scene.add(buddhaGold);

  // Materials
  const limestoneMat = new THREE.MeshStandardMaterial({
    map: tex.limestone,
    roughness: 0.88,
    metalness: 0.06
  });
  const speleoMat = new THREE.MeshStandardMaterial({
    map: tex.speleothem,
    roughness: 0.52,
    metalness: 0.12
  });
  const waterMat = new THREE.MeshStandardMaterial({
    map: tex.water,
    color: '#19a7cc',
    emissive: '#084f68',
    emissiveIntensity: 0.65,
    roughness: 0.16,
    metalness: 0.35,
    transparent: true,
    opacity: 0.90
  });

  // ═══════════════════════════════════════════════════════════
  // 1. UNDERGROUND CAVE ENCLOSURE (0..143s)
  // ═══════════════════════════════════════════════════════════
  const caveGroup = new THREE.Group();
  scene.add(caveGroup);

  // Enclosed rear wall, left wall, right wall so ZERO sky leaks!
  const enclosureWallMat = new THREE.MeshStandardMaterial({
    map: tex.limestone,
    color: '#2c3540',
    roughness: 0.85,
    metalness: 0.08
  });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(46, 26, 2.5), enclosureWallMat);
  backWall.position.set(0, 0, -17.5);
  caveGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(2.5, 26, 36), enclosureWallMat);
  leftWall.position.set(-21.5, 0, -1);
  caveGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(2.5, 26, 36), enclosureWallMat);
  rightWall.position.set(21.5, 0, -1);
  caveGroup.add(rightWall);

  // Ceiling rock strata (dark limestone overburden roof at y=+6.2)
  const roofGeo = new THREE.BoxGeometry(42, 4.2, 34, 18, 2, 16);
  const rp = roofGeo.attributes.position;
  for (let i = 0; i < rp.count; i++) {
    const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i);
    if (y < 0) {
      rp.setY(i, y + (Math.sin(x * 0.45) * 0.55 + Math.cos(z * 0.52) * 0.45));
    }
  }
  roofGeo.computeVertexNormals();
  const caveRoof = new THREE.Mesh(roofGeo, limestoneMat);
  caveRoof.position.set(0, 7.6, -2);
  caveGroup.add(caveRoof);

  // Sculpted cavern floor with deep central gorge for Patalaganga water stream (-6.2)
  const floorGeo = new THREE.PlaneGeometry(42, 34, 48, 40);
  floorGeo.rotateX(-Math.PI / 2);
  const fp = floorGeo.attributes.position;
  for (let i = 0; i < fp.count; i++) {
    const x = fp.getX(i), z = fp.getZ(i);
    // Gorge along x around 0 + slight meander
    const streamCenter = Math.sin(z * 0.24) * 2.1;
    const dist = Math.abs(x - streamCenter);
    let y = -3.0 + Math.sin(x * 0.35 + z * 0.28) * 0.45;
    if (dist < 3.6) {
      y -= (1 - dist / 3.6) * 3.1;
    }
    // Raise right/left side shelves (Meditation hall on x < -5.5)
    if (x < -5.5) y += 1.4;
    if (x > 6.5) y += 1.1;
    fp.setY(i, y);
  }
  floorGeo.computeVertexNormals();
  const caveFloor = new THREE.Mesh(floorGeo, limestoneMat);
  caveGroup.add(caveFloor);

  // Glowing Patalaganga subterranean stream at y = -5.1
  const streamGeo = new THREE.PlaneGeometry(8.5, 34, 12, 24);
  streamGeo.rotateX(-Math.PI / 2);
  const streamMesh = new THREE.Mesh(streamGeo, waterMat);
  streamMesh.position.set(0, -5.05, -2);
  caveGroup.add(streamMesh);

  // Procedural Stalactites (ceiling hanging) & Stalagmites (floor rising)
  const speleoGroup = new THREE.Group();
  caveGroup.add(speleoGroup);

  for (let i = 0; i < 52; i++) {
    const rx = (hash2(i, 11.4) - 0.5) * 24;
    const rz = (hash2(i, 22.8) - 0.5) * 18 - 2;
    if (Math.abs(rx) < 1.6 && Math.abs(rz) < 2.0) continue; // keep center river stream visible
    const h = 2.4 + hash2(i, 33.1) * 4.2;
    const r = 0.24 + hash2(i, 44.2) * 0.44;

    // Hanging Stalactite (reaches clearly into hero frame y=+4..-0.5)
    const stac = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), speleoMat);
    stac.rotation.x = Math.PI;
    stac.position.set(rx, 4.4 - h * 0.45, rz);
    speleoGroup.add(stac);

    // Matching rising Stalagmite
    if (i % 2 === 0 && Math.abs(rx) > 2.4) {
      const mh = 1.6 + hash2(i, 55.7) * 3.0;
      const mr = 0.28 + hash2(i, 66.3) * 0.46;
      const stam = new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 9), speleoMat);
      stam.position.set(rx * 0.92, -3.2 + mh * 0.45, rz + 0.4);
      speleoGroup.add(stam);
    }
  }

  // ── 4500 BCE Pottery & Buddhist/Jain Meditation Platform (left alcove x=-7.5, z=-2.5) ──
  const relicGroup = new THREE.Group();
  relicGroup.position.set(-7.2, -1.75, -2.2);
  caveGroup.add(relicGroup);

  const dais = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.35, 0.55, 16),
    new THREE.MeshStandardMaterial({ color: '#453b31', roughness: 0.78 })
  );
  relicGroup.add(dais);

  // Stylized Golden Meditation Figure / Dharma Stupa Emblem
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#d9a441',
    emissive: '#6e4508',
    emissiveIntensity: 0.45,
    metalness: 0.68,
    roughness: 0.28
  });
  const baseLotus = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.05, 0.35, 18), goldMat);
  baseLotus.position.y = 0.45;
  relicGroup.add(baseLotus);

  const torso = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.35, 14), goldMat);
  torso.position.y = 1.15;
  relicGroup.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), goldMat);
  head.position.y = 1.92;
  relicGroup.add(head);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.055, 10, 32),
    new THREE.MeshStandardMaterial({ color: '#ffcf6e', emissive: '#ff991f', emissiveIntensity: 0.9 })
  );
  halo.position.set(0, 1.92, -0.22);
  relicGroup.add(halo);

  // 4500 BCE Ancient Earthen Pots beside dais
  const clayMat = new THREE.MeshStandardMaterial({ color: '#9c5233', roughness: 0.85 });
  for (let p = 0; p < 2; p++) {
    const pot = new THREE.Mesh(new THREE.SphereGeometry(0.34 - p * 0.06, 12, 10), clayMat);
    pot.scale.set(1, 1.25, 1);
    pot.position.set(1.25 + p * 0.65, 0.42, 0.55);
    relicGroup.add(pot);
  }

  // ── 1982 GEBAUER 3D SURVEY MAPPING PATH (Glowing Cyan Nodes & Path) ──
  const mapPoints = [
    new THREE.Vector3(-8.5, -1.2, 4.5),
    new THREE.Vector3(-4.2, -1.8, 1.5),
    new THREE.Vector3(0.0, -3.5, 0.5),
    new THREE.Vector3(4.5, -2.2, -2.5),
    new THREE.Vector3(8.5, -1.6, -5.5),
    new THREE.Vector3(3.2, -2.8, -8.5)
  ];
  const surveyCurve = new THREE.CatmullRomCurve3(mapPoints);
  const surveyTube = new THREE.Mesh(
    new THREE.TubeGeometry(surveyCurve, 64, 0.08, 8, false),
    new THREE.MeshBasicMaterial({ color: '#39e8ff', transparent: true, opacity: 0.0 })
  );
  caveGroup.add(surveyTube);

  const surveyNodes = [];
  mapPoints.forEach((pt) => {
    const node = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 12),
      new THREE.MeshBasicMaterial({ color: '#ffe074', transparent: true, opacity: 0.0 })
    );
    node.position.copy(pt);
    caveGroup.add(node);
    surveyNodes.push(node);
  });

  // ── 2002 APTDC ENGINEERING: VERTICAL OXYGEN AIR-SHAFTS + NON-THERMAL LEDs ──
  const shaftGroup = new THREE.Group();
  caveGroup.add(shaftGroup);

  const shaftPositions = [
    new THREE.Vector3(-0.4, 1.5, 1.8),
    new THREE.Vector3(3.8, 1.5, 0.4)
  ];
  const shaftMat = new THREE.MeshStandardMaterial({
    color: '#c0d4e2',
    metalness: 0.78,
    roughness: 0.24
  });
  const o2Rings = [];

  shaftPositions.forEach((sp, idx) => {
    // Vertical drilled casing descending clearly into central frame (pipe bottom at y=-1.65)
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 8.2, 22, 1, true), shaftMat);
    pipe.position.set(sp.x, 2.45, sp.z);
    pipe.material.side = THREE.DoubleSide;
    shaftGroup.add(pipe);

    // Top collar ring
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.64, 0.12, 10, 24),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.95 })
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.set(sp.x, -1.65, sp.z);
    shaftGroup.add(collar);

    // Animated O2 Airflow Rings descending from shaft into cavern
    for (let r = 0; r < 5; r++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.58 + r * 0.22, 0.055, 8, 28),
        new THREE.MeshBasicMaterial({ color: '#7cf4ff', transparent: true, opacity: 0.0 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.userData = { baseX: sp.x, baseZ: sp.z, phase: r / 5 + idx * 0.25 };
      shaftGroup.add(ring);
      o2Rings.push(ring);
    }

    // Walkway cool LED strip posts placed to right side away from center subtitle
    const ledPost = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 1.35, 0.18),
      new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.65 })
    );
    ledPost.position.set(sp.x + 2.5, -2.5, sp.z + 0.6);
    shaftGroup.add(ledPost);

    const ledBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.20, 12, 12),
      new THREE.MeshBasicMaterial({ color: '#9ef8ff' })
    );
    ledBulb.position.set(sp.x + 2.5, -1.78, sp.z + 0.6);
    shaftGroup.add(ledBulb);
  });

  // Floating cave mineral motes / O2 particles
  const pCount = 260;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3 + 0] = (hash2(i, 1.7) - 0.5) * 24;
    pPos[i * 3 + 1] = (hash2(i, 2.9) - 0.5) * 10;
    pPos[i * 3 + 2] = (hash2(i, 3.8) - 0.5) * 20 - 1;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: '#a5e8ff', size: 0.09, transparent: true, opacity: 0.55 });
  const motes = new THREE.Points(pGeo, pMat);
  caveGroup.add(motes);

  // ═══════════════════════════════════════════════════════════
  // 2. EPISODE 5 FINALE PREVIEW: 1,000 MW ULTRA-MEGA SOLAR PARK (142..163s)
  // ═══════════════════════════════════════════════════════════
  const solarGroup = new THREE.Group();
  solarGroup.position.set(0, 32, 0); // Far above cavern so zero cross-bleed!
  scene.add(solarGroup);

  const groundPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({ color: '#c4a678', roughness: 0.94 })
  );
  groundPlane.rotation.x = -Math.PI / 2;
  solarGroup.add(groundPlane);

  const pvMat = new THREE.MeshStandardMaterial({
    map: tex.solarCell,
    roughness: 0.16,
    metalness: 0.72,
    emissive: '#071b40',
    emissiveIntensity: 0.35
  });
  const frameMat = new THREE.MeshStandardMaterial({ color: '#d0d7de', metalness: 0.85, roughness: 0.28 });

  for (let row = -3; row <= 3; row++) {
    for (let col = -3; col <= 3; col++) {
      const unit = new THREE.Group();
      unit.position.set(col * 4.2, 0.95, row * 3.8);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 2.1), pvMat);
      panel.rotation.x = 0.42;
      unit.add(panel);

      const border = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.05, 2.2), frameMat);
      border.rotation.x = 0.42;
      border.position.y = -0.02;
      unit.add(border);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.9, 8), frameMat);
      post.position.y = -0.58;
      unit.add(post);

      solarGroup.add(unit);
    }
  }

  // Sun disk over Solar Park
  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 20, 20),
    new THREE.MeshBasicMaterial({ color: '#ffe291' })
  );
  sunOrb.position.set(8, 12, -26);
  solarGroup.add(sunOrb);

  // ═══════════════════════════════════════════════════════════
  // FRAME UPDATE
  // ═══════════════════════════════════════════════════════════
  function update(t) {
    // Animate flowing Patalaganga stream ripples
    tex.water.offset.y = -t * 0.14;
    tex.water.offset.x = Math.sin(t * 0.4) * 0.04;

    // Gentle rotation on floating motes
    motes.rotation.y = t * 0.03;

    // Camera & scene state choreography synced to 161.05s Voiceover
    if (t < 142.0) {
      // Underground Cave & Engineering Beats
      scene.background.set('#090d12');
      scene.fog.color.set('#090d12');
      scene.fog.density = 0.009;
      sunLight.intensity = 0.0;
      hemi.intensity = 0.85;
      caveAmber1.intensity = 52;
      caveAmber2.intensity = 48;
      patalCyan.intensity = 46;

      if (t < 28.5) {
        // Opening slow drift into karst cavern
        const u = Math.max(0, (t - 8.0) / 20.5);
        camera.position.set(-2.5 + u * 3.0, 0.8 - u * 0.4, 10.5 - u * 3.5);
        camera.lookAt(0, -1.5, -2.5);
      } else if (t < 59.0) {
        // Chitravati & Black Limestone stalactites/stalagmites showcase
        const u = (t - 28.5) / 30.5;
        camera.position.set(0.5 + Math.sin(u * Math.PI) * 3.2, 0.6 - u * 0.5, 9.2 - u * 1.8);
        camera.lookAt(0.2, -1.0, -2.5);
      } else if (t < 90.0) {
        // 1884 Bruce Foote -> 1982 Gebauer 3,229m Survey Mapping
        const u = (t - 59.0) / 31.0;
        const glow = Math.min(1, Math.max(0, (t - 71.0) / 4.0));
        surveyTube.material.opacity = glow * 0.88;
        surveyNodes.forEach((n, idx) => {
          n.material.opacity = glow;
          n.scale.setScalar(1 + 0.25 * Math.sin(t * 4 + idx));
        });
        camera.position.set(-3.0 + u * 6.5, 2.2 - u * 1.2, 8.8 - u * 2.0);
        camera.lookAt(0.2, -2.2, -2.8);
      } else if (t < 103.5) {
        // 4500 BCE Pottery & Buddhist/Jain Meditation Hall
        surveyTube.material.opacity = 0.2;
        surveyNodes.forEach((n) => (n.material.opacity = 0.2));
        const u = (t - 90.0) / 13.5;
        buddhaGold.intensity = 48;
        camera.position.set(-2.2 - u * 1.4, 0.2, 4.2 - u * 1.2);
        camera.lookAt(-7.2, -0.3, -2.2);
      } else {
        // 150 ft Patalaganga & 2002 Vertical Oxygen Air-Shafts Tech (103.5 -> 142s)
        buddhaGold.intensity = 18;
        surveyTube.material.opacity = 0.0;
        surveyNodes.forEach((n) => (n.material.opacity = 0.0));

        const shaftOn = t >= 117.0 ? Math.min(1, (t - 117.0) / 2.5) : 0;
        o2Rings.forEach((ring) => {
          const cycle = (t * 0.45 + ring.userData.phase) % 1;
          ring.position.set(ring.userData.baseX, -0.9 - cycle * 3.8, ring.userData.baseZ);
          ring.material.opacity = shaftOn * (1 - cycle) * 0.85;
          const sc = 0.85 + cycle * 0.9;
          ring.scale.set(sc, sc, 1);
        });

        const u = (t - 103.5) / 38.5;
        if (t < 117.0) {
          // Looking down at Patalaganga stream
          camera.position.set(1.2, -1.2, 6.2 - u * 2.0);
          camera.lookAt(0.0, -4.6, -0.5);
        } else {
          // Orbit showcase of vertical O2 air shafts clearly centered in frame
          const v = (t - 117.0) / 25.0;
          camera.position.set(-0.6 + v * 2.4, 0.2, 10.6 - v * 1.4);
          camera.lookAt(0.4, -1.2, 1.2);
        }
      }
    } else {
      // Ep 5 Finale Tease: Sunlit Nandyal-Kurnool 1,000 MW Ultra-Mega Solar Park!
      const u = Math.min(1, (t - 142.0) / 19.0);
      scene.background.set('#d9ecfa');
      scene.fog.color.set('#e5eff5');
      scene.fog.density = 0.008;
      sunLight.intensity = 2.6;
      hemi.intensity = 1.1;
      caveAmber1.intensity = 0;
      caveAmber2.intensity = 0;
      patalCyan.intensity = 0;
      buddhaGold.intensity = 0;

      camera.position.set(-8.5 + u * 12.5, 36.8 - u * 0.9, 13.0 - u * 3.5);
      camera.lookAt(0, 32.8, -4.0);
    }

    renderer.render(scene, camera);
  }

  function project(wx, wy, wz) {
    const v = new THREE.Vector3(wx, wy, wz).project(camera);
    if (v.z > 1) return null;
    const x = (v.x * 0.5 + 0.5) * 1080;
    const y = (-v.y * 0.5 + 0.5) * 1920;
    return [x, y];
  }

  return { update, camera, project, dispose: () => renderer.dispose() };
}
