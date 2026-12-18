// 3D Procedural Builder for Gandikota: The Grand Canyon of India (YSR Kadapa, AP)
// Stratified Quartzite Gorge (non-stretched horizontal strata), Sculpted Rock Spires, Fort, Temple, Masjid & Organic Foliage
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

function hash2(ix, iz) {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function vnoise2(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz), b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function fbm2(x, z, octaves = 4) {
  let v = 0, amp = 0.5;
  for (let i = 0; i < octaves; i++) {
    v += amp * vnoise2(x, z);
    x *= 2.09; z *= 2.09; amp *= 0.5;
  }
  return v;
}

export function riverCenterX(z) {
  return 9.5 * Math.sin(z * 0.058) - 3.2 * Math.cos(z * 0.026);
}

export function riverSlopeX(z) {
  return 9.5 * 0.058 * Math.cos(z * 0.058) + 3.2 * 0.026 * Math.sin(z * 0.026);
}

export function riverHalfWidth(z) {
  return 5.6 + 1.1 * Math.sin(z * 0.075 + 0.5);
}

export function gandikotaHeight(x, z) {
  const rx = riverCenterX(z);
  const slope = riverSlopeX(z);
  const perpScale = 1.0 / Math.sqrt(1.0 + slope * slope);
  const d = Math.abs(x - rx) * perpScale;
  const hw = riverHalfWidth(z);

  const rockRough = (fbm2(x * 0.13, z * 0.13, 4) - 0.5) * 2.0;
  const crag = (fbm2(x * 0.38, z * 0.38, 3) - 0.5) * 0.85;

  if (d < hw - 0.5) {
    const t = d / Math.max(1.0, hw - 0.5);
    return -1.6 + 1.2 * t * t;
  }

  const wallSpan = 7.4 + (fbm2(x * 0.08, z * 0.08, 2) - 0.5) * 2.4;
  const u = Math.min(1.0, Math.max(0.0, (d - (hw - 0.5)) / wallSpan));
  const steep = Math.pow(u, 0.78);
  const terrace = Math.sin(u * Math.PI * 7.0) * 0.18 * Math.sin(u * Math.PI);
  const cliffTop = 11.4 + rockRough + crag * 0.55;
  let h = (steep + terrace * 0.42) * cliffTop;

  if (x > rx + hw + 2.5) {
    const dxF = (x - 24.5) / 15.0;
    const dzF = (z + 2.0) / 17.0;
    const flatBlend = Math.exp(-(dxF * dxF + dzF * dzF) * 1.35);
    if (u > 0.82) {
      h = h * (1.0 - flatBlend * 0.85) + 11.6 * (flatBlend * 0.85);
    }
  } else if (x < rx - hw - 4.0) {
    h += Math.max(0, (fbm2(x * 0.045 + 5, z * 0.045, 3) - 0.35) * 6.0) * u;
  }
  return h;
}

function makeCanvasTex(w, h, drawFn, repeat = [1, 1], srgb = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 4;
  return t;
}

export function buildGandikotaMaterials() {
  const rng = mulberry(1123);

  // Isotropic micro-grain bump (avoids vertical stretching on sheer cliffs!)
  const grainBump = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) {
      const lum = 60 + Math.floor(rng() * 140);
      ctx.fillStyle = `rgba(${lum},${lum},${lum},0.35)`;
      ctx.fillRect(rng() * w, rng() * h, 2 + rng() * 6, 2 + rng() * 6);
    }
  }, [16, 16], false);

  const grainDiff = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#F2EBE4';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4500; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(65,30,18,0.08)' : 'rgba(255,240,220,0.08)';
      ctx.fillRect(rng() * w, rng() * h, 2 + rng() * 5, 2 + rng() * 5);
    }
  }, [18, 18], true);

  const canyonTerrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: grainDiff,
    bumpMap: grainBump,
    bumpScale: 0.28,
    roughness: 0.90,
    metalness: 0.03,
  });

  // Sculpted Quartzite Pillar texture (horizontal bands + rock crevices)
  const spireBump = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 10) {
      const lum = 80 + Math.floor(rng() * 115);
      ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
      ctx.fillRect(0, y, w, 6 + rng() * 6);
    }
    for (let i = 0; i < 70; i++) {
      const x = rng() * w, y = rng() * h;
      ctx.strokeStyle = 'rgba(20,20,20,0.45)';
      ctx.lineWidth = 1.5 + rng() * 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rng() - 0.5) * 14, y + 30 + rng() * 90); ctx.stroke();
    }
  }, [2, 2], false);

  const spireMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: grainDiff,
    bumpMap: spireBump,
    bumpScale: 0.42,
    roughness: 0.88,
    metalness: 0.04,
  });

  // Fort Sandstone Ashlar
  const fortDiff = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#6B4A35';
    ctx.fillRect(0, 0, w, h);
    const rows = 14, rh = h / rows, cols = 7, cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off, y = r * rh;
        const l = 38 + Math.floor(rng() * 14);
        ctx.fillStyle = `hsl(24, 34%, ${l}%)`;
        ctx.fillRect(x + 1.5, y + 1.5, cw - 3, rh - 3);
      }
    }
  }, [2, 1], true);

  const fortMat = new THREE.MeshStandardMaterial({
    map: fortDiff,
    bumpMap: grainBump,
    bumpScale: 0.22,
    roughness: 0.84,
  });

  // Vijayanagara Temple Granite & Carved Gopuram
  const granDiff = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#736858';
    ctx.fillRect(0, 0, w, h);
    const rows = 12, rh = h / rows, cols = 6, cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const l = 48 + Math.floor(rng() * 12);
        ctx.fillStyle = `hsl(34, 14%, ${l}%)`;
        ctx.fillRect(c * cw + off + 1.5, r * rh + 1.5, cw - 3, rh - 3);
      }
    }
  }, [2, 2], true);

  const templeMat = new THREE.MeshStandardMaterial({
    map: granDiff,
    bumpMap: grainBump,
    bumpScale: 0.20,
    roughness: 0.80,
  });

  const gopDiff = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#DFC696';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 36) {
      ctx.fillStyle = 'rgba(130, 88, 42, 0.25)';
      ctx.fillRect(0, y, w, 10);
    }
    for (let x = 16; x < w; x += 48) {
      for (let y = 12; y < h; y += 64) {
        ctx.fillStyle = 'rgba(110, 74, 34, 0.28)';
        ctx.fillRect(x, y, 22, 34);
      }
    }
  }, [1, 1], true);

  const gopuramMat = new THREE.MeshStandardMaterial({
    map: gopDiff,
    bumpMap: grainBump,
    bumpScale: 0.24,
    roughness: 0.74,
  });

  // Emerald Pennar Water
  const waterBump = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 600; i++) {
      const l = 92 + Math.floor(rng() * 76);
      ctx.fillStyle = `rgba(${l},${l},${l},0.32)`;
      ctx.beginPath();
      ctx.ellipse(rng() * w, rng() * h, 14 + rng() * 24, 2 + rng() * 3.5, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [10, 14], false);

  const waterMat = new THREE.MeshStandardMaterial({
    color: '#2F6559',
    bumpMap: waterBump,
    bumpScale: 0.14,
    roughness: 0.16,
    metalness: 0.22,
  });

  // Leafy Foliage Texture
  const leafDiff = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#4B6F2E';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = rng() > 0.45 ? 'rgba(98,136,56,0.45)' : 'rgba(38,58,22,0.45)';
      ctx.beginPath();
      ctx.arc(rng() * w, rng() * h, 2 + rng() * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [2, 2], true);

  const foliageMat = new THREE.MeshStandardMaterial({
    map: leafDiff,
    bumpMap: grainBump,
    bumpScale: 0.15,
    roughness: 0.90,
  });

  return { canyonTerrainMat, spireMat, fortMat, templeMat, gopuramMat, waterMat, waterBump, foliageMat };
}

export function buildCanyonTerrain(mats) {
  const SIZE = 140;
  const SEGS = 220; // High resolution for razor-sharp sedimentary ledges
  const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEGS, SEGS);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cDeep = new THREE.Color('#272019');
  const cMoss = new THREE.Color('#3F622C');
  const cRedDark = new THREE.Color('#7C301B');
  const cRedMid = new THREE.Color('#B5522E');
  const cOchre = new THREE.Color('#D47E46');
  const cSand = new THREE.Color('#C2986B');
  const cPlat = new THREE.Color('#7D6348');
  const cScrub = new THREE.Color('#566A38');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = gandikotaHeight(x, z);
    pos.setY(i, y);

    const n = fbm2(x * 0.16 + 3.1, z * 0.16 + 7.4, 3);
    // Crisp horizontal sedimentary rock strata based strictly on elevation Y (zero vertical stretch!)
    const strataWave = Math.sin(y * 2.8 + n * 1.4);
    const fineBand = Math.sin(y * 7.2 + n * 0.8);

    if (y < 0.15) {
      tmp.copy(cDeep);
    } else if (y < 3.4) {
      const k = (y - 0.15) / 3.25;
      tmp.copy(cMoss).lerp(cRedDark, k * 0.78 + n * 0.18);
    } else if (y < 10.8) {
      tmp.copy(cRedDark)
        .lerp(cRedMid, 0.5 + 0.45 * strataWave)
        .lerp(cOchre, Math.max(0, fineBand) * 0.45)
        .lerp(cSand, Math.max(0, strataWave - 0.65) * 0.75);
    } else {
      tmp.copy(cPlat).lerp(cScrub, n * 0.90);
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, mats.canyonTerrainMat);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return mesh;
}

// Sculpted craggy red quartzite monolith spire (perturbed vertex geometry + horizontal strata colors)
export function buildRockSpire(mats, x, z, height = 10.5, radius = 2.0, seed = 7) {
  const rng = mulberry(seed);
  const g = new THREE.Group();
  const baseY = Math.max(0.2, gandikotaHeight(x, z) - 1.2);
  g.position.set(x, baseY, z);

  // Build 3-4 fused jagged vertical rock columns per monolith
  const cols = 3;
  for (let c = 0; c < cols; c++) {
    const ch = height * (c === 0 ? 1.0 : 0.65 + rng() * 0.25);
    const cr = radius * (c === 0 ? 1.0 : 0.65 + rng() * 0.2);
    const geo = new THREE.CylinderGeometry(cr * 0.55, cr * 1.12, ch, 12, 18);
    geo.translate(0, ch * 0.5, 0);

    const pos = geo.attributes.position;
    const colsArr = new Float32Array(pos.count * 3);
    const cDark = new THREE.Color('#742C19');
    const cMid = new THREE.Color('#B4502D');
    const cWarm = new THREE.Color('#D47A45');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      let vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
      const ang = Math.atan2(vz, vx);
      const strata = Math.sin(vy * 3.1 + c) * 0.14;
      const crag = (fbm2(Math.cos(ang) * 2.2 + vy * 0.45 + seed, Math.sin(ang) * 2.2 + c * 5, 3) - 0.5) * 0.72;
      const scaleR = 1.0 + strata + crag;
      vx *= scaleR;
      vz *= scaleR;
      // Flat stepped top plateau
      if (vy > ch * 0.94) vy = ch * 0.94 + (fbm2(vx, vz, 2) - 0.5) * 0.45;
      pos.setXYZ(i, vx, vy, vz);

      const band = 0.5 + 0.5 * Math.sin(vy * 3.4);
      tmp.copy(cDark).lerp(cMid, band).lerp(cWarm, Math.max(0, band - 0.55) * 0.9);
      colsArr[i * 3] = tmp.r; colsArr[i * 3 + 1] = tmp.g; colsArr[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colsArr, 3));
    geo.computeVertexNormals();

    const m = new THREE.Mesh(geo, mats.spireMat);
    if (c > 0) {
      m.position.set((rng() - 0.5) * radius * 1.3, 0, (rng() - 0.5) * radius * 1.3);
    }
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  return g;
}

export function buildGandikotaFortComplex(mats) {
  const g = new THREE.Group();
  const baseY = 11.45;

  function addBox(w, h, d, x, y, z, mat, ry = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  }

  // 1. Curving Fort Rampart Walls + Bastions facing the gorge
  const wallPts = [
    [13.5, -18.0], [14.2, -10.0], [14.8, -2.5], [15.8, 5.5], [18.5, 13.0], [27.5, 14.5], [34.5, 6.0], [34.0, -10.0], [26.0, -18.5]
  ];
  for (let i = 0; i < wallPts.length - 1; i++) {
    const [x1, z1] = wallPts[i], [x2, z2] = wallPts[i + 1];
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const ang = Math.atan2(dx, dz);
    const mx = (x1 + x2) * 0.5, mz = (z1 + z2) * 0.5;
    addBox(1.15, 2.2, len + 0.4, mx, baseY + 1.0, mz, mats.fortMat, ang);

    const steps = Math.max(3, Math.floor(len / 1.1));
    for (let s = 0; s < steps; s++) {
      const f = (s + 0.5) / steps;
      addBox(0.55, 0.52, 0.55, x1 + dx * f, baseY + 2.30, z1 + dz * f, mats.fortMat, ang);
    }

    const bast = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.32, 2.75, 12), mats.fortMat);
    bast.position.set(x1, baseY + 1.25, z1);
    bast.castShadow = true;
    bast.receiveShadow = true;
    g.add(bast);
  }

  // 2. Madhavaraya / Raghunatha Swamy Temple Complex (x=22.5, z=-1.5)
  const tx = 22.5, tz = -1.5;
  addBox(10.6, 0.4, 8.4, tx, baseY + 0.2, tz, mats.templeMat);
  // Outer Prakaram walls with stepped eaves
  addBox(10.6, 1.35, 0.55, tx, baseY + 0.85, tz - 3.9, mats.templeMat);
  addBox(10.6, 1.35, 0.55, tx, baseY + 0.85, tz + 3.9, mats.templeMat);
  addBox(0.55, 1.35, 7.6, tx - 4.9, baseY + 0.85, tz, mats.templeMat);
  addBox(0.55, 1.35, 2.8, tx + 4.9, baseY + 0.85, tz - 2.4, mats.templeMat);
  addBox(0.55, 1.35, 2.8, tx + 4.9, baseY + 0.85, tz + 2.4, mats.templeMat);

  // Inner colonnade pillars & roof beams
  for (let px = -3.8; px <= 3.8; px += 1.52) {
    addBox(0.24, 1.25, 0.24, tx + px, baseY + 0.95, tz - 2.9, mats.templeMat);
    addBox(0.24, 1.25, 0.24, tx + px, baseY + 0.95, tz + 2.9, mats.templeMat);
  }
  addBox(9.2, 0.2, 1.1, tx, baseY + 1.55, tz - 3.3, mats.templeMat);
  addBox(9.2, 0.2, 1.1, tx, baseY + 1.55, tz + 3.3, mats.templeMat);

  // Sanctum + Mandapa + 4-tier stepped Vimana
  addBox(3.6, 1.45, 3.2, tx - 1.5, baseY + 1.1, tz, mats.templeMat);
  for (let tier = 0; tier < 4; tier++) {
    const s = 2.5 - tier * 0.48;
    addBox(s, 0.48, s, tx - 2.1, baseY + 1.95 + tier * 0.45, tz, mats.gopuramMat);
  }

  // Carved 5-tier Entrance Gopuram (east gate)
  for (let tier = 0; tier < 5; tier++) {
    const gw = 1.65 - tier * 0.22;
    const gd = 3.0 - tier * 0.36;
    addBox(gw, 0.56, gd, tx + 4.9, baseY + 1.55 + tier * 0.52, tz, mats.gopuramMat);
  }

  // 3. Jama Masjid (Qutb Shahi Mosque at x=21.0, z=-9.5)
  const mx = 21.0, mz = -9.5;
  addBox(6.0, 0.5, 4.6, mx, baseY + 0.25, mz, mats.fortMat);
  addBox(4.8, 1.95, 3.1, mx - 0.2, baseY + 1.4, mz, mats.gopuramMat);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.gopuramMat);
  dome.position.set(mx - 0.2, baseY + 2.35, mz);
  dome.castShadow = true;
  g.add(dome);
  [-1.6, 1.6].forEach(dz => {
    const min = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.28, 3.4, 10), mats.gopuramMat);
    min.position.set(mx + 2.1, baseY + 2.1, mz + dz);
    min.castShadow = true;
    g.add(min);
  });

  // 4. Fort Gateway Road & Village Cottages
  addBox(12.0, 0.14, 1.4, 28.0, baseY + 0.08, -1.5, mats.fortMat);
  const rng = mulberry(451);
  const roofColors = ['#D8C8B0', '#7AB4D8', '#C97B55', '#E6DEC8'];
  for (let i = 0; i < 18; i++) {
    const hx = 24.5 + (rng() - 0.25) * 8.5;
    const hz = -14.0 + rng() * 24.0;
    if (Math.abs(hx - tx) < 6.4 && Math.abs(hz - tz) < 5.4) continue;
    if (Math.abs(hx - mx) < 4.5 && Math.abs(hz - mz) < 3.6) continue;
    const hw = 1.4 + rng() * 1.1;
    const hd = 1.2 + rng() * 1.0;
    const hMat = new THREE.MeshStandardMaterial({ color: roofColors[i % roofColors.length], roughness: 0.82 });
    addBox(hw, 0.85, hd, hx, baseY + 0.42, hz, hMat, (rng() - 0.5) * 0.35);
  }

  return g;
}

// Organic sculpted multi-puff Deccan scrub foliage (no bowling-ball spheres!)
export function buildFoliageInstanced(mats) {
  const rng = mulberry(8888);
  const geo = new THREE.DodecahedronGeometry(0.55, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
    const j = 0.72 + 0.48 * hash2(Math.round(vx * 10), Math.round(vz * 10 + vy * 7));
    pos.setXYZ(i, vx * j, vy * (0.65 + 0.35 * j), vz * j);
  }
  geo.computeVertexNormals();

  const count = 950;
  const inst = new THREE.InstancedMesh(geo, mats.foliageMat, count);
  inst.castShadow = true;
  inst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  let placed = 0;
  for (let tries = 0; tries < 2400 && placed < count - 4; tries++) {
    const x = (rng() - 0.5) * 98;
    const z = (rng() - 0.5) * 102;
    const y = gandikotaHeight(x, z);
    const nearTemple = Math.abs(x - 22.5) < 5.8 && Math.abs(z + 1.5) < 4.8;
    const nearMasjid = Math.abs(x - 21.0) < 3.8 && Math.abs(z + 9.5) < 3.2;
    if (nearTemple || nearMasjid) continue;

    if ((y > 0.35 && y < 4.5) || (y > 11.15 && rng() > 0.45)) {
      const puffs = 2 + Math.floor(rng() * 3);
      for (let p = 0; p < puffs && placed < count; p++) {
        const s = 0.48 + rng() * 0.82;
        dummy.position.set(
          x + (rng() - 0.5) * 0.95,
          y + s * 0.25 + (p > 0 ? rng() * 0.35 : 0),
          z + (rng() - 0.5) * 0.95
        );
        dummy.scale.set(s * (0.95 + rng() * 0.35), s * (0.62 + rng() * 0.32), s * (0.95 + rng() * 0.35));
        dummy.rotation.set((rng() - 0.5) * 0.3, rng() * Math.PI * 2, (rng() - 0.5) * 0.3);
        dummy.updateMatrix();
        inst.setMatrixAt(placed, dummy.matrix);
        col.setHSL(0.25 + (rng() - 0.5) * 0.06, 0.38 + rng() * 0.16, 0.28 + rng() * 0.18);
        inst.setColorAt(placed, col);
        placed++;
      }
    }
  }
  inst.count = placed;
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  return inst;
}

export function buildCliffExplorers() {
  const g = new THREE.Group();
  const spots = [
    { x: riverCenterX(-11) - 6.8, z: -11.4, col: '#F8FAFC' },
    { x: riverCenterX(-11) - 7.4, z: -10.9, col: '#EF4444' },
    { x: riverCenterX(-11) - 7.1, z: -10.2, col: '#38BDF8' },
  ];
  spots.forEach(sp => {
    const y = gandikotaHeight(sp.x, sp.z);
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.11, 0.30, 4, 6),
      new THREE.MeshStandardMaterial({ color: sp.col, roughness: 0.7 })
    );
    body.position.set(sp.x, y + 0.26, sp.z);
    body.castShadow = true;
    g.add(body);
  });
  return g;
}
