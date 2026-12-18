import * as THREE from 'three';

const DEG2RAD = Math.PI / 180;

export function latLonToVec3(latDeg, lonDeg, radius) {
  const lat = latDeg * DEG2RAD;
  const lon = lonDeg * DEG2RAD;
  return new THREE.Vector3(
    radius * Math.cos(lat) * Math.cos(lon),
    radius * Math.sin(lat),
    -radius * Math.cos(lat) * Math.sin(lon)
  );
}

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function buildEarthTexture() {
  const w = 2048, h = 1024;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');

  // Deep orbital ocean bathymetry gradient
  const og = ctx.createLinearGradient(0, 0, 0, h);
  og.addColorStop(0.0, '#0c2344');
  og.addColorStop(0.25, '#0e3260');
  og.addColorStop(0.5, '#113c72');
  og.addColorStop(0.75, '#0e3260');
  og.addColorStop(1.0, '#0a1d3a');
  ctx.fillStyle = og;
  ctx.fillRect(0, 0, w, h);

  // Subtle lat/lon graticule
  ctx.strokeStyle = 'rgba(120, 195, 255, 0.14)';
  ctx.lineWidth = 1;
  for (let lon = -180; lon <= 180; lon += 15) {
    const x = ((lon + 180) / 360) * w;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * h;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // Paint real continents from window.WORLD_MAP
  const world = window.WORLD_MAP || [];
  for (const country of world) {
    const isIndia = country.id === 'IND';
    const isNepal = country.id === 'NPL';
    ctx.fillStyle = isIndia ? '#d4b375' : isNepal ? '#c5a265' : '#244d47';
    ctx.strokeStyle = isIndia ? '#fff2cf' : 'rgba(148, 224, 210, 0.35)';
    ctx.lineWidth = isIndia ? 2.4 : 0.9;
    for (const poly of country.polys || []) {
      if (poly.length < 3) continue;
      ctx.beginPath();
      for (let i = 0; i < poly.length; i++) {
        const px = ((poly[i][0] + 180) / 360) * w;
        const py = ((90 - poly[i][1]) / 180) * h;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Subtle atmospheric scatter stipples
  for (let i = 0; i < 320; i++) {
    const x = hash2(i, 1.9) * w;
    const y = hash2(i, 4.7) * h;
    const r = 12 + hash2(i, 8.3) * 46;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.06)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeSatelliteMesh(isHero = false) {
  const g = new THREE.Group();

  // Golden Kapton thermal foil bus
  const busGeo = new THREE.BoxGeometry(isHero ? 0.56 : 0.30, isHero ? 0.44 : 0.24, isHero ? 0.56 : 0.30);
  const busMat = new THREE.MeshStandardMaterial({
    color: 0xe3b141,
    roughness: 0.32,
    metalness: 0.78,
    emissive: 0x3b2604,
    emissiveIntensity: 0.28,
  });
  const bus = new THREE.Mesh(busGeo, busMat);
  g.add(bus);

  // Glowing Cesium/Rubidium Atomic Clock core visible on hero units
  const coreGeo = new THREE.SphereGeometry(isHero ? 0.17 : 0.08, 16, 16);
  const coreMat = new THREE.MeshBasicMaterial({ color: isHero ? 0x38bdf8 : 0x7dd3fc });
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.position.y = isHero ? 0.26 : 0.14;
  g.add(core);

  // Dual blue silicon solar array wings
  const wingW = isHero ? 1.55 : 0.78;
  const wingH = isHero ? 0.44 : 0.20;
  const wingGeo = new THREE.BoxGeometry(wingW, 0.025, wingH);
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0x164e9e,
    roughness: 0.25,
    metalness: 0.65,
    emissive: 0x072357,
    emissiveIntensity: 0.4,
  });
  const wingL = new THREE.Mesh(wingGeo, wingMat);
  wingL.position.x = -(isHero ? 1.12 : 0.58);
  const wingR = new THREE.Mesh(wingGeo, wingMat);
  wingR.position.x = (isHero ? 1.12 : 0.58);
  g.add(wingL, wingR);

  // Wing booms
  const boomGeo = new THREE.CylinderGeometry(0.02, 0.02, isHero ? 3.8 : 1.9, 8);
  boomGeo.rotateZ(Math.PI / 2);
  const boomMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.2 });
  g.add(new THREE.Mesh(boomGeo, boomMat));

  // Earth-facing L-Band helical antenna cone cluster (local -Z / radial lookAt Earth)
  const antGeo = new THREE.ConeGeometry(isHero ? 0.16 : 0.08, isHero ? 0.26 : 0.14, 12);
  antGeo.rotateX(Math.PI / 2);
  const antMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.5, roughness: 0.35 });
  const ant = new THREE.Mesh(antGeo, antMat);
  ant.position.z = isHero ? 0.36 : 0.20;
  g.add(ant);

  g.userData.core = core;
  g.userData.coreMat = coreMat;
  return g;
}

export function initGPSWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(1080, 1920, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#071224');

  const camera = new THREE.PerspectiveCamera(42, 1080 / 1920, 0.1, 250);

  // Lighting
  scene.add(new THREE.AmbientLight(0x9fc2ff, 0.75));
  const sun = new THREE.DirectionalLight(0xfff4dc, 2.2);
  sun.position.set(16, 18, 22);
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x38bdf8, 0.95);
  rim.position.set(-18, -8, -14);
  scene.add(rim);

  // 1. Starfield
  const starCount = 1100;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = hash2(i, 2.1) * Math.PI * 2;
    const phi = Math.acos(2 * hash2(i, 5.4) - 1);
    const r = 42 + hash2(i, 9.1) * 45;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xe2eeff, size: 0.22, transparent: true, opacity: 0.78 });
  scene.add(new THREE.Points(starGeo, starMat));

  // 2. Earth Globe (R = 5.0 -> 20,200 km MEO orbit ~ R_MEO ≈ 10.6 units in compressed scale, hero view clearly visible!)
  const EARTH_R = 5.0;
  const MEO_R = 9.4;

  const earthTex = buildEarthTexture();
  const earthGeo = new THREE.SphereGeometry(EARTH_R, 72, 48);
  const earthMat = new THREE.MeshStandardMaterial({
    map: earthTex,
    roughness: 0.68,
    metalness: 0.08,
  });
  const earth = new THREE.Mesh(earthGeo, earthMat);
  scene.add(earth);

  // Soft cyan atmosphere limb halo
  const atmoGeo = new THREE.SphereGeometry(EARTH_R * 1.038, 64, 48);
  const atmoMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.14,
    side: THREE.BackSide,
  });
  scene.add(new THREE.Mesh(atmoGeo, atmoMat));

  // 3. India Surface Pin (Nallamala Forest ~ 16.05°N, 78.85°E)
  const INDIA_PIN_POS = latLonToVec3(16.05, 78.85, EARTH_R + 0.06);
  const pinGroup = new THREE.Group();
  pinGroup.position.copy(INDIA_PIN_POS);
  pinGroup.lookAt(INDIA_PIN_POS.clone().multiplyScalar(2));

  const pinDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  const pinHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.22, 0.34, 32),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
  );
  pinGroup.add(pinDot, pinHalo);
  scene.add(pinGroup);

  // 4. 6 Tilted GPS MEO Orbital Planes + 24 Satellites (with 4 Hero Satellites hovering above India hemisphere)
  const orbitGroup = new THREE.Group();
  scene.add(orbitGroup);

  const ringMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.24 });
  const bgSats = [];
  for (let p = 0; p < 6; p++) {
    const raan = (p * 60) * DEG2RAD;
    const plane = new THREE.Group();
    plane.rotation.y = raan;
    plane.rotation.x = 55 * DEG2RAD;

    const ringPts = [];
    for (let s = 0; s <= 128; s++) {
      const a = (s / 128) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(a) * MEO_R, 0, Math.sin(a) * MEO_R));
    }
    const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
    plane.add(new THREE.LineLoop(ringGeo, ringMat));
    orbitGroup.add(plane);

    for (let k = 0; k < 4; k++) {
      const sat = makeSatelliteMesh(false);
      sat.userData.plane = plane;
      sat.userData.phase = (k / 4) * Math.PI * 2 + p * 0.42;
      sat.userData.speed = 0.085;
      plane.add(sat);
      bgSats.push(sat);
    }
  }

  // 4 Hero Satellites arranged in clear visible sky geometry over India hemisphere (well separated horizontally & vertically!)
  const heroSpecs = [
    { name: 'SAT 1', lat: 40, lon: 46,  color: 0x38bdf8 },
    { name: 'SAT 2', lat: 38, lon: 106, color: 0xf59e0b },
    { name: 'SAT 3', lat: 14, lon: 96,  color: 0x10b981 },
    { name: 'SAT 4', lat: 22, lon: 74,  color: 0xf43f5e },
  ];

  const heroSats = heroSpecs.map((spec, idx) => {
    const sat = makeSatelliteMesh(true);
    sat.userData.baseLat = spec.lat;
    sat.userData.baseLon = spec.lon;
    sat.userData.idx = idx;
    sat.userData.accent = spec.color;

    // One-way radio beam line from Satellite -> India Pin
    const beamGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), INDIA_PIN_POS]);
    const beamMat = new THREE.LineBasicMaterial({ color: spec.color, transparent: true, opacity: 0.0 });
    const beam = new THREE.Line(beamGeo, beamMat);

    // Animated traveling signal pulse spheres down the beam
    const pulses = [];
    for (let j = 0; j < 3; j++) {
      const pm = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 12, 12),
        new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: 0.0 })
      );
      scene.add(pm);
      pulses.push(pm);
    }

    scene.add(beam);
    scene.add(sat);
    return { spec, sat, beam, beamMat, pulses };
  });

  // Drift Offset Ring around India Pin (shows unfixed Quartz Clock / Relativity Drift)
  const driftRingGeo = new THREE.RingGeometry(0.55, 0.68, 48);
  const driftRingMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide, transparent: true, opacity: 0.0 });
  const driftRing = new THREE.Mesh(driftRingGeo, driftRingMat);
  driftRing.position.copy(latLonToVec3(17.5, 81.2, EARTH_R + 0.08));
  driftRing.lookAt(driftRing.position.clone().multiplyScalar(2));
  scene.add(driftRing);

  function smoothstep(a, b, x) {
    const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }

  function update(t) {
    // Update background constellation motion (~14,000 km/hr orbit sweep)
    for (const sat of bgSats) {
      const ang = sat.userData.phase + t * sat.userData.speed;
      sat.position.set(Math.cos(ang) * MEO_R, 0, Math.sin(ang) * MEO_R);
      sat.lookAt(0, 0, 0);
    }

    // Subtle Earth rotation effect (camera tracks India cleanly)
    pinHalo.scale.setScalar(1 + 0.55 * ((t * 1.2) % 1));
    pinHalo.material.opacity = 0.85 * (1 - ((t * 1.2) % 1));

    // Hero satellites gently drift along orbital arcs near their anchors
    heroSats.forEach((h, i) => {
      const driftLon = h.spec.lon + Math.sin(t * 0.14 + i * 1.4) * 7.5;
      const driftLat = h.spec.lat + Math.cos(t * 0.11 + i * 1.1) * 5.0;
      const pos = latLonToVec3(driftLat, driftLon, MEO_R);
      h.sat.position.copy(pos);
      h.sat.lookAt(INDIA_PIN_POS);

      // Pulse core inside atomic clock
      const beat = 0.85 + 0.25 * Math.sin(t * 12.0 + i);
      h.sat.userData.core.scale.setScalar(beat);

      // Update beam endpoints
      const arr = h.beam.geometry.attributes.position.array;
      arr[0] = pos.x; arr[1] = pos.y; arr[2] = pos.z;
      arr[3] = INDIA_PIN_POS.x; arr[4] = INDIA_PIN_POS.y; arr[5] = INDIA_PIN_POS.z;
      h.beam.geometry.attributes.position.needsUpdate = true;

      // Staged visibility per act:
      // 18..34s: All 4 passive beams raining one-way
      // 34..65s: Hero SAT 4 zoomed atomic clock spotlight!
      // 65..90s: Sequential Sat 1 (66s) -> Sat 2 (70s) -> Sat 3 (74s) -> Sat 4 (81s)!
      // 90..156s: Full locked constellation
      let beamAlpha = 0.0;
      if (t >= 19.0 && t < 34.0) {
        beamAlpha = 0.48 * smoothstep(19.0, 21.5, t);
      } else if (t >= 34.0 && t < 65.0) {
        beamAlpha = i === 3 ? 0.72 : 0.15;
      } else if (t >= 65.0 && t < 90.0) {
        const unlockT = [67.0, 71.0, 74.5, 81.5][i];
        beamAlpha = 0.78 * smoothstep(unlockT, unlockT + 1.8, t);
      } else if (t >= 90.0) {
        beamAlpha = 0.55;
      }
      h.beamMat.opacity = beamAlpha;

      // Traveling one-way radio packets (always space -> Earth!)
      h.pulses.forEach((pm, j) => {
        const u = ((t * 0.75 + j / 3 + i * 0.18) % 1);
        pm.position.lerpVectors(pos, INDIA_PIN_POS, u);
        pm.material.opacity = beamAlpha > 0.2 ? Math.sin(u * Math.PI) * 0.92 : 0.0;
      });
    });

    // Unfixed quartz / relativity ring highlight between 78..86s and 117..126s
    const showQuartzErr = t >= 78.0 && t < 84.5 ? Math.sin(((t - 78.0) / 6.5) * Math.PI) : 0;
    const showRelErr = t >= 117.5 && t < 126.2 ? Math.sin(((t - 117.5) / 8.7) * Math.PI) : 0;
    driftRingMat.opacity = Math.max(showQuartzErr, showRelErr) * 0.85;
    driftRing.scale.setScalar(1 + 0.25 * Math.sin(t * 7.0));

    // Choreographed orbital camera moves per Reel 5 narrative
    let camPos, lookAtTarget;
    if (t < 19.0) {
      // Establishing global view behind Beat 1/2
      camPos = latLonToVec3(18, 79, 21.5);
      lookAtTarget = new THREE.Vector3(0, -0.4, 0);
    } else if (t < 34.0) {
      // MEO Constellation Reveal over India (pulls back to show 20,200 km orbital shell cleanly in top-mid viewport!)
      const u = smoothstep(19.0, 23.5, t);
      camPos = latLonToVec3(20 + u * 6, 78 + Math.sin(t * 0.18) * 14, 21.5 + u * 5.0);
      lookAtTarget = new THREE.Vector3(0, -1.6 * u, 0); // shifts Earth/constellation slightly up into clear y=350..1150 band
    } else if (t < 65.0) {
      // Hero Zoom onto SAT 4 Atomic Clock + Earth visible behind + Radio Pulse beam!
      const u = smoothstep(34.0, 38.0, t);
      const satPos = heroSats[3].sat.position;
      const outDir = satPos.clone().normalize();
      const offsetPos = satPos.clone().add(outDir.multiplyScalar(5.8)).add(new THREE.Vector3(-1.2, 1.4, 2.2));
      const widePos = latLonToVec3(24, 76, 25.5);
      camPos = widePos.lerp(offsetPos, u);
      lookAtTarget = new THREE.Vector3(0, -1.2, 0).lerp(satPos.clone().add(new THREE.Vector3(0, -1.65, 0)), u);
    } else if (t < 90.0) {
      // 4-Satellite Trilateration Cone View framing Earth + India pin + all 4 beams cleanly above y=835 matrix!
      const u = smoothstep(65.0, 68.5, t);
      const wideTri = latLonToVec3(20, 80, 27.5);
      const prevPos = heroSats[3].sat.position.clone().add(heroSats[3].sat.position.clone().normalize().multiplyScalar(5.8));
      camPos = prevPos.lerp(wideTri, u);
      lookAtTarget = new THREE.Vector3(0, -2.55, 0);
    } else if (t < 126.5) {
      // Einstein Relativity Side-Orbital Sweep showing orbital speed + gravity altitude difference
      const sweepLon = 78 + (t - 90.0) * 0.9;
      camPos = latLonToVec3(18, sweepLon, 25.0);
      lookAtTarget = new THREE.Vector3(0, -2.0, 0);
    } else {
      // Clean Series Finale Grand Orbital Orbit above India
      const finLon = 110 - smoothstep(126.5, 134.0, t) * 32;
      camPos = latLonToVec3(20, finLon, 24.5);
      lookAtTarget = new THREE.Vector3(0, -1.9, 0);
    }

    camera.position.copy(camPos);
    camera.lookAt(lookAtTarget);
    camera.updateMatrixWorld();

    renderer.render(scene, camera);
  }

  function project(x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(camera);
    if (v.z > 1) return null;
    return [
      (v.x * 0.5 + 0.5) * 1080,
      (-v.y * 0.5 + 0.5) * 1920,
    ];
  }

  return {
    update,
    project,
    getHeroPos: (idx) => heroSats[idx].sat.position,
    getPinPos: () => INDIA_PIN_POS,
  };
}
