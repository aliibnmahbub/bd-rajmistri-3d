/* =====================================================================
   js/effects.js  —  BD Rajmistri 3D : গেমের "ফিল" ও গাইড (add-on)
   ---------------------------------------------------------------------
   main.js এর পরে (সবার শেষে) লোড করুন।

   ১) কণা-ইফেক্ট: হাতুড়ি ঠুকলে স্ফুলিঙ্গ, কাঠ/ইট বসালে ধুলো, ঢালাই ঢাললে ছিটা
   ২) "এখন কী করবে?" বার: খেলার অবস্থা দেখে পরের কাজটা বাংলা/ইংরেজিতে বলে দেয়
      (নতুন খেলোয়াড় যেন আটকে না যায়)
   ===================================================================== */
(function () {
  'use strict';
  if (typeof scene === 'undefined' || typeof state === 'undefined' || typeof AudioSys === 'undefined') {
    console.warn('[Effects] প্রয়োজনীয় ফাইল লোড হয়নি, বাদ দেওয়া হলো।');
    return;
  }

  /* ================= ১) কণা-ইফেক্ট ================= */
  const MAX = 160;
  const pos = new Float32Array(MAX * 3), col = new Float32Array(MAX * 3);
  const vel = new Float32Array(MAX * 3), life = new Float32Array(MAX), grav = new Float32Array(MAX);
  for (let i = 0; i < MAX; i++) pos[i * 3 + 1] = -999;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const points = new THREE.Points(geo, new THREE.PointsMaterial({
    size: 0.16, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, sizeAttenuation: true
  }));
  points.frustumCulled = false;
  scene.add(points);

  let next = 0;
  const tmpC = new THREE.Color();
  const KINDS = {
    spark:  { n: 14, colors: [0xfff2a0, 0xffb347, 0xffffff], speed: [2.5, 5.0], up: 2.5, g: 9, life: 0.45 },
    dust:   { n: 12, colors: [0xd8c9a8, 0xc2b08a],            speed: [0.6, 1.8], up: 1.2, g: -0.6, life: 0.85 },
    splash: { n: 16, colors: [0x9aa4ae, 0xb8c0cc],            speed: [1.2, 3.0], up: 2.8, g: 9, life: 0.65 },
    water:  { n: 16, colors: [0x7dd3fc, 0xe0f2fe],            speed: [1.2, 3.0], up: 3.0, g: 9, life: 0.7 }
  };

  function burst(p, kind) {
    const k = KINDS[kind]; if (!k) return;
    for (let j = 0; j < k.n; j++) {
      const i = next; next = (next + 1) % MAX;
      const a = Math.random() * Math.PI * 2, s = k.speed[0] + Math.random() * (k.speed[1] - k.speed[0]);
      pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z;
      vel[i * 3] = Math.cos(a) * s; vel[i * 3 + 1] = Math.random() * k.up + 0.5; vel[i * 3 + 2] = Math.sin(a) * s;
      grav[i] = k.g; life[i] = k.life * (0.7 + Math.random() * 0.6);
      tmpC.setHex(k.colors[(Math.random() * k.colors.length) | 0]);
      col[i * 3] = tmpC.r; col[i * 3 + 1] = tmpC.g; col[i * 3 + 2] = tmpC.b;
    }
    geo.attributes.color.needsUpdate = true;
  }

  function stepParticles(dt) {
    let any = false;
    for (let i = 0; i < MAX; i++) {
      if (life[i] <= 0) continue;
      life[i] -= dt; any = true;
      if (life[i] <= 0) { pos[i * 3 + 1] = -999; continue; }
      vel[i * 3 + 1] -= grav[i] * dt;
      pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
      if (pos[i * 3 + 1] < 0.03) { pos[i * 3 + 1] = 0.03; vel[i * 3 + 1] *= -0.25; vel[i * 3] *= 0.5; vel[i * 3 + 2] *= 0.5; }
    }
    if (any) geo.attributes.position.needsUpdate = true;
  }

  // কোন কাজে কোন শব্দ বাজল — তা থেকে ইফেক্টের ধরন ঠিক করা হয়
  let lastSound = null;
  ['hammer', 'wood', 'pour', 'pump'].forEach(name => {
    const orig = AudioSys[name];
    if (typeof orig !== 'function') return;
    AudioSys[name] = function () { lastSound = name; return orig.apply(this, arguments); };
  });
  const SOUND_FX = { hammer: 'spark', wood: 'dust', pour: 'splash', pump: 'water' };

  const tv = new THREE.Vector3();
  function targetPoint(t) {
    const obj = t.kind === 'pillar' ? t.p.hitbox
      : t.kind === 'nail' ? t.spot.mesh
      : t.kind === 'wall_brick' ? t.wb.ghost
      : t.kind === 'roof_bamboo' ? t.bp.ghost
      : t.kind === 'roof_plank' ? t.cp.ghost
      : (t.kind === 'roof_plank_nail' || t.kind === 'roof_strip') ? t.cp.real
      : t.kind === 'roof_rebar' ? t.rg.ghost
      : t.kind === 'roof_concrete' ? t.cs.ghost
      : t.kind === 'station' ? t.st.mesh : null;
    if (obj && obj.getWorldPosition) { obj.getWorldPosition(tv); if (t.kind === 'pillar') tv.y = Math.max(0.6, Math.min(tv.y, 1.2)); return tv; }
    return null;
  }

  const _interact = window.interact;
  if (typeof _interact === 'function') {
    window.interact = function () {
      lastSound = null;
      const ct = (typeof currentTarget !== 'undefined') ? currentTarget : null;
      _interact.apply(this, arguments);
      if (lastSound && ct) {
        const p = targetPoint(ct);
        if (p) burst(p, SOUND_FX[lastSound]);
      }
    };
  }

  /* ================= ২) "এখন কী করবে?" বার ================= */
  const bar = document.createElement('div');
  bar.id = 'goal-hint';
  bar.style.cssText = 'position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:6;pointer-events:none;' +
    'max-width:min(560px,86vw);padding:7px 16px;border-radius:999px;font:600 14px/1.35 "Hind Siliguri","Noto Sans Bengali",system-ui,sans-serif;' +
    'color:#f1ebdd;background:rgba(29,26,23,.78);backdrop-filter:blur(6px);border:1px solid rgba(232,185,74,.5);' +
    'text-align:center;opacity:0;transition:opacity .35s;box-shadow:0 4px 14px rgba(0,0,0,.25)';
  document.body.appendChild(bar);

  const NAME = {
    rod:    { bn: 'রড', en: 'steel rods', where: 'fac' },
    wire:   { bn: 'বাইন্ডিং তার', en: 'binding wire', where: 'shop' },
    nails:  { bn: 'পেরেক', en: 'nails', where: 'shop' },
    wood:   { bn: 'কাঠ', en: 'wood planks', where: 'fac' },
    bamboo: { bn: 'বাঁশ', en: 'bamboo', where: 'fac' },
    bricks: { bn: 'ইট', en: 'bricks', where: 'fac' },
    cement: { bn: 'সিমেন্ট', en: 'cement', where: 'fac' },
    sand:   { bn: 'বালু', en: 'sand', where: 'fac' },
    khoaa:  { bn: 'খোয়া', en: 'khoaa', where: 'fac' }
  };
  const H = (bn, en) => ({ bn, en });

  // inv[k] কম থাকলে কী করতে হবে
  function missing(k, min) {
    if (state.inv[k] >= min) return null;
    const n = NAME[k], s = state.siteStock;
    if (s[k] > 0 && n.where !== 'shop') return H(`সাইটের স্তূপ থেকে ${n.bn} নাও [E]`, `Take ${n.en} from the site pile [E]`);
    if (n.where === 'shop') return H(`হার্ডওয়্যার দোকান থেকে ${n.bn} কেনো`, `Buy ${n.en} at the hardware shop`);
    if (state.activeOrders.length) return H('অর্ডারের ট্রাকের অপেক্ষা করো ([T] চেপে সময় এগাও)', 'Wait for your truck ([T] to skip time)');
    if (state.taka < 900) return H('মালিকের বাসা থেকে কিস্তির টাকা নাও 🏠', "Collect an installment at the Owner's house 🏠");
    return H(`ফ্যাক্টরি থেকে ${n.bn} অর্ডার দাও 🏭`, `Order ${n.en} from the factory 🏭`);
  }

  function computeHint() {
    if (state.truckState === 'parked') return H('🚛 ট্রাক এসেছে! কাছে গিয়ে [E] চেপে মাল নামাও', '🚛 Truck is here! Press [E] near it to unload');
    const p = pillars.find(x => x.stage !== 'done');
    if (p) {
      switch (p.stage) {
        case 'rebar': return missing('rod', 1) || missing('wire', 2) || H(`${p.name}-এ রড বাঁধো [E]`, `Tie rebar on the ${p.name} [E]`);
        case 'shutter': return missing('wood', 1) || H('পিলারের চারপাশে কাঠের ফর্মা বসাও [E]', 'Set wooden shuttering around the pillar [E]');
        case 'nail':
          if (state.tool !== 1) return H('হাতুড়ি [2] হাতে নাও, তারপর লাল বিন্দুতে পেরেক ঠোকো', 'Equip the Hammer [2], then nail the red dots');
          return missing('nails', 1) || H('লাল বিন্দুগুলোতে পেরেক ঠোকো (প্রতিটায় ৩ বার)', 'Hammer the red dots (3 hits each)');
        case 'pour':
          if (state.bucket.type === 'concrete' && state.bucket.count > 0) return H('বালতি [4] নিয়ে পিলারে ঢালাই দাও [E]', 'With the Bucket [4], pour concrete into the pillar [E]');
          if (state.pit.concreteReady > 0) return H('মিক্সিং পিট থেকে "ঢালাই নাও" চাপো', 'Take concrete from the mixing pit');
          return H('মিক্সিং পিটে সিমেন্ট, বালু, খোয়া ও পানি ঢেলে ঢালাই বানাও', 'Mix cement, sand, khoaa and water in the pit');
        case 'curing': return H('⏳ ঢালাই শুকাচ্ছে... [T] চেপে সময় এগিয়ে নাও', '⏳ Curing... press [T] to fast-forward');
        case 'strip': return H('হাতুড়ি [2] দিয়ে ফর্মা খোলো [E]', 'Strip the shuttering with the Hammer [2] [E]');
      }
    }
    const wall = wallBricks.find(w => !w.built);
    if (wall) {
      if (state.bucket.type === 'mortar' && state.bucket.count > 0) return missing('bricks', 1) || H('হলুদ দাগে ইট বসাও [E] (বালতিতে মসলা আছে)', 'Lay bricks on the yellow slots [E]');
      if (state.pit.mortarReady > 0) return H('মিক্সিং পিট থেকে "মসলা নাও" চাপো', 'Take mortar from the mixing pit');
      return H('পিটে ১ সিমেন্ট + ২ বালু + ১ পানি দিয়ে গাঁথুনির মসলা বানাও', 'Mix mortar in the pit: 1 cement + 2 sand + 1 water');
    }
    switch (roofData.stage) {
      case 'bamboo': return missing('bamboo', 1) || H('ছাদের জন্য বাঁশের ঠেকা বসাও [E]', 'Place bamboo props for the roof [E]');
      case 'planks': return missing('wood', 1) || (state.tool === 1 ? H('তক্তা বসিয়ে হাতুড়িতে পেরেক ঠোকো', 'Place planks, then nail them') : H('ছাদে কাঠের তক্তা বসাও [E], পরে হাতুড়ি [2] দিয়ে ঠোকো', 'Place ceiling planks [E], then nail with the Hammer [2]'));
      case 'rebar': return missing('rod', 1) || missing('wire', 1) || H('ছাদে রডের জাল বিছাও [E]', 'Lay the roof rebar grids [E]');
      case 'pour':
        if (state.bucket.type === 'concrete' && state.bucket.count > 0) return H('ছাদের হলুদ অংশে ঢালাই দাও [E]', 'Pour concrete on the roof slabs [E]');
        return H('পিটে ঢালাই বানিয়ে বালতিতে নিয়ে ছাদে ওঠো', 'Mix concrete, fill the bucket and climb up');
      case 'curing': return H('⏳ ছাদ শুকাচ্ছে... [T] চেপে এগিয়ে নাও', '⏳ Roof curing... press [T]');
      case 'strip': return H('হাতুড়ি [2] দিয়ে বাঁশ ও তক্তা খোলো [E]', 'Strip bamboo and planks with the Hammer [2] [E]');
      case 'done':
        if (!state.malikClaimed[3]) return H('🎉 বাড়ি শেষ! মালিকের বাসায় গিয়ে ফাইনাল বোনাস নাও', "🎉 House done! Visit the Owner's house for the final bonus");
        return H('🏆 অভিনন্দন! আপনি বাড়ি সম্পূর্ণ করেছেন', '🏆 Congratulations! You finished the house');
    }
    return null;
  }

  let hintClock = 0, lastText = '';
  function updateHint(dt) {
    hintClock -= dt; if (hintClock > 0) return; hintClock = 0.4;
    const hudOn = typeof hud !== 'undefined' && hud.style.display === 'block';
    const hidden = !state.started || state.inCutscene || state.modalOpen || state.mapOpen || state.settingsOpen || !hudOn ||
                   state.bathing || state.playingFootball || (typeof BDIntro !== 'undefined' && BDIntro.active);
    if (hidden) { bar.style.opacity = '0'; return; }
    let h = null;
    try { h = computeHint(); } catch (e) { h = null; }
    if (!h) { bar.style.opacity = '0'; return; }
    const text = (state.lang === 'bn' ? h.bn : h.en);
    if (text !== lastText) { bar.textContent = '🎯 ' + text; lastText = text; }
    bar.style.opacity = '1';
  }

  /* ================= প্রতি ফ্রেম ================= */
  let last = performance.now();
  const _render = renderer.render;
  renderer.render = function (s, c) {
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
    stepParticles(dt); updateHint(dt);
    _render.call(renderer, s, c);
  };

  window.FX = { burst };
})();