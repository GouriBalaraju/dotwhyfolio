// Photo-Matched Realistic 3D Architectural & Geological Builders for Day 3/28: YSR Kadapa District
// Strict Non-Cartoon PBR Materials (CanvasTexture diffuse + bump, Lathe sculpted figures, zero toy polygons)
import * as THREE from 'three';
import { makeWorldBox } from './part2_architectures_3d.js';

function mulberry(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeTex(w, h, drawFn, repeat = [1, 1], srgb = true) {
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

export function buildKadapaMaterials() {
  const rng = mulberry(16122026);

  // 1. Weathered Deccan Sandstone Ashlar (Gandikota, Siddavatam, Nandalur)
  const sandDiff = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#A67A53'; g.fillRect(0, 0, w, h);
    const rows = 16, rh = h / rows, cols = 8, cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const l = 48 + Math.floor(rng() * 14);
        g.fillStyle = `hsl(28, 30%, ${l}%)`;
        g.fillRect(c * cw + off + 1.5, r * rh + 1.5, cw - 3, rh - 3);
        for (let k = 0; k < 7; k++) {
          g.fillStyle = rng() > 0.5 ? 'rgba(255,236,210,0.08)' : 'rgba(42,24,12,0.12)';
          g.fillRect(c * cw + off + 4 + rng() * (cw - 8), r * rh + 3 + rng() * (rh - 6), 4, 2);
        }
      }
    }
  });

  // 2. Unpainted Vontimitta Terracotta-Buff Sculpted Temple Stone
  const terrStoneDiff = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#9D5236'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 24) {
      g.fillStyle = y % 48 === 0 ? 'rgba(218,162,115,0.28)' : 'rgba(84,36,22,0.34)';
      g.fillRect(0, y, w, 10);
    }
    for (let x = 14; x < w; x += 42) {
      for (let y = 8; y < h; y += 48) {
        g.fillStyle = 'rgba(72,30,18,0.30)';
        g.fillRect(x, y, 18, 28);
        g.fillStyle = 'rgba(225,180,136,0.25)';
        g.fillRect(x + 3, y + 3, 12, 20);
      }
    }
  });

  // 3. Stratified Erramala / Papagni / Palakonda Quartzite Cliff Strata
  const cliffDiff = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#7E4229'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) {
      g.fillStyle = rng() > 0.45 ? 'rgba(176,102,64,0.34)' : 'rgba(54,24,14,0.42)';
      g.fillRect(0, y, w, 3 + rng() * 5);
    }
    for (let i = 0; i < 2000; i++) {
      g.fillStyle = rng() > 0.5 ? 'rgba(215,165,120,0.12)' : 'rgba(34,16,8,0.18)';
      g.fillRect(rng() * w, rng() * h, 5, 2);
    }
  });

  // 4. Weathered Ameen Peer Sufi Lime Stucco
  const stuccoDiff = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#EAE5D9'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) {
      g.fillStyle = rng() > 0.5 ? 'rgba(255,252,245,0.22)' : 'rgba(155,148,134,0.16)';
      g.fillRect(rng() * w, rng() * h, 4 + rng() * 6, 3 + rng() * 4);
    }
  });

  // 5. Realistic Penna & Papagni Slate River Water
  const riverDiff = makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#194A5A'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 180; i++) {
      g.fillStyle = i % 3 === 0 ? 'rgba(130,195,212,0.18)' : 'rgba(12,38,48,0.24)';
      g.fillRect(rng() * w, rng() * h, 18 + rng() * 28, 2);
    }
  }, [6, 1]);

  // 6. Penna Riverbed Shoal Sand
  const riverSandDiff = makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#C9B38C'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2200; i++) {
      g.fillStyle = rng() > 0.5 ? 'rgba(235,220,188,0.20)' : 'rgba(145,120,86,0.18)';
      g.fillRect(rng() * w, rng() * h, 3, 2);
    }
  }, [4, 4]);

  // 7. High-Resolution Rayalaseema Earth Texture (zero blocky tiling!)
  const plateauDiff = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#C6AE87'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = rng() > 0.5 ? 'rgba(138,108,72,0.18)' : 'rgba(232,216,184,0.16)';
      g.fillRect(rng() * w, rng() * h, 2 + rng() * 3, 2 + rng() * 3);
    }
    for (let k = 0; k < 420; k++) {
      g.fillStyle = 'rgba(76,92,50,0.12)';
      g.fillRect(rng() * w, rng() * h, 4 + rng() * 7, 3 + rng() * 4);
    }
  }, [16, 16]);

  const groundDiff = plateauDiff.clone();
  groundDiff.needsUpdate = true;
  groundDiff.repeat.set(64, 64);

  // 8. Organic Foliage Leaf Texture (zero low-poly faceted triangles)
  const leafDiff = makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#3F5829'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3500; i++) {
      g.fillStyle = rng() > 0.45 ? 'rgba(98,125,62,0.34)' : 'rgba(28,46,18,0.38)';
      g.fillRect(rng() * w, rng() * h, 3 + rng() * 4, 3 + rng() * 4);
    }
  });

  return {
    sandstone: new THREE.MeshStandardMaterial({ map: sandDiff, bumpMap: sandDiff, bumpScale: 0.045, roughness: 0.88, metalness: 0.03 }),
    terrStone: new THREE.MeshStandardMaterial({ map: terrStoneDiff, bumpMap: terrStoneDiff, bumpScale: 0.05, roughness: 0.84, metalness: 0.04 }),
    cliffStrata: new THREE.MeshStandardMaterial({ map: cliffDiff, bumpMap: cliffDiff, bumpScale: 0.075, roughness: 0.94, metalness: 0.02 }),
    stucco: new THREE.MeshStandardMaterial({ map: stuccoDiff, bumpMap: stuccoDiff, bumpScale: 0.02, roughness: 0.72, metalness: 0.02 }),
    ochreGopuram: new THREE.MeshStandardMaterial({ color: 0xD2B07A, roughness: 0.78, metalness: 0.04 }),
    creamGopuram: new THREE.MeshStandardMaterial({ color: 0xE8DEC8, roughness: 0.70, metalness: 0.04 }),
    darkGranite: new THREE.MeshStandardMaterial({ color: 0x433F3A, roughness: 0.90, metalness: 0.05 }),
    riverWater: new THREE.MeshStandardMaterial({ map: riverDiff, roughness: 0.14, metalness: 0.28, transparent: true, opacity: 0.92 }),
    riverSand: new THREE.MeshStandardMaterial({ map: riverSandDiff, roughness: 0.94 }),
    plateau: new THREE.MeshStandardMaterial({ map: plateauDiff, bumpMap: plateauDiff, bumpScale: 0.025, roughness: 0.95 }),
    ground: new THREE.MeshStandardMaterial({ map: groundDiff, bumpMap: groundDiff, bumpScale: 0.02, roughness: 0.96 }),
    waterfall: new THREE.MeshStandardMaterial({ color: 0xDCEEF5, emissive: 0x7AB2C6, emissiveIntensity: 0.22, roughness: 0.18, transparent: true, opacity: 0.82 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x8C643B, roughness: 0.38, metalness: 0.68 }),
    goldTrim: new THREE.MeshStandardMaterial({ color: 0xC8963E, roughness: 0.28, metalness: 0.82 }),
    scrubLight: new THREE.MeshStandardMaterial({ map: leafDiff, color: 0x627D3F, roughness: 0.88 }),
    scrubDark: new THREE.MeshStandardMaterial({ map: leafDiff, color: 0x405929, roughness: 0.90 }),
    redSandersBark: new THREE.MeshStandardMaterial({ color: 0x4A2218, roughness: 0.92 }),
    roofTile: new THREE.MeshStandardMaterial({ color: 0x9C472E, roughness: 0.82 }),
    emeraldTrim: new THREE.MeshStandardMaterial({ color: 0x1F5D43, roughness: 0.72 }),
    indigoCloth: new THREE.MeshStandardMaterial({ color: 0x2B4570, roughness: 0.88 }),
    crimsonCloth: new THREE.MeshStandardMaterial({ color: 0x8F2D2D, roughness: 0.88 }),
    ochreCloth: new THREE.MeshStandardMaterial({ color: 0xC98A2C, roughness: 0.86 }),
  };
}

export function addRealisticScrubTree(parent, km, x, y, z, s = 1.0, isRedSanders = false) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015 * s, 0.030 * s, 0.16 * s, 8),
    isRedSanders ? km.redSandersBark : km.darkGranite
  );
  trunk.position.y = 0.08 * s; trunk.castShadow = true; g.add(trunk);
  // Natural overlapping multi-puff organic foliage canopy (zero faceted triangles)
  [[0, 0.20, 0, 0.115], [-0.055, 0.18, 0.035, 0.085], [0.055, 0.19, -0.03, 0.09], [0.01, 0.25, 0.01, 0.075]].forEach(([fx, fy, fz, r], k) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r * s, 12, 10), k % 2 === 0 ? km.scrubLight : km.scrubDark);
    puff.scale.set(1.15, 0.82, 1.1);
    puff.position.set(fx * s, fy * s, fz * s);
    puff.castShadow = true;
    g.add(puff);
  });
  g.position.set(x, y, z);
  parent.add(g);
}

export function addPalmTree(parent, km, x, y, z, h = 0.42) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.023, h, 8), km.redSandersBark);
  trunk.position.y = h / 2; trunk.castShadow = true; g.add(trunk);
  for (let a = 0; a < 7; a++) {
    const ang = (a / 7) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.010, 0.030), km.scrubDark);
    frond.position.set(Math.cos(ang) * 0.072, h + 0.008, Math.sin(ang) * 0.072);
    frond.rotation.y = -ang;
    frond.rotation.z = -0.32;
    frond.castShadow = true;
    g.add(frond);
  }
  g.position.set(x, y, z);
  parent.add(g);
}

function buildRealisticGopuram(km, wallMat, baseMat, w = 0.34, d = 0.22, tiers = 5, goldFinials = true) {
  const g = new THREE.Group();
  const base = makeWorldBox(w, 0.22, d, baseMat);
  base.position.y = 0.11; g.add(base);
  const cornice = makeWorldBox(w + 0.03, 0.028, d + 0.03, baseMat);
  cornice.position.y = 0.22; g.add(cornice);
  const door = makeWorldBox(w * 0.32, 0.16, d + 0.016, km.darkGranite);
  door.position.y = 0.08; g.add(door);

  let cy = 0.235;
  for (let i = 0; i < tiers; i++) {
    const tw = w * (0.86 - i * 0.105);
    const td = d * (0.86 - i * 0.105);
    const th = 0.092;
    const tierMesh = makeWorldBox(tw, th, td, wallMat);
    tierMesh.position.y = cy + th / 2; g.add(tierMesh);
    const cap = makeWorldBox(tw + 0.022, 0.018, td + 0.022, wallMat);
    cap.position.y = cy + th; g.add(cap);
    cy += th + 0.010;
  }
  const sw = w * 0.38, sd = d * 0.36;
  const shalaGeo = new THREE.CylinderGeometry(sd * 0.56, sd * 0.56, sw, 14);
  shalaGeo.rotateZ(Math.PI / 2);
  const shala = new THREE.Mesh(shalaGeo, wallMat);
  shala.position.y = cy + sd * 0.42; shala.castShadow = true; g.add(shala);
  if (goldFinials) {
    for (let k = -2; k <= 2; k++) {
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.058, 8), km.goldTrim);
      fin.position.set(k * sw * 0.19, cy + sd * 0.94, 0); g.add(fin);
    }
  }
  return g;
}

function addCliffWall(parent, km, cx, cz, width, depth, maxH, seed, count = 9) {
  const rng = mulberry(seed);
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const ox = (t - 0.5) * width + (rng() - 0.5) * 0.10;
    const oz = (rng() - 0.5) * depth;
    const h = maxH * (0.62 + 0.38 * Math.sin(t * Math.PI)) * (0.82 + rng() * 0.30);
    const w = (width / Math.max(2, count * 0.65)) * (0.85 + rng() * 0.35);
    const d = depth * (0.65 + rng() * 0.40);
    const blk = makeWorldBox(w, h, d, km.cliffStrata);
    blk.position.set(cx + ox, h / 2 - 0.04, cz + oz);
    blk.rotation.y = (rng() - 0.5) * 0.25;
    parent.add(blk);
    if (rng() > 0.35) {
      const cap = makeWorldBox(w * 0.72, h * 0.28, d * 0.72, km.cliffStrata);
      cap.position.set(cx + ox + (rng() - 0.5) * 0.05, h * 0.96, cz + oz);
      parent.add(cap);
    }
  }
}

export function buildKadapaMonument(idx, m, km) {
  switch (idx) {
    case 0: {
      // 01 GANDIKOTA FORT & PENNA GORGE
      addCliffWall(m, km, -0.34, -0.34, 0.96, 0.34, 0.60, 1123, 8);
      addCliffWall(m, km, -0.68, 0.08, 0.34, 0.80, 0.54, 1124, 6);
      const fortPlateau = makeWorldBox(0.92, 0.16, 0.74, km.sandstone);
      fortPlateau.position.set(0.14, 0.08, 0.10); m.add(fortPlateau);
      const wallF = makeWorldBox(0.88, 0.20, 0.065, km.sandstone); wallF.position.set(0.14, 0.24, 0.43); m.add(wallF);
      const wallL = makeWorldBox(0.065, 0.20, 0.69, km.sandstone); wallL.position.set(-0.29, 0.24, 0.10); m.add(wallL);
      const wallR = makeWorldBox(0.065, 0.20, 0.69, km.sandstone); wallR.position.set(0.57, 0.24, 0.10); m.add(wallR);
      [[-0.29, 0.43], [0.57, 0.43], [-0.29, -0.22], [0.57, -0.22], [0.14, 0.45]].forEach(([bx, bz]) => {
        const bast = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.26, 14), km.sandstone);
        bast.position.set(bx, 0.27, bz); bast.castShadow = true; m.add(bast);
      });
      const madhava = buildRealisticGopuram(km, km.sandstone, km.sandstone, 0.32, 0.20, 5, false);
      madhava.position.set(0.02, 0.16, 0.06); m.add(madhava);
      const mandRoof = makeWorldBox(0.24, 0.04, 0.20, km.sandstone);
      mandRoof.position.set(0.32, 0.34, 0.08); m.add(mandRoof);
      [[0.22, 0.00], [0.42, 0.00], [0.22, 0.16], [0.42, 0.16]].forEach(([px, pz]) => {
        const col = makeWorldBox(0.025, 0.16, 0.025, km.sandstone);
        col.position.set(px, 0.24, pz); m.add(col);
      });
      const masjid = makeWorldBox(0.26, 0.15, 0.16, km.terrStone);
      masjid.position.set(-0.08, 0.23, -0.14); m.add(masjid);
      [-0.14, -0.02].forEach(dx => {
        const dm = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), km.sandstone);
        dm.position.set(dx, 0.32, -0.14); dm.castShadow = true; m.add(dm);
      });
      break;
    }
    case 1: {
      // 02 BRAHMAMGARI MATAM
      const court = makeWorldBox(0.92, 0.07, 0.78, km.darkGranite); court.position.y = 0.035; m.add(court);
      const wall = makeWorldBox(0.84, 0.12, 0.045, km.ochreGopuram); wall.position.set(0, 0.13, -0.32); m.add(wall);
      const gop = buildRealisticGopuram(km, km.ochreGopuram, km.ochreGopuram, 0.34, 0.22, 4, true);
      gop.position.set(0, 0.07, 0.14); m.add(gop);
      const sanctum = makeWorldBox(0.42, 0.20, 0.34, km.creamGopuram); sanctum.position.set(0, 0.17, -0.14); m.add(sanctum);
      const vimana = makeWorldBox(0.20, 0.14, 0.20, km.goldTrim); vimana.position.set(0, 0.34, -0.16); m.add(vimana);
      const pediment = makeWorldBox(0.24, 0.08, 0.04, km.crimsonCloth); pediment.position.set(0, 0.31, 0.04); m.add(pediment);
      const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.42, 10), km.goldTrim);
      flagPole.position.set(0, 0.28, 0.28); flagPole.castShadow = true; m.add(flagPole);
      addRealisticScrubTree(m, km, -0.38, 0.07, -0.20, 0.78);
      addRealisticScrubTree(m, km, 0.38, 0.07, -0.18, 0.78);
      break;
    }
    case 2: {
      // 03 PUSHPAGIRI ("Second Hampi")
      const hillBase = makeWorldBox(1.00, 0.18, 0.84, km.darkGranite); hillBase.position.y = 0.09; m.add(hillBase);
      for (let st = 0; st < 4; st++) {
        const step = makeWorldBox(0.76 + st * 0.05, 0.045, 0.12, km.sandstone);
        step.position.set(0, 0.16 - st * 0.038, 0.26 + st * 0.065); m.add(step);
      }
      const mainGop = buildRealisticGopuram(km, km.sandstone, km.darkGranite, 0.30, 0.20, 5, false);
      mainGop.position.set(-0.24, 0.18, 0.06); m.add(mainGop);
      [[0.12, -0.06, 0.28, 4], [0.34, 0.08, 0.20, 3], [0.06, -0.24, 0.22, 3]].forEach(([vx, vz, bw, tiers]) => {
        const base = makeWorldBox(bw, 0.16, bw, km.darkGranite); base.position.set(vx, 0.26, vz); m.add(base);
        for (let k = 0; k < tiers; k++) {
          const w = bw * (0.86 - k * 0.18);
          const tier = makeWorldBox(w, 0.065, w, km.sandstone); tier.position.set(vx, 0.37 + k * 0.062, vz); m.add(tier);
        }
        const stupi = new THREE.Mesh(new THREE.SphereGeometry(bw * 0.16, 12, 10), km.sandstone);
        stupi.position.set(vx, 0.37 + tiers * 0.062, vz); m.add(stupi);
      });
      addRealisticScrubTree(m, km, -0.44, 0.18, -0.26, 0.72);
      break;
    }
    case 3: {
      // 04 GANDI VEERANJANEYA (Papagni Gorge + Sculpted Hanuman Monument)
      addCliffWall(m, km, -0.02, -0.34, 1.06, 0.36, 0.92, 4040, 9);
      const court = makeWorldBox(0.96, 0.08, 0.68, km.sandstone); court.position.set(0, 0.04, 0.06); m.add(court);
      const gop = buildRealisticGopuram(km, km.creamGopuram, km.darkGranite, 0.28, 0.19, 5, true);
      gop.position.set(0.24, 0.08, 0.02); m.add(gop);
      const mand = makeWorldBox(0.24, 0.12, 0.20, km.creamGopuram); mand.position.set(-0.04, 0.14, -0.02); m.add(mand);
      const goldShik = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.10, 0.14, 12), km.goldTrim);
      goldShik.position.set(-0.04, 0.27, -0.02); goldShik.castShadow = true; m.add(goldShik);
      // Circular stone pedestal + organic Lathe-sculpted standing Hanuman statue
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.08, 20), km.darkGranite);
      ped.position.set(-0.30, 0.12, 0.18); ped.castShadow = true; m.add(ped);
      const hanumanPts = [
        new THREE.Vector2(0.001, 0), new THREE.Vector2(0.065, 0.02), new THREE.Vector2(0.048, 0.16),
        new THREE.Vector2(0.036, 0.21), new THREE.Vector2(0.068, 0.31), new THREE.Vector2(0.042, 0.37),
        new THREE.Vector2(0.028, 0.40), new THREE.Vector2(0.038, 0.44), new THREE.Vector2(0.024, 0.49),
        new THREE.Vector2(0.001, 0.54)
      ];
      const hFig = new THREE.Mesh(new THREE.LatheGeometry(hanumanPts, 18), km.darkGranite);
      hFig.position.set(-0.30, 0.16, 0.18); hFig.castShadow = true; m.add(hFig);
      // Sculpted shoulder + raised arm holding gadha mace + arched halo tail
      const mace = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.026, 0.25, 10), km.goldTrim);
      mace.position.set(-0.21, 0.34, 0.20); mace.rotation.z = -0.22; m.add(mace);
      const tailArc = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.011, 8, 18, Math.PI * 1.15), km.darkGranite);
      tailArc.position.set(-0.30, 0.44, 0.16); tailArc.rotation.z = -0.2; m.add(tailArc);
      break;
    }
    case 4: {
      // 05 YSR KADAPA ECO-TRAIL (Palakonda Falls & Lankamalleswara)
      addCliffWall(m, km, 0, -0.22, 1.04, 0.42, 0.88, 5050, 10);
      const pool = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.05, 22), km.riverWater);
      pool.position.set(0, 0.03, 0.16); m.add(pool);
      const wfTop = makeWorldBox(0.12, 0.52, 0.04, km.waterfall); wfTop.position.set(-0.04, 0.46, -0.02); wfTop.rotation.x = 0.24; m.add(wfTop);
      const wfBot = makeWorldBox(0.18, 0.26, 0.05, km.waterfall); wfBot.position.set(-0.02, 0.16, 0.08); wfBot.rotation.x = 0.36; m.add(wfBot);
      [[-0.36, 0.10], [-0.42, -0.05], [0.36, 0.14], [0.42, -0.08], [0.22, 0.28], [-0.24, 0.30]].forEach(([tx, tz], k) => {
        addRealisticScrubTree(m, km, tx, 0.02, tz, 0.88 + (k % 2) * 0.18, true);
      });
      const trailMarker = makeWorldBox(0.16, 0.12, 0.12, km.sandstone);
      trailMarker.position.set(0.30, 0.06, 0.32); m.add(trailMarker);
      break;
    }
    case 5: {
      // 06 DEVUNI KADAPA
      const plinth = makeWorldBox(0.92, 0.08, 0.78, km.darkGranite); plinth.position.y = 0.04; m.add(plinth);
      const prakL = makeWorldBox(0.06, 0.16, 0.66, km.darkGranite); prakL.position.set(-0.40, 0.16, 0); m.add(prakL);
      const prakR = makeWorldBox(0.06, 0.16, 0.66, km.darkGranite); prakR.position.set(0.40, 0.16, 0); m.add(prakR);
      const gop = buildRealisticGopuram(km, km.creamGopuram, km.darkGranite, 0.36, 0.24, 5, true);
      gop.position.set(0, 0.08, 0.16); m.add(gop);
      const garbh = makeWorldBox(0.42, 0.18, 0.32, km.creamGopuram); garbh.position.set(0, 0.17, -0.18); m.add(garbh);
      const viman = makeWorldBox(0.18, 0.16, 0.18, km.goldTrim); viman.position.set(0, 0.34, -0.18); m.add(viman);
      const kalash = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 10), km.goldTrim);
      kalash.position.set(0, 0.45, -0.18); m.add(kalash);
      break;
    }
    case 6: {
      // 07 AMEEN PEER DARGAH (1683 CE)
      const base = makeWorldBox(0.96, 0.08, 0.82, km.sandstone); base.position.y = 0.04; m.add(base);
      const court = makeWorldBox(0.88, 0.04, 0.74, km.stucco); court.position.y = 0.10; m.add(court);
      const mainHall = makeWorldBox(0.56, 0.26, 0.46, km.stucco); mainHall.position.set(0, 0.25, -0.04); m.add(mainHall);
      const greenBand = makeWorldBox(0.58, 0.022, 0.48, km.emeraldTrim); greenBand.position.set(0, 0.38, -0.04); m.add(greenBand);
      const terrTrim = makeWorldBox(0.59, 0.020, 0.49, km.roofTile); terrTrim.position.set(0, 0.40, -0.04); m.add(terrTrim);
      [-0.16, 0, 0.16].forEach(ax => {
        const arch = makeWorldBox(0.095, 0.16, 0.03, km.darkGranite);
        arch.position.set(ax, 0.21, 0.19); m.add(arch);
      });
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.08, 20), km.stucco);
      drum.position.set(0, 0.44, -0.04); m.add(drum);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.145, 22, 16), km.stucco);
      dome.scale.set(1.0, 0.92, 1.0); dome.position.set(0, 0.54, -0.04); dome.castShadow = true; m.add(dome);
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.11, 10), km.goldTrim);
      finial.position.set(0, 0.71, -0.04); m.add(finial);
      [[-0.31, 0.20], [0.31, 0.20], [-0.31, -0.28], [0.31, -0.28]].forEach(([mx, mz]) => {
        const min = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, 0.54, 12), km.stucco);
        min.position.set(mx, 0.39, mz); min.castShadow = true; m.add(min);
        [0.42, 0.56].forEach(ry => {
          const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.018, 12), km.stucco);
          bal.position.set(mx, ry, mz); m.add(bal);
        });
        const mCap = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), km.stucco);
        mCap.position.set(mx, 0.67, mz); m.add(mCap);
      });
      addPalmTree(m, km, -0.38, 0.12, 0.30, 0.36);
      addPalmTree(m, km, 0.38, 0.12, 0.30, 0.38);
      break;
    }
    case 7: {
      // 08 SIDDAVATAM FORT (1303 CE Matli Kings)
      const riverSandBand = makeWorldBox(1.10, 0.03, 0.28, km.riverSand); riverSandBand.position.set(0, 0.015, -0.36); m.add(riverSandBand);
      const base = makeWorldBox(0.98, 0.06, 0.78, km.darkGranite); base.position.set(0, 0.03, 0.06); m.add(base);
      const rF = makeWorldBox(0.90, 0.18, 0.07, km.sandstone); rF.position.set(0, 0.15, 0.40); m.add(rF);
      const rB = makeWorldBox(0.90, 0.18, 0.07, km.sandstone); rB.position.set(0, 0.15, -0.26); m.add(rB);
      const rL = makeWorldBox(0.07, 0.18, 0.72, km.sandstone); rL.position.set(-0.42, 0.15, 0.07); m.add(rL);
      const rR = makeWorldBox(0.07, 0.18, 0.72, km.sandstone); rR.position.set(0.42, 0.15, 0.07); m.add(rR);
      for (let mx = -0.36; mx <= 0.36; mx += 0.12) {
        const merlon = makeWorldBox(0.065, 0.045, 0.065, km.sandstone);
        merlon.position.set(mx, 0.26, 0.40); m.add(merlon);
      }
      [[-0.43, 0.41], [0.43, 0.41], [-0.43, -0.27], [0.43, -0.27]].forEach(([bx, bz]) => {
        const bast = makeWorldBox(0.14, 0.22, 0.14, km.sandstone); bast.position.set(bx, 0.17, bz); m.add(bast);
      });
      const gateTower = buildRealisticGopuram(km, km.sandstone, km.darkGranite, 0.24, 0.18, 3, false);
      gateTower.position.set(0, 0.06, 0.40); m.add(gateTower);
      const innerHall = makeWorldBox(0.32, 0.14, 0.22, km.sandstone); innerHall.position.set(0, 0.13, 0.04); m.add(innerHall);
      addRealisticScrubTree(m, km, -0.26, 0.06, -0.05, 0.76);
      addRealisticScrubTree(m, km, 0.26, 0.06, 0.08, 0.72);
      break;
    }
    case 8: {
      // 09 VONTIMITTA KODANDARAMA TEMPLE
      const base = makeWorldBox(0.98, 0.06, 0.84, km.darkGranite); base.position.y = 0.03; m.add(base);
      const prakL = makeWorldBox(0.055, 0.16, 0.74, km.terrStone); prakL.position.set(-0.42, 0.14, 0); m.add(prakL);
      const prakR = makeWorldBox(0.055, 0.16, 0.74, km.terrStone); prakR.position.set(0.42, 0.14, 0); m.add(prakR);
      const prakB = makeWorldBox(0.88, 0.16, 0.055, km.terrStone); prakB.position.set(0, 0.14, -0.35); m.add(prakB);
      const gop = buildRealisticGopuram(km, km.terrStone, km.darkGranite, 0.40, 0.24, 5, true);
      gop.position.set(0, 0.06, 0.20); m.add(gop);
      const mand = makeWorldBox(0.34, 0.18, 0.36, km.sandstone); mand.position.set(0, 0.15, -0.08); m.add(mand);
      const eave = makeWorldBox(0.42, 0.03, 0.42, km.terrStone); eave.position.set(0, 0.25, -0.08); m.add(eave);
      const innerVim = buildRealisticGopuram(km, km.terrStone, km.sandstone, 0.22, 0.22, 3, true);
      innerVim.position.set(0, 0.06, -0.22); m.add(innerVim);
      break;
    }
    case 9: {
      // 10 MADHAVARAM HANDLOOM VILLAGE
      const lane = makeWorldBox(0.94, 0.04, 0.82, km.plateau); lane.position.y = 0.02; m.add(lane);
      [[-0.24, -0.18], [0.24, -0.16]].forEach(([hx, hz]) => {
        const wall = makeWorldBox(0.34, 0.16, 0.26, km.stucco); wall.position.set(hx, 0.12, hz); m.add(wall);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.12, 4), km.roofTile);
        roof.rotation.y = Math.PI / 4; roof.position.set(hx, 0.26, hz); roof.castShadow = true; m.add(roof);
      });
      const loomMats = [km.crimsonCloth, km.indigoCloth, km.ochreCloth];
      [[-0.26, 0.18, 0], [0.02, 0.22, 1], [0.28, 0.16, 2]].forEach(([lx, lz, ci]) => {
        const postL = makeWorldBox(0.02, 0.22, 0.02, km.redSandersBark); postL.position.set(lx - 0.10, 0.15, lz); m.add(postL);
        const postR = makeWorldBox(0.02, 0.22, 0.02, km.redSandersBark); postR.position.set(lx + 0.10, 0.15, lz); m.add(postR);
        const bar = makeWorldBox(0.24, 0.018, 0.018, km.redSandersBark); bar.position.set(lx, 0.25, lz); m.add(bar);
        const cloth = makeWorldBox(0.18, 0.14, 0.012, loomMats[ci]); cloth.position.set(lx, 0.17, lz); m.add(cloth);
        const zari = makeWorldBox(0.18, 0.022, 0.014, km.goldTrim); zari.position.set(lx, 0.11, lz); m.add(zari);
      });
      addRealisticScrubTree(m, km, -0.42, 0.04, 0.24, 0.72);
      break;
    }
    case 10: {
      // 11 NANDALUR SOUMYANATHA TEMPLE (11th-c. Chola)
      const lawn = makeWorldBox(0.98, 0.05, 0.84, km.plateau); lawn.position.y = 0.025; m.add(lawn);
      const prakFront = makeWorldBox(0.88, 0.16, 0.06, km.terrStone); prakFront.position.set(0, 0.13, 0.18); m.add(prakFront);
      const prakL = makeWorldBox(0.06, 0.16, 0.56, km.terrStone); prakL.position.set(-0.41, 0.13, -0.10); m.add(prakL);
      const prakR = makeWorldBox(0.06, 0.16, 0.56, km.terrStone); prakR.position.set(0.41, 0.13, -0.10); m.add(prakR);
      const gop = buildRealisticGopuram(km, km.sandstone, km.terrStone, 0.30, 0.20, 5, false);
      gop.position.set(0, 0.05, 0.18); m.add(gop);
      const dhwaja = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.015, 0.52, 10), km.darkGranite);
      dhwaja.position.set(0.20, 0.31, 0.28); dhwaja.castShadow = true; m.add(dhwaja);
      const mRoof = makeWorldBox(0.56, 0.04, 0.36, km.sandstone); mRoof.position.set(0, 0.24, -0.14); m.add(mRoof);
      for (let px = -0.22; px <= 0.22; px += 0.11) {
        for (let pz = -0.28; pz <= 0.00; pz += 0.095) {
          const pil = makeWorldBox(0.022, 0.17, 0.022, km.sandstone); pil.position.set(px, 0.135, pz); m.add(pil);
        }
      }
      break;
    }
    case 11: {
      // 12 TALLAPAKA (Lathe-Sculpted 108-ft Warm-Bronze Statue of Annamacharya + Draped Dhoti + Tambura + Conical Headgear)
      const plaza = makeWorldBox(1.02, 0.07, 0.90, km.darkGranite); plaza.position.y = 0.035; m.add(plaza);
      const hall = makeWorldBox(0.58, 0.16, 0.26, km.stucco); hall.position.set(0, 0.15, -0.27); m.add(hall);
      const hallDome = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), km.creamGopuram);
      hallDome.position.set(0, 0.23, -0.27); m.add(hallDome);
      const ped1 = makeWorldBox(0.34, 0.10, 0.30, km.terrStone); ped1.position.set(0, 0.12, 0.10); m.add(ped1);
      const ped2 = makeWorldBox(0.24, 0.08, 0.22, km.darkGranite); ped2.position.set(0, 0.21, 0.10); m.add(ped2);
      // Smooth Sculpted Lathe Statue Silhouette (flowing pleated dhoti -> tapered waist -> broad chest/angavastram -> neck -> head -> traditional Annamacharya turban cone)
      const statuePts = [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(0.096, 0.01),
        new THREE.Vector2(0.088, 0.12),
        new THREE.Vector2(0.072, 0.28),
        new THREE.Vector2(0.056, 0.34),
        new THREE.Vector2(0.076, 0.46),
        new THREE.Vector2(0.080, 0.53),
        new THREE.Vector2(0.032, 0.56),
        new THREE.Vector2(0.044, 0.61),
        new THREE.Vector2(0.042, 0.66),
        new THREE.Vector2(0.036, 0.71),
        new THREE.Vector2(0.018, 0.76),
        new THREE.Vector2(0.001, 0.78),
      ];
      const statueMesh = new THREE.Mesh(new THREE.LatheGeometry(statuePts, 24), km.bronze);
      statueMesh.position.set(0, 0.25, 0.10); statueMesh.castShadow = true; m.add(statueMesh);
      // Sculpted draped angavastram sash + Tambura cradled across shoulder + open right blessing hand
      const sash = new THREE.Mesh(new THREE.TorusGeometry(0.076, 0.014, 10, 20), km.goldTrim);
      sash.position.set(0, 0.70, 0.10); sash.rotation.set(0.42, 0.2, 0.65); m.add(sash);
      const lArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.14, 6, 10), km.bronze);
      lArm.position.set(-0.088, 0.70, 0.14); lArm.rotation.z = 0.42; lArm.rotation.x = -0.35; m.add(lArm);
      const rArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.13, 6, 10), km.bronze);
      rArm.position.set(0.082, 0.69, 0.13); rArm.rotation.z = -0.30; m.add(rArm);
      const tamburaBody = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 12), km.goldTrim);
      tamburaBody.position.set(0.095, 0.61, 0.14); m.add(tamburaBody);
      const tamburaNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.012, 0.34, 10), km.goldTrim);
      tamburaNeck.position.set(0.082, 0.79, 0.11); tamburaNeck.rotation.z = 0.15; m.add(tamburaNeck);
      [[-0.38, 0.24], [0.38, 0.24], [-0.38, -0.04], [0.38, -0.04]].forEach(([px, pz]) => {
        addPalmTree(m, km, px, 0.07, pz, 0.36);
      });
      break;
    }
  }
}
