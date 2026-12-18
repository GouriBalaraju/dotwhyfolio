// Lemo-Opuscar 3D Diorama Module for Reel 7:
// 1) Mount Toba Caldera Supervolcano (Indonesia, 74k yrs BP)
// 2) Jwalapuram Jurreru Valley 2.5m Toba Tuff Archaeological Trench + Stone Tools Below & Above
// 3) Belum Caves Underground Limestone Karst Cavern Tease (Episode 4)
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

export function buildJwalapuramMaterials() {
  const rng = mulberry(2007);

  const makeStrataTex = (baseHex, bandA, bandB, speckle = true) => {
    const s = 512;
    const c = document.createElement('canvas');
    const b = document.createElement('canvas');
    c.width = b.width = s;
    c.height = b.height = s;
    const ctx = c.getContext('2d');
    const btx = b.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, s, s);
    btx.fillStyle = '#808080';
    btx.fillRect(0, 0, s, s);

    for (let i = 0; i < 160; i++) {
      const y = rng() * s;
      const h = 3 + rng() * 12;
      ctx.fillStyle = rng() > 0.5 ? bandA : bandB;
      ctx.globalAlpha = 0.24 + rng() * 0.24;
      ctx.fillRect(0, y, s, h);
      const bv = 90 + Math.floor(rng() * 85);
      btx.fillStyle = `rgb(${bv},${bv},${bv})`;
      btx.globalAlpha = 0.32;
      btx.fillRect(0, y, s, h);
    }
    ctx.globalAlpha = 1;
    btx.globalAlpha = 1;
    if (speckle) {
      for (let i = 0; i < 1100; i++) {
        const x = rng() * s, y = rng() * s, r = 1 + rng() * 3;
        ctx.fillStyle = rng() > 0.5 ? 'rgba(255,250,240,0.12)' : 'rgba(25,20,16,0.12)';
        ctx.fillRect(x, y, r, r);
        btx.fillStyle = rng() > 0.5 ? 'rgba(235,235,235,0.25)' : 'rgba(35,35,35,0.25)';
        btx.fillRect(x, y, r, r);
      }
    }
    const diff = new THREE.CanvasTexture(c);
    diff.colorSpace = THREE.SRGBColorSpace;
    diff.wrapS = diff.wrapT = THREE.RepeatWrapping;
    const bump = new THREE.CanvasTexture(b);
    bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
    return new THREE.MeshStandardMaterial({
      map: diff,
      bumpMap: bump,
      bumpScale: 0.06,
      roughness: 0.88,
      metalness: 0.03,
    });
  };

  const preAshAlluviumMat = makeStrataTex('#684F3B', '#543E2E', '#7C614B');
  const ashTuffMat = makeStrataTex('#E5E8EC', '#F4F6F8', '#C8CDD4'); // gleaming pale silver-white YTT ash
  const postAshSiltMat = makeStrataTex('#8F6342', '#A67854', '#744D32');
  const topsoilMat = makeStrataTex('#8A3D28', '#A14E36', '#6B2C1B');

  const toolChertMat = new THREE.MeshStandardMaterial({
    color: '#D67D3E',
    emissive: '#3D1805',
    emissiveIntensity: 0.18,
    roughness: 0.42,
    metalness: 0.08,
    flatShading: true,
  });

  const toolRimMat = new THREE.LineBasicMaterial({ color: '#FFF3D6', transparent: true, opacity: 0.78 });

  const lavaMat = new THREE.MeshStandardMaterial({
    color: '#FF5A16',
    emissive: '#FF3608',
    emissiveIntensity: 1.5,
    roughness: 0.3,
  });

  const volcanoRockMat = makeStrataTex('#3D383B', '#524B4F', '#292528');
  const limestoneMat = makeStrataTex('#C5B89E', '#D7CCB4', '#A89B81');

  return {
    preAshAlluviumMat,
    ashTuffMat,
    postAshSiltMat,
    topsoilMat,
    toolChertMat,
    toolRimMat,
    lavaMat,
    volcanoRockMat,
    limestoneMat,
  };
}

/** Builds a crisp faceted Middle Paleolithic stone scraper / flake tool specimen */
function makeStoneTool(mats, scale = 1.0, seed = 1) {
  const rng = mulberry(seed);
  const g = new THREE.Group();
  const geo = new THREE.OctahedronGeometry(0.42 * scale, 0);
  geo.scale(1.35, 0.45, 0.92);
  const mesh = new THREE.Mesh(geo, mats.toolChertMat);
  mesh.castShadow = true;
  g.add(mesh);

  const wireGeo = new THREE.OctahedronGeometry(0.43 * scale, 0);
  wireGeo.scale(1.35, 0.45, 0.92);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(wireGeo), mats.toolRimMat);
  g.add(edges);

  g.rotation.set((rng() - 0.5) * 0.4, rng() * Math.PI, (rng() - 0.5) * 0.35);
  return g;
}

/**
 * 1) 3D Jwalapuram Jurreru Valley Excavation Trench Diorama:
 * - Bottom Layer (y = -4.0 .. 0.8): Pre-Ash Alluvium + Lower Paleolithic & Pre-Toba Stone Tools
 * - Middle Hero Band (y = 0.8 .. 4.8): 2.5m Gleaming White-Grey Youngest Toba Tuff (YTT) Ash Layer!
 * - Upper Layer (y = 4.8 .. 8.2): Post-Ash Humic Silt + Surviving Human Stone Tools + Microliths
 * - Top Cap (y = 8.2 .. 9.6): Modern Banaganapalle Red Loam, Scrub Trees & Survey Grid / Dig Ladder
 */
export function buildJwalapuramTrench(mats) {
  const root = new THREE.Group();
  const rng = mulberry(74000);

  const W_TR = 22.0;
  const D_TR = 15.0;

  // --- Layer 1: Pre-Ash River Alluvium (y = -4.0 .. 0.8) ---
  const preMesh = new THREE.Mesh(new THREE.BoxGeometry(W_TR, 4.8, D_TR), mats.preAshAlluviumMat);
  preMesh.position.y = -1.6;
  preMesh.castShadow = true;
  preMesh.receiveShadow = true;
  root.add(preMesh);

  // --- Layer 2: THE 2.5m YOUNGEST TOBA TUFF VOLCANIC ASH LAYER (y = 0.8 .. 4.8) ---
  const ashMesh = new THREE.Mesh(new THREE.BoxGeometry(W_TR - 0.14, 4.0, D_TR - 0.14), mats.ashTuffMat);
  ashMesh.position.y = 2.8;
  ashMesh.castShadow = true;
  ashMesh.receiveShadow = true;
  root.add(ashMesh);

  // Fine silver-white volcanic glass shards along ash wall cutaway
  const shardMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#6B7280', emissiveIntensity: 0.2, roughness: 0.35 });
  for (let i = 0; i < 36; i++) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.18 + rng() * 0.35, 0.08 + rng() * 0.14, 0.16), shardMat);
    sh.position.set((rng() - 0.5) * (W_TR - 2.0), 1.1 + rng() * 3.4, D_TR * 0.5 - 0.02);
    sh.rotation.z = (rng() - 0.5) * 0.4;
    root.add(sh);
  }

  // --- Layer 3: Post-Ash Alluvial Silt (y = 4.8 .. 8.2) ---
  const postMesh = new THREE.Mesh(new THREE.BoxGeometry(W_TR - 0.28, 3.4, D_TR - 0.28), mats.postAshSiltMat);
  postMesh.position.y = 6.5;
  postMesh.castShadow = true;
  postMesh.receiveShadow = true;
  root.add(postMesh);

  // --- Layer 4: Modern Banaganapalle Surface Soil & Valley Vegetation (y = 8.2 .. 9.6) ---
  const topSoil = new THREE.Mesh(new THREE.BoxGeometry(W_TR, 1.35, D_TR), mats.topsoilMat);
  topSoil.position.y = 8.88;
  topSoil.receiveShadow = true;
  root.add(topSoil);

  const scrubMat = new THREE.MeshStandardMaterial({ color: '#537D36', roughness: 0.88 });
  const grassStrip = new THREE.Mesh(new THREE.BoxGeometry(W_TR + 0.15, 0.32, D_TR + 0.15), scrubMat);
  grassStrip.position.y = 9.68;
  root.add(grassStrip);

  const trunkMat = new THREE.MeshStandardMaterial({ color: '#5C402C', roughness: 0.92 });
  const treeCoords = [[-7.2, -3.0, 1.05], [-2.0, -3.5, 1.2], [4.5, -2.5, 1.1], [7.8, 2.2, 0.95], [-5.5, 2.6, 1.0]];
  for (const [tx, tz, sc] of treeCoords) {
    const tg = new THREE.Group();
    tg.position.set(tx, 9.8, tz);
    tg.scale.setScalar(sc);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 1.7, 7), trunkMat);
    tr.position.y = 0.85;
    tg.add(tr);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2, 1), scrubMat);
    bush.position.y = 2.1;
    tg.add(bush);
    root.add(tg);
  }

  // --- Archaeological Excavation Gear: Surveying Strings + Vertical 2.5m Rod + Dig Ladder ---
  const rodGroup = new THREE.Group();
  rodGroup.position.set(-7.6, 2.8, D_TR * 0.5 + 0.36);
  const redSegMat = new THREE.MeshStandardMaterial({ color: '#D1492F', roughness: 0.4 });
  const whtSegMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.4 });
  for (let s = 0; s < 5; s++) {
    const segM = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.8, 0.22), s % 2 === 0 ? redSegMat : whtSegMat);
    segM.position.y = -1.6 + s * 0.8;
    rodGroup.add(segM);
  }
  root.add(rodGroup);

  // Wooden excavation trench ladder perched cleanly on right side
  const woodMat = new THREE.MeshStandardMaterial({ color: '#8A6238', roughness: 0.88 });
  const ladder = new THREE.Group();
  ladder.position.set(8.6, 4.5, D_TR * 0.5 + 0.28);
  ladder.rotation.z = 0.08;
  for (const rx of [-0.55, 0.55]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 10.6, 0.18), woodMat);
    rail.position.x = rx;
    ladder.add(rail);
  }
  for (let r = -4.2; r <= 4.4; r += 1.05) {
    const rung = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.12, 0.14), woodMat);
    rung.position.y = r;
    ladder.add(rung);
  }
  root.add(ladder);

  // Horizontal Survey Grid Strings across cutaway face marking exact ash horizon!
  const stringMat = new THREE.LineBasicMaterial({ color: '#FFD257' });
  for (const sy of [0.8, 4.8]) {
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-W_TR * 0.5 - 0.2, sy, D_TR * 0.5 + 0.16),
      new THREE.Vector3(W_TR * 0.5 + 0.2, sy, D_TR * 0.5 + 0.16),
    ]);
    root.add(new THREE.Line(lineGeo, stringMat));
  }

  // --- PRE-ASH & POST-ASH MIDDLE PALEOLITHIC STONE TOOLS! ---
  const preTools = [];
  const postTools = [];
  const preCoords = [-5.4, -2.8, -0.2, 2.4, 5.2];
  for (let i = 0; i < preCoords.length; i++) {
    const tl = makeStoneTool(mats, 1.38, 100 + i);
    tl.position.set(preCoords[i], -0.45 + (rng() - 0.5) * 0.7, D_TR * 0.5 + 0.42);
    root.add(tl);
    preTools.push(tl);
  }
  const postCoords = [-4.8, -1.9, 1.1, 3.8, 6.1];
  for (let i = 0; i < postCoords.length; i++) {
    const tl = makeStoneTool(mats, 1.38, 200 + i);
    tl.position.set(postCoords[i], 6.05 + (rng() - 0.5) * 0.7, D_TR * 0.5 + 0.42);
    root.add(tl);
    postTools.push(tl);
  }

  // Falling ash particles during accumulation beat
  const ashSnow = [];
  const snowMat = new THREE.MeshBasicMaterial({ color: '#F3F5F7', transparent: true, opacity: 0.78 });
  for (let i = 0; i < 48; i++) {
    const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 + rng() * 0.16, 0), snowMat);
    fl.userData = {
      x: (rng() - 0.5) * 20,
      z: (rng() - 0.5) * 14 + 2,
      phase: rng(),
      speed: 0.18 + rng() * 0.22,
    };
    root.add(fl);
    ashSnow.push(fl);
  }

  // Base pedestal
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(18, 19.5, 0.8, 48),
    new THREE.MeshStandardMaterial({ color: '#D3C5AE', roughness: 0.88 })
  );
  plinth.position.set(0, -4.4, 0);
  plinth.receiveShadow = true;
  root.add(plinth);

  return { group: root, ashMesh, preTools, postTools, ashSnow, rodGroup };
}

/**
 * 2) 3D Mount Toba Caldera Supervolcano Eruption (Indonesia, ~74,000 yrs BP)
 */
export function buildTobaVolcano(mats) {
  const g = new THREE.Group();

  // Sea island cone
  const seaDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(14, 14, 0.5, 40),
    new THREE.MeshStandardMaterial({ color: '#6AA7CC', roughness: 0.45 })
  );
  seaDisc.position.y = -2.2;
  g.add(seaDisc);

  const cone = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 10.5, 5.8, 28), mats.volcanoRockMat);
  cone.position.y = 0.8;
  cone.castShadow = true;
  g.add(cone);

  const craterLava = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.2, 0.8, 24), mats.lavaMat);
  craterLava.position.y = 3.55;
  g.add(craterLava);

  // Towering multi-tiered billowing ash plume
  const plumeMat = new THREE.MeshStandardMaterial({
    color: '#D5DADF',
    emissive: '#3D2722',
    emissiveIntensity: 0.32,
    roughness: 0.85,
  });
  const plumePuffs = [];
  for (let i = 0; i < 22; i++) {
    const r = 1.1 + (i / 22) * 3.8;
    const p = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), plumeMat);
    const angle = i * 1.4;
    const spread = (i / 22) * 2.6;
    p.position.set(Math.cos(angle) * spread, 4.4 + i * 0.52, Math.sin(angle) * spread);
    p.userData = { baseX: p.position.x, baseY: p.position.y, baseZ: p.position.z, idx: i };
    g.add(p);
    plumePuffs.push(p);
  }

  return { group: g, plumePuffs };
}

/**
 * 3) Episode 4 Tease: 3D Belum Caves Subterranean Karst Cavern (Stalactites, Stalagmites & Water Channel)
 */
export function buildBelumCavern(mats) {
  const g = new THREE.Group();

  const caveFloor = new THREE.Mesh(
    new THREE.BoxGeometry(28, 1.6, 18),
    mats.limestoneMat
  );
  caveFloor.position.y = -2.2;
  g.add(caveFloor);

  const caveRoof = new THREE.Mesh(
    new THREE.BoxGeometry(28, 2.0, 18),
    mats.volcanoRockMat
  );
  caveRoof.position.y = 9.0;
  g.add(caveRoof);

  // Enclose rear and side cavern rock walls so inside looks genuinely subterranean
  const caveBack = new THREE.Mesh(new THREE.BoxGeometry(28, 13, 1.8), mats.volcanoRockMat);
  caveBack.position.set(0, 3.4, -7.8);
  g.add(caveBack);

  const caveLeft = new THREE.Mesh(new THREE.BoxGeometry(1.8, 13, 18), mats.volcanoRockMat);
  caveLeft.position.set(-13.2, 3.4, 0);
  g.add(caveLeft);

  const caveRight = new THREE.Mesh(new THREE.BoxGeometry(1.8, 13, 18), mats.volcanoRockMat);
  caveRight.position.set(13.2, 3.4, 0);
  g.add(caveRight);

  // Warm explorer torch + cool karst bounce inside cavern
  const torch = new THREE.PointLight('#FFB44C', 28, 28, 1.5);
  torch.position.set(-4.5, 3.8, 5.5);
  g.add(torch);
  const poolGlow = new THREE.PointLight('#22D3EE', 18, 22, 1.4);
  poolGlow.position.set(1.5, 0.2, 3.0);
  g.add(poolGlow);

  // Glowing cyan subterranean dissolution river channel
  const river = new THREE.Mesh(
    new THREE.BoxGeometry(27.0, 0.42, 5.6),
    new THREE.MeshPhysicalMaterial({
      color: '#25C4E0',
      emissive: '#0B6378',
      emissiveIntensity: 0.72,
      roughness: 0.16,
    })
  );
  river.position.set(0, -1.25, 2.5);
  g.add(river);

  // Sculpted Limestone Stalactites hanging from roof + Stalagmites rising from cavern floor
  const rng = mulberry(3200);
  for (let i = 0; i < 24; i++) {
    const x = -8.5 + rng() * 17;
    const z = -4.5 + rng() * 9.0;
    const len = 1.6 + rng() * 3.2;
    const stac = new THREE.Mesh(new THREE.ConeGeometry(0.28 + rng() * 0.35, len, 9), mats.limestoneMat);
    stac.rotation.x = Math.PI;
    stac.position.set(x, 7.5 - len * 0.5, z);
    g.add(stac);

    if (i % 2 === 0) {
      const mlen = 1.2 + rng() * 2.5;
      const stag = new THREE.Mesh(new THREE.ConeGeometry(0.36 + rng() * 0.4, mlen, 9), mats.limestoneMat);
      stag.position.set(x + 0.5, -1.3 + mlen * 0.5, z - 0.4);
      g.add(stag);
    }
  }

  return { group: g };
}
