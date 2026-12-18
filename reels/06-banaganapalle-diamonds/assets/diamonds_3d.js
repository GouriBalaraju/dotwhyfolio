// Lemo-Opuscar 3D Geological + Topographic Module for Reel 6:
// "Banganapalle Conglomerate Diamonds & Epigenetic Uranium Reserves"
import * as THREE from 'three';

function mulberry(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates high-resolution procedural geological textures:
 * 1) Archaean Cuddapah crystalline basement
 * 2) Banganapalle Conglomerate (rounded quartz/jasper/chert pebbles in sand matrix)
 * 3) Cross-bedded Banganapalle Quartzite strata
 * 4) Red Rayalaseema orchard soil & grass loam
 */
export function buildGeoMaterials() {
  const rng = mulberry(1872);

  // --- 1. Cuddapah Basement Slate/Gneiss ---
  const makeRockTex = (baseHex, streakHex1, streakHex2, bumpScale = 0.05) => {
    const s = 512;
    const c = document.createElement('canvas');
    const b = document.createElement('canvas');
    c.width = b.width = s;
    c.height = b.height = s;
    const ctx = c.getContext('2d');
    const btx = b.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, s, s);
    btx.fillStyle = '#787878';
    btx.fillRect(0, 0, s, s);

    for (let i = 0; i < 220; i++) {
      const y = rng() * s;
      const h = 3 + rng() * 14;
      ctx.fillStyle = rng() > 0.5 ? streakHex1 : streakHex2;
      ctx.globalAlpha = 0.22 + rng() * 0.24;
      ctx.fillRect(0, y, s, h);
      const bv = 95 + Math.floor(rng() * 90);
      btx.fillStyle = `rgb(${bv},${bv},${bv})`;
      btx.globalAlpha = 0.35;
      btx.fillRect(0, y, s, h);
    }
    ctx.globalAlpha = 1;
    btx.globalAlpha = 1;
    for (let i = 0; i < 900; i++) {
      const x = rng() * s, y = rng() * s, r = 1 + rng() * 3.5;
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255,245,230,0.08)' : 'rgba(15,12,20,0.12)';
      ctx.fillRect(x, y, r, r);
      btx.fillStyle = rng() > 0.5 ? 'rgba(240,240,240,0.22)' : 'rgba(30,30,30,0.22)';
      btx.fillRect(x, y, r, r);
    }
    const diff = new THREE.CanvasTexture(c);
    diff.colorSpace = THREE.SRGBColorSpace;
    diff.wrapS = diff.wrapT = THREE.RepeatWrapping;
    const bump = new THREE.CanvasTexture(b);
    bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
    return new THREE.MeshStandardMaterial({
      map: diff,
      bumpMap: bump,
      bumpScale,
      roughness: 0.88,
      metalness: 0.04,
    });
  };

  const basementMat = makeRockTex('#3E3B47', '#534E5E', '#2A2733', 0.08);
  const quartziteMat = makeRockTex('#CFA66D', '#DFBB85', '#A97F4B', 0.055);
  const redSoilMat = makeRockTex('#8F452E', '#A8563A', '#6D3220', 0.06);
  const ashMat = makeRockTex('#D3D7DC', '#E6E9EE', '#AEB4BC', 0.04);

  // --- 2. Banganapalle Conglomerate Pebble Matrix Texture (1024x1024) ---
  const cs = 1024;
  const cCong = document.createElement('canvas');
  const bCong = document.createElement('canvas');
  cCong.width = bCong.width = cs;
  cCong.height = bCong.height = cs;
  const ctxC = cCong.getContext('2d');
  const btxC = bCong.getContext('2d');

  ctxC.fillStyle = '#8F6A47';
  ctxC.fillRect(0, 0, cs, cs);
  btxC.fillStyle = '#404040';
  btxC.fillRect(0, 0, cs, cs);

  // Sandy matrix speckles
  for (let i = 0; i < 3500; i++) {
    const x = rng() * cs, y = rng() * cs, sz = 1.5 + rng() * 3.5;
    ctxC.fillStyle = rng() > 0.5 ? '#755336' : '#AB855E';
    ctxC.fillRect(x, y, sz, sz);
  }

  // Rounded river-worn quartz, jasper, and chert pebbles
  const pebbleColors = ['#EDE1CE', '#D6C2A3', '#B65A3A', '#C89E68', '#90887C', '#E4D8C1', '#9D4834'];
  for (let i = 0; i < 620; i++) {
    const cx = rng() * cs;
    const cy = rng() * cs;
    const rx = 10 + rng() * 24;
    const ry = rx * (0.55 + rng() * 0.42);
    const rot = (rng() - 0.5) * 0.65;
    const col = pebbleColors[Math.floor(rng() * pebbleColors.length)];

    ctxC.save();
    ctxC.translate(cx, cy);
    ctxC.rotate(rot);
    ctxC.beginPath();
    ctxC.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctxC.fillStyle = col;
    ctxC.fill();
    ctxC.lineWidth = 2.5;
    ctxC.strokeStyle = 'rgba(48, 32, 20, 0.45)';
    ctxC.stroke();
    ctxC.restore();

    btxC.save();
    btxC.translate(cx, cy);
    btxC.rotate(rot);
    const g = btxC.createRadialGradient(-rx * 0.25, -ry * 0.25, 2, 0, 0, rx);
    g.addColorStop(0, '#F5F5F5');
    g.addColorStop(0.75, '#B0B0B0');
    g.addColorStop(1, '#303030');
    btxC.beginPath();
    btxC.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    btxC.fillStyle = g;
    btxC.fill();
    btxC.restore();
  }

  const congDiff = new THREE.CanvasTexture(cCong);
  congDiff.colorSpace = THREE.SRGBColorSpace;
  congDiff.wrapS = congDiff.wrapT = THREE.RepeatWrapping;
  congDiff.repeat.set(1.3, 0.7);
  const congBump = new THREE.CanvasTexture(bCong);
  congBump.wrapS = congBump.wrapT = THREE.RepeatWrapping;
  congBump.repeat.set(1.3, 0.7);

  const conglomerateMat = new THREE.MeshStandardMaterial({
    map: congDiff,
    bumpMap: congBump,
    bumpScale: 0.14,
    roughness: 0.78,
    metalness: 0.05,
  });

  const pebbleQuartzMat = new THREE.MeshStandardMaterial({
    color: '#EADDCB',
    roughness: 0.52,
    metalness: 0.04,
  });
  const pebbleJasperMat = new THREE.MeshStandardMaterial({
    color: '#A94932',
    roughness: 0.58,
    metalness: 0.04,
  });

  const kimberliteMat = new THREE.MeshStandardMaterial({
    color: '#223831',
    emissive: '#11221C',
    emissiveIntensity: 0.25,
    roughness: 0.82,
    metalness: 0.08,
  });

  const magmaCoreMat = new THREE.MeshStandardMaterial({
    color: '#FF7020',
    emissive: '#FF3D08',
    emissiveIntensity: 1.45,
    roughness: 0.28,
  });

  const diamondMat = new THREE.MeshPhysicalMaterial({
    color: '#DDF7FF',
    emissive: '#2FB2DC',
    emissiveIntensity: 0.45,
    roughness: 0.06,
    metalness: 0.18,
    flatShading: true,
    transparent: true,
    opacity: 0.94,
  });

  const diamondEdgeMat = new THREE.LineBasicMaterial({
    color: '#FFFFFF',
    transparent: true,
    opacity: 0.88,
  });

  const uraniumMat = new THREE.MeshStandardMaterial({
    color: '#A8FF2A',
    emissive: '#64E818',
    emissiveIntensity: 0.15,
    roughness: 0.28,
    metalness: 0.2,
  });

  return {
    basementMat,
    quartziteMat,
    redSoilMat,
    ashMat,
    conglomerateMat,
    pebbleQuartzMat,
    pebbleJasperMat,
    kimberliteMat,
    magmaCoreMat,
    diamondMat,
    diamondEdgeMat,
    uraniumMat,
  };
}

/** Helper: crisp faceted octahedral diamond crystal with white highlight wireframe */
export function makeDiamondMesh(mats, radius = 0.45) {
  const g = new THREE.Group();
  const geo = new THREE.OctahedronGeometry(radius, 0);
  geo.scale(1.0, 1.24, 1.0);
  const mesh = new THREE.Mesh(geo, mats.diamondMat);
  mesh.castShadow = true;
  g.add(mesh);

  const wireGeo = new THREE.OctahedronGeometry(radius * 1.03, 0);
  wireGeo.scale(1.0, 1.24, 1.0);
  const wire = new THREE.LineSegments(new THREE.EdgesGeometry(wireGeo), mats.diamondEdgeMat);
  g.add(wire);
  return g;
}

/**
 * Builds the Hero 3D Geological Cutaway Block of Banaganapalle:
 * - Top: Banaganapalle Red Loam & 3D Golden Mango Orchard
 * - Layer 2: Banganapalle Quartzite with glowing AMD Uranium veins inside fractures
 * - Layer 1: Banganapalle Conglomerate basal paleoplacer bed with cemented pebbles + trapped diamonds
 * - Layer 0: Deep Cuddapah Basement pierced by volcanic Kimberlite pipe & rising magma diamonds
 * - Animated Ancient River Flow & Jwalapuram Toba Volcanic Ash Horizon Slice
 */
export function buildGeologicalBlock(mats) {
  const root = new THREE.Group();
  const rng = mulberry(1400);

  const W_BLK = 22.0;
  const D_BLK = 15.0;

  // --- Layer 0: Deep Cuddapah Basement (y = -4.2 .. +1.2) ---
  const baseGeo = new THREE.BoxGeometry(W_BLK, 5.4, D_BLK);
  const baseMesh = new THREE.Mesh(baseGeo, mats.basementMat);
  baseMesh.position.y = -1.5;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  root.add(baseMesh);

  // Volcanic Kimberlite Pipe Cone cleanly sectioned right along the front cutaway cliff
  const pipeGroup = new THREE.Group();
  pipeGroup.position.set(0, -1.0, D_BLK * 0.5 - 0.15);

  const pipeWallGeo = new THREE.CylinderGeometry(3.0, 0.95, 5.5, 20, 1, false);
  pipeWallGeo.scale(1.0, 1.0, 0.38); // Flattened half-relief cutaway against rock face!
  const pipeWall = new THREE.Mesh(pipeWallGeo, mats.kimberliteMat);
  pipeWall.position.y = -0.1;
  pipeGroup.add(pipeWall);

  // Fiery central lava conduit sliced open right inside the dark-green kimberlite funnel
  const magmaGeo = new THREE.CylinderGeometry(1.55, 0.44, 5.56, 16);
  magmaGeo.scale(1.0, 1.0, 0.42);
  const magmaCore = new THREE.Mesh(magmaGeo, mats.magmaCoreMat);
  magmaCore.position.set(0, -0.06, 0.32);
  pipeGroup.add(magmaCore);

  // Dark green kimberlite breccia collar rim (flat oval torus where pipe hits pebble bed)
  const rimCollar = new THREE.Mesh(
    new THREE.TorusGeometry(2.75, 0.28, 10, 24),
    mats.kimberliteMat
  );
  rimCollar.rotation.x = Math.PI * 0.5;
  rimCollar.scale.set(1.0, 0.42, 1.0);
  rimCollar.position.set(0, 2.25, 0.10);
  pipeGroup.add(rimCollar);

  // 16 diamonds erupting upward right in front of the exposed kimberlite lava channel
  const eruptDiamonds = [];
  for (let i = 0; i < 16; i++) {
    const d = makeDiamondMesh(mats, 0.36 + rng() * 0.24);
    const angle = (i / 16) * Math.PI * 2 + rng() * 0.4;
    const radial = 0.35 + rng() * 1.45;
    d.userData = {
      phase: i / 16,
      angle,
      radial,
      rotSpeed: (rng() - 0.5) * 2.5,
    };
    pipeGroup.add(d);
    eruptDiamonds.push(d);
  }
  root.add(pipeGroup);

  // --- Layer 1: THE BANGANAPALLE CONGLOMERATE (y = 1.2 .. 4.4) ---
  const congGeo = new THREE.BoxGeometry(W_BLK - 0.16, 3.2, D_BLK - 0.16);
  const congMesh = new THREE.Mesh(congGeo, mats.conglomerateMat);
  congMesh.position.y = 2.8;
  congMesh.castShadow = true;
  congMesh.receiveShadow = true;
  root.add(congMesh);

  // Protruding 3D rounded Quartz/Jasper pebbles + Locked Diamonds along cutaway face
  const lockedDiamonds = [];
  for (let i = 0; i < 42; i++) {
    const px = (rng() - 0.5) * (W_BLK - 2.2);
    const py = 1.65 + rng() * 2.3;
    const pz = D_BLK * 0.5 - 0.05;
    const rx = 0.28 + rng() * 0.45;
    const pGeo = new THREE.SphereGeometry(rx, 10, 8);
    pGeo.scale(1.3, 0.72, 0.65);
    const pMesh = new THREE.Mesh(pGeo, rng() > 0.36 ? mats.pebbleQuartzMat : mats.pebbleJasperMat);
    pMesh.position.set(px, py, pz);
    pMesh.rotation.z = (rng() - 0.5) * 0.7;
    pMesh.castShadow = true;
    root.add(pMesh);
  }

  for (let i = 0; i < 18; i++) {
    const dx = -8.8 + i * 1.04 + (rng() - 0.5) * 0.45;
    const dy = 1.85 + rng() * 1.9;
    const dz = D_BLK * 0.5 + 0.18;
    const d = makeDiamondMesh(mats, 0.36 + rng() * 0.22);
    d.position.set(dx, dy, dz);
    d.rotation.set(rng() * 1.2, rng() * 2.2, rng() * 0.8);
    root.add(d);
    lockedDiamonds.push(d);
  }

  // --- Ancient Proterozoic River & Wave Paleoplacer Ribbon (glides across top of Conglomerate during t=44..66s) ---
  const riverGroup = new THREE.Group();
  const riverGeo = new THREE.BoxGeometry(W_BLK + 1.2, 0.48, 5.2);
  const riverMat = new THREE.MeshPhysicalMaterial({
    color: '#2B8FB8',
    emissive: '#104966',
    emissiveIntensity: 0.32,
    roughness: 0.14,
    metalness: 0.08,
    transparent: true,
    opacity: 0.78,
  });
  const riverSlab = new THREE.Mesh(riverGeo, riverMat);
  riverSlab.position.set(0, 4.55, 3.8);
  riverGroup.add(riverSlab);

  // Flowing water wave crests & washed placer diamonds
  const riverDiamonds = [];
  for (let i = 0; i < 12; i++) {
    const rd = makeDiamondMesh(mats, 0.38);
    rd.userData = { startX: -10 + i * 1.85, z: 2.2 + (rng() - 0.5) * 3.0, y: 4.9 };
    riverGroup.add(rd);
    riverDiamonds.push(rd);
  }
  root.add(riverGroup);

  // --- Layer 2: Fractured Banganapalle Quartzite Cap (y = 4.4 .. 8.8) ---
  const qtzGeo = new THREE.BoxGeometry(W_BLK - 0.45, 4.4, D_BLK - 0.45);
  const qtzMesh = new THREE.Mesh(qtzGeo, mats.quartziteMat);
  qtzMesh.position.y = 6.6;
  qtzMesh.castShadow = true;
  qtzMesh.receiveShadow = true;
  root.add(qtzMesh);

  // Uranium Mineralization Jagged Fracture Veins + Dark Fissure Cracks (AMD discovery zone!)
  const uraniumGroup = new THREE.Group();
  const fissureMat = new THREE.MeshStandardMaterial({ color: '#2B2118', roughness: 0.95 });
  const fracturePaths = [
    [[-7.8, 4.7, 7.28], [-6.9, 5.5, 7.31], [-7.2, 6.3, 7.30], [-6.2, 7.2, 7.31], [-6.4, 8.3, 7.29]],
    [[-6.9, 5.5, 7.30], [-5.8, 6.0, 7.31], [-4.9, 6.6, 7.30]],
    [[-2.2, 4.6, 7.29], [-1.3, 5.4, 7.32], [-1.6, 6.2, 7.31], [-0.4, 7.1, 7.32], [0.4, 8.3, 7.30]],
    [[-1.3, 5.4, 7.31], [0.1, 5.9, 7.32], [1.2, 6.3, 7.31]],
    [[3.6, 4.6, 7.29], [4.5, 5.3, 7.32], [4.1, 6.1, 7.31], [5.4, 6.9, 7.32], [5.9, 8.2, 7.30]],
    [[4.5, 5.3, 7.31], [5.9, 5.6, 7.32], [7.2, 6.1, 7.31]],
    [[10.78, 4.9, 3.6], [10.81, 5.9, 2.4], [10.80, 6.8, 1.4], [10.81, 7.9, 0.2]],
  ];
  for (const pts of fracturePaths) {
    const isSide = Math.abs(pts[0][0]) > 10;
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2] - (isSide ? 0 : 0.06))));
    // Dark rock crack rim behind glowing mineral vein
    const fissure = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.15, 6, false), fissureMat);
    uraniumGroup.add(fissure);
    // Glowing inner crystalline uranium vein strictly in front of the dark crack
    const frontPts = pts.map((p) => new THREE.Vector3(p[0] + (isSide ? 0.08 : 0), p[1], p[2] + (isSide ? 0 : 0.11)));
    const frontCurve = new THREE.CatmullRomCurve3(frontPts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(frontCurve, 24, 0.085, 6, false), mats.uraniumMat);
    uraniumGroup.add(tube);

    // Autunite crystalline mineral nodes along fractures
    for (let k = 0; k < pts.length; k++) {
      const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.16 + rng() * 0.10, 0), mats.uraniumMat);
      node.position.set(pts[k][0] + (isSide ? 0.10 : 0), pts[k][1], pts[k][2] + (isSide ? 0 : 0.14));
      node.rotation.set(rng() * 2, rng() * 2, rng() * 2);
      uraniumGroup.add(node);
    }
  }
  root.add(uraniumGroup);

  // --- Layer 3: Banaganapalle Red Soil & Lush Mango Orchard Surface (y = 8.8 .. 10.2) ---
  const soilGeo = new THREE.BoxGeometry(W_BLK, 1.35, D_BLK);
  const soilMesh = new THREE.Mesh(soilGeo, mats.redSoilMat);
  soilMesh.position.y = 9.48;
  soilMesh.castShadow = true;
  soilMesh.receiveShadow = true;
  root.add(soilMesh);

  // Grassy Orchard Turftop
  const grassGeo = new THREE.BoxGeometry(W_BLK + 0.15, 0.35, D_BLK + 0.15);
  const grassMat = new THREE.MeshStandardMaterial({ color: '#5E8A38', roughness: 0.85 });
  const grassMesh = new THREE.Mesh(grassGeo, grassMat);
  grassMesh.position.y = 10.26;
  grassMesh.receiveShadow = true;
  root.add(grassMesh);

  // Sculpted 3D Banganapalle Mango Trees on the surface!
  const orchardGroup = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#5A3D28', roughness: 0.92 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: '#396E2D', roughness: 0.82 });
  const mangoFruitMat = new THREE.MeshStandardMaterial({
    color: '#F6B828',
    emissive: '#8A4E04',
    emissiveIntensity: 0.28,
    roughness: 0.32,
  });

  const treeCoords = [
    [-6.6, -2.5, 1.15],
    [-1.4, -3.2, 1.25],
    [4.4, -2.2, 1.12],
    [-4.2, 2.8, 1.05],
    [1.8, 2.9, 1.22],
    [6.8, 2.4, 1.0],
  ];

  const heroMangoes = [];
  for (const [tx, tz, sc] of treeCoords) {
    const tg = new THREE.Group();
    tg.position.set(tx, 10.42, tz);
    tg.scale.setScalar(sc);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 2.1, 8), trunkMat);
    trunk.position.y = 1.0;
    trunk.castShadow = true;
    tg.add(trunk);

    const puffs = [
      [0, 2.6, 0, 1.55],
      [-0.95, 2.25, 0.55, 1.1],
      [0.92, 2.3, -0.45, 1.15],
      [0.2, 2.4, 0.88, 1.0],
    ];
    for (const [cx, cy, cz, cr] of puffs) {
      const cMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 1), canopyMat);
      cMesh.position.set(cx, cy, cz);
      cMesh.castShadow = true;
      tg.add(cMesh);
    }

    // Hanging Golden Banganapalle Mangoes (prominent hero clusters facing camera!)
    for (let m = 0; m < 5; m++) {
      const mGeo = new THREE.SphereGeometry(0.32, 12, 10);
      mGeo.scale(0.86, 1.26, 0.80);
      const mMesh = new THREE.Mesh(mGeo, mangoFruitMat);
      const ang = (m / 5) * Math.PI * 1.4 - 0.2;
      mMesh.position.set(Math.cos(ang) * 1.18, 1.82 + (m % 2) * 0.25, Math.abs(Math.sin(ang)) * 1.05 + 0.35);
      mMesh.rotation.z = -0.22;
      tg.add(mMesh);
      heroMangoes.push(mMesh);
    }
    orchardGroup.add(tg);
  }
  root.add(orchardGroup);

  // --- Layer 4 (Revealed for Episode 3 Jwalapuram Tease): Toba Volcanic Ash Horizon Wedge ---
  const ashGroup = new THREE.Group();
  const ashLens = new THREE.Mesh(new THREE.BoxGeometry(W_BLK + 0.4, 0.65, D_BLK + 0.4), mats.ashMat);
  ashLens.position.set(0, 10.75, 0);
  ashGroup.add(ashLens);

  // Subtle grey ash plume particles above surface during Ep 3 bridge
  const plumeMat = new THREE.MeshStandardMaterial({
    color: '#CFD5DC',
    emissive: '#6D7785',
    emissiveIntensity: 0.25,
    roughness: 0.7,
    transparent: true,
    opacity: 0.85,
  });
  for (let i = 0; i < 16; i++) {
    const ashP = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.38 + rng() * 0.45, 1),
      plumeMat
    );
    ashP.position.set((rng() - 0.5) * 16, 11.8 + rng() * 4.2, (rng() - 0.5) * 8);
    ashP.userData = { baseY: ashP.position.y, speed: 0.8 + rng() * 1.1 };
    ashGroup.add(ashP);
  }
  ashGroup.visible = false;
  root.add(ashGroup);

  return {
    group: root,
    pipeGroup,
    eruptDiamonds,
    lockedDiamonds,
    riverGroup,
    riverDiamonds,
    uraniumGroup,
    orchardGroup,
    ashGroup,
  };
}

/**
 * Builds the Floating 1872 William King / GSI Memoir Field Ledger & Hero Tavernier Diamond Specimen
 * for the historical documentation chapter (t = 69s .. 100s).
 */
export function buildWilliamKingRelic(mats) {
  const g = new THREE.Group();

  // Open brass-bound 1872 Field Ledger
  const coverMat = new THREE.MeshStandardMaterial({ color: '#5A2A20', roughness: 0.65, metalness: 0.15 });
  const pageMat = new THREE.MeshStandardMaterial({ color: '#F3EAD5', roughness: 0.85 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#D4A545', roughness: 0.3, metalness: 0.65 });

  const leftBoard = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.16, 4.2), coverMat);
  leftBoard.position.set(-1.62, 0, 0);
  leftBoard.rotation.z = -0.14;
  g.add(leftBoard);

  const rightBoard = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.16, 4.2), coverMat);
  rightBoard.position.set(1.62, 0, 0);
  rightBoard.rotation.z = 0.14;
  g.add(rightBoard);

  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 4.25, 12), brassMat);
  spine.rotation.x = Math.PI * 0.5;
  spine.position.set(0, -0.08, 0);
  g.add(spine);

  // Printed GSI Stratigraphic Page texture on Canvas
  const pCanvas = document.createElement('canvas');
  pCanvas.width = 512;
  pCanvas.height = 512;
  const px = pCanvas.getContext('2d');
  px.fillStyle = '#F5ECD8';
  px.fillRect(0, 0, 512, 512);
  px.strokeStyle = '#6A4C35';
  px.lineWidth = 4;
  px.strokeRect(22, 22, 468, 468);
  px.fillStyle = '#2A221C';
  px.font = 'bold 28px Georgia, serif';
  px.textAlign = 'center';
  px.fillText('MEMOIRS OF THE G.S.I.', 256, 78);
  px.font = 'bold 24px Georgia, serif';
  px.fillStyle = '#9D3B28';
  px.fillText('VOL. VIII · PART I · 1872', 256, 118);
  px.fillStyle = '#1E3F5A';
  px.font = 'bold 26px Georgia, serif';
  px.fillText('WILLIAM KING', 256, 168);

  // Drawn geological cross-section bands on the ledger page
  const strataCols = ['#5E8A38', '#CFA66D', '#8F6A47', '#3E3B47'];
  for (let i = 0; i < 4; i++) {
    px.fillStyle = strataCols[i];
    px.fillRect(62, 215 + i * 48, 388, 38);
    px.strokeStyle = '#332922';
    px.lineWidth = 2;
    px.strokeRect(62, 215 + i * 48, 388, 38);
  }
  px.fillStyle = '#2A221C';
  px.font = 'bold 21px Georgia, serif';
  px.fillText('BANGANAPALLE GROUP', 256, 444);

  const pageTex = new THREE.CanvasTexture(pCanvas);
  pageTex.colorSpace = THREE.SRGBColorSpace;
  const pageMeshMat = new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.78 });

  const leftPage = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.14, 3.92), pageMat);
  leftPage.position.set(-1.55, 0.14, 0);
  leftPage.rotation.z = -0.14;
  g.add(leftPage);

  const rightPage = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.14, 3.92), pageMeshMat);
  rightPage.position.set(1.55, 0.14, 0);
  rightPage.rotation.z = 0.14;
  g.add(rightPage);

  // Giant sparkling Golconda / Tavernier Hero Diamond hovering above the ledger
  const heroDiamond = makeDiamondMesh(mats, 1.35);
  heroDiamond.position.set(-1.35, 2.25, 0.3);
  g.add(heroDiamond);

  return { group: g, heroDiamond };
}

/**
 * Builds the 3D Extruded Andhra Pradesh & Cuddapah Diamond Belt Relief Map
 * using official Survey of India boundaries (window.INDIA_STATES).
 */
export function buildDiamondBeltMap3D() {
  const g = new THREE.Group();
  const states = window.INDIA_STATES || [];

  const REF_LON = 78.227;
  const REF_LAT = 15.318;
  const COS_LAT = Math.cos((REF_LAT * Math.PI) / 180);
  const SCALE = 12.0;

  const toXZ = (lon, lat) => [
    (lon - REF_LON) * COS_LAT * SCALE,
    -(lat - REF_LAT) * SCALE,
  ];

  // Bay of Bengal sea bed
  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(360, 360),
    new THREE.MeshStandardMaterial({ color: '#B4CFE2', roughness: 0.72, metalness: 0.04 })
  );
  sea.rotation.x = -Math.PI * 0.5;
  sea.position.y = -0.05;
  sea.receiveShadow = true;
  g.add(sea);

  const apMatTop = new THREE.MeshStandardMaterial({ color: '#E3C891', roughness: 0.80 });
  const apMatSide = new THREE.MeshStandardMaterial({ color: '#B88D52', roughness: 0.86 });
  const otherMat = new THREE.MeshStandardMaterial({ color: '#EDE5D4', roughness: 0.88 });
  const borderMat = new THREE.LineBasicMaterial({ color: 0x7a7162, transparent: true, opacity: 0.85 });
  const apBorderMat = new THREE.LineBasicMaterial({ color: 0x8f4324 });

  const TARGETS = new Set([
    'Andhra Pradesh',
    'Telangana',
    'Karnataka',
    'Tamil Nadu',
    'Odisha',
    'Chhattisgarh',
    'Kerala',
    'Maharashtra',
    'Puducherry',
  ]);

  for (const st of states) {
    if (!TARGETS.has(st.name)) continue;
    const isAP = st.name === 'Andhra Pradesh';
    const depth = isAP ? 1.15 : 0.42;

    for (const ring of st.polys || []) {
      if (ring.length < 4) continue;
      const shape = new THREE.Shape();
      const linePts = [];

      for (let i = 0; i < ring.length; i++) {
        const [x, z] = toXZ(ring[i][0], ring[i][1]);
        const sy = -z;
        if (i === 0) shape.moveTo(x, sy);
        else shape.lineTo(x, sy);
        linePts.push(new THREE.Vector3(x, depth + 0.03, z));
      }

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: isAP,
        bevelThickness: isAP ? 0.08 : 0,
        bevelSize: isAP ? 0.08 : 0,
        bevelSegments: 2,
      });
      geo.rotateX(-Math.PI * 0.5);

      const mesh = new THREE.Mesh(geo, isAP ? [apMatTop, apMatSide] : otherMat);
      mesh.castShadow = isAP;
      mesh.receiveShadow = true;
      g.add(mesh);

      const borderGeo = new THREE.BufferGeometry().setFromPoints(linePts);
      g.add(new THREE.Line(borderGeo, isAP ? apBorderMat : borderMat));
    }
  }

  // Highlighted Kurnool-Cuddapah Paleoplacer Belt Arc (Wajrakarur -> Munimadugu -> Banaganapalle -> Ramallakota)
  const sites = [
    { name: 'banaganapalle', lon: 78.227, lat: 15.318, col: '#D1492F', r: 0.65 },
    { name: 'ramallakota', lon: 78.010, lat: 15.570, col: '#1D7491', r: 0.48 },
    { name: 'munimadugu', lon: 77.980, lat: 15.270, col: '#1D7491', r: 0.46 },
    { name: 'wajrakarur', lon: 77.383, lat: 15.017, col: '#D98E1E', r: 0.50 },
  ];

  const beaconMarkers = [];
  for (const s of sites) {
    const [sx, sz] = toXZ(s.lon, s.lat);
    const mat = new THREE.MeshStandardMaterial({
      color: s.col,
      emissive: s.col,
      emissiveIntensity: 0.48,
      roughness: 0.35,
    });
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(s.r, s.r, 0.24, 24), mat);
    disc.position.set(sx, 1.28, sz);
    g.add(disc);

    const ringGeo = new THREE.RingGeometry(s.r * 1.45, s.r * 1.9, 32);
    ringGeo.rotateX(-Math.PI * 0.5);
    const ring = new THREE.Mesh(ringGeo, mat);
    ring.position.set(sx, 1.25, sz);
    g.add(ring);
    beaconMarkers.push({ ...s, x: sx, y: 1.4, z: sz, ring });
  }

  // Flowing paleoriver arc from Wajrakarur Kimberlites northeast to Banaganapalle & Ramallakota
  const makeFlowArc = (lonA, latA, lonB, latB, col) => {
    const [ax, az] = toXZ(lonA, latA);
    const [bx, bz] = toXZ(lonB, latB);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(ax, 1.28, az),
      new THREE.Vector3((ax + bx) * 0.5, 3.6, (az + bz) * 0.5),
      new THREE.Vector3(bx, 1.28, bz)
    );
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 32, 0.14, 8, false),
      new THREE.MeshBasicMaterial({ color: col })
    );
    g.add(tube);
  };
  makeFlowArc(77.383, 15.017, 77.980, 15.270, 0x1d7491); // Wajrakarur -> Munimadugu
  makeFlowArc(77.980, 15.270, 78.227, 15.318, 0xd1492f); // Munimadugu -> Banaganapalle
  makeFlowArc(78.227, 15.318, 78.010, 15.570, 0x1d7491); // Banaganapalle -> Ramallakota

  return { group: g, beaconMarkers, toXZ };
}
