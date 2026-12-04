/* =====================================================================
   js/visuals.js  —  BD Rajmistri 3D : Visual upgrade (add-on)
   ---------------------------------------------------------------------
   world.js-এর পরে লোড হয় (index.html-এ world.js এর ঠিক পরের লাইনে বসান)।
   world.js বা main.js কিছুই বদলাতে হয় না।

   কী করে:
   - সুন্দর আকাশ (নীল থেকে উষ্ণ দিগন্ত) + সূর্যের আভা
   - নরম সকালের আলো, উষ্ণ ছায়া, পরিষ্কার দূরের কুয়াশা
   - ভেসে চলা মেঘ, বয়ে চলা নদীর ঢেউ
   - ঘাসের গোছা ও ফুল (ইন্সট্যান্সড, খুব হালকা), আকাশে উড়ন্ত পাখি
   - হালকা ভিনেট (পর্দার কোণা নরম)
   - FPS কমে গেলে নিজে নিজে গ্রাফিক্স হালকা করে (স্মুদ খেলার জন্য)
   ===================================================================== */
(function () {
  'use strict';
  if (typeof scene === 'undefined' || typeof renderer === 'undefined' || typeof THREE === 'undefined') {
    console.warn('[Visuals] world.js এর আগে লোড হয়েছে, বাদ দেওয়া হলো।');
    return;
  }

  const HORIZON = 0xdbe7ee;

  /* ---------- ১) রেন্ডারার, আলো, কুয়াশা ---------- */
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  sun.color.setHex(0xffe9c4);
  sun.intensity = 1.35;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;

  scene.children.forEach(o => {
    if (o.isHemisphereLight) { o.color.setHex(0xdcecff); o.groundColor.setHex(0x6b5f4b); o.intensity = 0.85; }
  });
  scene.background = new THREE.Color(HORIZON);
  scene.fog.color.setHex(HORIZON);
  scene.fog.density = 0.0026;

  /* ---------- ২) আকাশ ---------- */
  (function buildSky() {
    const c = document.createElement('canvas');
    c.width = 4; c.height = 512;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0.00, '#2c68b0');
    grd.addColorStop(0.30, '#5f9fd6');
    grd.addColorStop(0.45, '#aed0e8');
    grd.addColorStop(0.50, '#f2e3c4');
    grd.addColorStop(0.54, '#e3eaee');
    grd.addColorStop(1.00, '#dbe7ee');
    g.fillStyle = grd; g.fillRect(0, 0, 4, 512);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.minFilter = tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    skyDome.material.map = tex;
    skyDome.material.needsUpdate = true;
  })();

  /* সূর্যের আভা (Additive sprite) */
  const sunSprite = (function () {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0.00, 'rgba(255,250,225,1)');
    r.addColorStop(0.12, 'rgba(255,238,190,.95)');
    r.addColorStop(0.35, 'rgba(255,214,140,.35)');
    r.addColorStop(1.00, 'rgba(255,200,120,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    const mat = new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending,
      transparent: true, depthWrite: false, fog: false
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(170, 170, 1);
    sp.renderOrder = -1;
    scene.add(sp);
    return sp;
  })();
  const sunDir = new THREE.Vector3(36, 54, 24).normalize();

  /* ---------- ৩) মেঘ ---------- */
  const clouds = scene.children.filter(o => o.isGroup && o.children.length === 3 && o.children[0].geometry === cloudGeo);
  clouds.forEach((cg, i) => { cg.userData.speed = 0.5 + (i % 4) * 0.25; });
  if (typeof cloudMat !== 'undefined') cloudMat.opacity = 0.9;

  /* ---------- ৪) নদীর ঢেউ ---------- */
  const riverTex = (function () {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 256;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 64, 256);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      g.lineWidth = 1 + Math.random() * 1.6;
      const x = Math.random() * 64, y = Math.random() * 256, len = 8 + Math.random() * 20;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y + len / 2, x, y + len); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 14);
    t.encoding = THREE.sRGBEncoding;
    return t;
  })();
  if (typeof river !== 'undefined') {
    const ov = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 400),
      new THREE.MeshBasicMaterial({ map: riverTex, transparent: true, opacity: 0.32, depthWrite: false })
    );
    ov.rotation.x = -Math.PI / 2;
    ov.position.set(river.position.x, 0.05, 0);
    scene.add(ov);
    river.material.color.setHex(0x1a6a8c);
    river.material.roughness = 0.1;
  }

  /* ---------- ৫) ঘাসের গোছা ও ফুল ---------- */
  const detail = new THREE.Group();
  scene.add(detail);
  (function buildGrass() {
    const MAX = 1100, FLOWERS = 140;
    const tuftGeo = new THREE.ConeGeometry(0.13, 0.55, 4);
    tuftGeo.translate(0, 0.275, 0);
    const tufts = new THREE.InstancedMesh(tuftGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), MAX);
    const fGeo = new THREE.SphereGeometry(0.1, 5, 4);
    const flowers = new THREE.InstancedMesh(fGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), FLOWERS);
    const d = new THREE.Object3D(), col = new THREE.Color();
    const fPal = [0xfde047, 0xffffff, 0xf9a8d4, 0xfca5a5];
    let n = 0, f = 0, tries = 0;
    while ((n < MAX || f < FLOWERS) && tries++ < 4000) {
      const x = (Math.random() - 0.5) * 350, z = (Math.random() - 0.5) * 350;
      if (!isSpaceClearForHouse(x, z, 0.4, 0.4)) continue;
      if (n < MAX) {
        const s = 0.7 + Math.random() * 1.0;
        d.position.set(x, 0, z); d.rotation.set(0, Math.random() * 6.28, (Math.random() - 0.5) * 0.25); d.scale.set(s, s * (0.8 + Math.random() * 0.8), s);
        d.updateMatrix(); tufts.setMatrixAt(n, d.matrix);
        col.setHSL(0.24 + Math.random() * 0.06, 0.45 + Math.random() * 0.2, 0.28 + Math.random() * 0.12);
        tufts.setColorAt(n, col); n++;
      } else if (f < FLOWERS) {
        d.position.set(x, 0.45, z); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1);
        d.updateMatrix(); flowers.setMatrixAt(f, d.matrix);
        col.setHex(fPal[f % fPal.length]); flowers.setColorAt(f, col); f++;
      }
    }
    tufts.count = n; flowers.count = f;
    tufts.instanceMatrix.needsUpdate = true; flowers.instanceMatrix.needsUpdate = true;
    if (tufts.instanceColor) tufts.instanceColor.needsUpdate = true;
    if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
    detail.add(tufts, flowers);
  })();

  /* ---------- ৬) আকাশে উড়ন্ত পাখি ---------- */
  const birdsGroup = new THREE.Group();
  const birds = [];
  (function buildBirds() {
    const mat = new THREE.MeshBasicMaterial({ color: 0x2b2b2b, fog: false });
    const wingGeo = new THREE.BoxGeometry(1.1, 0.03, 0.32);
    wingGeo.translate(0.55, 0, 0);
    for (let i = 0; i < 9; i++) {
      const b = new THREE.Group();
      const wl = new THREE.Mesh(wingGeo, mat), wr = new THREE.Mesh(wingGeo, mat);
      wr.rotation.y = Math.PI;
      b.add(wl, wr);
      b.userData = { wl, wr, r: 45 + (i % 4) * 22, a: i * 0.7, spd: 0.07 + (i % 3) * 0.02, h: 36 + (i % 5) * 4, ph: i };
      birdsGroup.add(b); birds.push(b);
    }
    scene.add(birdsGroup);
  })();

  /* ---------- ৭) ভিনেট (পর্দার কোণা নরম) ---------- */
  (function vignette() {
    const v = document.createElement('div');
    v.id = 'visual-vignette';
    v.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:0;' +
      'background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 58%,rgba(20,14,6,.30) 100%);';
    document.body.insertBefore(v, document.body.firstChild);
  })();

  /* ---------- ৮) প্রতি ফ্রেমের আপডেট + অটো-কোয়ালিটি ---------- */
  let last = performance.now(), t = 0, accT = 0, accF = 0, level = 0, born = last;

  function degrade() {
    level = 1;
    renderer.setPixelRatio(1);
    renderer.setSize(window.innerWidth, window.innerHeight);
    sun.shadow.mapSize.set(1024, 1024);
    if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    detail.visible = false;
    birdsGroup.visible = false;
    if (typeof showToast === 'function') showToast('⚙️ Auto: smoother graphics enabled', '#64748b');
  }

  function tick() {
    const now = performance.now();
    const dt = Math.min(0.1, (now - last) / 1000);
    const raw = (now - last) / 1000;
    last = now; t += dt;

    // আকাশ ও সূর্য সবসময় ক্যামেরার সাথে চলে
    skyDome.position.copy(camera.position);
    sunSprite.position.copy(camera.position).addScaledVector(sunDir, 380);

    clouds.forEach(cg => { cg.position.x += cg.userData.speed * dt; if (cg.position.x > 230) cg.position.x = -230; });
    riverTex.offset.y -= dt * 0.02; riverTex.offset.x += dt * 0.004;

    if (birdsGroup.visible) {
      birds.forEach(b => {
        const u = b.userData;
        u.a += u.spd * dt;
        const x = camera.position.x + Math.cos(u.a) * u.r, z = camera.position.z + Math.sin(u.a) * u.r;
        b.position.set(x, u.h + Math.sin(t * 0.6 + u.ph) * 2, z);
        b.rotation.y = -u.a;
        const flap = Math.sin(t * 7 + u.ph) * 0.55;
        u.wl.rotation.z = flap; u.wr.rotation.z = -flap;
      });
    }

    // FPS মাপা: প্রথম ৫ সেকেন্ড (লোডিং) ও ট্যাব-লুকানো সময় বাদ
    if (level === 0 && now - born > 5000 && raw < 0.25) {
      accT += raw; accF++;
      if (accT >= 3) { if (accF / accT < 30) degrade(); accT = 0; accF = 0; }
    }
  }

  const _render = renderer.render.bind(renderer);
  renderer.render = function (s, c) { tick(); _render(s, c); };

  window.Visuals = { degrade, get level() { return level; } };
})();