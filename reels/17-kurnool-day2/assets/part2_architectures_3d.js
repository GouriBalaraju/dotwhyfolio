// Realistic 3D Architectural, Geological & Highway Builder for Nandyal District Part 2
// Matches Arundhati Kota (arundhati_3d.js) + Belum Caves (belum_3d.js) PBR CanvasTexture craftsmanship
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

export function makeWorldBox(w, h, d, mat, uvScale = 0.85) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  const norm = geo.attributes.normal;
  const pos = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) {
    const nx = Math.abs(norm.getX(i)), ny = Math.abs(norm.getY(i));
    const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    if (nx > 0.5) uv.setXY(i, pz * uvScale, py * uvScale);
    else if (ny > 0.5) uv.setXY(i, px * uvScale, pz * uvScale);
    else uv.setXY(i, px * uvScale, py * uvScale);
  }
  uv.needsUpdate = true;
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

export function buildPart2Materials() {
  const rng = mulberry(25082026);

  // 1. Weathered Deccan Temple Granite (Chiseled ashlar blocks + bump)
  const granDiff = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#534E46'; ctx.fillRect(0, 0, w, h);
    const rows = 14, rh = h / rows, cols = 7, cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off, y = r * rh;
        const l = 38 + Math.floor(rng() * 14);
        ctx.fillStyle = `hsl(32, 10%, ${l}%)`;
        ctx.fillRect(x + 1.5, y + 1.5, cw - 3, rh - 3);
        for (let k = 0; k < 10; k++) {
          ctx.fillStyle = rng() > 0.5 ? 'rgba(255,245,230,0.06)' : 'rgba(20,18,15,0.12)';
          ctx.fillRect(x + 3 + rng() * (cw - 8), y + 3 + rng() * (rh - 8), 3, 2);
        }
      }
    }
  }, [1, 1]);

  // 2. Ornate Dravidian Gopuram Cream-Sandstone Stucco (fluted moldings + kudu niches)
  const gopDiff = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#EFE0C1'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? 'rgba(180,145,95,0.22)' : 'rgba(255,250,238,0.22)';
      ctx.fillRect(0, y, w, 12);
    }
    for (let x = 16; x < w; x += 48) {
      for (let y = 12; y < h; y += 64) {
        ctx.fillStyle = 'rgba(130,92,48,0.28)';
        ctx.fillRect(x, y, 22, 34);
        ctx.fillStyle = 'rgba(255,242,210,0.35)';
        ctx.fillRect(x + 4, y + 4, 14, 24);
      }
    }
  }, [1, 1]);

  // 3. Stratified Erramala Red Sandstone / Laterite Rock (for Yaganti cliffs)
  const erraDiff = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#9D5333'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) {
      const shade = rng() > 0.5 ? 'rgba(198,118,74,0.35)' : 'rgba(92,42,22,0.38)';
      ctx.fillStyle = shade;
      ctx.fillRect(0, y, w, 4 + rng() * 6);
    }
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(235,180,130,0.12)' : 'rgba(55,24,14,0.16)';
      ctx.fillRect(rng() * w, rng() * h, 4, 2);
    }
  }, [1, 1]);

  // 4. Narji Black Cuddapah Limestone + Veins (from belum_3d.js!)
  const narjiDiff = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#1D2228'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(54,62,70,0.42)' : 'rgba(14,17,21,0.46)';
      ctx.fillRect(0, y, w, 3 + rng() * 4);
    }
    ctx.strokeStyle = 'rgba(205,212,218,0.18)'; ctx.lineWidth = 1.2;
    for (let k = 0; k < 22; k++) {
      ctx.beginPath();
      let sx = rng() * w, sy = rng() * h; ctx.moveTo(sx, sy);
      for (let s = 0; s < 5; s++) { sx += 18 + rng() * 28; sy += (rng() - 0.5) * 14; ctx.lineTo(sx, sy); }
      ctx.stroke();
    }
  }, [2, 2]);

  // 5. Damp Mineral Stalactite / Calcite Speleothem (from belum_3d.js!)
  const calciteDiff = makeCanvasTex(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#5A4D3E'); g.addColorStop(0.5, '#C7B293'); g.addColorStop(1, '#786855');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(245,228,195,0.22)' : 'rgba(30,24,18,0.18)';
      ctx.fillRect(rng() * w, 0, 2 + rng() * 3, h);
    }
  }, [1, 1]);

  // 6. Rayalaseema Natural Earth + Grassland Terrain Texture
  const earthDiff = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#C7AE83'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 5500; i++) {
      ctx.fillStyle = rng() > 0.55 ? 'rgba(138,108,68,0.18)' : 'rgba(232,214,178,0.18)';
      ctx.fillRect(rng() * w, rng() * h, 3 + rng() * 5, 3 + rng() * 4);
    }
  }, [6, 6]);

  // 7. Paved Asphalt Two-Lane Highway Texture
  const roadDiff = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#2B2F36'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) {
      const v = 35 + Math.floor(rng() * 32);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ctx.fillRect(rng() * w, rng() * h, 2, 2);
    }
    // Crisp white shoulder lines & center dashed line along U!
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(0, 14, w, 8);
    ctx.fillRect(0, h - 22, w, 8);
    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(16, h / 2 - 5, 110, 10);
    ctx.fillRect(148, h / 2 - 5, 92, 10);
  }, [28, 1]);

  // 8. Shimmering Spring Water Pushkarini Texture
  const waterDiff = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0B6E7D'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(155,245,255,0.26)' : 'rgba(30,175,205,0.20)';
      ctx.fillRect(rng() * w, rng() * h, 14 + rng() * 32, 2.5);
    }
  }, [2, 2]);

  return {
    granite: new THREE.MeshStandardMaterial({ map: granDiff, bumpMap: granDiff, bumpScale: 0.04, roughness: 0.88, metalness: 0.04 }),
    gopuram: new THREE.MeshStandardMaterial({ map: gopDiff, bumpMap: gopDiff, bumpScale: 0.03, roughness: 0.76, metalness: 0.05 }),
    erramala: new THREE.MeshStandardMaterial({ map: erraDiff, bumpMap: erraDiff, bumpScale: 0.06, roughness: 0.90 }),
    narji: new THREE.MeshStandardMaterial({ map: narjiDiff, bumpMap: narjiDiff, bumpScale: 0.05, roughness: 0.86 }),
    calcite: new THREE.MeshStandardMaterial({ map: calciteDiff, bumpMap: calciteDiff, bumpScale: 0.04, roughness: 0.58, metalness: 0.06 }),
    earth: new THREE.MeshStandardMaterial({ map: earthDiff, bumpMap: earthDiff, bumpScale: 0.04, roughness: 0.94 }),
    road: new THREE.MeshStandardMaterial({ map: roadDiff, roughness: 0.84 }),
    water: new THREE.MeshStandardMaterial({ map: waterDiff, roughness: 0.14, metalness: 0.25, emissive: 0x0E7490, emissiveIntensity: 0.25, transparent: true, opacity: 0.90 }),
    savannah: new THREE.MeshStandardMaterial({ color: 0xCEAF5C, roughness: 0.92 }),
    forestLight: new THREE.MeshStandardMaterial({ color: 0x568743, roughness: 0.86, flatShading: true }),
    forestDark: new THREE.MeshStandardMaterial({ color: 0x264D28, roughness: 0.88, flatShading: true }),
    terracotta: new THREE.MeshStandardMaterial({ color: 0xBA4E2A, roughness: 0.74 }),
    crimson: new THREE.MeshStandardMaterial({ color: 0xA31D1D, roughness: 0.68 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.24, metalness: 0.88, emissive: 0x92400E, emissiveIntensity: 0.24 }),
    blackStone: new THREE.MeshStandardMaterial({ color: 0x1E1D1C, roughness: 0.48, metalness: 0.22 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x6B4423, roughness: 0.88 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.36, metalness: 0.80 }),
    mango: new THREE.MeshStandardMaterial({ color: 0xFBBF24, roughness: 0.36, emissive: 0xD97706, emissiveIntensity: 0.18 }),
  };
}

// Helper: Sculpted Nandi Bull Idol on Pedestal
export function buildNandiStatue(mats, scale = 1.0) {
  const g = new THREE.Group();
  const ped = makeWorldBox(0.16 * scale, 0.05 * scale, 0.12 * scale, mats.granite);
  ped.position.y = 0.025 * scale; g.add(ped);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.12 * scale, 0.075 * scale, 0.07 * scale), mats.blackStone);
  body.position.set(0, 0.088 * scale, 0); body.castShadow = true; g.add(body);
  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.032 * scale, 8, 8), mats.blackStone);
  hump.position.set(-0.025 * scale, 0.13 * scale, 0); g.add(hump);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.05 * scale, 0.05 * scale, 0.045 * scale), mats.blackStone);
  head.position.set(-0.065 * scale, 0.12 * scale, 0); g.add(head);
  [-0.015, 0.015].forEach(hz => {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.008 * scale, 0.035 * scale, 6), mats.gold);
    horn.position.set(-0.065 * scale, 0.155 * scale, hz * scale); g.add(horn);
  });
  return g;
}

// Helper: Ornate Multi-Tier Dravidian Gopuram with Kudu Ridges, Barrel Shala & Gold Kalasams
export function buildDravidianGopuram(mats, w = 0.38, d = 0.24, tiers = 5, accentMat = null) {
  const g = new THREE.Group();
  const trim = accentMat || mats.terracotta;
  const base = makeWorldBox(w, 0.26, d, mats.granite);
  base.position.y = 0.13; g.add(base);
  // Dark sanctuary archway cutout on front/back
  const gate = new THREE.Mesh(new THREE.BoxGeometry(w * 0.36, 0.18, d + 0.02), mats.blackStone);
  gate.position.y = 0.10; g.add(gate);

  let cy = 0.26;
  for (let i = 0; i < tiers; i++) {
    const tw = w * (0.88 - i * 0.11);
    const td = d * (0.88 - i * 0.11);
    const th = 0.105;
    const tBox = makeWorldBox(tw, th, td, i % 2 === 0 ? mats.gopuram : trim);
    tBox.position.y = cy + th / 2; g.add(tBox);
    // Projecting cornice molding ledge
    const ledge = makeWorldBox(tw + 0.03, 0.022, td + 0.03, mats.gopuram);
    ledge.position.y = cy + th; g.add(ledge);
    cy += th + 0.012;
  }
  // Barrel-vault Shala roof + 5 Golden Kalasams
  const sw = w * 0.38, sd = d * 0.36;
  const shalaGeo = new THREE.CylinderGeometry(sd * 0.6, sd * 0.6, sw, 12);
  shalaGeo.rotateZ(Math.PI / 2);
  const shala = new THREE.Mesh(shalaGeo, mats.gopuram);
  shala.position.y = cy + sd * 0.45; shala.castShadow = true; g.add(shala);
  for (let k = -2; k <= 2; k++) {
    const kal = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.075, 8), mats.gold);
    kal.position.set(k * (sw * 0.20), cy + sd * 1.05, 0); g.add(kal);
  }
  return g;
}

// Helper: Detailed 3D Touring SUV traveling along the real asphalt highway
export function buildTouringSUV(mats) {
  const car = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xEA580C, roughness: 0.32, metalness: 0.35 });
  const cabinMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.18, metalness: 0.55 });
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.10, 0.19), bodyMat);
  chassis.position.y = 0.085; chassis.castShadow = true; car.add(chassis);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.085, 0.17), cabinMat);
  cabin.position.set(-0.02, 0.17, 0); cabin.castShadow = true; car.add(cabin);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.018, 0.16), new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.4 }));
  roof.position.set(-0.02, 0.215, 0); car.add(roof);
  [[-0.12, -0.095], [-0.12, 0.095], [0.12, -0.095], [0.12, 0.095]].forEach(w => {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.036, 14), mats.blackStone);
    tire.rotation.x = Math.PI / 2; tire.position.set(w[0], 0.045, w[1]); car.add(tire);
  });
  // Glowing headlights
  [-0.06, 0.06].forEach(hz => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.025, 0.035), new THREE.MeshStandardMaterial({ color: 0xFEF08A, emissive: 0xFDE047, emissiveIntensity: 1.2 }));
    hl.position.set(0.19, 0.09, hz); car.add(hl);
  });
  return car;
}
