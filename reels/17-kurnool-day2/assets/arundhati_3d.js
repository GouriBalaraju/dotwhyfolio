// Lemo-Opuscar 3D Architectural + Topographic Module for Arundhati Kota (Pathapadu, Banaganapalle, Est. 1908)
// Built procedurally in Three.js from exact visual reference (twin diverging front staircases, 3-faceted projecting bay,
// 9 upper arches with pierced balustrades, stepped vertical-slotted center gable + twin arch + capstone, and guldasta turrets).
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
 * Generates seamless dressed Banganapalle ashlar limestone diffuse, bump, and roughness textures,
 * plus Pathapadu rocky laterite terrain textures.
 */
export function buildStoneMaterials() {
  const size = 1024;
  const rng = mulberry(1908);

  const cDiff = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  cDiff.width = cBump.width = size;
  cDiff.height = cBump.height = size;
  const ctxD = cDiff.getContext('2d');
  const ctxB = cBump.getContext('2d');

  // Mortar base
  ctxD.fillStyle = '#8F826E';
  ctxD.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#2E2E2E';
  ctxB.fillRect(0, 0, size, size);

  const rows = 20;
  const rowH = size / rows;
  const cols = 10;
  const colW = size / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const jitterW = (rng() - 0.5) * 10;
      const x = c * colW + offset + jitterW;
      const y = r * rowH;
      const w = colW - 3.2;
      const h = rowH - 3.0;

      // Subtle warm limestone block tone variation matching photo (#CFC4AE..#DFD4BE)
      const baseL = 75 + (rng() - 0.5) * 9;
      const warmH = 38 + (rng() - 0.5) * 6;
      const sat = 19 + (rng() - 0.5) * 8;
      ctxD.fillStyle = `hsl(${warmH}, ${sat}%, ${baseL}%)`;
      ctxD.fillRect(x + 1.5, y + 1.5, w, h);

      // Subtle weathering edge + grain inside each ashlar stone
      const bumpVal = 190 + Math.floor((rng() - 0.5) * 44);
      ctxB.fillStyle = `rgb(${bumpVal},${bumpVal},${bumpVal})`;
      ctxB.fillRect(x + 2, y + 2, w - 1, h - 1);

      // Fine chisel speckles
      for (let s = 0; s < 14; s++) {
        const sx = x + 4 + rng() * Math.max(4, w - 8);
        const sy = y + 4 + rng() * Math.max(4, h - 8);
        const sw = 2 + rng() * 6;
        const sh = 1.5 + rng() * 2.5;
        ctxD.fillStyle = rng() > 0.5 ? 'rgba(90,78,60,0.09)' : 'rgba(255,248,234,0.11)';
        ctxD.fillRect(sx, sy, sw, sh);
        ctxB.fillStyle = rng() > 0.5 ? 'rgba(130,130,130,0.3)' : 'rgba(235,235,235,0.25)';
        ctxB.fillRect(sx, sy, sw, sh);
      }
    }
  }

  const diffTex = new THREE.CanvasTexture(cDiff);
  diffTex.colorSpace = THREE.SRGBColorSpace;
  diffTex.wrapS = diffTex.wrapT = THREE.RepeatWrapping;
  diffTex.repeat.set(0.28, 0.28);

  const bumpTex = new THREE.CanvasTexture(cBump);
  bumpTex.wrapS = bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(0.28, 0.28);

  const stoneMat = new THREE.MeshStandardMaterial({
    map: diffTex,
    bumpMap: bumpTex,
    bumpScale: 0.045,
    roughness: 0.86,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  // Slightly lighter dressed stone trim for pilasters, balusters, cornices, finials, voussoirs
  const trimDiff = new THREE.CanvasTexture(cDiff);
  trimDiff.colorSpace = THREE.SRGBColorSpace;
  trimDiff.wrapS = trimDiff.wrapT = THREE.RepeatWrapping;
  trimDiff.repeat.set(0.18, 0.18);

  const trimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#EFE7D8'),
    map: trimDiff,
    bumpMap: bumpTex,
    bumpScale: 0.025,
    roughness: 0.78,
    metalness: 0.03,
    side: THREE.DoubleSide,
  });

  // Plinth / weathered darker sandstone at stairs & base foundation
  const plinthMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#D1C4AC'),
    map: diffTex,
    bumpMap: bumpTex,
    bumpScale: 0.055,
    roughness: 0.90,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  // Deep shaded interior hall / dark vaulted wall & steps tread
  const darkVoidMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#27231E'),
    roughness: 0.95,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#3F362C'),
    roughness: 0.92,
    side: THREE.DoubleSide,
  });

  // Reddish-ochre Rayalaseema soil + rocky hillock strata canvas texture
  const cSoil = document.createElement('canvas');
  cSoil.width = cSoil.height = 512;
  const ctxS = cSoil.getContext('2d');
  ctxS.fillStyle = '#A8825D';
  ctxS.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4200; i++) {
    const px = rng() * 512;
    const py = rng() * 512;
    const r = 1 + rng() * 6;
    const pick = rng();
    ctxS.fillStyle =
      pick < 0.35
        ? 'rgba(138,94,58,0.22)'
        : pick < 0.70
        ? 'rgba(196,169,128,0.20)'
        : 'rgba(104,116,74,0.16)';
    ctxS.beginPath();
    ctxS.arc(px, py, r, 0, Math.PI * 2);
    ctxS.fill();
  }
  const soilTex = new THREE.CanvasTexture(cSoil);
  soilTex.colorSpace = THREE.SRGBColorSpace;
  soilTex.wrapS = soilTex.wrapT = THREE.RepeatWrapping;
  soilTex.repeat.set(8, 8);

  const terrainMat = new THREE.MeshStandardMaterial({
    map: soilTex,
    bumpMap: bumpTex,
    bumpScale: 0.08,
    roughness: 0.96,
    metalness: 0.0,
    vertexColors: true,
  });

  const rockMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#B5A48B'),
    map: diffTex,
    bumpMap: bumpTex,
    bumpScale: 0.08,
    roughness: 0.94,
    flatShading: true,
  });

  return { stoneMat, trimMat, plinthMat, darkVoidMat, darkTrimMat, terrainMat, rockMat };
}

/**
 * Normalizes BoxGeometry UVs to world units so mortar block scale matches ExtrudeGeometry walls uniformly.
 */
function makeStoneBox(w, h, d, mat, uvScale = 1.0) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  const norm = geo.attributes.normal;
  const pos = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) {
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    if (nx > 0.5) {
      uv.setXY(i, pz * uvScale, py * uvScale);
    } else if (ny > 0.5) {
      uv.setXY(i, px * uvScale, pz * uvScale);
    } else {
      uv.setXY(i, px * uvScale, py * uvScale);
    }
  }
  uv.needsUpdate = true;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function makeExtrude(shape, depth, mat, bevel = 0.0) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 24,
  });
  // Shift along Z so depth extends backwards from +0 to -depth or centered nicely
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/**
 * Builds a single vase-shaped Deccani sandstone baluster geometry (reused across all railings & galleries).
 */
function createBalusterGeo(h = 0.72, rScale = 1.0) {
  const pts = [
    new THREE.Vector2(0.082 * rScale, 0.0),
    new THREE.Vector2(0.082 * rScale, 0.08 * h),
    new THREE.Vector2(0.052 * rScale, 0.14 * h),
    new THREE.Vector2(0.095 * rScale, 0.34 * h),
    new THREE.Vector2(0.092 * rScale, 0.48 * h),
    new THREE.Vector2(0.044 * rScale, 0.72 * h),
    new THREE.Vector2(0.056 * rScale, 0.84 * h),
    new THREE.Vector2(0.082 * rScale, 0.90 * h),
    new THREE.Vector2(0.082 * rScale, h),
  ];
  return new THREE.LatheGeometry(pts, 10);
}

/**
 * Builds a horizontal railing segment (bottom curb + evenly spaced vase balusters + coping cap rail).
 */
function buildBalustradeRun(length, height, mats, balGeo, endPillars = false) {
  const g = new THREE.Group();
  const baseH = 0.12;
  const capH = 0.13;
  const balH = height - baseH - capH;

  const base = makeStoneBox(length, baseH, 0.24, mats.trimMat);
  base.position.y = baseH * 0.5;
  g.add(base);

  const cap = makeStoneBox(length + 0.06, capH, 0.30, mats.trimMat);
  cap.position.y = height - capH * 0.5;
  g.add(cap);

  const usable = Math.max(0.2, length - (endPillars ? 0.46 : 0.16));
  const count = Math.max(2, Math.round(usable / 0.34));
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : (i / (count - 1) - 0.5);
    const b = new THREE.Mesh(balGeo, mats.trimMat);
    b.scale.set(1, balH / 0.72, 1);
    b.position.set(t * usable, baseH, 0);
    b.castShadow = true;
    b.receiveShadow = true;
    g.add(b);
  }

  if (endPillars) {
    for (const s of [-1, 1]) {
      const p = makeStoneBox(0.28, height + 0.14, 0.32, mats.stoneMat);
      p.position.set(s * (length * 0.5 - 0.14), (height + 0.14) * 0.5, 0);
      g.add(p);
    }
  }
  return g;
}

/**
 * Builds a pierced roof parapet run with slotted vertical masonry openings (signature skyline detail).
 */
function buildPiercedParapet(length, height, depth, mats, withMidFinial = false) {
  const g = new THREE.Group();
  const baseH = 0.20;
  const topH = 0.17;
  const midH = height - baseH - topH;

  const bottom = makeStoneBox(length, baseH, depth, mats.stoneMat);
  bottom.position.y = baseH * 0.5;
  g.add(bottom);

  const top = makeStoneBox(length + 0.04, topH, depth + 0.06, mats.trimMat);
  top.position.y = height - topH * 0.5;
  g.add(top);

  const segCount = Math.max(2, Math.round(length / 0.46));
  const step = length / segCount;
  for (let i = 0; i <= segCount; i++) {
    const x = -length * 0.5 + i * step;
    const isMid = withMidFinial && i === Math.floor(segCount / 2);
    const pierW = isMid ? 0.32 : 0.20;
    const pier = makeStoneBox(pierW, midH + 0.02, depth * 0.92, mats.stoneMat);
    pier.position.set(x, baseH + midH * 0.5, 0);
    g.add(pier);

    // Small sculpted hourglass diamond web between piers (seen clearly in photo parapet!)
    if (i < segCount) {
      const knob = makeStoneBox(0.14, midH * 0.38, depth * 0.72, mats.trimMat);
      knob.position.set(x + step * 0.5, baseH + midH * 0.5, 0);
      knob.rotation.z = Math.PI * 0.25;
      g.add(knob);
    }

    if (isMid) {
      const capBase = makeStoneBox(0.38, 0.22, depth + 0.10, mats.trimMat);
      capBase.position.set(x, height + 0.11, 0);
      g.add(capBase);
      const obelisk = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 4), mats.trimMat);
      obelisk.rotation.y = Math.PI * 0.25;
      obelisk.position.set(x, height + 0.42, 0);
      obelisk.castShadow = true;
      g.add(obelisk);
    }
  }
  return g;
}

/**
 * Builds an upper facade bay with a crisp rounded arch, raised radial voussoir architrave,
 * and integrated stone baluster gallery rail at the bottom.
 */
function buildUpperArchBay(width, height, archW, archSpringY, thickness, mats, balGeo, addRail = true) {
  const g = new THREE.Group();
  const archR = archW * 0.5;

  const shape = new THREE.Shape();
  shape.moveTo(-width * 0.5, 0);
  shape.lineTo(width * 0.5, 0);
  shape.lineTo(width * 0.5, height);
  shape.lineTo(-width * 0.5, height);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-archR, 0.06);
  hole.lineTo(-archR, archSpringY);
  hole.absarc(0, archSpringY, archR, Math.PI, 0, true);
  hole.lineTo(archR, 0.06);
  hole.closePath();
  shape.holes.push(hole);

  const wall = makeExtrude(shape, thickness, mats.stoneMat);
  wall.position.z = -thickness;
  g.add(wall);

  // Sculpted outer semicircular voussoir architrave band around the arch opening
  const voussoirShape = new THREE.Shape();
  const rOut = archR + 0.22;
  voussoirShape.absarc(0, archSpringY, rOut, 0, Math.PI, false);
  voussoirShape.absarc(0, archSpringY, archR - 0.01, Math.PI, 0, true);
  voussoirShape.closePath();
  const archBand = makeExtrude(voussoirShape, thickness + 0.08, mats.trimMat);
  archBand.position.z = -thickness - 0.02;
  g.add(archBand);

  // Keystone cap at apex
  const keystone = makeStoneBox(0.24, 0.30, thickness + 0.14, mats.trimMat);
  keystone.position.set(0, archSpringY + rOut - 0.04, -thickness * 0.5);
  g.add(keystone);

  // Impost blocks at arch spring height
  for (const s of [-1, 1]) {
    const imp = makeStoneBox(0.28, 0.14, thickness + 0.14, mats.trimMat);
    imp.position.set(s * (archR + 0.08), archSpringY, -thickness * 0.5);
    g.add(imp);
  }

  if (addRail) {
    const rail = buildBalustradeRun(archW - 0.04, 0.78, mats, balGeo, false);
    rail.position.set(0, 0.04, -thickness * 0.5);
    g.add(rail);
  }

  return g;
}

/**
 * Builds a ground-floor wall panel containing either an arched opening/niche or a rectangular doorway.
 */
function buildGroundBay(width, height, mode, mats, thickness = 0.52) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-width * 0.5, 0);
  shape.lineTo(width * 0.5, 0);
  shape.lineTo(width * 0.5, height);
  shape.lineTo(-width * 0.5, height);
  shape.closePath();

  if (mode === 'window-arch') {
    const hw = 0.44;
    const sill = 1.15;
    const springY = 2.02;
    const hole = new THREE.Path();
    hole.moveTo(-hw, sill);
    hole.lineTo(-hw, springY);
    hole.absarc(0, springY, hw, Math.PI, 0, true);
    hole.lineTo(hw, sill);
    hole.closePath();
    shape.holes.push(hole);

    // Voussoir surround
    const vs = new THREE.Shape();
    vs.absarc(0, springY, hw + 0.15, 0, Math.PI, false);
    vs.absarc(0, springY, hw, Math.PI, 0, true);
    const band = makeExtrude(vs, thickness + 0.06, mats.trimMat);
    band.position.z = -thickness - 0.01;
    g.add(band);

    const sillBox = makeStoneBox(hw * 2 + 0.34, 0.14, thickness + 0.12, mats.trimMat);
    sillBox.position.set(0, sill - 0.05, -thickness * 0.5);
    g.add(sillBox);

    // Recessed window shutter void + mullion
    const voidBack = makeStoneBox(hw * 2 + 0.08, 1.45, 0.14, mats.darkVoidMat);
    voidBack.position.set(0, sill + 0.70, -thickness - 0.04);
    g.add(voidBack);
    const mullion = makeStoneBox(0.07, 1.30, 0.08, mats.darkTrimMat);
    mullion.position.set(0, sill + 0.65, -thickness * 0.65);
    g.add(mullion);
  } else if (mode === 'door-rect') {
    const hw = 0.72;
    const topY = 2.38;
    const hole = new THREE.Path();
    hole.moveTo(-hw, 0.04);
    hole.lineTo(-hw, topY);
    hole.lineTo(hw, topY);
    hole.lineTo(hw, 0.04);
    hole.closePath();
    shape.holes.push(hole);

    const lintel = makeStoneBox(hw * 2 + 0.34, 0.24, thickness + 0.10, mats.trimMat);
    lintel.position.set(0, topY + 0.12, -thickness * 0.5);
    g.add(lintel);

    const voidBack = makeStoneBox(hw * 2 + 0.10, topY, 0.18, mats.darkVoidMat);
    voidBack.position.set(0, topY * 0.5, -thickness - 0.06);
    g.add(voidBack);
  } else if (mode === 'portal-arch') {
    const hw = 0.92;
    const springY = 1.75;
    const hole = new THREE.Path();
    hole.moveTo(-hw, 0.0);
    hole.lineTo(-hw, springY);
    hole.absarc(0, springY, hw, Math.PI, 0, true);
    hole.lineTo(hw, 0.0);
    hole.closePath();
    shape.holes.push(hole);

    const vs = new THREE.Shape();
    vs.absarc(0, springY, hw + 0.26, 0, Math.PI, false);
    vs.absarc(0, springY, hw - 0.01, Math.PI, 0, true);
    const band = makeExtrude(vs, thickness + 0.10, mats.trimMat);
    band.position.z = -thickness - 0.02;
    g.add(band);

    const keystone = makeStoneBox(0.24, 0.34, thickness + 0.16, mats.trimMat);
    keystone.position.set(0, springY + hw + 0.14, -thickness * 0.5);
    g.add(keystone);

    const voidBack = makeStoneBox(hw * 2 + 0.2, 2.75, 0.16, mats.darkVoidMat);
    voidBack.position.set(0, 1.38, -thickness * 0.45);
    g.add(voidBack);
  }

  const wall = makeExtrude(shape, thickness, mats.stoneMat);
  wall.position.z = -thickness;
  g.add(wall);
  return g;
}

/**
 * Builds the iconic Indo-Saracenic / Deccani Guldasta minaret turret with bracketed eaves,
 * open 4-corner lantern pavilion, bulbous stone cupola, and pointed spire finial.
 */
function buildGuldastaTurret(mats, heightScale = 1.0) {
  const g = new THREE.Group();

  // Molded square base plinth
  const b1 = makeStoneBox(0.76, 0.26, 0.76, mats.trimMat);
  b1.position.y = 0.13;
  g.add(b1);

  // Main slender ashlar shaft
  const shaftH = 1.32 * heightScale;
  const shaft = makeStoneBox(0.58, shaftH, 0.58, mats.stoneMat);
  shaft.position.y = 0.26 + shaftH * 0.5;
  g.add(shaft);

  // Molded neck ring + bracketed flared chhajja eave cornice
  const eaveY = 0.26 + shaftH;
  const neck = makeStoneBox(0.68, 0.12, 0.68, mats.trimMat);
  neck.position.y = eaveY + 0.06;
  g.add(neck);

  // Four corbel brackets under eaves
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const br = makeStoneBox(0.14, 0.22, 0.14, mats.trimMat);
      br.position.set(sx * 0.30, eaveY + 0.04, sz * 0.30);
      g.add(br);
    }
  }

  // Flared overhanging eave slab
  const eave = makeStoneBox(0.92, 0.14, 0.92, mats.trimMat);
  eave.position.y = eaveY + 0.19;
  g.add(eave);

  // Open 4-pier lantern stage (sky shines cleanly through!)
  const lanY = eaveY + 0.26;
  const lanH = 0.62 * Math.max(0.9, heightScale);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = makeStoneBox(0.15, lanH, 0.15, mats.stoneMat);
      post.position.set(sx * 0.22, lanY + lanH * 0.5, sz * 0.22);
      g.add(post);
    }
  }

  // Lantern upper cornice cap
  const capY = lanY + lanH;
  const cap1 = makeStoneBox(0.84, 0.14, 0.84, mats.trimMat);
  cap1.position.y = capY + 0.07;
  g.add(cap1);
  const cap2 = makeStoneBox(0.62, 0.16, 0.62, mats.stoneMat);
  cap2.position.y = capY + 0.22;
  g.add(cap2);

  // Sculpted stone cupola dome + kalasha finial
  const domePts = [
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.30, 0.12),
    new THREE.Vector2(0.24, 0.30),
    new THREE.Vector2(0.11, 0.44),
    new THREE.Vector2(0.03, 0.52),
    new THREE.Vector2(0.07, 0.58),
    new THREE.Vector2(0.025, 0.72),
    new THREE.Vector2(0.0, 0.86),
  ];
  const dome = new THREE.Mesh(new THREE.LatheGeometry(domePts, 14), mats.trimMat);
  dome.position.y = capY + 0.30;
  dome.castShadow = true;
  dome.receiveShadow = true;
  g.add(dome);

  return g;
}

/**
 * Builds one symmetrical half of the diverging twin front staircases & upper landing wing,
 * matching the iconic V-stair profile rising outward from center plinth to side balcony landings.
 */
function buildTwinStairSide(sideSign, mats, balGeo) {
  const g = new THREE.Group();

  // Horizontal climb along X: from center lower platform (xInner -> xOuter)
  // and climbing in Y from yBot -> yTop, centered near Z = 3.55
  const xStart = 0.78 * sideSign;
  const xEnd = 4.65 * sideSign;
  const yStart = 0.68;
  const yEnd = 3.68;
  const stairW = 1.48; // depth in Z
  const zCenter = 3.62;
  const steps = 11;

  // Solid ashlar tapered stair carriage masonry wall underneath steps
  const dx = xEnd - xStart;
  const dy = yEnd - yStart;
  const len = Math.hypot(dx, dy);

  // Trapezoidal carriage profile drawn in X-Y plane (local +X points outward in sideSign direction)
  const carShape = new THREE.Shape();
  carShape.moveTo(0, 0);
  carShape.lineTo(Math.abs(dx), 0);
  carShape.lineTo(Math.abs(dx), yEnd);
  carShape.lineTo(0, yStart);
  carShape.closePath();
  const carriage = makeExtrude(carShape, stairW, mats.plinthMat);
  if (sideSign < 0) {
    carriage.scale.x = -1;
  }
  carriage.position.set(xStart, 0, zCenter - stairW * 0.5);
  g.add(carriage);

  // Stepped masonry treads climbing outward left/right
  const treadW = Math.abs(dx) / steps;
  const treadH = dy / steps;
  for (let i = 0; i < steps; i++) {
    const px = xStart + sideSign * (i + 0.5) * treadW;
    const py = yStart + (i + 0.5) * treadH;
    const stepMesh = makeStoneBox(treadW + 0.06, treadH + 0.08, stairW + 0.04, mats.trimMat);
    stepMesh.position.set(px, py - 0.02, zCenter);
    g.add(stepMesh);
  }

  // Front & back sloped stair balustrades (vertical balusters + sloped coping rail)
  const slopeAngle = Math.atan2(dy, Math.abs(dx)) * sideSign;
  for (const zEdge of [zCenter + stairW * 0.5 - 0.13, zCenter - stairW * 0.5 + 0.13]) {
    // Bottom & top square stone newel posts
    for (const [nx, ny] of [
      [xStart + sideSign * 0.10, yStart],
      [xEnd - sideSign * 0.10, yEnd],
    ]) {
      const post = makeStoneBox(0.32, 0.96, 0.32, mats.stoneMat);
      post.position.set(nx, ny + 0.48, zEdge);
      g.add(post);
      const pCap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.16, 4), mats.trimMat);
      pCap.rotation.y = Math.PI * 0.25;
      pCap.position.set(nx, ny + 1.04, zEdge);
      g.add(pCap);
    }

    // Sloped bottom curb & sloped coping handrail
    for (const yOff of [0.16, 0.86]) {
      const rail = makeStoneBox(len + 0.18, 0.14, 0.28, mats.trimMat);
      rail.position.set((xStart + xEnd) * 0.5, (yStart + yEnd) * 0.5 + yOff, zEdge);
      rail.rotation.z = slopeAngle;
      g.add(rail);
    }

    // Upright vertical vase balusters along stair slope
    const bCount = 9;
    for (let i = 0; i < bCount; i++) {
      const f = (i + 0.6) / (bCount + 0.2);
      const bx = xStart + dx * f;
      const by = yStart + dy * f + 0.14;
      const bal = new THREE.Mesh(balGeo, mats.trimMat);
      bal.scale.set(1, 0.72 / 0.72, 1);
      bal.position.set(bx, by, zEdge);
      bal.castShadow = true;
      g.add(bal);
    }
  }

  // Top stair turn landing connecting diagonally back into the central 3-faceted terrace balcony
  const landW = 1.65;
  const landD = 2.85;
  const landX = xEnd + sideSign * (landW * 0.40);
  const landZ = 2.45;
  const landMass = makeStoneBox(landW, yEnd, landD, mats.plinthMat);
  landMass.position.set(landX, yEnd * 0.5, landZ);
  g.add(landMass);

  // Outer landing stone balustrade edge
  const outRail = buildBalustradeRun(landD, 0.92, mats, balGeo, true);
  outRail.rotation.y = Math.PI * 0.5;
  outRail.position.set(landX + sideSign * (landW * 0.5 - 0.14), yEnd, landZ);
  g.add(outRail);

  // Small semi-circular ground-level arched niche tucked beside the lower stair carriage (visible in photo!)
  const smallArch = buildGroundBay(2.50, 3.10, 'portal-arch', mats, 0.36);
  smallArch.scale.set(0.48, 0.42, 1);
  smallArch.position.set(xStart + sideSign * 2.15, 0, zCenter + stairW * 0.5 + 0.36);
  g.add(smallArch);

  // Medium rounded arch recess in main ground facade directly beside the upper landing
  const innerNiche = makeStoneBox(1.5, 2.35, 0.24, mats.darkVoidMat);
  innerNiche.position.set(xEnd - sideSign * 0.25, 1.18, 0.62);
  g.add(innerNiche);

  return g;
}

/**
 * Builds the entire 3D Arundhati Kota Palace (1908 Summer Palace at Pathapadu, Banaganapalle).
 */
export function buildArundhatiKotaPalace(mats) {
  const palace = new THREE.Group();
  const balGeo = createBalusterGeo(0.72, 1.0);

  // Exact structural metrics
  const yGroundTop = 3.68;
  const yUpperBase = 3.82;
  const upperH = 4.35;
  const yCornice = yUpperBase + upperH; // 8.17
  const yParapetBase = yCornice + 0.22; // 8.39
  const wingW = 6.20;
  const innerW = 2.70;
  const wingBayW = wingW / 2; // 3.10 per bay
  const zFront = 0.60;
  const zBack = -5.60;
  const bodyDepth = zFront - zBack; // 6.20

  // ------------------------------------------------------------------
  // 1. CONTINUOUS STEPPED FOUNDATION PLINTH & FOREGROUND APRON
  // ------------------------------------------------------------------
  const apron = makeStoneBox(24.6, 0.22, 11.8, mats.plinthMat);
  apron.position.set(0, -0.08, -1.6);
  palace.add(apron);

  // Center front grand wide bottom stair platform (5 crisp sandstone steps facing +Z)
  for (let s = 0; s < 5; s++) {
    const sw = 5.6 - s * 0.22;
    const sd = 2.2 - s * 0.28;
    const st = makeStoneBox(sw, 0.16, sd, mats.trimMat);
    st.position.set(0, 0.08 + s * 0.145, 4.10 + (2 - s) * 0.14);
    palace.add(st);
  }

  // Interior ground & upper stone floor slabs + rear enclosed palace core
  const groundCore = makeStoneBox(22.4, yGroundTop, 4.4, mats.darkVoidMat);
  groundCore.position.set(0, yGroundTop * 0.5, -3.40);
  palace.add(groundCore);

  // Real stone floor slab of upper verandah (visible through the 9 open arches!)
  const upperVerandahFloor = makeStoneBox(22.6, 0.24, bodyDepth, mats.plinthMat);
  upperVerandahFloor.position.set(0, yUpperBase - 0.10, (zFront + zBack) * 0.5);
  palace.add(upperVerandahFloor);

  // Recessed interior hall partition wall at z = -1.65 (gives deep shaded cloister behind front arches!)
  const innerHallWall = makeStoneBox(20.6, upperH - 0.2, 0.45, mats.darkVoidMat);
  innerHallWall.position.set(0, yUpperBase + upperH * 0.5, -1.65);
  palace.add(innerHallWall);

  // Roof terrace deck slab sealing main wing interiors
  const roofSlab = makeStoneBox(22.8, 0.28, bodyDepth, mats.plinthMat);
  roofSlab.position.set(0, yCornice + 0.08, (zFront + zBack) * 0.5);
  palace.add(roofSlab);

  // ------------------------------------------------------------------
  // 2. LEFT & RIGHT WINGS (2 ground bays + 2 upper arches each, symmetric)
  // ------------------------------------------------------------------
  for (const side of [-1, 1]) {
    const wingCenterX = side * (2.50 + innerW + wingW * 0.5); // +/- 8.30

    // Outer wing front ground floor: outer small arched window + inner dark rectangular doorway
    const outerX = side * 9.85;
    const innerDoorX = side * 6.75;

    const gOuter = buildGroundBay(wingBayW, yGroundTop, 'window-arch', mats, 0.52);
    gOuter.position.set(outerX, 0, zFront);
    palace.add(gOuter);

    const gInnerDoor = buildGroundBay(wingBayW, yGroundTop, 'door-rect', mats, 0.52);
    gInnerDoor.position.set(innerDoorX, 0, zFront);
    palace.add(gInnerDoor);

    // Horizontal stone belt string-course between ground and upper floor
    const belt = makeStoneBox(wingW + innerW + 0.2, 0.22, 0.68, mats.trimMat);
    belt.position.set(side * (2.50 + (wingW + innerW) * 0.5), yGroundTop + 0.05, zFront - 0.20);
    palace.add(belt);

    // Left/Right Wing 2 Upper Arches + balustrade
    for (const bx of [outerX, innerDoorX]) {
      const archBay = buildUpperArchBay(wingBayW, upperH, 1.88, 2.52, 0.52, mats, balGeo, true);
      archBay.position.set(bx, yUpperBase, zFront);
      palace.add(archBay);
    }

    // Inner Front Bay (between wing junction & central 3-faceted pavilion)
    const innerBayX = side * (2.50 + innerW * 0.5); // +/- 3.85
    const gInnerBacking = makeStoneBox(innerW, yGroundTop, 0.52, mats.stoneMat);
    gInnerBacking.position.set(innerBayX, yGroundTop * 0.5, zFront - 0.26);
    palace.add(gInnerBacking);

    const innerUpperArch = buildUpperArchBay(innerW, upperH, 1.72, 2.52, 0.52, mats, balGeo, true);
    innerUpperArch.position.set(innerBayX, yUpperBase, zFront);
    palace.add(innerUpperArch);

    // Side Wing Exterior Walls (x = +/- 11.40) -> 2 ground windows + 2 upper side arches!
    for (let sb = 0; sb < 2; sb++) {
      const sz = -0.95 - sb * 3.10;
      const sideG = buildGroundBay(3.10, yGroundTop, 'window-arch', mats, 0.52);
      sideG.rotation.y = side * Math.PI * 0.5;
      sideG.position.set(side * 11.40, 0, sz);
      palace.add(sideG);

      const sideU = buildUpperArchBay(3.10, upperH, 1.80, 2.48, 0.52, mats, balGeo, true);
      sideU.rotation.y = side * Math.PI * 0.5;
      sideU.position.set(side * 11.40, yUpperBase, sz);
      palace.add(sideU);
    }

    // Wing upper cornice + pierced balustrade parapet + mid-wing pointed finial pier
    const wingCornice = makeStoneBox(wingW + 0.30, 0.24, 0.72, mats.trimMat);
    wingCornice.position.set(wingCenterX, yCornice + 0.08, zFront - 0.16);
    palace.add(wingCornice);

    const frontParapet = buildPiercedParapet(wingW - 0.20, 0.92, 0.24, mats, true);
    frontParapet.position.set(wingCenterX, yParapetBase, zFront - 0.16);
    palace.add(frontParapet);

    // Inner-bay parapet bridging turret to center gable
    const innerCornice = makeStoneBox(innerW + 0.12, 0.24, 0.72, mats.trimMat);
    innerCornice.position.set(innerBayX, yCornice + 0.08, zFront - 0.16);
    palace.add(innerCornice);

    const innerParapet = buildPiercedParapet(innerW, 0.92, 0.24, mats, false);
    innerParapet.position.set(innerBayX, yParapetBase, zFront - 0.16);
    palace.add(innerParapet);

    // Side parapet along x = +/- 11.24
    const sideParapet = buildPiercedParapet(bodyDepth - 0.4, 0.92, 0.24, mats, true);
    sideParapet.rotation.y = Math.PI * 0.5;
    sideParapet.position.set(side * 11.24, yParapetBase, (zFront + zBack) * 0.5);
    palace.add(sideParapet);

    // Flanking low courtyard stone wing walls extending outward (seen at photo left/right edges!)
    const courtWall = makeStoneBox(3.4, 2.1, 0.45, mats.stoneMat);
    courtWall.position.set(side * 13.1, 1.05, -0.8);
    palace.add(courtWall);
    const courtParapet = buildPiercedParapet(3.2, 0.68, 0.22, mats, false);
    courtParapet.position.set(side * 13.1, 2.1, -0.8);
    palace.add(courtParapet);
  }

  // Rear Facade (5 symmetric upper arched loggia bays + ground wall at z = zBack)
  const rearGWall = makeStoneBox(22.8, yGroundTop, 0.52, mats.stoneMat);
  rearGWall.position.set(0, yGroundTop * 0.5, zBack + 0.26);
  palace.add(rearGWall);
  const rearDoor = makeStoneBox(2.2, 2.6, 0.62, mats.darkVoidMat);
  rearDoor.position.set(0, 1.30, zBack + 0.26);
  palace.add(rearDoor);
  for (let i = -3; i <= 3; i++) {
    const rb = buildUpperArchBay(3.25, upperH, 1.95, 2.50, 0.52, mats, balGeo, true);
    rb.rotation.y = Math.PI;
    rb.position.set(i * 3.25, yUpperBase, zBack);
    palace.add(rb);
  }
  const rearParapet = buildPiercedParapet(22.2, 0.92, 0.24, mats, false);
  rearParapet.position.set(0, yParapetBase, zBack + 0.16);
  palace.add(rearParapet);

  // ------------------------------------------------------------------
  // 3. PROJECTING 3-FACETED CENTRAL OCTAGONAL PAVILION & BALCONY TERRACE
  // ------------------------------------------------------------------
  // Coordinates of the 3-faceted octagonal bay projecting forward from zFront (0.60):
  // Left corner: (-2.50, 0.60) -> (-1.40, 2.65) -> Center (+1.40, 2.65) -> (+2.50, 0.60)
  // Plus projecting balcony deck further out to z = 3.55
  const bayAng = Math.atan2(2.65 - 0.60, 2.50 - 1.40); // ~61.8° angled shoulders!
  const sideFacetLen = Math.hypot(2.50 - 1.40, 2.65 - 0.60); // ~2.33
  const centerFacetLen = 2.80;

  // Solid 3-faceted ground podium prism + balcony projection deck
  // Note: ExtrudeGeometry + rotateX(-PI/2) sends shape +Y to world -Z, so Z coords are negated in shape Y.
  const podiumShape = new THREE.Shape();
  podiumShape.moveTo(-2.55, -0.55);
  podiumShape.lineTo(-1.42, -2.70);
  podiumShape.lineTo(1.42, -2.70);
  podiumShape.lineTo(2.55, -0.55);
  podiumShape.closePath();
  const podiumGeo = new THREE.ExtrudeGeometry(podiumShape, {
    depth: yGroundTop,
    bevelEnabled: false,
  });
  podiumGeo.rotateX(-Math.PI * 0.5);
  const podiumMesh = new THREE.Mesh(podiumGeo, mats.stoneMat);
  podiumMesh.castShadow = true;
  podiumMesh.receiveShadow = true;
  palace.add(podiumMesh);

  // Projecting lower octagonal terrace deck apron (for upper balcony walk + twin stairs)
  const balDeckShape = new THREE.Shape();
  balDeckShape.moveTo(-4.75, -1.05);
  balDeckShape.lineTo(-4.75, -3.30);
  balDeckShape.lineTo(-2.15, -3.68);
  balDeckShape.lineTo(2.15, -3.68);
  balDeckShape.lineTo(4.75, -3.30);
  balDeckShape.lineTo(4.75, -1.05);
  balDeckShape.closePath();
  const balDeckGeo = new THREE.ExtrudeGeometry(balDeckShape, { depth: 0.24, bevelEnabled: false });
  balDeckGeo.rotateX(-Math.PI * 0.5);
  const balDeck = new THREE.Mesh(balDeckGeo, mats.trimMat);
  balDeck.position.y = yGroundTop - 0.14;
  balDeck.castShadow = true;
  balDeck.receiveShadow = true;
  palace.add(balDeck);

  // Projecting ground entrance masonry under balcony apron so there's a solid stone undercroft behind portal
  const underCroft = makeStoneBox(4.30, yGroundTop - 0.10, 0.90, mats.stoneMat);
  underCroft.position.set(0, (yGroundTop - 0.10) * 0.5, 2.68);
  palace.add(underCroft);

  // Hero central rounded ground entrance portal facing +Z right under the balcony!
  const mainPortal = buildGroundBay(2.60, yGroundTop - 0.10, 'portal-arch', mats, 0.44);
  mainPortal.position.set(0, 0, 3.74);
  palace.add(mainPortal);

  // 3-Faceted Front Balcony Balustrade sitting right over the portal at y = yGroundTop
  const frontBal = buildBalustradeRun(2.90, 0.94, mats, balGeo, true);
  frontBal.position.set(0, yGroundTop + 0.08, 3.62);
  palace.add(frontBal);

  for (const side of [-1, 1]) {
    const sideBal = buildBalustradeRun(2.62, 0.94, mats, balGeo, true);
    sideBal.rotation.y = side * 0.15;
    sideBal.position.set(side * 2.68, yGroundTop + 0.08, 3.44);
    palace.add(sideBal);
  }

  // Upper Floor Central 3-Faceted Pavilion Arches (Arch 4 left angled, Arch 5 wide center, Arch 6 right angled)
  // Left angled arch: local +Z normal points forward-left (-bayAng around Y)
  const bay4 = buildUpperArchBay(sideFacetLen + 0.14, upperH, 1.44, 2.58, 0.48, mats, balGeo, true);
  bay4.rotation.y = -bayAng;
  bay4.position.set(-1.95, yUpperBase, 1.62);
  palace.add(bay4);

  // Center main grand front arch (where the people stand in the photo!)
  const bay5 = buildUpperArchBay(centerFacetLen + 0.10, upperH, 2.02, 2.68, 0.50, mats, balGeo, false);
  bay5.position.set(0, yUpperBase, 2.65);
  palace.add(bay5);

  // Right angled arch: local +Z normal points forward-right (+bayAng around Y)
  const bay6 = buildUpperArchBay(sideFacetLen + 0.14, upperH, 1.44, 2.58, 0.48, mats, balGeo, true);
  bay6.rotation.y = bayAng;
  bay6.position.set(1.95, yUpperBase, 1.62);
  palace.add(bay6);

  // Roof ceiling & parapet deck over the 3-faceted central pavilion
  const pavRoofGeo = new THREE.ExtrudeGeometry(podiumShape, { depth: 0.34, bevelEnabled: false });
  pavRoofGeo.rotateX(-Math.PI * 0.5);
  const pavRoof = new THREE.Mesh(pavRoofGeo, mats.trimMat);
  pavRoof.position.y = yCornice - 0.08;
  pavRoof.castShadow = true;
  palace.add(pavRoof);

  // 3-Faceted Cornice & Pierced Parapet directly under the gable base
  const pavFrontParapet = buildPiercedParapet(centerFacetLen + 0.12, 0.86, 0.24, mats, false);
  pavFrontParapet.position.set(0, yParapetBase, 2.52);
  palace.add(pavFrontParapet);

  for (const side of [-1, 1]) {
    const sp = buildPiercedParapet(sideFacetLen, 0.86, 0.24, mats, false);
    sp.rotation.y = side * bayAng;
    sp.position.set(side * 1.95, yParapetBase, 1.62);
    palace.add(sp);
  }

  // ------------------------------------------------------------------
  // 4. TWIN DIVERGING FRONT STAIRCASES (Y-shaped inverted V, left & right)
  // ------------------------------------------------------------------
  palace.add(buildTwinStairSide(-1, mats, balGeo));
  palace.add(buildTwinStairSide(1, mats, balGeo));

  // ------------------------------------------------------------------
  // 5. SIGNATURE STEPPED GABLE PEDIMENT WITH SLOTTED VENTS, TWIN ARCH & CAPSTONE FINIAL
  // ------------------------------------------------------------------
  const gableZ = 2.46;
  const gableGroup = new THREE.Group();
  gableGroup.position.set(0, yParapetBase + 0.05, gableZ);

  // Sloped pierced shoulder wings following the octagonal pavilion setback cleanly back to x = +/- 5.0 at z = 0.48!
  const gableBaseY = 0.22;
  const gablePeakX = 1.44;
  const gablePeakY = 2.86;
  const gableEdgeX = 4.90;

  // Lower cornice beam over the center octagonal bay
  const gBeam = makeStoneBox(2.96, 0.24, 0.44, mats.trimMat);
  gBeam.position.set(0, gableBaseY, 0);
  gableGroup.add(gBeam);

  // Inner angled slopes (over bay 4 & 6) + outer flat inner-bay slopes (over bay 3 & 7)
  for (const side of [-1, 1]) {
    // Anchor points in gableGroup local coords (z=0 is front face of pavFrontParapet at world 2.46)
    const pStart = new THREE.Vector3(side * gableEdgeX, 0.26, -1.96);
    const pKnee = new THREE.Vector3(side * 2.50, 1.48, -1.96);
    const pTop = new THREE.Vector3(side * gablePeakX, gablePeakY, 0.0);

    for (const [segA, segB, nRibs] of [[pStart, pKnee, 4], [pKnee, pTop, 3]]) {
      // Bottom cornice along segment
      const segVec = segB.clone().sub(segA);
      const horizLen = Math.hypot(segVec.x, segVec.z);
      const yaw = Math.atan2(-segVec.z, segVec.x);
      const midXZ = segA.clone().lerp(segB, 0.5);

      const curb = makeStoneBox(horizLen + 0.16, 0.22, 0.36, mats.trimMat);
      curb.position.set(midXZ.x, gableBaseY, midXZ.z);
      curb.rotation.y = yaw;
      gableGroup.add(curb);

      // Standing vertical slotted masonry piers along segment
      for (let r = 0; r < nRibs; r++) {
        const f = r / (nRibs - 1);
        const pt = segA.clone().lerp(segB, f);
        const rh = Math.max(0.28, pt.y - gableBaseY);
        const rib = makeStoneBox(0.24, rh, 0.34, mats.stoneMat);
        rib.position.set(pt.x, gableBaseY + rh * 0.5, pt.z);
        rib.rotation.y = yaw;
        gableGroup.add(rib);
      }

      // Sloped stone coping + stepped block teeth climbing along the segment edge
      const slopeLen = segVec.length();
      const pitch = Math.atan2(segVec.y, horizLen);
      const holder = new THREE.Group();
      holder.position.copy(midXZ);
      holder.rotation.order = 'YXZ';
      holder.rotation.y = yaw;
      holder.rotation.z = pitch;
      const coping = makeStoneBox(slopeLen + 0.24, 0.24, 0.44, mats.trimMat);
      holder.add(coping);
      gableGroup.add(holder);

      for (let k = 0; k < 3; k++) {
        const pt = segA.clone().lerp(segB, (k + 0.4) / 3);
        const tooth = makeStoneBox(0.24, 0.22, 0.34, mats.trimMat);
        tooth.position.set(pt.x, pt.y + 0.12, pt.z);
        gableGroup.add(tooth);
      }
    }
  }

  // Central Gable Core: Twin Joined Arch Double Window open to the sky!
  const twinG = new THREE.Group();
  twinG.position.set(0, gableBaseY + 0.62, 0);

  // Small pierced balustrade under the twin arch window (flush atop pavFrontParapet)
  const twinRail = buildPiercedParapet(2.60, 0.60, 0.26, mats, false);
  twinRail.position.set(0, -0.60, 0);
  twinG.add(twinRail);

  const twinBeam = makeStoneBox(2.96, 0.20, 0.46, mats.trimMat);
  twinBeam.position.set(0, 0, 0);
  twinG.add(twinBeam);

  // Flanking side piers + double center slender columns + twin semicircular arch header
  const colH = 1.12;
  for (const cx of [-1.26, -0.13, 0.13, 1.26]) {
    const col = makeStoneBox(Math.abs(cx) < 0.5 ? 0.16 : 0.28, colH, 0.34, mats.trimMat);
    col.position.set(cx, colH * 0.5 + 0.10, 0);
    twinG.add(col);
  }

  // Twin linked arches built from ONE crisp non-self-intersecting outer polygon (zero broken hole earcuts!)
  const spandrelShape = new THREE.Shape();
  spandrelShape.moveTo(-1.42, 0.95);
  spandrelShape.lineTo(-1.10, 0.95);
  spandrelShape.lineTo(-1.10, 1.26);
  spandrelShape.absarc(-0.68, 1.26, 0.42, Math.PI, 0, true);
  spandrelShape.lineTo(-0.26, 0.95);
  spandrelShape.lineTo(0.26, 0.95);
  spandrelShape.lineTo(0.26, 1.26);
  spandrelShape.absarc(0.68, 1.26, 0.42, Math.PI, 0, true);
  spandrelShape.lineTo(1.10, 0.95);
  spandrelShape.lineTo(1.42, 0.95);
  spandrelShape.lineTo(1.42, 2.04);
  spandrelShape.lineTo(-1.42, 2.04);
  spandrelShape.closePath();

  const spandrel = makeExtrude(spandrelShape, 0.42, mats.stoneMat);
  spandrel.position.z = -0.21;
  twinG.add(spandrel);

  // Crown Lintel + Flanking Obelisk Pinnacles + Top Single Capstone Arch!
  const apexBaseY = 2.06;
  const apexLintel = makeStoneBox(2.86, 0.22, 0.48, mats.trimMat);
  apexLintel.position.set(0, apexBaseY, 0);
  twinG.add(apexLintel);

  for (const sx of [-1.10, 1.10]) {
    const pinBase = makeStoneBox(0.26, 0.52, 0.26, mats.stoneMat);
    pinBase.position.set(sx, apexBaseY + 0.36, 0);
    twinG.add(pinBase);
    const pinTop = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 4), mats.trimMat);
    pinTop.rotation.y = Math.PI * 0.25;
    pinTop.position.set(sx, apexBaseY + 0.78, 0);
    twinG.add(pinTop);
  }

  // Top Single Capstone Arch built as ONE crisp open-bottom arch polygon open cleanly to sky!
  const capShape = new THREE.Shape();
  capShape.moveTo(-0.84, apexBaseY + 0.11);
  capShape.lineTo(-0.46, apexBaseY + 0.11);
  capShape.lineTo(-0.46, apexBaseY + 0.62);
  capShape.absarc(0, apexBaseY + 0.62, 0.46, Math.PI, 0, true);
  capShape.lineTo(0.46, apexBaseY + 0.11);
  capShape.lineTo(0.84, apexBaseY + 0.11);
  capShape.lineTo(0.84, apexBaseY + 1.24);
  capShape.lineTo(-0.84, apexBaseY + 1.24);
  capShape.closePath();

  const capstone = makeExtrude(capShape, 0.42, mats.stoneMat);
  capstone.position.z = -0.21;
  twinG.add(capstone);

  const topCrownTrim = makeStoneBox(1.86, 0.18, 0.48, mats.trimMat);
  topCrownTrim.position.set(0, apexBaseY + 1.28, 0);
  twinG.add(topCrownTrim);

  for (const sx of [-0.52, 0.52]) {
    const tiny = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 4), mats.trimMat);
    tiny.rotation.y = Math.PI * 0.25;
    tiny.position.set(sx, apexBaseY + 1.47, 0);
    twinG.add(tiny);
  }

  gableGroup.add(twinG);
  palace.add(gableGroup);

  // ------------------------------------------------------------------
  // 6. ICONIC ROOFLINE GULDASTA MINARET TURRETS (6 Front/Roof + 2 Rear)
  // ------------------------------------------------------------------
  const turretPlacements = [
    // Far-left & far-right front corners
    { x: -11.20, y: yParapetBase - 0.05, z: 0.44, s: 0.96 },
    { x: 11.20, y: yParapetBase - 0.05, z: 0.44, s: 0.96 },
    // Wing-to-inner-bay junctions (hero turrets framing the gable)
    { x: -5.22, y: yParapetBase - 0.05, z: 0.44, s: 1.08 },
    { x: 5.22, y: yParapetBase - 0.05, z: 0.44, s: 1.08 },
    // Rear terrace shoulder turrets peeking right behind the sloped gable edges!
    { x: -2.75, y: yParapetBase - 0.05, z: -1.10, s: 1.12 },
    { x: 2.75, y: yParapetBase - 0.05, z: -1.10, s: 1.12 },
    // Far rear corners for 360-degree orbit richness
    { x: -11.20, y: yParapetBase - 0.05, z: -5.35, s: 0.94 },
    { x: 11.20, y: yParapetBase - 0.05, z: -5.35, s: 0.94 },
  ];
  for (const tp of turretPlacements) {
    const turret = buildGuldastaTurret(mats, tp.s);
    turret.position.set(tp.x, tp.y, tp.z);
    palace.add(turret);
  }

  return palace;
}

/**
 * Builds the elevated Pathapadu rocky limestone hillock, boulders, Rayalaseema red soil esplanade,
 * and stylized Banaganapalle mango/neem scrub vegetation surrounding Arundhati Kota.
 */
export function buildPathapaduHillock(mats) {
  const g = new THREE.Group();
  const rng = mulberry(518124);

  // Sculpted high-resolution displaced plateau terrain
  const geo = new THREE.PlaneGeometry(86, 86, 84, 84);
  geo.rotateX(-Math.PI * 0.5);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cFlat = new THREE.Color('#B48F69');
  const cSlope = new THREE.Color('#8E7E5F');
  const cRock = new THREE.Color('#A39680');

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x * 0.85, (z + 1.5) * 1.05);

    let y = -0.14;
    if (r > 14.5) {
      const t = Math.min(1, (r - 14.5) / 22.0);
      const drop = t * t * 10.5;
      const strata = Math.sin(x * 0.35 + z * 0.25) * 0.55 + Math.cos(x * 0.72 - z * 0.48) * 0.32;
      y = -0.14 - drop + strata * t;
    } else {
      y = -0.12 + (Math.sin(x * 0.4) * Math.cos(z * 0.4)) * 0.04;
    }
    pos.setY(i, y);

    const col = r < 14.5 ? cFlat : r < 22 ? cFlat.clone().lerp(cSlope, (r - 14.5) / 7.5) : cRock;
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const terrain = new THREE.Mesh(geo, mats.terrainMat);
  terrain.receiveShadow = true;
  g.add(terrain);

  // Layered Banaganapalle quartzite/limestone boulder outcrops framing hill slope
  const rockGeo = new THREE.DodecahedronGeometry(1.0, 1);
  for (let i = 0; i < 42; i++) {
    const ang = (i / 42) * Math.PI * 2 + (rng() - 0.5) * 0.25;
    const rad = 16.0 + rng() * 14.0;
    const rx = Math.cos(ang) * rad * 1.15;
    const rz = Math.sin(ang) * rad * 0.90 - 1.5;
    if (Math.abs(rx) < 10.5 && rz > 4.0) continue; // Keep front courtyard clear!
    const r = Math.hypot(rx * 0.85, (rz + 1.5) * 1.05);
    const t = Math.min(1, Math.max(0, (r - 14.5) / 22.0));
    const ry = -0.35 - t * t * 9.5;

    const rock = new THREE.Mesh(rockGeo, mats.rockMat);
    const sx = 1.2 + rng() * 2.2;
    const sy = 0.5 + rng() * 1.1;
    const sz = 1.1 + rng() * 2.0;
    rock.scale.set(sx, sy, sz);
    rock.rotation.set(rng() * 0.5, rng() * Math.PI, rng() * 0.5);
    rock.position.set(rx, ry + sy * 0.25, rz);
    rock.castShadow = true;
    rock.receiveShadow = true;
    g.add(rock);
  }

  // Stylized dry-deciduous / Neem & Banaganapalle mango grove clusters on flanks & back
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#5A4332', roughness: 0.95 });
  const leafMat1 = new THREE.MeshStandardMaterial({ color: '#4B633A', roughness: 0.88, flatShading: true });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: '#5E7546', roughness: 0.88, flatShading: true });

  const treeAngles = [];
  for (let i = 0; i < 24; i++) {
    const a = -Math.PI * 0.15 + (i / 23) * Math.PI * 1.30; // avoid blocking straight front view (+Z = pi/2)
    const ang = a + Math.PI * 0.72; // behind and flanks
    treeAngles.push(ang);
  }
  for (let i = 0; i < treeAngles.length; i++) {
    const ang = treeAngles[i];
    const rad = 16.5 + rng() * 11.0;
    const tx = Math.cos(ang) * rad * 1.15;
    const tz = Math.sin(ang) * rad * 0.88 - 2.0;
    if (tz > -1.0 && Math.abs(tx) < 18.0) continue; // Keep entire front view & approach clear!
    const r = Math.hypot(tx * 0.85, (tz + 1.5) * 1.05);
    const t = Math.min(1, Math.max(0, (r - 14.5) / 22.0));
    const ty = -0.15 - t * t * 9.8;

    const tree = new THREE.Group();
    const h = 1.3 + rng() * 1.4;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, h, 6), trunkMat);
    trunk.position.y = h * 0.5;
    trunk.castShadow = true;
    tree.add(trunk);

    const crownR = 1.0 + rng() * 0.9;
    const c1 = new THREE.Mesh(new THREE.IcosahedronGeometry(crownR, 1), i % 2 === 0 ? leafMat1 : leafMat2);
    c1.scale.set(1.15, 0.78, 1.05);
    c1.position.y = h + crownR * 0.35;
    c1.castShadow = true;
    c1.receiveShadow = true;
    tree.add(c1);

    tree.position.set(tx, ty, tz);
    g.add(tree);
  }

  return g;
}

/**
 * Builds the 3D Extruded Andhra Pradesh + Surrounding India States Relief Map
 * centered smoothly around Banaganapalle / Pathapadu (15.318°N, 78.227°E) using official Survey of India boundaries.
 */
export function buildAndhraMap3D() {
  const g = new THREE.Group();
  const states = window.INDIA_STATES || [];

  // Reference Origin: Banaganapalle / Pathapadu coordinates
  const REF_LON = 78.227;
  const REF_LAT = 15.318;
  const COS_LAT = Math.cos((REF_LAT * Math.PI) / 180);
  const SCALE = 12.0; // 1° latitude = 12 3D units in map coordinate frame

  const toXZ = (lon, lat) => [
    (lon - REF_LON) * COS_LAT * SCALE,
    -(lat - REF_LAT) * SCALE,
  ];

  // Bay of Bengal Water Table Base
  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(360, 360),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#B5D0E3'),
      roughness: 0.70,
      metalness: 0.05,
    })
  );
  sea.rotation.x = -Math.PI * 0.5;
  sea.position.y = -0.05;
  sea.receiveShadow = true;
  g.add(sea);

  const apMatTop = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#E3C891'),
    roughness: 0.80,
    metalness: 0.02,
  });
  const apMatSide = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#B98E54'),
    roughness: 0.85,
  });
  const otherMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#EDE5D4'),
    roughness: 0.88,
  });
  const borderMat = new THREE.LineBasicMaterial({ color: 0x7b7364, transparent: true, opacity: 0.85 });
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
        // ExtrudeGeometry starts in XY plane, then rotateX(-PI/2) maps shape Y -> -Z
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

  // Nandyal / Rayalaseema topographic highlight disc & Banaganapalle / Pathapadu golden beacon
  const beaconMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#D1492F'),
    emissive: new THREE.Color('#D1492F'),
    emissiveIntensity: 0.45,
    roughness: 0.4,
  });

  const ringGeo = new THREE.RingGeometry(0.95, 1.35, 36);
  ringGeo.rotateX(-Math.PI * 0.5);
  const beaconRing = new THREE.Mesh(ringGeo, beaconMat);
  beaconRing.position.set(0, 1.24, 0);
  g.add(beaconRing);

  const innerDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 0.25, 24),
    beaconMat
  );
  innerDisc.position.set(0, 1.28, 0);
  g.add(innerDisc);

  // Subtle curved route arc from Amaravati/Vijayawada & Kurnool toward Banaganapalle
  const makeArc = (lon, lat, col) => {
    const [sx, sz] = toXZ(lon, lat);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(sx, 1.22, sz),
      new THREE.Vector3(sx * 0.5, 4.5, sz * 0.5),
      new THREE.Vector3(0, 1.30, 0)
    );
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 32, 0.14, 8, false),
      new THREE.MeshBasicMaterial({ color: col })
    );
    g.add(tube);
  };
  makeArc(78.037, 15.828, 0xd1492f); // Kurnool -> Banaganapalle
  makeArc(78.483, 15.483, 0xd99b26); // Nandyal -> Banaganapalle

  return { group: g, beaconRing, toXZ };
}
