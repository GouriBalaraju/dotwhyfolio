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
  const soil = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c8b48e';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4500; i++) {
      const x = hash2(i, 1.7) * w;
      const y = hash2(i, 4.9) * h;
      const n = hash2(i, 8.3);
      ctx.fillStyle = n > 0.5 ? 'rgba(155,134,98,0.30)' : 'rgba(225,211,180,0.32)';
      ctx.fillRect(x, y, 2 + n * 4, 2 + n * 3);
    }
    ctx.strokeStyle = 'rgba(130,112,82,0.18)';
    ctx.lineWidth = 2;
    for (let g = 0; g < w; g += 64) {
      ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(w, g); ctx.stroke();
    }
  }, [8, 8]);

  const canvasCloth = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f8f5ec';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(27,67,50,0.12)';
    ctx.lineWidth = 4;
    for (let x = 0; x < w; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
  }, [4, 4]);

  return { soil, canvasCloth };
}

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function ss(t) { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); }

export function initIjtemaWorld(canvas) {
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
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#d9ecfa');
  scene.fog = new THREE.Fog('#e6f1fa', 42, 135);

  const camera = new THREE.PerspectiveCamera(42, 1080 / 1920, 0.25, 220);
  const tex = makeTextures();

  // Warm Rayalaseema Sunlight + Soft Sky Bounce
  const hemi = new THREE.HemisphereLight('#fffdf5', '#bfa882', 0.95);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#fff2d6', 2.0);
  sun.position.set(16, 26, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -22;
  sun.shadow.camera.right = 22;
  sun.shadow.camera.top = 22;
  sun.shadow.camera.bottom = -22;
  scene.add(sun);

  // Ground plane
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 180),
    new THREE.MeshStandardMaterial({ map: tex.soil, roughness: 0.94, metalness: 0.0 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // NH-40 Highway Strip along right edge (x = +7.4)
  const roadMat = new THREE.MeshStandardMaterial({ color: '#2b3340', roughness: 0.85 });
  const road = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 120), roadMat);
  road.position.set(7.4, 0.04, 0);
  road.receiveShadow = true;
  scene.add(road);

  const dashMat = new THREE.MeshBasicMaterial({ color: '#fbbf24' });
  for (let z = -40; z <= 40; z += 3.2) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 1.4), dashMat);
    dash.position.set(7.4, 0.05, z);
    scene.add(dash);
  }

  // Moving vehicles along NH-40 -> Parking Zone
  const vehicles = [];
  const busGeo = new THREE.BoxGeometry(0.65, 0.45, 1.4);
  const busColors = ['#d91e2a', '#1e2b3e', '#d97706', '#0f766e'];
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(
      busGeo,
      new THREE.MeshStandardMaterial({ color: busColors[i % busColors.length], roughness: 0.4 })
    );
    m.castShadow = true;
    scene.add(m);
    vehicles.push({ mesh: m, offset: i * 5.2, lane: i % 2 === 0 ? 6.8 : 8.0, speed: 2.2 + (i % 3) * 0.4 });
  }

  // Main Bayan Pandal (Central Tent Pavilion)
  const pandalGroup = new THREE.Group();
  const matMat = new THREE.MeshStandardMaterial({ color: '#e5efe8', roughness: 0.9 });
  const prayerCarpet = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.08, 9.2), matMat);
  prayerCarpet.position.set(-1.0, 0.04, 0);
  prayerCarpet.receiveShadow = true;
  pandalGroup.add(prayerCarpet);

  // Pandal roof & emerald trim
  const roofMat = new THREE.MeshStandardMaterial({ map: tex.canvasCloth, roughness: 0.8, side: THREE.DoubleSide });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.14, 9.6), roofMat);
  roof.position.set(-1.0, 2.3, 0);
  roof.castShadow = true;
  pandalGroup.add(roof);

  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(8.16, 0.24, 9.76),
    new THREE.MeshStandardMaterial({ color: '#1b4332', roughness: 0.6 })
  );
  trim.position.set(-1.0, 2.22, 0);
  pandalGroup.add(trim);

  const pillarGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.3, 10);
  const pillarMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.4, roughness: 0.5 });
  for (const px of [-4.6, -1.0, 2.6]) {
    for (const pz of [-4.4, 0, 4.4]) {
      const p = new THREE.Mesh(pillarGeo, pillarMat);
      p.position.set(px, 1.15, pz);
      p.castShadow = true;
      pandalGroup.add(p);
    }
  }
  scene.add(pandalGroup);

  // District Sector Tents (Nandyal, Kurnool, Kadapa blocks)
  const tents = [];
  const tentColors = ['#2d6a4f', '#1d3557', '#b45309', '#0f766e'];
  const tentBodyGeo = new THREE.BoxGeometry(1.7, 0.85, 2.1);
  const tentRoofGeo = new THREE.ConeGeometry(1.3, 0.65, 4);
  let idx = 0;
  for (let row = -1; row <= 1; row++) {
    for (let col = 0; col < 3; col++) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        tentBodyGeo,
        new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.85 })
      );
      body.position.y = 0.425;
      body.castShadow = true;
      const cap = new THREE.Mesh(
        tentRoofGeo,
        new THREE.MeshStandardMaterial({ color: tentColors[idx % tentColors.length], roughness: 0.7 })
      );
      cap.rotation.y = Math.PI / 4;
      cap.position.y = 1.15;
      cap.castShadow = true;
      g.add(body, cap);
      const tx = -6.8 + col * 2.2;
      const tz = row < 0 ? -7.4 : (row === 0 ? 7.4 : 10.6);
      if (row === 0 && col === 1) {
        g.position.set(3.8, 0, -6.5);
      } else {
        g.position.set(tx, 0, tz);
      }
      scene.add(g);
      tents.push({ group: g, delay: idx * 0.08 });
      idx++;
    }
  }

  // Water Infrastructure: Overhead Tank + Borewell + Glowing Blue Pipelines + Wudu Stations
  const waterGroup = new THREE.Group();
  const tankTower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.6, 3.2, 12),
    new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.7 })
  );
  tankTower.position.set(-7.6, 1.6, 1.5);
  tankTower.castShadow = true;
  const tankDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 1.4, 20),
    new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.35 })
  );
  tankDrum.position.set(-7.6, 3.7, 1.5);
  tankDrum.castShadow = true;
  waterGroup.add(tankTower, tankDrum);

  const pipeMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.45, roughness: 0.3
  });
  const pipeMain = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 6.2, 10), pipeMat);
  pipeMain.rotation.z = Math.PI / 2;
  pipeMain.position.set(-4.5, 0.18, 1.5);
  const pipeBranch = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 8.0, 10), pipeMat);
  pipeBranch.rotation.x = Math.PI / 2;
  pipeBranch.position.set(-5.8, 0.16, 1.5);
  waterGroup.add(pipeMain, pipeBranch);

  // Wudu tap row
  for (let w = -2; w <= 2; w++) {
    const tap = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.55, 0.32),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 })
    );
    tap.position.set(-5.8, 0.28, 1.5 + w * 1.4);
    waterGroup.add(tap);
  }
  scene.add(waterGroup);

  // Community Kitchen + Parking Zone markers (East side near NH-40)
  const kitchenGroup = new THREE.Group();
  const kRoof = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.16, 4.0),
    new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.6 })
  );
  kRoof.position.set(4.5, 1.65, 2.2);
  kRoof.castShadow = true;
  kitchenGroup.add(kRoof);
  for (let kz = 0.6; kz <= 3.8; kz += 1.6) {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.35, 0.55, 16),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.7, roughness: 0.25 })
    );
    pot.position.set(4.5, 0.28, kz);
    kitchenGroup.add(pot);
  }
  scene.add(kitchenGroup);

  // Parking lot grid (x = 3.8, z = 6..11)
  const parkPad = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.05, 5.2),
    new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.9 })
  );
  parkPad.position.set(4.0, 0.025, 8.6);
  parkPad.receiveShadow = true;
  scene.add(parkPad);

  const CAM_KEYS = [
    { t: 0.0,  pos: [0, 16, 20],     look: [0, 0.5, 0] },
    { t: 11.0, pos: [-10, 12.5, 18], look: [-0.5, 1.0, 0] },
    { t: 21.5, pos: [-6, 8.5, 14],   look: [-0.8, 1.2, 0] },
    { t: 45.0, pos: [-11, 7.5, 10.5],look: [-5.5, 1.6, 1.5] },
    { t: 69.0, pos: [4.5, 9.0, 14],  look: [3.2, 0.8, 2.5] },
    { t: 75.0, pos: [11.5, 10.5, 16],look: [4.2, 0.6, 3.8] },
    { t: 98.5, pos: [2, 14.5, 19],   look: [0, 0.8, 0] },
  ];

  function evalVec(t, prop) {
    if (t <= CAM_KEYS[0].t) return CAM_KEYS[0][prop];
    for (let i = 0; i < CAM_KEYS.length - 1; i++) {
      const a = CAM_KEYS[i], b = CAM_KEYS[i + 1];
      if (t <= b.t) {
        const u = ss((t - a.t) / (b.t - a.t));
        return [
          lerp(a[prop][0], b[prop][0], u),
          lerp(a[prop][1], b[prop][1], u),
          lerp(a[prop][2], b[prop][2], u),
        ];
      }
    }
    return CAM_KEYS[CAM_KEYS.length - 1][prop];
  }

  return {
    update(t) {
      // Pop-up animation between 11s and 19s
      const cityRise = ss((t - 10.8) / 2.6);
      pandalGroup.scale.set(1, Math.max(0.01, cityRise), 1);

      for (const item of tents) {
        const s = ss((t - (11.6 + item.delay * 5.0)) / 1.4);
        item.group.scale.set(1, Math.max(0.01, s), 1);
      }

      const waterRise = ss((t - 45.0) / 2.2);
      waterGroup.scale.set(1, Math.max(0.01, waterRise), 1);
      pipeMat.emissiveIntensity = 0.35 + 0.35 * Math.sin(t * 4.0);

      const kitchenRise = ss((t - 69.0) / 1.8);
      kitchenGroup.scale.set(1, Math.max(0.01, kitchenRise), 1);

      // Animate NH-40 highway vehicles
      for (const v of vehicles) {
        const z = ((t * v.speed + v.offset) % 44) - 22;
        v.mesh.position.set(v.lane, 0.28, z);
      }

      const pos = evalVec(t, 'pos');
      const look = evalVec(t, 'look');
      camera.position.set(pos[0], pos[1], pos[2]);
      camera.lookAt(look[0], look[1], look[2]);

      renderer.render(scene, camera);
    }
  };
}
