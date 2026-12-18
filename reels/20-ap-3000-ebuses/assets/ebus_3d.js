// Three.js 3D Engine for Reel 20: AP 3,000 AC Electric & CNG Buses (2027)
// Exports window.EBus3D: init(w, h), render(t) -> HTMLCanvasElement
window.EBus3D = (() => {
  let renderer, scene, camera;
  let W = 1080, H = 1920;

  // Stage groups
  let dieselGroup, ebusGroup, ghatGroup, apMapGroup, chargerGroup;
  let dieselSmoke = [], regenArrows = [], chargePulses = [];
  let ebusBodyMats = [], ebusStripeMat, ebusShellMeshes = [];
  let ebusWheels = [], wheelChairLift, liftPlatform;
  let cityTowers = [];
  let cityAnchors = []; // { name, label, count, lat, lon, tier, tShow, worldPos }
  let lfpGlowMat, motorGlowMat, regenLineMat;

  // Helpers
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a), 0, 1);
  const eo = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const eio = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  function makeRoundedBox(w, h, d, color, opts = {}) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.35,
      metalness: opts.metalness ?? 0.25,
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
    });
    return new THREE.Mesh(geo, mat);
  }

  function makeLEDTexture(text, bg = '#0B1320', fg = '#FBBF24') {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 96;
    const g = c.getContext('2d');
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 96);
    g.strokeStyle = 'rgba(255,255,255,0.14)';
    g.lineWidth = 4;
    g.strokeRect(4, 4, 504, 88);
    g.fillStyle = fg;
    g.font = '800 42px "Helvetica Neue", Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 256, 48);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function buildBusModel(isElectric) {
    const g = new THREE.Group();
    const len = 7.4, h = 2.15, wid = 2.35;

    // Chassis base frame
    const chassis = makeRoundedBox(len * 0.96, 0.22, wid * 0.92, 0x1E293B, { roughness: 0.6, metalness: 0.5 });
    chassis.position.y = 0.48;
    chassis.castShadow = true;
    g.add(chassis);

    if (!isElectric) {
      // Old Diesel RTC Bus (weathered cream + brick red band, roof rack, exhaust pipe)
      const body = makeRoundedBox(len, h, wid, 0xE7DFC8, { roughness: 0.72, metalness: 0.08 });
      body.position.y = 1.66;
      body.castShadow = true;
      g.add(body);

      const band = makeRoundedBox(len + 0.02, 0.52, wid + 0.02, 0x991B1B, { roughness: 0.65 });
      band.position.y = 1.18;
      g.add(band);

      const winBand = makeRoundedBox(len * 0.88, 0.72, wid + 0.03, 0x263238, { roughness: 0.25, metalness: 0.4 });
      winBand.position.y = 1.96;
      g.add(winBand);

      const roof = makeRoundedBox(len * 0.85, 0.14, wid * 0.85, 0x64748B, { roughness: 0.75 });
      roof.position.y = 2.8;
      g.add(roof);

      // Diesel exhaust tailpipe + smoke puffs
      const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.8, 12),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.4 })
      );
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(-len / 2 - 0.2, 0.55, -0.75);
      g.add(pipe);

      for (let i = 0; i < 8; i++) {
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(0.24 + (i % 3) * 0.09, 12, 12),
          new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.95, transparent: true, opacity: 0.55 })
        );
        puff.userData.idx = i;
        g.add(puff);
        dieselSmoke.push(puff);
      }
    } else {
      // Modern APSRTC AC Electric Bus with X-Ray Shell & Internals
      // Main outer body shell (fades translucent in X-ray mode)
      const lowerMat = new THREE.MeshStandardMaterial({
        color: 0x16803C, roughness: 0.28, metalness: 0.32, transparent: true, opacity: 1
      });
      ebusBodyMats.push(lowerMat);
      const lowerShell = new THREE.Mesh(new THREE.BoxGeometry(len, 1.05, wid), lowerMat);
      lowerShell.position.y = 1.10;
      lowerShell.castShadow = true;
      g.add(lowerShell);
      ebusShellMeshes.push(lowerShell);

      // Accent livery stripe
      ebusStripeMat = new THREE.MeshStandardMaterial({
        color: 0xF8FAFC, roughness: 0.25, metalness: 0.2, transparent: true, opacity: 1
      });
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(len + 0.03, 0.22, wid + 0.03), ebusStripeMat);
      stripe.position.y = 1.48;
      g.add(stripe);
      ebusShellMeshes.push(stripe);

      // Panoramic flush glass cabin
      const cabinMat = new THREE.MeshStandardMaterial({
        color: 0x0F172A, roughness: 0.12, metalness: 0.65, transparent: true, opacity: 0.92
      });
      ebusBodyMats.push(cabinMat);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(len * 0.97, 0.92, wid * 0.98), cabinMat);
      cabin.position.y = 2.08;
      g.add(cabin);
      ebusShellMeshes.push(cabin);

      // Aerodynamic roof crown + AC pods
      const roofMat = new THREE.MeshStandardMaterial({
        color: 0xF1F5F9, roughness: 0.3, metalness: 0.2, transparent: true, opacity: 1
      });
      ebusBodyMats.push(roofMat);
      const roofCap = new THREE.Mesh(new THREE.BoxGeometry(len * 0.94, 0.20, wid * 0.92), roofMat);
      roofCap.position.y = 2.63;
      g.add(roofCap);
      ebusShellMeshes.push(roofCap);

      // Roof AC Condenser & Battery Thermal Pods
      for (const px of [-1.4, 1.1]) {
        const pod = makeRoundedBox(1.85, 0.24, 1.55, 0xCBD5E1, { roughness: 0.35, metalness: 0.3 });
        pod.position.set(px, 2.83, 0);
        g.add(pod);
        const vent = makeRoundedBox(1.5, 0.26, 1.1, 0x334155, { roughness: 0.6 });
        vent.position.set(px, 2.84, 0);
        g.add(vent);
      }

      // Front windscreen & LED destination display ("TIRUMALA · AP EV")
      const wind = makeRoundedBox(0.08, 1.12, wid * 0.90, 0x090D16, { roughness: 0.1, metalness: 0.8 });
      wind.position.set(len / 2 - 0.02, 2.0, 0);
      g.add(wind);

      const ledScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.55, 0.28),
        new THREE.MeshBasicMaterial({ map: makeLEDTexture('APSRTC 3000 EV · AC') })
      );
      ledScreen.rotation.y = Math.PI / 2;
      ledScreen.position.set(len / 2 + 0.03, 2.48, 0);
      g.add(ledScreen);

      // Side destination board
      const sideLed = new THREE.Mesh(
        new THREE.PlaneGeometry(1.6, 0.24),
        new THREE.MeshBasicMaterial({ map: makeLEDTexture('ZERO EMISSION AC', '#0B1320', '#34D399') })
      );
      sideLed.position.set(1.2, 2.42, wid / 2 + 0.02);
      g.add(sideLed);

      // Glowing DRL Headlights
      for (const zSign of [-1, 1]) {
        const hl = makeRoundedBox(0.08, 0.16, 0.42, 0xFFFFFF, {
          emissive: 0xFEF08A, emissiveIntensity: 1.4
        });
        hl.position.set(len / 2 + 0.01, 0.92, zSign * 0.82);
        g.add(hl);
      }

      // === INTERNAL X-RAY COMPONENTS ===
      // 1. Floor LFP Battery Pack Modules (underfloor array)
      lfpGlowMat = new THREE.MeshStandardMaterial({
        color: 0x10B981, emissive: 0x059669, emissiveIntensity: 0.85, roughness: 0.2, metalness: 0.4
      });
      const batTray = makeRoundedBox(4.0, 0.28, 1.75, 0x0F172A, { roughness: 0.4, metalness: 0.7 });
      batTray.position.set(0.15, 0.72, 0);
      g.add(batTray);

      for (let m = 0; m < 6; m++) {
        const cell = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.30, 1.56), lfpGlowMat);
        cell.position.set(-1.45 + m * 0.64, 0.76, 0);
        g.add(cell);
      }

      // 2. Rear Traction Electric Motor + Inverter
      motorGlowMat = new THREE.MeshStandardMaterial({
        color: 0xF59E0B, emissive: 0xD97706, emissiveIntensity: 0.9, roughness: 0.25, metalness: 0.6
      });
      const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.25, 20), motorGlowMat);
      motor.rotation.x = Math.PI / 2;
      motor.position.set(-2.35, 0.74, 0);
      g.add(motor);

      const inverter = makeRoundedBox(0.75, 0.42, 1.15, 0x38BDF8, {
        emissive: 0x0284C7, emissiveIntensity: 0.6, roughness: 0.3
      });
      inverter.position.set(-2.35, 1.22, 0);
      g.add(inverter);

      // 3. Regenerative Energy Flow Orbs (Motor -> LFP Battery)
      regenLineMat = new THREE.MeshBasicMaterial({ color: 0x4ADE80, transparent: true, opacity: 0 });
      for (let k = 0; k < 7; k++) {
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), regenLineMat);
        orb.userData.idx = k;
        g.add(orb);
        regenArrows.push(orb);
      }

      // 4. Low-profile passenger seats inside cabin (visible during X-Ray)
      for (let s = 0; s < 6; s++) {
        for (const zs of [-0.66, 0.66]) {
          const seat = makeRoundedBox(0.34, 0.42, 0.40, 0x3B82F6, { roughness: 0.55, transparent: true, opacity: 0.85 });
          seat.position.set(-1.6 + s * 0.72, 1.38, zs);
          g.add(seat);
        }
      }

      // 5. Accessible bay plate fixed inside doorway; hinged lift platform folds cleanly when stowed
      const bayPlate = makeRoundedBox(1.1, 0.04, 0.85, 0x2563EB, { emissive: 0x1D4ED8, emissiveIntensity: 0.3 });
      bayPlate.position.set(1.65, 0.62, wid / 2 - 0.42);
      g.add(bayPlate);

      wheelChairLift = new THREE.Group();
      wheelChairLift.position.set(1.65, 0.56, wid / 2 + 0.02);
      liftPlatform = makeRoundedBox(1.15, 0.08, 1.05, 0xF59E0B, {
        emissive: 0xB45309, emissiveIntensity: 0.35, roughness: 0.35
      });
      liftPlatform.position.set(0, 0, 0.45);
      wheelChairLift.add(liftPlatform);
      g.add(wheelChairLift);
    }

    // Wheels (4 wheels)
    const wheelXs = [-2.25, 2.25];
    const wheelZs = [-wid / 2 + 0.06, wid / 2 - 0.06];
    for (const wx of wheelXs) {
      for (const wz of wheelZs) {
        const wg = new THREE.Group();
        const tire = new THREE.Mesh(
          new THREE.CylinderGeometry(0.48, 0.48, 0.30, 24),
          new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 })
        );
        tire.rotation.x = Math.PI / 2;
        wg.add(tire);
        const rim = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.28, 0.32, 16),
          new THREE.MeshStandardMaterial({ color: isElectric ? 0xE2E8F0 : 0x94A3B8, metalness: 0.75, roughness: 0.25 })
        );
        rim.rotation.x = Math.PI / 2;
        wg.add(rim);
        wg.position.set(wx, 0.48, wz);
        g.add(wg);
        if (isElectric) ebusWheels.push(wg);
      }
    }

    return g;
  }

  function buildGhatRoadAndCharger() {
    ghatGroup = new THREE.Group();

    // Base display plinth / highway strip
    const road = makeRoundedBox(13, 0.26, 4.6, 0x1E293B, { roughness: 0.85, metalness: 0.05 });
    road.position.y = -0.13;
    road.receiveShadow = true;
    ghatGroup.add(road);

    // Dashed white road markings
    for (let i = -5; i <= 5; i++) {
      const dash = makeRoundedBox(0.65, 0.02, 0.12, 0xF8FAFC, { roughness: 0.5 });
      dash.position.set(i * 1.15, 0.01, 0);
      ghatGroup.add(dash);
    }

    // Tirumala Ghat Hill backdrop slab (shows during downhill regen beat)
    const hill = makeRoundedBox(12, 1.2, 3.0, 0x15803D, { roughness: 0.9 });
    hill.position.set(0, -0.7, -3.2);
    ghatGroup.add(hill);

    // Depot Fast Charger Station
    chargerGroup = new THREE.Group();
    const kiosk = makeRoundedBox(0.95, 2.75, 0.75, 0xF8FAFC, { roughness: 0.3, metalness: 0.2 });
    kiosk.position.set(0, 1.38, 0);
    chargerGroup.add(kiosk);

    const screen = makeRoundedBox(0.72, 0.65, 0.78, 0x0F172A, {
      emissive: 0x10B981, emissiveIntensity: 0.85
    });
    screen.position.set(0, 1.95, 0);
    chargerGroup.add(screen);

    const topCap = makeRoundedBox(1.02, 0.28, 0.82, 0x0284C7, { roughness: 0.25 });
    topCap.position.set(0, 2.78, 0);
    chargerGroup.add(topCap);

    // Curved energy cable from charger toward bus port
    const cablePts = [
      new THREE.Vector3(-0.35, 1.75, 0),
      new THREE.Vector3(-1.3, 2.35, 0.6),
      new THREE.Vector3(-2.1, 1.3, 1.15),
    ];
    const cableCurve = new THREE.CatmullRomCurve3(cablePts);
    const cableMesh = new THREE.Mesh(
      new THREE.TubeGeometry(cableCurve, 20, 0.055, 8, false),
      new THREE.MeshStandardMaterial({ color: 0x0EA5E9, emissive: 0x0284C7, emissiveIntensity: 0.5 })
    );
    chargerGroup.add(cableMesh);

    for (let p = 0; p < 5; p++) {
      const pulse = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0x38BDF8 })
      );
      pulse.userData = { curve: cableCurve, idx: p };
      chargerGroup.add(pulse);
      chargePulses.push(pulse);
    }

    chargerGroup.position.set(2.9, 0, -2.15);
    chargerGroup.visible = false;
    ghatGroup.add(chargerGroup);

    scene.add(ghatGroup);
  }

  function buildAPMap3D() {
    apMapGroup = new THREE.Group();
    const dists = window.AP_DISTRICTS_28 || [];
    // Compute lon/lat bounds centered around AP (~80.2 lon, 16.0 lat)
    const cLon = 80.25, cLat = 15.95, scale = 1.65;
    const toXZ = (lon, lat) => [
      (lon - cLon) * scale * 0.94,
      -(lat - cLat) * scale
    ];

    const regionColors = {
      'North Andhra': 0xD9E6D4,
      'Godavari': 0xC8E1D3,
      'Coastal AP': 0xEFE5C8,
      'Rayalaseema': 0xEAD7B7
    };

    for (const d of dists) {
      for (const ring of d.polys) {
        if (!ring || ring.length < 3) continue;
        const shape = new THREE.Shape();
        ring.forEach((pt, idx) => {
          const [x, z] = toXZ(pt[0], pt[1]);
          if (idx === 0) shape.moveTo(x, -z);
          else shape.lineTo(x, -z);
        });
        const ext = new THREE.ExtrudeGeometry(shape, {
          depth: 0.24,
          bevelEnabled: true,
          bevelThickness: 0.03,
          bevelSize: 0.025,
          bevelSegments: 2
        });
        const col = regionColors[d.region] || 0xE6E0CE;
        const mesh = new THREE.Mesh(
          ext,
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.58, metalness: 0.08 })
        );
        mesh.rotation.x = -Math.PI / 2;
        mesh.receiveShadow = true;
        mesh.castShadow = true;
        apMapGroup.add(mesh);
      }
    }

    // Verified Sanctioned & Key Corridor Cities (exact FACTS.md allocations)
    cityAnchors = [
      // Tier 100 (Red-Crimson)
      { label: 'Visakhapatnam', count: 100, lat: 17.6868, lon: 83.2185, tier: '100', color: 0xDC2626, tShow: 19.6 },
      { label: 'Vijayawada',    count: 100, lat: 16.5062, lon: 80.6480, tier: '100', color: 0xDC2626, tShow: 20.5 },
      { label: 'Guntur',        count: 100, lat: 16.3067, lon: 80.4365, tier: '100', color: 0xDC2626, tShow: 21.3 },
      { label: 'Nellore',       count: 100, lat: 14.4426, lon: 79.9865, tier: '100', color: 0xDC2626, tShow: 22.1 },
      // Tier 50 (Cobalt Blue)
      { label: 'Amaravati',     count: 50,  lat: 16.5417, lon: 80.5150, tier: '50',  color: 0x2563EB, tShow: 23.4 },
      { label: 'Kakinada',      count: 50,  lat: 16.9891, lon: 82.2475, tier: '50',  color: 0x2563EB, tShow: 24.3 },
      { label: 'Rajahmundry',   count: 50,  lat: 17.0005, lon: 81.8040, tier: '50',  color: 0x2563EB, tShow: 25.2 },
      { label: 'Kurnool',       count: 50,  lat: 15.8281, lon: 78.0373, tier: '50',  color: 0x2563EB, tShow: 26.9 },
      { label: 'Kadapa',        count: 50,  lat: 14.4673, lon: 78.8242, tier: '50',  color: 0x2563EB, tShow: 27.8 },
      { label: 'Anantapur',     count: 50,  lat: 14.6819, lon: 77.6006, tier: '50',  color: 0x2563EB, tShow: 28.7 },
      { label: 'Tirupati City', count: 50,  lat: 13.6288, lon: 79.4192, tier: '50',  color: 0x2563EB, tShow: 29.8 },
      // Tier 300 (Tirumala Ghat Golden-Emerald Spire)
      { label: 'Tirumala Ghat', count: 300, lat: 13.6833, lon: 79.3472, tier: '300', color: 0xD97706, tShow: 31.4 },
      // Godavari Pushkarams CNG belt (shown 38.8+)
      { label: 'Godavari CNG',  count: 500, lat: 17.1800, lon: 81.6500, tier: 'cng', color: 0x0F766E, tShow: 38.8 }
    ];

    for (const c of cityAnchors) {
      const [wx, wz] = toXZ(c.lon, c.lat);
      c.wx = wx;
      c.wz = wz;
      const barH = c.tier === '300' ? 2.15 : (c.tier === 'cng' ? 1.85 : (c.tier === '100' ? 1.35 : 0.85));
      const tg = new THREE.Group();
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.14, barH, 16),
        new THREE.MeshStandardMaterial({
          color: c.color, emissive: c.color, emissiveIntensity: 0.35, roughness: 0.25, metalness: 0.3
        })
      );
      pillar.position.y = barH / 2 + 0.25;
      tg.add(pillar);

      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 14, 14),
        new THREE.MeshStandardMaterial({ color: 0xFFFFFF, emissive: c.color, emissiveIntensity: 0.6 })
      );
      cap.position.y = barH + 0.35;
      tg.add(cap);

      tg.position.set(wx, 0, wz);
      tg.scale.set(1, 0.001, 1);
      apMapGroup.add(tg);
      cityTowers.push({ group: tg, cfg: c, barH });
    }

    // 29 Depot small pins (1,450 tender wave shown 35.8..41.8)
    const depotDots = dists.map((d, i) => ({
      name: d.name,
      xz: toXZ(d.cx, d.cy),
      tShow: 35.6 + (i / Math.max(1, dists.length)) * 2.2
    }));
    for (const dp of depotDots) {
      const dot = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.36, 10),
        new THREE.MeshStandardMaterial({ color: 0x059669, emissive: 0x047857, emissiveIntensity: 0.45 })
      );
      dot.rotation.x = Math.PI;
      dot.position.set(dp.xz[0], 0.55, dp.xz[1]);
      dot.visible = false;
      dot.userData.tShow = dp.tShow;
      dot.userData.isDepotPin = true;
      apMapGroup.add(dot);
    }

    apMapGroup.visible = false;
    scene.add(apMapGroup);
  }

  function init(w = 1080, h = 1920) {
    W = w; H = h;
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setSize(W, H, false);
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 120);

    // Three-point warm architectural studio lighting
    const hemi = new THREE.HemisphereLight(0xFFFBF2, 0x8FA4B8, 0.85);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xFFF5E0, 1.45);
    key.position.set(7, 13, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xCFE8FF, 0.65);
    fill.position.set(-8, 6, 5);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xFDE68A, 0.45);
    rim.position.set(0, 5, -9);
    scene.add(rim);

    buildGhatRoadAndCharger();
    dieselGroup = buildBusModel(false);
    ebusGroup = buildBusModel(true);
    scene.add(dieselGroup);
    scene.add(ebusGroup);
    buildAPMap3D();

    return renderer.domElement;
  }

  // Returns screen-space projected city pins during map beat for crisp 2D overlays
  function getProjectedCityPins(t) {
    if (!apMapGroup || !apMapGroup.visible) return [];
    apMapGroup.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
    const out = [];
    for (const item of cityTowers) {
      const { cfg, barH } = item;
      if (t < cfg.tShow - 0.1) continue;
      if (cfg.tier === 'cng' && t < 38.6) continue;
      // During Tender & Godavari CNG beat (33.5+), hide old 100/50 text pills to avoid clutter while towers stay visible
      if (t >= 33.4 && (cfg.tier === '100' || cfg.tier === '50')) continue;
      const worldPt = new THREE.Vector3(cfg.wx, barH + 0.55, cfg.wz);
      worldPt.applyMatrix4(apMapGroup.matrixWorld);
      const ndc = worldPt.clone().project(camera);
      const sx = (ndc.x * 0.5 + 0.5) * W;
      const sy = (-ndc.y * 0.5 + 0.5) * H;
      if (sx < 50 || sx > W - 50 || sy < 410 || sy > 1190) continue;
      out.push({
        label: cfg.label,
        count: cfg.count,
        tier: cfg.tier,
        x: sx,
        y: sy,
        u: eo(seg(t, cfg.tShow, cfg.tShow + 0.45))
      });
    }
    return out;
  }

  function render(t) {
    const inMapBeat = (t >= 13.7 && t < 41.75);

    // 1. Toggle Bus vs 3D AP Map Stage
    apMapGroup.visible = inMapBeat;
    ghatGroup.visible = !inMapBeat;
    dieselGroup.visible = !inMapBeat && t < 6.8;
    ebusGroup.visible = !inMapBeat;

    if (inMapBeat) {
      // === AP 3D MAP MODE (13.7s - 41.75s) ===
      // Camera pans from Whole AP overview -> Coastal/Capital -> Rayalaseema/Tirumala -> 29 Depots & Godavari
      let camPos = new THREE.Vector3(0, 14.5, 13.5);
      let lookAt = new THREE.Vector3(0.2, 0.4, -0.4);

      if (t < 19.6) {
        // Overview of entire Andhra Pradesh framed inside vertical active stage
        const u = eio(seg(t, 13.7, 19.6));
        camPos.set(lerp(0.6, 0.4, u), lerp(21.5, 19.5, u), lerp(18.5, 16.5, u));
        lookAt.set(0.5, 0.4, -0.3);
      } else if (t < 26.8) {
        // Coastal AP + North Andhra + Godavari focus (wide enough so Vizag stays inside)
        const u = eio(seg(t, 19.6, 26.8));
        camPos.set(lerp(0.4, 3.2, u), lerp(19.5, 17.5, u), lerp(16.5, 14.5, u));
        lookAt.set(lerp(0.5, 2.2, u), 0.5, lerp(-0.3, -1.2, u));
      } else if (t < 33.4) {
        // Rayalaseema + Dramatic Tilt to Tirumala Ghat 300 Spire
        const u = eio(seg(t, 26.8, 33.0));
        camPos.set(lerp(3.2, -3.2, u), lerp(17.5, 13.5, u), lerp(14.5, 13.2, u));
        lookAt.set(lerp(2.2, -1.5, u), 0.7, lerp(-1.2, 2.4, u));
      } else {
        // Zoom back out to show all 29 depots (1,450 tender) + Godavari CNG belt cleanly
        const u = eio(seg(t, 33.4, 38.5));
        camPos.set(lerp(-3.2, 0.6, u), lerp(13.5, 20.5, u), lerp(13.2, 17.2, u));
        lookAt.set(lerp(-1.5, 0.5, u), 0.5, lerp(2.4, -0.4, u));
      }

      camera.position.copy(camPos);
      camera.lookAt(lookAt);

      // Animate towers popping up cleanly
      for (const item of cityTowers) {
        const { group, cfg } = item;
        const showT = cfg.tShow;
        if (cfg.tier === 'cng' && t < 38.6) {
          group.scale.y = 0.001;
        } else {
          const u = eo(seg(t, showT, showT + 0.48));
          group.scale.y = Math.max(0.001, u);
        }
      }

      // 29 Depot pins appear for 1,450 tender beat
      apMapGroup.traverse(obj => {
        if (obj.userData && obj.userData.isDepotPin) {
          obj.visible = t >= 35.8 && t >= obj.userData.tShow;
          if (obj.visible) {
            obj.position.y = 0.55 + Math.sin(t * 4 + obj.position.x) * 0.06;
          }
        }
      });

    } else {
      // === 3D BUS HERO / LIVERY / X-RAY / ECONOMICS MODE ===
      // Beat 1 & 2 (0 - 13.7s): Diesel drives out left, gleaming Electric Bus enters center stage
      let busX = 0, roadSlope = 0, xrayAlpha = 0, liftOpen = 0;

      if (t < 6.8) {
        // Diesel bus puffing smoke then leaving left; full e-bus enters center frame
        const depart = eio(seg(t, 2.0, 5.2));
        dieselGroup.position.set(lerp(-0.4, -14.5, depart), 0, -0.35);
        for (const puff of dieselSmoke) {
          const ph = ((t * 1.6 + puff.userData.idx * 0.28) % 1.8) / 1.8;
          puff.position.set(-3.9 - ph * 2.6, 0.6 + ph * 1.4, -0.75 + Math.sin(ph * 5) * 0.15);
          const sc = 0.7 + ph * 1.5;
          puff.scale.set(sc, sc, sc);
          puff.material.opacity = (1 - ph) * 0.55 * (1 - depart);
        }
        const arrive = eo(seg(t, 2.2, 6.2));
        busX = lerp(13.5, 0.0, arrive);
        camera.position.set(lerp(13.0, 12.0, arrive), 4.9, 16.8);
        camera.lookAt(0, 1.0, 0);
      } else if (t < 13.7) {
        // Proof beat: full 3/4 orbit around gleaming EV Bus (entire bus fits cleanly in frame)
        const orb = seg(t, 6.8, 13.7);
        const ang = lerp(0.82, 0.38, orb);
        camera.position.set(Math.sin(ang) * 18.2, lerp(5.1, 4.6, orb), Math.cos(ang) * 18.2);
        camera.lookAt(0, 1.0, 0);
      } else if (t < 52.15) {
        // Beat 4 (41.75 - 52.15s): APSRTC 3-Color Coding Showcase (Red -> Green -> Blue)
        const ang = 0.68 + Math.sin((t - 41.75) * 0.55) * 0.16;
        camera.position.set(Math.sin(ang) * 18.0, 4.7, Math.cos(ang) * 18.0);
        camera.lookAt(0, 1.0, 0);
      } else if (t < 68.91) {
        // Beat 5 (52.15 - 68.91s): X-RAY CUTAWAY (LFP Battery -> Tirumala Downhill Regen -> Fast Charger)
        xrayAlpha = eo(seg(t, 52.2, 53.3));
        if (t < 59.4) {
          camera.position.set(7.8, 4.3, 15.8);
          camera.lookAt(0, 0.9, 0);
        } else if (t < 67.2) {
          const gU = eio(seg(t, 59.4, 60.8)) * (1 - eio(seg(t, 66.4, 67.2)));
          roadSlope = -0.17 * gU;
          camera.position.set(8.2, 4.6, 16.4);
          camera.lookAt(-0.2, 0.9, 0);
        } else {
          chargerGroup.visible = true;
          xrayAlpha = 0.35;
          camera.position.set(9.2, 5.0, 16.8);
          camera.lookAt(0.6, 1.0, -0.4);
        }
      } else {
        // Beat 6 (68.91 - 85.78s): Cost ₹2Cr / ₹50km + Wheelchair Lift + Final CTA Hero
        chargerGroup.visible = false;
        xrayAlpha = 0;
        const u = seg(t, 68.91, 85.78);
        if (t >= 75.5 && t <= 81.2) {
          liftOpen = eio(seg(t, 75.5, 76.7)) * (1 - eio(seg(t, 80.2, 81.2)));
        }
        const ang = lerp(0.58, 0.92, u);
        camera.position.set(Math.sin(ang) * 17.8, 4.6, Math.cos(ang) * 17.8);
        camera.lookAt(0.1, 0.95, 0);
      }

      if (t < 67.2 || t >= 68.91) chargerGroup.visible = false;

      // Apply road / bus slope & wheel rotation
      ghatGroup.rotation.z = roadSlope;
      ebusGroup.rotation.z = roadSlope;
      ebusGroup.position.set(busX, roadSlope === 0 ? 0 : -0.1, 0);

      const spin = (t < 6.8 || (t >= 59.4 && t < 67.2)) ? t * 4.5 : t * 1.2;
      for (const wMesh of ebusWheels) wMesh.rotation.z = -spin;

      // Livery color coding (41.75 - 52.15s)
      let lowerHex = 0x16803C; // default EV Emerald Green
      let stripeHex = 0xF8FAFC;
      if (t >= 44.0 && t < 46.4) {
        lowerHex = 0xC81E2B; // RED: Long-route Super Luxury
        stripeHex = 0xFDE68A;
      } else if (t >= 46.4 && t < 47.9) {
        lowerHex = 0x16803C; // GREEN: City & Local EVs
        stripeHex = 0xF8FAFC;
      } else if (t >= 47.9 && t < 51.8) {
        lowerHex = 0x1D4ED8; // BLUE: Inter-city AC Express
        stripeHex = 0xE0F2FE;
      }
      ebusBodyMats[0].color.setHex(lowerHex);
      ebusStripeMat.color.setHex(stripeHex);

      // X-Ray Cutaway Transparency & Regen Orb Animation
      const bodyOp = lerp(1.0, 0.17, xrayAlpha);
      const cabinOp = lerp(0.92, 0.14, xrayAlpha);
      ebusBodyMats[0].opacity = bodyOp;
      ebusBodyMats[1].opacity = cabinOp;
      ebusBodyMats[2].opacity = lerp(1.0, 0.25, xrayAlpha);
      ebusStripeMat.opacity = bodyOp;

      const isRegen = t >= 60.2 && t < 67.25;
      regenLineMat.opacity = isRegen ? 0.95 : 0.0;
      if (isRegen) {
        lfpGlowMat.emissiveIntensity = 0.9 + Math.sin(t * 8) * 0.45;
        for (const orb of regenArrows) {
          const p = ((t * 1.15 + orb.userData.idx * (1 / 7)) % 1.0);
          orb.position.set(lerp(-2.35, 0.65, p), 0.78 + Math.sin(p * Math.PI) * 0.25, 0.85);
          orb.scale.setScalar(0.85 + Math.sin(p * Math.PI) * 0.45);
        }
      } else {
        lfpGlowMat.emissiveIntensity = 0.75;
      }

      // Fast charger cable pulse
      if (chargerGroup.visible) {
        for (const pulse of chargePulses) {
          const p = ((t * 1.4 + pulse.userData.idx * 0.2) % 1.0);
          pulse.position.copy(pulse.userData.curve.getPoint(p));
        }
      }

      // Wheelchair boarding ramp deploy (hidden cleanly inside skirt when liftOpen ~ 0)
      if (wheelChairLift) {
        wheelChairLift.visible = liftOpen > 0.03;
        wheelChairLift.rotation.x = lerp(0.0, -0.22, liftOpen);
        wheelChairLift.position.y = lerp(0.45, 0.14, liftOpen);
        wheelChairLift.position.z = 2.35 / 2 + lerp(-0.35, 0.05, liftOpen);
      }
    }

    renderer.render(scene, camera);
    return renderer.domElement;
  }

  return { init, render, getProjectedCityPins };
})();
