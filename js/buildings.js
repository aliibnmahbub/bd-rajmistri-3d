/* =====================================================================
   js/buildings.js  —  BD Rajmistri 3D : বাড়িগুলো নানা রকম (১ থেকে ৬ তলা)
   ---------------------------------------------------------------------
   world.js এর পুরনো একরকম বাড়িগুলোর জায়গায় নতুন বাড়ি বসায় (একই জায়গায়):
   - ১-২ তলা: টিনের চালের বাড়ি বা সমতল ছাদের বাড়ি
   - ৩-৬ তলা: বারান্দাসহ ফ্ল্যাট বিল্ডিং, ছাদে পানির ট্যাংক ও সিঁড়িঘর
   - নিচতলায় কিছু বাড়িতে দোকান (শাটার ও সাইনবোর্ড)
   - ১৪ রকম রঙ, বিভিন্ন জানালা/বারান্দার নকশা
   সব ইন্সট্যান্সড, তাই খুব হালকা। যেকোনো ফাইলের পরে (main.js এর পরেও) লোড করা যায়।
   ===================================================================== */
(function () {
  'use strict';
  if (typeof scene === 'undefined' || typeof unitBoxGeo === 'undefined' || typeof sharedFacadeMats === 'undefined' ||
      typeof sharedRoofMats === 'undefined' || typeof solidBoxes === 'undefined') {
    console.warn('[Buildings] world.js পাওয়া যায়নি, বাদ দেওয়া হলো।');
    return;
  }

  /* ---------- ১) পুরনো বাড়ির জায়গাগুলো পড়ে নেওয়া ---------- */
  const isOldWall = o => o.isInstancedMesh && o.geometry === unitBoxGeo && sharedFacadeMats.indexOf(o.material) >= 0;
  const isOldRoof = o => o.isInstancedMesh && o.geometry === unitBoxGeo && sharedRoofMats.indexOf(o.material) >= 0;
  const oldWalls = scene.children.filter(isOldWall);
  if (!oldWalls.length) return;

  const houses = [];
  const m4 = new THREE.Matrix4(), pp = new THREE.Vector3(), qq = new THREE.Quaternion(), ss = new THREE.Vector3();
  oldWalls.forEach(im => {
    for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m4); m4.decompose(pp, qq, ss); houses.push({ x: pp.x, z: pp.z, w: ss.x, d: ss.z }); }
  });
  oldWalls.concat(scene.children.filter(isOldRoof)).forEach(o => { scene.remove(o); if (o.dispose) o.dispose(); });

  /* ---------- ২) টেক্সচার (জানালা, বারান্দা, দোকান) ---------- */
  const WALLS = ['#d9e2ec', '#d8e8dc', '#ede0cc', '#e8d5d5', '#ebe6ce', '#e0dce8', '#f0d8b8', '#c8dbe6', '#f4efe6', '#d4c4a8',
                 '#c9b79c', '#9fb7c9', '#d7a99a', '#b7c9a8'];
  const SIGNS = ['#b91c1c', '#1d4ed8', '#15803d', '#b45309', '#7e22ce', '#be185d'];
  const rnd = (a, b) => a + Math.random() * (b - a);

  function tile(draw) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const g = c.getContext('2d'); draw(g);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 2;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.88 });
  }
  function streaks(g, wall) {
    g.fillStyle = wall; g.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 36; i++) { g.fillStyle = 'rgba(0,0,0,.035)'; g.fillRect(rnd(0, 256), 0, rnd(2, 6), 128); }
  }
  function win(g, x, y, w, h) {
    g.fillStyle = '#4a2f1f'; g.fillRect(x - 4, y - 4, w + 8, h + 8);
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#8ec5e8'); gr.addColorStop(1, '#4d86b0');
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.fillStyle = '#4a2f1f'; g.fillRect(x + w / 2 - 1.5, y, 3, h);
    g.fillStyle = '#e8e4da'; g.fillRect(x - 6, y + h + 4, w + 12, 4);
    g.strokeStyle = 'rgba(30,30,30,.5)'; g.lineWidth = 1.4;
    for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x, y + i * h / 4); g.lineTo(x + w, y + i * h / 4); g.stroke(); }
  }
  function slabBand(g) { g.fillStyle = 'rgba(60,60,70,.35)'; g.fillRect(0, 118, 256, 10); }

  function drawUpper(g, wall, balcony) {
    streaks(g, wall);
    if (!balcony) {
      win(g, 34, 30, 46, 54); win(g, 176, 30, 46, 54);
      if (Math.random() < 0.5) { g.fillStyle = '#d1d5db'; g.fillRect(104, 52, 32, 18); g.fillStyle = '#374151'; for (let i = 0; i < 4; i++) g.fillRect(108, 56 + i * 3.5, 24, 1.5); }
    } else {
      g.fillStyle = '#3b2a1c'; g.fillRect(92, 22, 72, 86);
      const gr = g.createLinearGradient(0, 26, 0, 104); gr.addColorStop(0, '#9fd0ee'); gr.addColorStop(1, '#5b93bd');
      g.fillStyle = gr; g.fillRect(96, 26, 64, 78); g.fillStyle = '#3b2a1c'; g.fillRect(126, 26, 4, 78);
      g.fillStyle = '#e5e1d6'; g.fillRect(62, 104, 132, 8);                       // বারান্দার স্ল্যাব
      g.strokeStyle = '#374151'; g.lineWidth = 2;
      for (let x = 66; x <= 190; x += 8) { g.beginPath(); g.moveTo(x, 84); g.lineTo(x, 104); g.stroke(); }
      g.beginPath(); g.moveTo(62, 84); g.lineTo(194, 84); g.stroke();
      const cl = ['#ef4444', '#facc15', '#38bdf8', '#f472b6', '#ffffff'];
      for (let i = 0; i < 3; i++) { g.fillStyle = cl[(Math.random() * cl.length) | 0]; g.fillRect(rnd(70, 170), 88, 12, 15); }
      win(g, 18, 40, 34, 44);
      g.fillStyle = '#d1d5db'; g.fillRect(206, 40, 30, 18); g.fillStyle = '#374151'; for (let i = 0; i < 4; i++) g.fillRect(210, 44 + i * 3.5, 22, 1.5);
    }
    slabBand(g);
  }
  function drawGround(g, wall, shop) {
    streaks(g, wall);
    g.fillStyle = '#7b828c'; g.fillRect(0, 112, 256, 16);
    if (!shop) {
      g.fillStyle = '#4a2a14'; g.fillRect(104, 44, 48, 70);
      g.fillStyle = '#6b3f1f'; g.fillRect(108, 48, 40, 64);
      g.fillStyle = '#facc15'; g.fillRect(140, 82, 4, 5);
      win(g, 30, 44, 46, 40); win(g, 180, 44, 46, 40);
    } else {
      g.fillStyle = SIGNS[(Math.random() * SIGNS.length) | 0]; g.fillRect(16, 12, 224, 28);
      g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 5; i++) g.fillRect(30 + i * 40, 20, rnd(18, 30), 6);
      g.fillStyle = '#6b7280'; g.fillRect(24, 46, 208, 66);
      g.strokeStyle = '#4b5563'; g.lineWidth = 2;
      for (let y = 50; y < 112; y += 5) { g.beginPath(); g.moveTo(24, y); g.lineTo(232, y); g.stroke(); }
      g.fillStyle = '#9ca3af'; g.fillRect(24, 44, 208, 3);
    }
    slabBand(g);
  }

  const texCache = {};
  function facade(kind, ci, variant) {
    const key = kind + ci + '_' + variant;
    if (!texCache[key]) texCache[key] = tile(g => (kind === 'u' ? drawUpper(g, WALLS[ci], variant) : drawGround(g, WALLS[ci], variant)));
    return texCache[key];
  }

  const tinCols = [0x3f7f80, 0x9a4a2e, 0x4f7a4a, 0x7d8a94];
  const tinMats = tinCols.map(col => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); g.fillStyle = '#' + col.toString(16).padStart(6, '0'); g.fillRect(0, 0, 64, 64);
    g.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 0; x < 64; x += 8) g.fillRect(x, 0, 3, 64);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1); t.encoding = THREE.sRGBEncoding;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.65, metalness: 0.2, side: THREE.DoubleSide });
  });
  const slabMat = new THREE.MeshStandardMaterial({ color: 0xb9b4aa, roughness: 0.9 });
  const roofSlabMats = [0x6b7078, 0x8a8f96, 0x8f4b3a].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }));
  const parapetMat = new THREE.MeshStandardMaterial({ color: 0xcfcac0, roughness: 0.9 });
  const tankMats = [0x1f2937, 0x2563eb].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }));
  const stairMat = new THREE.MeshStandardMaterial({ color: 0xbdb5a6, roughness: 0.9 });

  function makePrism() {                              // ত্রিভুজ-প্রিজম (চালা ছাদ)
    const P = [], U = [], hx = 0.5, L = 0.5;
    const quad = (a, b, c, d) => { P.push(...a, ...b, ...c, ...a, ...c, ...d); U.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); };
    const tri = (a, b, c) => { P.push(...a, ...b, ...c); U.push(0, 0, 1, 0, 0.5, 1); };
    quad([-hx, 0, -L], [-hx, 0, L], [0, 1, L], [0, 1, -L]);
    quad([hx, 0, L], [hx, 0, -L], [0, 1, -L], [0, 1, L]);
    tri([-hx, 0, L], [hx, 0, L], [0, 1, L]);
    tri([hx, 0, -L], [-hx, 0, -L], [0, 1, -L]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.computeVertexNormals();
    return g;
  }
  const prismGeo = makePrism();
  const tankGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.95, 12);

  /* ---------- ৩) প্রতিটি বাড়ির নকশা ঠিক করা ---------- */
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const GH = 3.2, FH = 3.0;
  const buckets = { ground: {}, upper: {}, slab: [], roofSlab: [[], [], []], parapet: [], tank: [[], []], stair: [], gable: [[], [], [], []] };
  const push = (arr, x, y, z, sx, sy, sz, ry) => arr.push({ x, y, z, sx, sy, sz, ry: ry || 0 });
  const put = (map, key, item) => { (map[key] || (map[key] = [])).push(item); };

  const stats = {};
  houses.forEach((h, i) => {
    const r = rng(i * 7919 + 13);
    const r0 = r();
    const floors = r0 < 0.14 ? 1 : r0 < 0.42 ? 2 : r0 < 0.68 ? 3 : r0 < 0.84 ? 4 : r0 < 0.94 ? 5 : 6;
    stats[floors] = (stats[floors] || 0) + 1;
    const ci = floors >= 4 ? 6 + Math.floor(r() * 8) : Math.floor(r() * 10);
    const shop = floors >= 2 && r() < 0.28;
    const balc = floors >= 3 ? r() < 0.75 : r() < 0.25;
    const gable = floors <= 2 && r() < (floors === 1 ? 0.65 : 0.4);
    const total = GH + (floors - 1) * FH;

    // নিচতলা + উপরের তলাগুলো
    const gk = ci + '_' + (shop ? 1 : 0), uk = ci + '_' + (balc ? 1 : 0);
    put(buckets.ground, gk, { x: h.x, y: GH / 2, z: h.z, sx: h.w, sy: GH, sz: h.d, ry: 0 });
    for (let f = 1; f < floors; f++) {
      put(buckets.upper, uk, { x: h.x, y: GH + (f - 0.5) * FH, z: h.z, sx: h.w, sy: FH, sz: h.d, ry: 0 });
      push(buckets.slab, h.x, GH + (f - 1) * FH + 0.02, h.z, h.w + 0.35, 0.16, h.d + 0.35);
    }

    let topH = total;
    if (gable) {
      const rh = 1.3 + r() * 0.6, rot = r() < 0.5;
      const ox = rot ? h.d + 0.9 : h.w + 0.9, oz = rot ? h.w + 0.9 : h.d + 0.9;
      push(buckets.gable[Math.floor(r() * 4)], h.x, total, h.z, ox, rh, oz, rot ? Math.PI / 2 : 0);
      topH = total + rh;
    } else {
      push(buckets.roofSlab[Math.floor(r() * 3)], h.x, total + 0.14, h.z, h.w + 0.5, 0.28, h.d + 0.5);
      const py = total + 0.28 + 0.3;
      push(buckets.parapet, h.x, py, h.z - h.d / 2 - 0.1, h.w + 0.5, 0.6, 0.14);
      push(buckets.parapet, h.x, py, h.z + h.d / 2 + 0.1, h.w + 0.5, 0.6, 0.14);
      push(buckets.parapet, h.x - h.w / 2 - 0.1, py, h.z, 0.14, 0.6, h.d + 0.5);
      push(buckets.parapet, h.x + h.w / 2 + 0.1, py, h.z, 0.14, 0.6, h.d + 0.5);
      if (r() < 0.65) push(buckets.tank[r() < 0.5 ? 0 : 1], h.x + h.w * 0.22, total + 0.28 + 0.48, h.z - h.d * 0.2, 1, 1, 1);
      if (floors >= 3 && r() < 0.55) { push(buckets.stair, h.x - h.w * 0.25, total + 0.28 + 1.1, h.z + h.d * 0.18, 1.8, 2.2, 1.8); topH = total + 2.4; }
      else topH = total + 1.2;
    }

    // ধাক্কা (collision) বাক্সের উচ্চতা নতুন উচ্চতায় আপডেট
    for (const b of solidBoxes) {
      if (Math.abs((b.minX + b.maxX) / 2 - h.x) < 0.05 && Math.abs((b.minZ + b.maxZ) / 2 - h.z) < 0.05) { b.maxY = topH + 1; break; }
    }
  });

  /* ---------- ৪) ইন্সট্যান্সড মেশ বানানো ---------- */
  const d = new THREE.Object3D();
  function make(geo, mat, arr) {
    if (!arr.length) return;
    const im = new THREE.InstancedMesh(geo, mat, arr.length);
    arr.forEach((it, k) => {
      d.position.set(it.x, it.y, it.z); d.rotation.set(0, it.ry || 0, 0); d.scale.set(it.sx, it.sy, it.sz);
      d.updateMatrix(); im.setMatrixAt(k, d.matrix);
    });
    im.frustumCulled = false;
    scene.add(im);
  }
  Object.keys(buckets.ground).forEach(k => { const [ci, v] = k.split('_'); make(unitBoxGeo, facade('g', +ci, +v), buckets.ground[k]); });
  Object.keys(buckets.upper).forEach(k => { const [ci, v] = k.split('_'); make(unitBoxGeo, facade('u', +ci, +v), buckets.upper[k]); });
  make(unitBoxGeo, slabMat, buckets.slab);
  buckets.roofSlab.forEach((arr, i) => make(unitBoxGeo, roofSlabMats[i], arr));
  make(unitBoxGeo, parapetMat, buckets.parapet);
  buckets.tank.forEach((arr, i) => make(tankGeo, tankMats[i], arr));
  make(unitBoxGeo, stairMat, buckets.stair);
  buckets.gable.forEach((arr, i) => make(prismGeo, tinMats[i], arr));

  // Three.js r128 এ InstancedMesh ফ্রাস্টাম-কালিং ভুল করে (মূলবিন্দু পর্দায় না থাকলে লুকিয়ে যায়)।
  // তাই শহরের সব ইন্সট্যান্সড জিনিস (বাড়ি, গাছ, রাস্তার দাগ, খুঁটি) সবসময় আঁকার ব্যবস্থা।
  scene.traverse(o => { if (o.isInstancedMesh) o.frustumCulled = false; });

  window.Buildings = { count: houses.length, floors: stats };
})();