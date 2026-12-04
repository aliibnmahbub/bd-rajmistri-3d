/* =====================================================================
   js/gear.js  —  BD Rajmistri 3D : হাতে আসল যন্ত্রপাতি দেখা যাবে
   ---------------------------------------------------------------------
   hand [1] = খালি হাত | hammer [2] = হাতুড়ি | spade [3] = কোদাল | bucket [4] = বালতি
   ফার্স্ট-পার্সন ও থার্ড-পার্সন দুই ক্যামেরাতেই হাতে ঠিক সেই যন্ত্রটাই দেখায়।
   বালতিতে পানি/ঢালাই/মসলা থাকলে ভেতরে সেই রঙ দেখা যায়।
   main.js এর পরে লোড করুন।
   ===================================================================== */
(function () {
  'use strict';
  if (typeof THREE === 'undefined' || typeof playerModel === 'undefined' || typeof fpHand === 'undefined' ||
      typeof selectTool !== 'function' || typeof updateRajmistriPose !== 'function') {
    console.warn('[Gear] প্রয়োজনীয় ফাইল লোড হয়নি, বাদ দেওয়া হলো।');
    return;
  }

  const M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o || {}));
  const wood = M(0x9a6a3a, { roughness: 0.85 });
  const darkWood = M(0x6b4423, { roughness: 0.85 });
  const steel = M(0x6b7280, { metalness: 0.8, roughness: 0.35 });
  const steelLight = M(0xaab4c0, { metalness: 0.75, roughness: 0.3 });
  const galv = M(0x8e9aa8, { metalness: 0.6, roughness: 0.45, side: THREE.DoubleSide });
  const skin = M(0xc48452, { roughness: 0.65 });

  function cylZ(r1, r2, len, mat, z) {          // Z অক্ষ বরাবর সিলিন্ডার
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, len, 8), mat);
    m.rotation.x = Math.PI / 2; m.position.z = z; return m;
  }
  function box(w, h, d, mat, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x || 0, y || 0, z || 0); return m;
  }

  /* সব যন্ত্র +Z দিকে মুখ করে, গ্রিপ (হাতের মুঠো) মূলবিন্দুতে */
  function buildHammer() {
    const g = new THREE.Group();
    g.add(cylZ(0.021, 0.025, 0.36, wood, 0.12));
    g.add(box(0.17, 0.06, 0.06, steel, 0, 0, 0.31));           // মাথা
    const face = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 10), steelLight);
    face.rotation.z = Math.PI / 2; face.position.set(0.095, 0, 0.31); g.add(face);   // আঘাতের মুখ
    g.add(box(0.07, 0.03, 0.035, steel, -0.105, 0, 0.31));      // পেছনের নখ
    return g;
  }
  function buildSpade() {
    const g = new THREE.Group();
    g.add(cylZ(0.02, 0.02, 0.55, wood, 0.22));
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.17, 8), darkWood);
    grip.rotation.z = Math.PI / 2; grip.position.z = -0.05; g.add(grip);          // T-হাতল
    g.add(box(0.19, 0.018, 0.2, steelLight, 0, 0, 0.56));       // ফলা
    g.add(box(0.11, 0.018, 0.1, steelLight, 0, 0, 0.7));        // ফলার সরু মুখ
    g.add(box(0.05, 0.03, 0.08, steel, 0, 0, 0.45));            // ফলার সংযোগ
    return g;
  }
  const contentMats = [];
  function buildBucket() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.115, 0.26, 16, 1, true), galv);
    body.position.set(0, -0.3, 0.04); g.add(body);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.115, 16), galv);
    bottom.rotation.x = -Math.PI / 2; bottom.position.set(0, -0.43, 0.04); g.add(bottom);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.01, 6, 18), steel);
    rim.rotation.x = Math.PI / 2; rim.position.set(0, -0.17, 0.04); g.add(rim);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.008, 6, 16, Math.PI), steel);
    arch.position.set(0, -0.17, 0.04); arch.rotation.y = Math.PI / 2; g.add(arch);  // বালতির হাতল (সামনে-পেছনে বরাবর)
    const cm = M(0x38bdf8, { roughness: 0.2 });
    const content = new THREE.Mesh(new THREE.CircleGeometry(0.142, 16), cm);
    content.rotation.x = -Math.PI / 2; content.position.set(0, -0.2, 0.04); content.visible = false;
    g.add(content);
    g.userData.content = content; contentMats.push(content);
    return g;
  }
  const BUILD = [null, buildHammer, buildSpade, buildBucket];

  /* ---------- থার্ড-পার্সন: ডান হাতে ---------- */
  const tpTools = BUILD.map(fn => {
    if (!fn) return null;
    const t = fn(); t.position.set(0, -0.56, 0.06); t.visible = false;
    playerModel.rArm.add(t); return t;
  });

  /* ---------- ফার্স্ট-পার্সন: ক্যামেরার সামনে ---------- */
  const armMat = M(0x2563eb);
  const fist = box(0.1, 0.1, 0.1, skin, 0, 0, -0.19);
  fpHand.add(fist);
  const fpHolder = new THREE.Group();
  fpHolder.rotation.y = Math.PI;               // +Z → ক্যামেরার সামনে (-Z)
  fpHolder.position.set(0, 0, -0.12);
  fpHand.add(fpHolder);
  const fpTools = BUILD.map(fn => {
    if (!fn) return null;
    const t = fn(); t.visible = false; fpHolder.add(t); return t;
  });
  fpTools[3] && fpTools[3].position.set(0, 0.3, 0);   // বালতি যেন পর্দায় দেখা যায়
  const TILT = [0, 0.32, 0.5, 0];

  function applyFp(idx) {
    fpHand.material = armMat;
    fpTools.forEach((t, i) => { if (t) t.visible = (i === idx); });
    fpHolder.rotation.x = TILT[idx] || 0;
  }

  const _sel = window.selectTool;
  window.selectTool = function (idx) { _sel.apply(this, arguments); applyFp(idx); };
  applyFp((typeof state !== 'undefined' && state.tool) || 0);

  /* ---------- থার্ড-পার্সন ভিজিবিলিটি (প্রতি ফ্রেমে) ---------- */
  const _pose = window.updateRajmistriPose;
  window.updateRajmistriPose = function (isMoving, isRiding, isSitting, swing, dt, toolIdx, isBathing) {
    _pose.apply(this, arguments);
    if (playerModel.toolMesh) playerModel.toolMesh.visible = false;   // পুরনো সরু লাঠি লুকাও
    const show = !isRiding && !isSitting && !isBathing;
    tpTools.forEach((t, i) => { if (t) t.visible = show && i === toolIdx; });
  };

  /* ---------- বালতির ভেতরের রঙ ---------- */
  const COLORS = { water: 0x38bdf8, concrete: 0x6b7280, mortar: 0xb89a74 };
  const _render = renderer.render;
  renderer.render = function (s, c) {
    if (typeof state !== 'undefined' && state.bucket) {
      const col = COLORS[state.bucket.type], on = !!col && state.bucket.count > 0;
      contentMats.forEach(m => { m.visible = on; if (on) m.material.color.setHex(col); });
    }
    _render.call(renderer, s, c);
  };
})();