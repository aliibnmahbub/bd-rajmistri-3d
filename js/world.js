// --- Scene, Sky & Lighting ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xc7e2f4);
scene.fog = new THREE.FogExp2(0xcbe3f5, 0.0032);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 900);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.15));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputEncoding = THREE.sRGBEncoding;
document.body.appendChild(renderer.domElement);

const skyDome = new THREE.Mesh(
  new THREE.SphereGeometry(420, 16, 10),
  new THREE.MeshBasicMaterial({ map: makeSkyTexture(), side: THREE.BackSide, fog: false })
);
scene.add(skyDome);

const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, fog: false });
const cloudGeo = new THREE.SphereGeometry(7, 6, 5);
for (let i = 0; i < 12; i++) {
  const cg = new THREE.Group();
  const cx = (Math.random() - 0.5) * 380;
  const cz = (Math.random() - 0.5) * 380;
  const cy = 58 + Math.random() * 18;
  for (let k = 0; k < 3; k++) {
    const puff = new THREE.Mesh(cloudGeo, cloudMat);
    puff.scale.set(1.5, 0.55, 1.1);
    puff.position.set((k - 1) * 5.5, Math.random() * 1.2, 0);
    cg.add(puff);
  }
  cg.position.set(cx, cy, cz);
  scene.add(cg);
}

scene.add(new THREE.HemisphereLight(0xeef6ff, 0x5c5346, 0.8));
const sun = new THREE.DirectionalLight(0xfff1d6, 1.25);
sun.position.set(36, 54, 24);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -32;
sun.shadow.camera.right = 32;
sun.shadow.camera.top = 32;
sun.shadow.camera.bottom = -32;
sun.shadow.bias = -0.0005;
scene.add(sun);
scene.add(sun.target);

// --- Collision & Walkable System ---
const WORLD_LIMIT = 186;
const walkableBoxes = [];
const solidBoxes = [];
window.isPlayerBathing = false;

function addSolidBox(cx, cz, w, d, maxY = 5) {
  const b = { minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, maxY, enabled: true };
  solidBoxes.push(b);
  return b;
}

function resolveCollision(pos, radius, curY) {
  for (const b of solidBoxes) {
    if (!b.enabled || curY >= b.maxY) continue;
    if (pos.x + radius < b.minX || pos.x - radius > b.maxX || pos.z + radius < b.minZ || pos.z - radius > b.maxZ) continue;
    const closestX = Math.max(b.minX, Math.min(pos.x, b.maxX));
    const closestZ = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
    const dx = pos.x - closestX;
    const dz = pos.z - closestZ;
    const distSq = dx * dx + dz * dz;
    if (distSq < radius * radius) {
      if (distSq > 0.00001) {
        const dist = Math.sqrt(distSq);
        const overlap = radius - dist;
        pos.x += (dx / dist) * overlap;
        pos.z += (dz / dist) * overlap;
      } else {
        const toLeft = Math.abs(pos.x - b.minX);
        const toRight = Math.abs(b.maxX - pos.x);
        const toTop = Math.abs(pos.z - b.minZ);
        const toBot = Math.abs(b.maxZ - pos.z);
        const m = Math.min(toLeft, toRight, toTop, toBot);
        if (m === toLeft) pos.x = b.minX - radius;
        else if (m === toRight) pos.x = b.maxX + radius;
        else if (m === toTop) pos.z = b.minZ - radius;
        else pos.z = b.maxZ + radius;
      }
    }
  }

  // গাড়ি, সিএনজি ও বাইকের সলিড কলিশন
  if (typeof npcVehicles !== 'undefined') {
    for (const v of npcVehicles) {
      if (curY >= 2.2) continue;
      const halfW = v.type === 'car' ? 1.1 : (v.type === 'cng' ? 0.85 : 0.45);
      const halfL = v.type === 'car' ? 2.2 : (v.type === 'cng' ? 1.5 : 1.0);
      const dx = pos.x - v.group.position.x;
      const dz = pos.z - v.group.position.z;
      if (dx * dx + dz * dz > 14) continue;
      const yaw = v.group.rotation.y;
      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);
      const localX = dx * cosY - dz * sinY;
      const localZ = dx * sinY + dz * cosY;
      const limX = halfW + radius;
      const limZ = halfL + radius;
      if (Math.abs(localX) < limX && Math.abs(localZ) < limZ) {
        const penX = limX - Math.abs(localX);
        const penZ = limZ - Math.abs(localZ);
        let pushX = 0, pushZ = 0;
        if (penX < penZ) pushX = (localX >= 0 ? 1 : -1) * penX;
        else pushZ = (localZ >= 0 ? 1 : -1) * penZ;
        pos.x += pushX * cosY + pushZ * sinY;
        pos.z += -pushX * sinY + pushZ * cosY;
      }
    }
  }

  if (!window.isPlayerBathing) {
    const px = 16, pz = 46;
    const dx = pos.x - px;
    const dz = pos.z - pz;
    const dist = Math.hypot(dx, dz);
    const minR = 11.4 + radius;
    if (dist < minR && dist > 0.001) {
      pos.x = px + (dx / dist) * minR;
      pos.z = pz + (dz / dist) * minR;
    }
  }
}

// --- Ground, City Border & Roads ---
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(520, 520),
  new THREE.MeshStandardMaterial({ map: makeGroundTexture(), roughness: 0.95 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

(function buildCityBorder() {
  const B = 190;
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.8 });
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });
  [[0, -B, B * 2, 1.0], [0, B, B * 2, 1.0], [-B, 0, 1.0, B * 2], [B, 0, 1.0, B * 2]].forEach(([bx, bz, bw, bd]) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(bw, 1.2, bd), wallMat);
    rail.position.set(bx, 0.6, bz);
    scene.add(rail);
  });
  const posts = [];
  for (let i = -B; i <= B; i += 20) {
    posts.push([i, -B], [i, B], [-B, i], [B, i]);
  }
  const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.4, 2.4, 1.4), pillarMat, posts.length);
  const dummy = new THREE.Object3D();
  posts.forEach(([px, pz], idx) => {
    dummy.position.set(px, 1.2, pz);
    dummy.updateMatrix();
    inst.setMatrixAt(idx, dummy.matrix);
  });
  scene.add(inst);

  const sbN = createSignBoard('CITY BORDER / শহরের সীমানা', '#7f1d1d', '#fef08a', 7.5, 1.6);
  sbN.position.set(-12, 3.5, -B + 1);
  scene.add(sbN);
  const sbS = createSignBoard('CITY BORDER / শহরের সীমানা', '#7f1d1d', '#fef08a', 7.5, 1.6);
  sbS.position.set(-12, 3.5, B - 1);
  scene.add(sbS);
})();

const roadMat = new THREE.MeshStandardMaterial({ map: makeAsphaltTexture(), roughness: 0.88 });
const ROAD_SEGMENTS = [];
const pendingStripes = [];

function addRoadSegment(x1, z1, x2, z2, width = 7.0) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const cx = (x1 + x2) / 2;
  const cz = (z1 + z2) / 2;
  const isHoriz = Math.abs(dx) >= Math.abs(dz);

  const curb = new THREE.Mesh(
    new THREE.BoxGeometry(isHoriz ? len + width + 1.4 : width + 1.4, 0.05, isHoriz ? width + 1.4 : len + width + 1.4),
    concreteMat
  );
  curb.position.set(cx, 0.01, cz);
  curb.receiveShadow = true;
  scene.add(curb);

  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(isHoriz ? len + width : width, isHoriz ? width : len + width),
    roadMat
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(cx, 0.04, cz);
  mesh.receiveShadow = true;
  scene.add(mesh);

  const steps = Math.floor(len / 8);
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps;
    pendingStripes.push({ x: x1 + dx * t, z: z1 + dz * t, isHoriz });
  }
  ROAD_SEGMENTS.push({ x1, z1, x2, z2, width });
}

addRoadSegment(-12, -170, -12, 170);
addRoadSegment(-165, 16, 165, 16);
addRoadSegment(-165, -44, 165, -44);
addRoadSegment(-165, -120, 165, -120);
addRoadSegment(-135, 76, 135, 76);
addRoadSegment(-100, 135, 100, 135);
addRoadSegment(42, -120, 42, 135);
addRoadSegment(120, -160, 120, 135);
addRoadSegment(-95, -155, -95, 135);
addRoadSegment(-95, -12, -12, -12);
addRoadSegment(-150, -120, -150, 85);

(function buildInstancedStripes() {
  const inst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.22, 0.02, 3.2),
    new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    pendingStripes.length
  );
  const d = new THREE.Object3D();
  pendingStripes.forEach((s, i) => {
    d.position.set(s.x, 0.045, s.z);
    d.rotation.set(0, s.isHoriz ? Math.PI / 2 : 0, 0);
    d.updateMatrix();
    inst.setMatrixAt(i, d.matrix);
  });
  scene.add(inst);
})();

const riverBank = new THREE.Mesh(new THREE.PlaneGeometry(34, 400), new THREE.MeshStandardMaterial({ color: 0xc2a978, roughness: 0.95 }));
riverBank.rotation.x = -Math.PI / 2;
riverBank.position.set(-174, 0.015, 0);
scene.add(riverBank);

const river = new THREE.Mesh(new THREE.PlaneGeometry(26, 400), new THREE.MeshStandardMaterial({ color: 0x165b7d, roughness: 0.15, metalness: 0.4 }));
river.rotation.x = -Math.PI / 2;
river.position.set(-182, 0.03, 0);
scene.add(river);

const foundation = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.26, 6.2), concreteMat);
foundation.position.set(0, 0.13, 0);
foundation.receiveShadow = true;
foundation.castShadow = true;
scene.add(foundation);
walkableBoxes.push({ minX: -3.6, maxX: 3.6, minZ: -3.1, maxZ: 3.1, topY: 0.26, enabled: true });

(function createLadder() {
  const g = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 4.4), woodMat);
  deck.position.set(4.1, 2.35, 0);
  deck.castShadow = true;
  g.add(deck);
  walkableBoxes.push({ minX: 3.2, maxX: 5.0, minZ: -2.2, maxZ: 2.2, topY: 2.42, enabled: true });
  for (let i = 0; i < 9; i++) {
    const stepTop = ((i + 1) / 9) * 2.42;
    const stepZ = 4.6 - i * 0.32;
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 0.4), woodMat);
    step.position.set(4.1, stepTop - 0.07, stepZ);
    step.castShadow = true;
    g.add(step);
    walkableBoxes.push({ minX: 3.35, maxX: 4.85, minZ: stepZ - 0.2, maxZ: stepZ + 0.2, topY: stepTop, enabled: true });
  }
  scene.add(g);
})();

// --- Landmarks & Buildings ---
const interactables = [];
const MAP_LOCATIONS = [
  { nameEn: 'Site', nameBn: 'সাইট', x: 0, z: 0, color: '#f59e0b', icon: '🏗️' },
  { nameEn: 'Owner House', nameBn: 'মালিক', x: 52, z: 34, color: '#22c55e', icon: '🏠' },
  { nameEn: 'Big Pond', nameBn: 'বড় পুকুর', x: 16, z: 46, color: '#0ea5e9', icon: '🏊' },
  { nameEn: 'Playground', nameBn: 'খেলার মাঠ', x: 85, z: 105, color: '#84cc16', icon: '⚽' },
  { nameEn: 'Udayan School', nameBn: 'স্কুল ১', x: 56, z: 95, color: '#eab308', icon: '🏫' },
  { nameEn: 'Model School', nameBn: 'স্কুল ২', x: -75, z: 95, color: '#eab308', icon: '🏫' },
  { nameEn: 'Hospital', nameBn: 'হাসপাতাল', x: -58, z: 150, color: '#f8fafc', icon: '🏥' },
  { nameEn: 'City Clinic', nameBn: 'ক্লিনিক', x: 134, z: 45, color: '#f8fafc', icon: '🏥' },
  { nameEn: 'Central Mosque', nameBn: 'মসজিদ', x: 14, z: 95, color: '#10b981', icon: '🕌' },
  { nameEn: 'North Mosque', nameBn: 'উত্তর মসজিদ', x: -112, z: -62, color: '#10b981', icon: '🕌' },
  { nameEn: 'Town Bazaar', nameBn: 'বড় বাজার', x: -48, z: -28, color: '#ec4899', icon: '🛒' },
  { nameEn: 'Cement Factory', nameBn: 'সিমেন্ট', x: 134, z: -138, color: '#94a3b8', icon: '🏭' },
  { nameEn: 'Steel Mill', nameBn: 'রড মিল', x: 138, z: -28, color: '#38bdf8', icon: '⚙️' },
  { nameEn: 'Brick Kiln', nameBn: 'ইটভাটা', x: -55, z: -138, color: '#ef4444', icon: '🧱' },
  { nameEn: 'Sand Ghat', nameBn: 'বালু ঘাট', x: -162, z: -96, color: '#fde047', icon: '⏳' },
  { nameEn: 'Sawmill', nameBn: 'স-মিল', x: -135, z: 62, color: '#d97706', icon: '🪵' },
  { nameEn: 'Hardware', nameBn: 'হার্ডওয়্যার', x: -24, z: 8, color: '#a855f7', icon: '🔩' }
];
const houseFrontDoors = [];

function createDetailedBuilding(x, z, w, h, d, bodyCol, roofCol, signText, signBg, type, hitLabel, extraFn) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.25, d + 0.4), concreteMat);
  plinth.position.y = 0.125;
  g.add(plinth);
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: bodyCol, roughness: 0.85 }));
  body.position.y = 0.25 + h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.28, d + 0.8), new THREE.MeshStandardMaterial({ color: roofCol, roughness: 0.7 }));
  roof.position.y = 0.25 + h + 0.14;
  g.add(roof);

  const winCount = Math.max(1, Math.floor(w / 3.2));
  for (let i = 0; i < winCount; i++) {
    const wx = (i - (winCount - 1) / 2) * 2.4;
    if (Math.abs(wx) < 0.8 && winCount > 1) continue;
    [-d / 2 - 0.04, d / 2 + 0.04].forEach(wz => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 0.08), darkWoodMat);
      frame.position.set(wx, 1.85, wz);
      g.add(frame);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.82, 0.1), glassWinMat);
      glass.position.set(wx, 1.85, wz);
      g.add(glass);
    });
  }
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.15, 0.14), darkWoodMat);
  door.position.set(0, 1.32, -d / 2 - 0.03);
  g.add(door);

  if (signText) {
    const sb = createSignBoard(signText, signBg, '#fef08a', 4.6, 1.1);
    sb.position.set(0, h + 1.25, 0);
    g.add(sb);
  }
  if (extraFn) extraFn(g);
  scene.add(g);
  addSolidBox(x, z, w + 0.3, d + 0.3, h + 1);

  if (type) {
    const hit = new THREE.Mesh(new THREE.BoxGeometry(w + 3.4, h + 1.5, d + 3.4), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(x, h / 2, z);
    scene.add(hit);
    interactables.push({ mesh: hit, type, label: hitLabel });
  }
}

createDetailedBuilding(52, 34, 8.2, 4.0, 6.2, 0xf2e6d0, 0x3b6e52, 'Owner House / মালিকের বাসা', '#065f46', 'malik_house', '[E] Enter Owner Gate (Cutscene)', (g) => {
  [-3.0, 3.0].forEach(px => {
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 4.0, 8), concreteMat);
    pil.position.set(px, 2.25, -3.5);
    g.add(pil);
  });
});
createDetailedBuilding(134, -138, 10.0, 4.8, 7.5, 0x737b85, 0x334155, 'Cement Factory / সিমেন্ট ফ্যাক্টরি', '#1e293b', 'fac_cement', '[E] Enter Cement Factory Gate', (g) => {
  [-2.6, 2.6].forEach(sx => {
    const silo = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 10.5, 10), concreteMat);
    silo.position.set(sx, 5.25, -1.8);
    g.add(silo);
  });
});
createDetailedBuilding(138, -28, 9.5, 4.4, 7.0, 0x334a6e, 0x1e293b, 'Steel Rod Mill / রড মিল', '#1e40af', 'fac_steel', '[E] Enter Steel Mill Gate');
createDetailedBuilding(-55, -138, 8.5, 3.2, 7.0, 0x8f3a29, 0x5c2015, 'Padma Brick Kiln / ইটভাটা', '#7f1d1d', 'fac_bricks', '[E] Enter Brick Kiln Gate', (g) => {
  const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.8, 16.0, 10), brickMat);
  ch.position.set(0, 8.0, 0);
  g.add(ch);
});
createDetailedBuilding(-162, -96, 7.5, 2.8, 6.0, 0x8c6d46, 0x5c462b, 'Sand & Khoaa Ghat / বালু ঘাট', '#78350f', 'fac_sand', '[E] Enter Sand Ghat Gate', (g) => {
  const m = new THREE.Mesh(new THREE.ConeGeometry(3.5, 2.5, 10), new THREE.MeshStandardMaterial({ color: 0xc9af77 }));
  m.position.set(-5.8, 1.25, 0);
  g.add(m);
});
createDetailedBuilding(-135, 62, 8.0, 3.4, 6.0, 0x7c4e2d, 0x4f301b, 'Sawmill & Bamboo / স-মিল', '#92400e', 'fac_wood', '[E] Enter Sawmill Gate');
createDetailedBuilding(-24, 8, 4.4, 2.8, 3.6, 0xcbd5e1, 0x475569, 'Hardware Shop / হার্ডওয়্যার', '#5b21b6', 'shop_hardware', '[E] Hardware & Workers');

createDetailedBuilding(56, 95, 12.0, 4.6, 7.0, 0xf5ebd0, 0x8f2d2d, 'Udayan High School', '#991b1b', null, null, (g) => {
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.0, 6), concreteMat);
  p.position.set(0, 3.0, -5.0);
  g.add(p);
  const f = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 0.04), new THREE.MeshStandardMaterial({ color: 0x15803d }));
  f.position.set(0.8, 5.5, -5.0);
  g.add(f);
});
createDetailedBuilding(-75, 95, 11.5, 4.2, 6.5, 0xe8f0e8, 0x2c5e43, 'Model Primary School', '#065f46', null, null);
createDetailedBuilding(-58, 150, 12.0, 5.0, 7.5, 0xeef2f6, 0x2c648f, 'Upazila Hospital', '#dc2626', null, null, (g) => {
  const cm = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 0.2), cm);
  c1.position.set(0, 3.5, -3.85);
  g.add(c1);
  const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.8, 0.2), cm);
  c2.position.set(0, 3.5, -3.85);
  g.add(c2);
});
createDetailedBuilding(134, 45, 9.5, 4.2, 6.5, 0xf1f5f9, 0x0284c7, 'City Clinic', '#dc2626', null, null);
createDetailedBuilding(14, 95, 9.5, 4.4, 8.5, 0xf1f5f9, 0x1f6e50, 'Baitul Aman Mosque', '#065f46', null, null, (g) => {
  const dm = new THREE.Mesh(new THREE.SphereGeometry(2.5, 12, 8), new THREE.MeshStandardMaterial({ color: 0x15805d }));
  dm.position.set(0, 5.0, 0);
  g.add(dm);
  const mn = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 10.5, 8), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
  mn.position.set(4.0, 5.25, -3.4);
  g.add(mn);
});
createDetailedBuilding(-112, -62, 7.5, 3.8, 7.0, 0xf8fafc, 0x15803d, 'North Para Mosque', '#065f46', null, null, (g) => {
  const dm = new THREE.Mesh(new THREE.SphereGeometry(2.0, 10, 8), new THREE.MeshStandardMaterial({ color: 0x15805d }));
  dm.position.set(0, 4.4, 0);
  g.add(dm);
});

(function buildBazaar() {
  createDetailedBuilding(-48, -28, 9.5, 3.2, 5.5, 0xd8b4a0, 0x6b3b2a, 'Town Bazaar / বড় বাজার', '#831843', null, null);
  const stallCols = [0xdc2626, 0x2563eb, 0x059669, 0xd97706, 0x7c3aed];
  for (let i = 0; i < 5; i++) {
    const sx = -62 + i * 7.0, sz = -20;
    const sg = new THREE.Group();
    sg.position.set(sx, 0, sz);
    const tbl = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 1.2), woodMat);
    tbl.position.y = 0.425;
    sg.add(tbl);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 1.8), new THREE.MeshStandardMaterial({ color: stallCols[i] }));
    canopy.position.y = 2.4;
    canopy.rotation.x = 0.12;
    sg.add(canopy);
    [-1.2, 1.2].forEach(px => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), bambooMat);
      p.position.set(px, 1.2, 0);
      sg.add(p);
    });
    scene.add(sg);
    addSolidBox(sx, sz, 2.4, 1.2, 2.5);
  }
})();

// --- Dense Instanced Houses & Trees ---
const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
const sharedFacadeMats = ['#d9e2ec', '#d8e8dc', '#ede0cc', '#e8d5d5', '#ebe6ce', '#e0dce8'].map(
  col => new THREE.MeshStandardMaterial({ map: makeHouseFacadeTexture(col), roughness: 0.85 })
);
const sharedRoofMats = [0x334e68, 0x2f5e45, 0x7c4a2d, 0x783838, 0x4d3c6e].map(col => getCachedMat(col));

function isSpaceClearForHouse(cx, cz, hw, hd) {
  if (Math.hypot(cx, cz) < 18) return false;
  if (Math.hypot(cx - 16, cz - 46) < 18) return false;
  if (cx > 62 && cx < 108 && cz > 88 && cz < 122) return false;
  if (cx < -156) return false;
  for (const r of ROAD_SEGMENTS) {
    const minX = Math.min(r.x1, r.x2) - r.width / 2 - hw / 2 - 2.2;
    const maxX = Math.max(r.x1, r.x2) + r.width / 2 + hw / 2 + 2.2;
    const minZ = Math.min(r.z1, r.z2) - r.width / 2 - hd / 2 - 2.2;
    const maxZ = Math.max(r.z1, r.z2) + r.width / 2 + hd / 2 + 2.2;
    if (cx > minX && cx < maxX && cz > minZ && cz < maxZ) return false;
  }
  for (const b of solidBoxes) {
    if (cx + hw / 2 + 1.5 > b.minX && cx - hw / 2 - 1.5 < b.maxX &&
        cz + hd / 2 + 1.5 > b.minZ && cz - hd / 2 - 1.5 < b.maxZ) return false;
  }
  return true;
}

(function fillDenseCityHousesInstanced() {
  const wallBuckets = sharedFacadeMats.map(() => []);
  const roofBuckets = sharedRoofMats.map(() => []);
  let idx = 0;
  for (let gx = -140; gx <= 155; gx += 13) {
    for (let gz = -150; gz <= 155; gz += 12) {
      const w = 5.8 + (idx % 3) * 0.9;
      const h = 3.0 + (idx % 3) * 0.85;
      const d = 5.0 + (idx % 2) * 0.6;
      if (isSpaceClearForHouse(gx, gz, w, d)) {
        wallBuckets[idx % sharedFacadeMats.length].push({ x: gx, y: h / 2, z: gz, sx: w, sy: h, sz: d });
        roofBuckets[idx % sharedRoofMats.length].push({ x: gx, y: h + 0.14, z: gz, sx: w + 0.6, sy: 0.28, sz: d + 0.6 });
        addSolidBox(gx, gz, w + 0.2, d + 0.2, h + 1);
        houseFrontDoors.push({ x: gx, z: gz - d / 2 - 1.5 });
        idx++;
      }
    }
  }
  const dObj = new THREE.Object3D();
  wallBuckets.forEach((arr, bi) => {
    if (!arr.length) return;
    const inst = new THREE.InstancedMesh(unitBoxGeo, sharedFacadeMats[bi], arr.length);
    arr.forEach((it, i) => {
      dObj.position.set(it.x, it.y, it.z);
      dObj.scale.set(it.sx, it.sy, it.sz);
      dObj.updateMatrix();
      inst.setMatrixAt(i, dObj.matrix);
    });
    scene.add(inst);
  });
  roofBuckets.forEach((arr, bi) => {
    if (!arr.length) return;
    const inst = new THREE.InstancedMesh(unitBoxGeo, sharedRoofMats[bi], arr.length);
    arr.forEach((it, i) => {
      dObj.position.set(it.x, it.y, it.z);
      dObj.scale.set(it.sx, it.sy, it.sz);
      dObj.updateMatrix();
      inst.setMatrixAt(i, dObj.matrix);
    });
    scene.add(inst);
  });
})();

(function buildInstancedTrees() {
  const spots = [];
  for (let i = 0; i < 32; i++) {
    const tx = (Math.random() - 0.5) * 330;
    const tz = (Math.random() - 0.5) * 330;
    if (isSpaceClearForHouse(tx, tz, 2.5, 2.5)) {
      spots.push([tx, tz]);
      addSolidBox(tx, tz, 0.8, 0.8, 4.0);
    }
  }
  if (!spots.length) return;
  const instT = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.24, 0.38, 4.6, 6), darkWoodMat, spots.length);
  const instC = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(2.1, 0), new THREE.MeshStandardMaterial({ color: 0x2d5a27, roughness: 0.9 }), spots.length);
  const dObj = new THREE.Object3D();
  spots.forEach(([tx, tz], i) => {
    dObj.position.set(tx, 2.3, tz);
    dObj.scale.set(1, 1, 1);
    dObj.updateMatrix();
    instT.setMatrixAt(i, dObj.matrix);
    dObj.position.set(tx, 5.2, tz);
    dObj.scale.set(1, 1.3, 1);
    dObj.updateMatrix();
    instC.setMatrixAt(i, dObj.matrix);
  });
  scene.add(instT);
  scene.add(instC);
})();

// --- Cutscene Rooms ---
const CUTSCENE_ORIGIN = new THREE.Vector3(260, 0, 260);
let tvScreenMat = null;

(function buildCutsceneRooms() {
  const room = new THREE.Group();
  room.position.copy(CUTSCENE_ORIGIN);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.2, 8), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
  floor.position.y = 0.1;
  room.add(floor);
  const rug = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.04, 3.2), new THREE.MeshStandardMaterial({ color: 0x991b1b }));
  rug.position.set(0, 0.22, 0.2);
  room.add(rug);
  const backW = new THREE.Mesh(new THREE.BoxGeometry(10, 4.2, 0.2), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
  backW.position.set(0, 2.2, -4);
  room.add(backW);
  const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.2, 8), new THREE.MeshStandardMaterial({ color: 0xfde68a }));
  leftW.position.set(-5, 2.2, 0);
  room.add(leftW);

  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 1.1), new THREE.MeshStandardMaterial({ color: 0x1e3a8a }));
  sofaBase.position.set(-1.4, 0.48, -1.5);
  room.add(sofaBase);
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 0.25), new THREE.MeshStandardMaterial({ color: 0x1e40af }));
  sofaBack.position.set(-1.4, 1.0, -1.95);
  room.add(sofaBack);

  const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.78, 1.1), darkWoodMat);
  tbl.position.set(1.8, 0.59, -0.8);
  room.add(tbl);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.05, 12), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
  plate.position.set(1.6, 1.0, -0.8);
  room.add(plate);
  const rice = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff }));
  rice.scale.y = 0.45;
  rice.position.set(1.6, 1.04, -0.8);
  room.add(rice);
  const curryBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.1, 8), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
  curryBowl.position.set(2.05, 1.03, -0.7);
  room.add(curryBowl);

  const tvStand = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.7, 0.6), darkWoodMat);
  tvStand.position.set(0, 0.55, 2.2);
  room.add(tvStand);
  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.0, 0.12), new THREE.MeshStandardMaterial({ color: 0x111827 }));
  tvFrame.position.set(0, 1.45, 2.2);
  room.add(tvFrame);
  tvScreenMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.82), tvScreenMat);
  tvScreen.position.set(0, 1.45, 2.13);
  tvScreen.rotation.y = Math.PI;
  room.add(tvScreen);
  const rLight = new THREE.PointLight(0xfffbeb, 1.3, 18);
  rLight.position.set(0, 3.8, 0);
  room.add(rLight);
  scene.add(room);

  const fRoom = new THREE.Group();
  fRoom.position.set(290, 0, 260);
  const fFloor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.2, 8), concreteMat);
  fFloor.position.y = 0.1;
  fRoom.add(fFloor);
  const fBack = new THREE.Mesh(new THREE.BoxGeometry(10, 4.0, 0.2), new THREE.MeshStandardMaterial({ color: 0x475569 }));
  fBack.position.set(0, 2.1, -3.5);
  fRoom.add(fBack);
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.85, 1.0), darkWoodMat);
  desk.position.set(0.8, 0.62, -1.0);
  fRoom.add(desk);
  const fLight = new THREE.PointLight(0xfffbeb, 1.2, 16);
  fLight.position.set(0, 3.6, 0);
  fRoom.add(fLight);
  scene.add(fRoom);
})();