const SAVE_KEY = 'bd_rajmistri_megacity_v9';

// --- Site Stockyard Piles, Tubewell, Mixing Pit & Mixer Machine ---
const stockVisuals = { bricks: null, cement: null, sand: null, rod: null, wood: null };
(function buildSiteStockyard() {
  function addStockPile(x, z, color, title, type, label, key, meshFn) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const m = meshFn();
    g.add(m);
    stockVisuals[key] = m;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.8, 6), woodMat);
    post.position.y = 0.9;
    g.add(post);
    const sb = createSignBoard(title, color, '#fff', 1.8, 0.5);
    sb.position.set(0, 1.85, 0);
    g.add(sb);
    scene.add(g);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.0, 2.4), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(x, 1.0, z);
    scene.add(hit);
    interactables.push({ mesh: hit, type, label });
  }
  addStockPile(-7.2, 4.2, '#991b1b', 'Bricks / ইট', 'take_bricks', '[E] Take Bricks', 'bricks', () => new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.1, 1.4), brickMat));
  addStockPile(-7.2, 0.8, '#475569', 'Cement / সিমেন্ট', 'take_cement', '[E] Take Cement Bag', 'cement', () => new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 1.2), concreteMat));
  addStockPile(-7.2, -6.2, '#92400e', 'Sand / বালু-খোয়া', 'take_sand', '[E] Take Sand & Khoaa', 'sand', () => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.0, 10), new THREE.MeshStandardMaterial({ color: 0xc9af77 }));
    c.position.y = 0.5;
    return c;
  });
  addStockPile(6.8, -4.5, '#1e40af', 'Steel / রড', 'take_rod', '[E] Take Steel Rods', 'rod', () => new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.4, 1.2), rebarMat));
  addStockPile(6.8, 4.5, '#065f46', 'Wood / কাঠ-বাঁশ', 'take_wood', '[E] Take Wood & Bamboo', 'wood', () => new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 1.2), woodMat));
})();

(function buildTubewell() {
  const g = new THREE.Group();
  g.position.set(-4.2, 0, 6.2);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.3, 8), rebarMat);
  pipe.position.y = 0.65;
  g.add(pipe);
  const sb = createSignBoard('Tubewell', '#0284c7', '#fff', 1.6, 0.45);
  sb.position.set(0, 1.8, 0);
  g.add(sb);
  scene.add(g);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.0, 1.6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(-4.2, 1.0, 6.2);
  scene.add(hit);
  interactables.push({ mesh: hit, type: 'tubewell', label: '[E] Pump Water into Bucket [4]' });
})();

let siteMixerBowl = null;
const pitWetMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.65, 0.14, 16), wetConcreteMat);
(function buildMixingPit() {
  const g = new THREE.Group();
  g.position.set(-6.0, 0, -2.5);

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.2, 1.4), rebarMat);
  chassis.position.y = 0.35;
  g.add(chassis);
  [[-0.8, -0.75], [0.8, -0.75], [-0.8, 0.75], [0.8, 0.75]].forEach(([wx, wz]) => {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 10), sharedShoeMat);
    wh.rotation.x = Math.PI / 2;
    wh.position.set(wx, 0.32, wz);
    g.add(wh);
  });
  const engine = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 0.9), getCachedMat(0x15803d));
  engine.position.set(-0.65, 0.8, 0);
  g.add(engine);

  [-0.55, 0.55].forEach(sz => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 6), rebarMat);
    leg.position.set(0.35, 0.95, sz);
    g.add(leg);
  });

  const bowlPivot = new THREE.Group();
  bowlPivot.position.set(0.35, 1.45, 0);
  bowlPivot.rotation.z = -0.52;
  siteMixerBowl = new THREE.Group();

  const bowlMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4, metalness: 0.35, side: THREE.DoubleSide });
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 0.68, 1.2, 16, 1, true), bowlMat);
  siteMixerBowl.add(bowl);
  const bottom = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.08, 16), bowlMat);
  bottom.position.y = -0.58;
  siteMixerBowl.add(bottom);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.05, 8, 20), rebarMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.6;
  siteMixerBowl.add(rim);

  pitWetMesh.position.y = -0.15;
  pitWetMesh.visible = false;
  siteMixerBowl.add(pitWetMesh);

  bowlPivot.add(siteMixerBowl);
  g.add(bowlPivot);

  const sb = createSignBoard('ঢালাই মিক্সার বাটি [E]', '#334155', '#fde047', 2.6, 0.6);
  sb.position.set(0, 2.75, 0);
  g.add(sb);
  scene.add(g);

  const hit = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.6, 3.0), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(-6.0, 1.3, -2.5);
  scene.add(hit);
  interactables.push({ mesh: hit, type: 'mixer_pit', label: '[E] ঢালাই মিক্সার বাটি চালু করুন' });
})();

const mixerGroup = new THREE.Group();
mixerGroup.position.set(-4.2, 0, -4.5);
const mixerBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 1.0), rebarMat);
mixerBase.position.y = 0.25;
mixerGroup.add(mixerBase);
const mixerDrum = new THREE.Mesh(
  new THREE.CylinderGeometry(0.6, 0.7, 1.1, 10),
  new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4, metalness: 0.3 })
);
mixerDrum.position.y = 0.95;
mixerDrum.rotation.z = 0.55;
mixerGroup.add(mixerDrum);
mixerGroup.visible = false;
scene.add(mixerGroup);

// --- Pillars, Walls & Bamboo Roof ---
const PILLAR_H = 2.15;
const PILLAR_POS = [
  { name: 'Front-Left Pillar', x: -2.6, z: 2.1 },
  { name: 'Front-Right Pillar', x: 2.6, z: 2.1 },
  { name: 'Back-Left Pillar', x: -2.6, z: -2.1 },
  { name: 'Back-Right Pillar', x: 2.6, z: -2.1 }
];
const pillars = [];

PILLAR_POS.forEach((pos, idx) => {
  const g = new THREE.Group();
  g.position.set(pos.x, 0.26, pos.z);
  const rebarGroup = new THREE.Group();
  [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]].forEach(([rx, rz]) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, PILLAR_H, 6), rebarMat);
    rod.position.set(rx, PILLAR_H / 2, rz);
    rebarGroup.add(rod);
  });
  for (let y = 0.3; y < PILLAR_H; y += 0.45) {
    const ring = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.32), rebarMat);
    ring.position.y = y;
    rebarGroup.add(ring);
  }
  rebarGroup.visible = false;
  g.add(rebarGroup);

  const plankMeshes = [
    { px: 0, pz: 0.24, ry: 0 },
    { px: 0, pz: -0.24, ry: 0 },
    { px: -0.24, pz: 0, ry: Math.PI / 2 },
    { px: 0.24, pz: 0, ry: Math.PI / 2 }
  ].map(d => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.54, PILLAR_H, 0.06), woodMat);
    m.position.set(d.px, PILLAR_H / 2, d.pz);
    m.rotation.y = d.ry;
    m.castShadow = true;
    m.visible = false;
    g.add(m);
    return m;
  });

  const nailSpots = [
    { nx: 0, ny: 0.65, nz: 0.29 },
    { nx: 0, ny: 1.55, nz: 0.29 },
    { nx: 0.29, ny: 1.1, nz: 0 },
    { nx: -0.29, ny: 1.1, nz: 0 }
  ].map((nd, nIdx) => {
    const nm = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), nailGhostMat.clone());
    nm.position.set(nd.nx, nd.ny, nd.nz);
    nm.visible = false;
    g.add(nm);
    return { idx: nIdx, hits: 0, mesh: nm };
  });

  const concreteFill = new THREE.Mesh(new THREE.BoxGeometry(0.42, PILLAR_H, 0.42), wetConcreteMat);
  concreteFill.position.y = PILLAR_H / 2;
  concreteFill.visible = false;
  g.add(concreteFill);

  const solidPillar = new THREE.Mesh(new THREE.BoxGeometry(0.48, PILLAR_H, 0.48), concreteMat);
  solidPillar.position.y = PILLAR_H / 2;
  solidPillar.castShadow = true;
  solidPillar.visible = false;
  g.add(solidPillar);

  const ghostBox = new THREE.Mesh(new THREE.BoxGeometry(0.6, PILLAR_H, 0.6), ghostMat.clone());
  ghostBox.position.y = PILLAR_H / 2;
  g.add(ghostBox);

  const hitbox = new THREE.Mesh(new THREE.BoxGeometry(0.75, PILLAR_H + 0.2, 0.75), new THREE.MeshBasicMaterial({ visible: false }));
  hitbox.position.y = PILLAR_H / 2;
  g.add(hitbox);
  scene.add(g);

  const solidBox = addSolidBox(pos.x, pos.z, 0.52, 0.52, 2.5);
  solidBox.enabled = false;
  const pObj = { index: idx, name: pos.name, stage: 'rebar', planksPlaced: 0, pours: 0, curing: 0, rebarGroup, plankMeshes, nailSpots, concreteFill, solidPillar, ghostBox, hitbox, solidBox };
  hitbox.userData.pillar = pObj;
  nailSpots.forEach(ns => { ns.mesh.userData.nailSpot = { pillar: pObj, spot: ns }; });
  pillars.push(pObj);
});

const wallBricks = [];
(function buildWallSlots() {
  const slots = [];
  for (let layer = 0; layer < 2; layer++) {
    const y = 0.26 + 0.52 + layer * 1.06;
    for (let i = 0; i < 4; i++) { if (i !== 1 && i !== 2) slots.push({ x: -1.5 + i * 1.0, y, z: 2.1, ry: 0, w: 0.98, d: 0.38 }); }
    for (let i = 0; i < 4; i++) { if (!(layer === 1 && (i === 1 || i === 2))) slots.push({ x: -1.5 + i * 1.0, y, z: -2.1, ry: 0, w: 0.98, d: 0.38 }); }
    for (let j = 0; j < 3; j++) {
      if (layer === 1 && j === 1) continue;
      slots.push({ x: -2.6, y, z: -1.0 + j * 1.0, ry: Math.PI / 2, w: 0.38, d: 0.98 });
      slots.push({ x: 2.6, y, z: -1.0 + j * 1.0, ry: Math.PI / 2, w: 0.38, d: 0.98 });
    }
  }
  slots.forEach((s, idx) => {
    const geo = new THREE.BoxGeometry(0.98, 1.02, 0.38);
    const ghost = new THREE.Mesh(geo, ghostMat.clone());
    ghost.position.set(s.x, s.y, s.z);
    ghost.rotation.y = s.ry;
    ghost.visible = false;
    scene.add(ghost);
    const real = new THREE.Mesh(geo, brickMat);
    real.position.set(s.x, s.y, s.z);
    real.rotation.y = s.ry;
    real.castShadow = true;
    real.visible = false;
    scene.add(real);
    const solidBox = addSolidBox(s.x, s.z, s.w, s.d, 2.5);
    solidBox.enabled = false;
    const wb = { index: idx, built: false, ghost, real, solidBox };
    ghost.userData.wallBrick = wb;
    wallBricks.push(wb);
  });
})();

const roofData = { stage: 'locked', curing: 0, bambooProps: [], ceilingPlanks: [], rebarGrids: [], concreteSlabs: [], finalRoofMesh: null };
const roofWalkBox = { minX: -3.0, maxX: 3.0, minZ: -2.5, maxZ: 2.5, topY: 2.58, enabled: false };
walkableBoxes.push(roofWalkBox);

(function buildRoofSystem() {
  for (let x = -1.6; x <= 1.7; x += 1.6) {
    for (let z = -1.2; z <= 1.3; z += 1.2) {
      const ghost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 6), ghostMat.clone());
      ghost.position.set(x, 1.36, z);
      ghost.visible = false;
      scene.add(ghost);
      const real = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.2, 8), bambooMat);
      real.position.set(x, 1.36, z);
      real.castShadow = true;
      real.visible = false;
      scene.add(real);
      const bp = { placed: false, ghost, real };
      ghost.userData.roofBamboo = bp;
      roofData.bambooProps.push(bp);
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = -2.35 + i * 0.94, geo = new THREE.BoxGeometry(0.9, 0.08, 4.8);
    const ghost = new THREE.Mesh(geo, ghostMat.clone());
    ghost.position.set(x, 2.48, 0);
    ghost.visible = false;
    scene.add(ghost);
    const real = new THREE.Mesh(geo, woodMat);
    real.position.set(x, 2.48, 0);
    real.castShadow = true;
    real.visible = false;
    scene.add(real);
    const cp = { placed: false, nailed: false, ghost, real };
    ghost.userData.roofPlank = cp;
    real.userData.roofPlankNail = cp;
    roofData.ceilingPlanks.push(cp);
  }
  [[-1.4, -1.1], [1.4, -1.1], [-1.4, 1.1], [1.4, 1.1]].forEach(([rx, rz]) => {
    const geo = new THREE.BoxGeometry(2.6, 0.05, 2.1);
    const ghost = new THREE.Mesh(geo, ghostMat.clone());
    ghost.position.set(rx, 2.55, rz);
    ghost.visible = false;
    scene.add(ghost);
    const real = new THREE.Mesh(geo, rebarMat);
    real.position.set(rx, 2.55, rz);
    real.visible = false;
    scene.add(real);
    const rg = { placed: false, ghost, real };
    ghost.userData.roofRebar = rg;
    roofData.rebarGrids.push(rg);
  });
  [[-1.4, -1.1], [1.4, -1.1], [-1.4, 1.1], [1.4, 1.1]].forEach(([rx, rz]) => {
    const geo = new THREE.BoxGeometry(2.8, 0.16, 2.3);
    const ghost = new THREE.Mesh(geo, ghostMat.clone());
    ghost.position.set(rx, 2.62, rz);
    ghost.visible = false;
    scene.add(ghost);
    const real = new THREE.Mesh(geo, wetConcreteMat);
    real.position.set(rx, 2.62, rz);
    real.castShadow = true;
    real.visible = false;
    scene.add(real);
    const cs = { poured: false, ghost, real };
    ghost.userData.roofConcrete = cs;
    roofData.concreteSlabs.push(cs);
  });
  const finalSlab = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.2, 5.0), concreteMat);
  finalSlab.position.set(0, 2.62, 0);
  finalSlab.castShadow = true;
  finalSlab.visible = false;
  scene.add(finalSlab);
  roofData.finalRoofMesh = finalSlab;
})();

const fpHand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.34), woodMat);
fpHand.position.set(0.35, -0.3, -0.5);
camera.add(fpHand);
scene.add(camera);

// --- State & Save/Load ---
const state = {
  started: false, modalOpen: false, mapOpen: false, settingsOpen: false, inCutscene: false,
  bathing: false, playingFootball: false, footballGoals: 0,
  lang: 'en', shadowsOn: true, cameraMode: '3rd',
  taka: 500, malikClaimed: [false, false, false, false],
  helperHired: false, painterHired: false, mixerBought: false,
  tool: 0, riding: false, bikeSpeed: 0,
  inv: { wood: 0, nails: 12, rod: 0, wire: 4, bamboo: 0, bricks: 0, cement: 0, sand: 0, khoaa: 0 },
  siteStock: { bricks: 10, cement: 2, sand: 4, khoaa: 4, rod: 2, wood: 4, bamboo: 0 },
 pit: { cement: 0, sand: 0, khoaa: 0, water: 0, stir: 0, concreteReady: 0, mortarReady: 0, isMixing: false, mixTimer: 0, mixType: '' },
  bucket: { type: 'empty', count: 0 },
  activeOrders: [], truckState: 'idle', truckPayload: null, swing: 0
};

const player = { pos: new THREE.Vector3(-4, 0, 8.5), velY: 0, onGround: true, yaw: 0, pitch: -0.2 };
const keys = {};
let isDragging = false, dragDist = 0, lastMouse = { x: 0, y: 0 };

function refreshAllVisuals() {
  pillars.forEach(p => {
    p.ghostBox.visible = ['rebar', 'shutter', 'pour', 'strip'].includes(p.stage);
    p.rebarGroup.visible = (p.stage !== 'rebar' && p.stage !== 'done');
    p.plankMeshes.forEach((m, i) => { m.visible = (p.stage === 'shutter' && i < p.planksPlaced) || ['nail', 'pour', 'curing', 'strip'].includes(p.stage); });
    p.nailSpots.forEach(ns => {
      ns.mesh.visible = ['nail', 'pour', 'curing'].includes(p.stage);
      ns.mesh.material = ns.hits >= 3 ? nailDoneMat : nailGhostMat;
      ns.mesh.scale.setScalar(ns.hits >= 3 ? 0.55 : 1);
    });
    if (p.pours > 0 && ['pour', 'curing', 'strip'].includes(p.stage)) {
      p.concreteFill.visible = true;
      const frac = Math.min(1, p.pours / 3);
      p.concreteFill.scale.y = frac;
      p.concreteFill.position.y = (PILLAR_H * frac) / 2;
    } else p.concreteFill.visible = false;
    p.solidPillar.visible = (p.stage === 'done');
    p.solidBox.enabled = (p.stage !== 'rebar');
  });

  const pillarsDone = pillars.every(p => p.stage === 'done');
  wallBricks.forEach(wb => { wb.real.visible = wb.built; wb.ghost.visible = pillarsDone && !wb.built; wb.solidBox.enabled = wb.built; });
  if (pillarsDone && wallBricks.every(wb => wb.built) && roofData.stage === 'locked') roofData.stage = 'bamboo';

  roofData.bambooProps.forEach(bp => { bp.real.visible = bp.placed && roofData.stage !== 'done'; bp.ghost.visible = (roofData.stage === 'bamboo') && !bp.placed; });
  const showPlanks = ['planks', 'rebar', 'pour', 'curing', 'strip'].includes(roofData.stage);
  roofData.ceilingPlanks.forEach(cp => { cp.real.visible = cp.placed && showPlanks; cp.ghost.visible = (roofData.stage === 'planks') && !cp.placed; cp.real.material = cp.nailed ? darkWoodMat : woodMat; });
  roofWalkBox.enabled = ['rebar', 'pour', 'curing', 'strip', 'done'].includes(roofData.stage);
  roofData.rebarGrids.forEach(rg => { rg.real.visible = rg.placed && ['rebar', 'pour', 'curing'].includes(roofData.stage); rg.ghost.visible = (roofData.stage === 'rebar') && !rg.placed; });
  roofData.concreteSlabs.forEach(cs => { cs.real.visible = cs.poured && ['pour', 'curing', 'strip'].includes(roofData.stage); cs.ghost.visible = (roofData.stage === 'pour') && !cs.poured; });
  roofData.finalRoofMesh.visible = (roofData.stage === 'done');
  pitWetMesh.visible = (state.pit.concreteReady > 0 || state.pit.mortarReady > 0);

  const s = state.siteStock;
  if (stockVisuals.bricks) { stockVisuals.bricks.visible = s.bricks > 0; stockVisuals.bricks.scale.y = Math.max(0.25, Math.min(2.2, s.bricks / 50)); }
  if (stockVisuals.cement) { stockVisuals.cement.visible = s.cement > 0; stockVisuals.cement.scale.y = Math.max(0.25, Math.min(2.2, s.cement / 25)); }
  if (stockVisuals.sand) { stockVisuals.sand.visible = (s.sand + s.khoaa) > 0; stockVisuals.sand.scale.setScalar(Math.max(0.35, Math.min(1.8, (s.sand + s.khoaa) / 45))); }
  if (stockVisuals.rod) stockVisuals.rod.visible = s.rod > 0;
  if (stockVisuals.wood) stockVisuals.wood.visible = (s.wood + s.bamboo) > 0;
}

function saveGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      lang: state.lang, shadowsOn: state.shadowsOn, cameraMode: state.cameraMode,
      taka: state.taka, malikClaimed: state.malikClaimed,
      helperHired: state.helperHired, painterHired: state.painterHired, mixerBought: state.mixerBought,
      footballGoals: state.footballGoals, inv: state.inv, siteStock: state.siteStock,
      pit: state.pit, bucket: state.bucket, activeOrders: state.activeOrders,
      bike: { x: bikeGroup.position.x, z: bikeGroup.position.z, y: bikeGroup.rotation.y },
      pillars: pillars.map(p => ({ stage: p.stage, planksPlaced: p.planksPlaced, pours: p.pours, curing: p.curing, nails: p.nailSpots.map(ns => ns.hits) })),
      walls: wallBricks.map(w => w.built),
      roof: {
        stage: roofData.stage, curing: roofData.curing,
        bamboo: roofData.bambooProps.map(b => b.placed),
        planks: roofData.ceilingPlanks.map(c => ({ placed: c.placed, nailed: c.nailed })),
        rebar: roofData.rebarGrids.map(r => r.placed),
        concrete: roofData.concreteSlabs.map(cs => cs.poured)
      }
    }));
  } catch (e) {}
}

function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const d = JSON.parse(raw);
    if (d.lang) state.lang = d.lang;
    if (d.shadowsOn !== undefined) { state.shadowsOn = !!d.shadowsOn; renderer.shadowMap.enabled = state.shadowsOn; }
    if (d.cameraMode) state.cameraMode = d.cameraMode;
    state.taka = d.taka ?? 500;
    state.footballGoals = d.footballGoals || 0;
    state.helperHired = !!d.helperHired; helperGroup.root.visible = state.helperHired;
    state.painterHired = !!d.painterHired; painterGroup.root.visible = state.painterHired;
    state.mixerBought = !!d.mixerBought; mixerGroup.visible = state.mixerBought;
    if (Array.isArray(d.malikClaimed)) state.malikClaimed = d.malikClaimed;
    if (d.inv) Object.assign(state.inv, d.inv);
    if (d.siteStock) Object.assign(state.siteStock, d.siteStock);
    if (d.pit) Object.assign(state.pit, d.pit);
    if (d.bucket) Object.assign(state.bucket, d.bucket);
    if (Array.isArray(d.activeOrders)) state.activeOrders = d.activeOrders;
    if (d.bike) { bikeGroup.position.set(d.bike.x, 0, d.bike.z); bikeGroup.rotation.y = d.bike.y; }
    if (Array.isArray(d.pillars)) {
      d.pillars.forEach((pd, i) => {
        if (!pillars[i]) return;
        pillars[i].stage = pd.stage; pillars[i].planksPlaced = pd.planksPlaced || 0;
        pillars[i].pours = pd.pours || 0; pillars[i].curing = pd.curing || 0;
        if (Array.isArray(pd.nails)) pd.nails.forEach((h, ni) => { if (pillars[i].nailSpots[ni]) pillars[i].nailSpots[ni].hits = h; });
      });
    }
    if (Array.isArray(d.walls)) d.walls.forEach((b, i) => { if (wallBricks[i]) wallBricks[i].built = !!b; });
    if (d.roof) {
      roofData.stage = d.roof.stage || 'locked'; roofData.curing = d.roof.curing || 0;
      if (Array.isArray(d.roof.bamboo)) d.roof.bamboo.forEach((v, i) => { if (roofData.bambooProps[i]) roofData.bambooProps[i].placed = !!v; });
      if (Array.isArray(d.roof.planks)) d.roof.planks.forEach((v, i) => { if (roofData.ceilingPlanks[i]) { roofData.ceilingPlanks[i].placed = !!v.placed; roofData.ceilingPlanks[i].nailed = !!v.nailed; } });
      if (Array.isArray(d.roof.rebar)) d.roof.rebar.forEach((v, i) => { if (roofData.rebarGrids[i]) roofData.rebarGrids[i].placed = !!v; });
      if (Array.isArray(d.roof.concrete)) d.roof.concrete.forEach((v, i) => { if (roofData.concreteSlabs[i]) roofData.concreteSlabs[i].poured = !!v; });
    }
    refreshAllVisuals();
    return true;
  } catch (e) { return false; }
}