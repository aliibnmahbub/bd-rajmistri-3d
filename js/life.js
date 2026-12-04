/* =====================================================================
   js/life.js  —  BD Rajmistri 3D : পুকুর, ফুটবল মাঠ ও ট্রাফিক সুন্দর/স্মুদ করা
   ---------------------------------------------------------------------
   characters.js ও visuals.js এর পরে লোড করুন। আপনার আগের কোড বদলাতে হয় না।

   - পুকুর: ঝিলমিল ঢেউ, শাপলা-পাতা ও ফুল, পাড়ে কাশবন/নলখাগড়া
   - ফুটবল মাঠ: ঘাসের ডোরা, পেনাল্টি বক্স, বাউন্ডারি দাগ, কর্নার ফ্ল্যাগ, গোলের জাল
   - ট্রাফিক: গাড়ি/রিকশা/বাইকের নিচে নরম ছায়া, বাঁকে সাইকেল-বাইকের হেলে যাওয়া
   - NPC মানুষের নিচে নরম ছায়া (মাটির সাথে মানানসই)
   ===================================================================== */
(function () {
  'use strict';
  if (typeof scene === 'undefined' || typeof npcVehicles === 'undefined' || typeof THREE === 'undefined') {
    console.warn('[Life] characters.js এর আগে লোড হয়েছে, বাদ দেওয়া হলো।');
    return;
  }

  const PX = 16, PZ = 46;          // পুকুরের কেন্দ্র
  const FX = 85, FZ = 105;         // ফুটবল মাঠের কেন্দ্র

  /* ---------- হেল্পার: ক্যানভাস টেক্সচার ---------- */
  function canvasTex(w, h, draw, repeat) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    return t;
  }

  /* ---------- ১) পুকুর ---------- */
  const pondWater = scene.children.find(o => o.geometry && o.geometry.type === 'CircleGeometry' && o.geometry.parameters.radius === 11.5);
  if (pondWater) { pondWater.material.color.setHex(0x1189a8); pondWater.material.roughness = 0.08; pondWater.material.metalness = 0.35; }

  const rippleTex = canvasTex(128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineCap = 'round';
    for (let i = 0; i < 34; i++) {
      g.lineWidth = 1 + Math.random() * 1.5;
      const x = Math.random() * w, y = Math.random() * h, r = 4 + Math.random() * 9;
      g.beginPath(); g.arc(x, y, r, Math.random() * 6, Math.random() * 6 + 1.6); g.stroke();
    }
  }, [3, 3]);
  rippleTex.center.set(0.5, 0.5);
  const pondOverlay = new THREE.Mesh(
    new THREE.CircleGeometry(11.4, 28),
    new THREE.MeshBasicMaterial({ map: rippleTex, transparent: true, opacity: 0.3, depthWrite: false })
  );
  pondOverlay.rotation.x = -Math.PI / 2;
  pondOverlay.position.set(PX, 0.052, PZ);
  scene.add(pondOverlay);

  (function lilyPadsAndReeds() {
    const dummy = new THREE.Object3D();
    const padGeo = new THREE.CircleGeometry(0.5, 10, 0.4, Math.PI * 2 - 0.4);
    padGeo.rotateX(-Math.PI / 2);
    const pads = new THREE.InstancedMesh(padGeo, new THREE.MeshLambertMaterial({ color: 0x3f8f3a, side: THREE.DoubleSide }), 14);
    const bloomGeo = new THREE.ConeGeometry(0.16, 0.26, 6); bloomGeo.translate(0, 0.13, 0);
    const blooms = new THREE.InstancedMesh(bloomGeo, new THREE.MeshLambertMaterial({ color: 0xf9a8d4 }), 6);
    let b = 0;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.28 + Math.sin(i * 7) * 0.4;
      const r = 6.5 + ((i * 37) % 40) / 10;          // ৬.৫–১০.৫ (বাচ্চাদের গোসলের জায়গা ফাঁকা থাকে)
      const x = PX + Math.cos(a) * r, z = PZ + Math.sin(a) * r;
      if (z < PZ - 7.5 && Math.abs(x - PX) < 4.5) { dummy.scale.setScalar(0.001); } // সিঁড়ির সামনে ফাঁকা
      else dummy.scale.setScalar(0.8 + ((i * 13) % 6) / 10);
      dummy.position.set(x, 0.062, z); dummy.rotation.set(0, i, 0);
      dummy.updateMatrix(); pads.setMatrixAt(i, dummy.matrix);
      if (i % 2 === 0 && b < 6 && dummy.scale.x > 0.01) {
        dummy.position.set(x + 0.1, 0.062, z); dummy.scale.setScalar(1); dummy.updateMatrix(); blooms.setMatrixAt(b++, dummy.matrix);
      }
    }
    blooms.count = b;
    scene.add(pads, blooms);

    // পাড়ের নলখাগড়া (সিঁড়ির দিক বাদ দিয়ে)
    const reedGeo = new THREE.CylinderGeometry(0.025, 0.035, 1.7, 4); reedGeo.translate(0, 0.85, 0);
    const reeds = new THREE.InstancedMesh(reedGeo, new THREE.MeshLambertMaterial({ color: 0x7a8f3a }), 60);
    let n = 0;
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * 6.28;
      const x = PX + Math.cos(a) * (13.4 + (i % 3) * 0.35), z = PZ + Math.sin(a) * (13.4 + (i % 3) * 0.35);
      if (z < PZ - 9 && Math.abs(x - PX) < 6) continue;
      const s = 0.7 + ((i * 17) % 7) / 10;
      dummy.position.set(x, 0, z); dummy.rotation.set((Math.random() - 0.5) * 0.2, 0, (Math.random() - 0.5) * 0.2);
      dummy.scale.set(1, s, 1); dummy.updateMatrix(); reeds.setMatrixAt(n++, dummy.matrix);
    }
    reeds.count = n;
    scene.add(reeds);
  })();

  /* ---------- ২) ফুটবল মাঠ ---------- */
  (function footballField() {
    const D = 0.03;
    // ঘাসের ডোরা
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0x3fa046, roughness: 0.9, transparent: true, opacity: 0.55, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    for (let i = 0; i < 8; i += 2) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(4, 22), stripeMat);
      s.rotation.x = -Math.PI / 2; s.position.set(FX - 14 + i * 4, D, FZ); s.receiveShadow = true; scene.add(s);
    }
    // দাগ
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    function line(cx, cz, w, d) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lineMat);
      m.rotation.x = -Math.PI / 2; m.position.set(cx, 0.036, cz); scene.add(m);
    }
    const hw = 15.8, hd = 10.8, t = 0.16;
    line(FX, FZ - hd, hw * 2, t); line(FX, FZ + hd, hw * 2, t);     // পাশের লাইন
    line(FX - hw, FZ, t, hd * 2); line(FX + hw, FZ, t, hd * 2);     // গোললাইন
    [-1, 1].forEach(s => {                                           // পেনাল্টি বক্স
      line(FX + s * (hw - 5.5), FZ, t, 12);
      line(FX + s * (hw - 2.75), FZ - 6, 5.5, t);
      line(FX + s * (hw - 2.75), FZ + 6, 5.5, t);
    });
    const spot = new THREE.Mesh(new THREE.CircleGeometry(0.2, 10), lineMat);
    spot.rotation.x = -Math.PI / 2; spot.position.set(FX, 0.036, FZ); scene.add(spot);

    // কর্নার ফ্ল্যাগ
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc });
    const flagMat = new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide });
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 5), poleMat);
      p.position.set(FX + sx * hw, 0.8, FZ + sz * hd); scene.add(p);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.26), flagMat);
      f.position.set(FX + sx * hw + 0.21, 1.45, FZ + sz * hd); scene.add(f);
    });

    // গোলের জাল
    const netTex = canvasTex(64, 64, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3;
      g.strokeRect(0, 0, w, h);
    }, [10, 5]);
    const netMat = new THREE.MeshBasicMaterial({ map: netTex, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
    [-13.5, 13.5].forEach(gx => {
      const dir = gx < 0 ? -1 : 1, x0 = FX + gx;
      const back = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.2), netMat);
      back.rotation.y = Math.PI / 2; back.position.set(x0 + dir * 1.8, 1.1, FZ); scene.add(back);
      [-2.5, 2.5].forEach(sz => {
        const side = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.2), netMat);
        side.position.set(x0 + dir * 0.9, 1.1, FZ + sz); scene.add(side);
      });
      const top = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 5), netMat);
      top.rotation.x = -Math.PI / 2; top.position.set(x0 + dir * 0.9, 2.2, FZ); scene.add(top);
    });
  })();

  /* ---------- ৩) নরম ছায়া (blob shadow) ---------- */
  const blobTex = canvasTex(64, 64, (g, w, h) => {
    const r = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    r.addColorStop(0, 'rgba(0,0,0,.65)'); r.addColorStop(0.6, 'rgba(0,0,0,.3)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  });
  const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  function addBlob(group, w, l, y) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), blobMat);
    m.rotation.x = -Math.PI / 2; m.position.y = y == null ? 0.07 : y; group.add(m);
  }

  const SIZES = { bike: [0.9, 2.0], car: [2.5, 4.7], cng: [1.9, 3.1], moto: [1.0, 2.2] };
  npcVehicles.forEach(v => { const s = SIZES[v.type] || [1.2, 2.2]; addBlob(v.group, s[0], s[1]); });
  if (typeof npcWalkers !== 'undefined') npcWalkers.forEach(w => addBlob(w.npc.root, 0.9, 0.9, 0.05));
  if (typeof fieldKids !== 'undefined') fieldKids.forEach(k => addBlob(k.kid.root, 0.9, 0.9, 0.05));

  /* ---------- ৪) ট্রাফিক: বাঁকে হেলে যাওয়া ---------- */
  function lean(dt) {
    for (const v of npcVehicles) {
      const yaw = v.group.rotation.y;
      if (v._py === undefined) { v._py = yaw; continue; }
      let d = ((yaw - v._py + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (d < -Math.PI) d += Math.PI * 2;
      v._py = yaw;
      const rate = d / Math.max(dt, 0.001);
      const k = (v.type === 'bike' || v.type === 'moto') ? 0.13 : 0.02;
      const max = (v.type === 'bike' || v.type === 'moto') ? 0.34 : 0.05;
      const speedF = Math.min(1, (v.speed || 0) / 8);
      const target = Math.max(-max, Math.min(max, -rate * k * speedF));
      v.group.rotation.z += (target - v.group.rotation.z) * Math.min(1, dt * 7);
    }
  }
  const _upd = window.updateNPCsAndTraffic;
  if (typeof _upd === 'function') {
    window.updateNPCsAndTraffic = function (dt) { _upd(dt); lean(dt); };
  }

  /* ---------- ৫) প্রতি ফ্রেমের অ্যানিমেশন (পুকুরের ঢেউ) ---------- */
  let last = performance.now();
  function tick() {
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (Math.hypot(camera.position.x - PX, camera.position.z - PZ) < 90) {
      rippleTex.rotation += dt * 0.05;
      rippleTex.offset.x += dt * 0.012; rippleTex.offset.y -= dt * 0.008;
      pondOverlay.visible = true;
    } else pondOverlay.visible = false;
  }
  const _render = renderer.render;
  renderer.render = function (s, c) { tick(); _render.call(renderer, s, c); };

  window.Life = { addBlob };
})();