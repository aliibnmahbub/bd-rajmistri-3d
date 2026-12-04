/* =====================================================================
   js/horns.js  —  BD Rajmistri 3D : আসল হর্নের শব্দ
   ---------------------------------------------------------------------
   - গাড়ি: দুই-সুরের "পাঁ-পাঁ" | সিএনজি: গম্ভীর ভ্যাঁপো | মোটরবাইক: তীক্ষ্ণ "পিঁ-পিঁ"
   - ট্রাক: গভীর এয়ার-হর্ন | সাইকেল: ধাতব "টিং-টিং" বেল
   - দূর থেকে আসা শব্দ ক্ষীণ, কাছে জোরালো; বাঁ/ডান দিক থেকে এলে সেই কানে শোনা যায়
   - জ্যামে আটকে থাকা গাড়িগুলো মাঝে মাঝে নিজেরাই হর্ন দেয়
   main.js এর পরে লোড করুন।
   ===================================================================== */
(function () {
  'use strict';
  if (typeof AudioSys === 'undefined' || typeof npcVehicles === 'undefined' || typeof camera === 'undefined') {
    console.warn('[Horns] প্রয়োজনীয় ফাইল লোড হয়নি, বাদ দেওয়া হলো।');
    return;
  }

  let suppress = false;                 // NPC-র পুরনো বিপ শব্দ বন্ধ রাখতে

  function ctx() { return AudioSys.ctx; }
  function out(vol, pan) {
    const c = ctx(), g = c.createGain(); g.gain.value = vol;
    if (c.createStereoPanner) {
      const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan || 0));
      g.connect(p); p.connect(c.destination);
    } else g.connect(c.destination);
    return g;
  }

  // একাধিক সুর একসাথে বাজানো এক "ভোঁ"
  function blare(freqs, types, t0, dur, vol, dest, lp, wobble) {
    const c = ctx(), f = c.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = 0.8; f.connect(dest);
    freqs.forEach((fr, i) => {
      const o = c.createOscillator(), g = c.createGain(), v = vol / freqs.length;
      o.type = types[i % types.length]; o.frequency.value = fr;
      if (wobble) {                       // হালকা কাঁপুনি — আসল হর্নের মতো
        const lfo = c.createOscillator(), lg = c.createGain();
        lfo.frequency.value = 18 + i * 3; lg.gain.value = fr * 0.006;
        lfo.connect(lg); lg.connect(o.frequency); lfo.start(c.currentTime + t0); lfo.stop(c.currentTime + t0 + dur + 0.05);
      }
      const T = c.currentTime + t0;
      g.gain.setValueAtTime(0.0001, T);
      g.gain.exponentialRampToValueAtTime(v, T + 0.018);
      g.gain.setValueAtTime(v, T + Math.max(0.02, dur - 0.05));
      g.gain.exponentialRampToValueAtTime(0.0001, T + dur);
      o.connect(g); g.connect(f); o.start(T); o.stop(T + dur + 0.03);
    });
  }

  const SOUNDS = {
    car(d)   { blare([415, 523], ['sawtooth', 'square'], 0, 0.32, 0.5, d, 2600, true); blare([415, 523], ['sawtooth', 'square'], 0.42, 0.36, 0.5, d, 2600, true); },
    cng(d)   { blare([330, 392, 660], ['sawtooth', 'square', 'sawtooth'], 0, 0.28, 0.5, d, 1900, true); blare([330, 392, 660], ['sawtooth', 'square', 'sawtooth'], 0.38, 0.4, 0.5, d, 1900, true); },
    moto(d)  { blare([740, 930], ['square', 'sawtooth'], 0, 0.17, 0.42, d, 3400, false); blare([740, 930], ['square', 'sawtooth'], 0.25, 0.2, 0.42, d, 3400, false); },
    truck(d) { blare([172, 214, 86], ['sawtooth', 'sawtooth', 'square'], 0, 1.0, 0.65, d, 1500, true); },
    bike(d)  { SOUNDS.bell(d); },
    bell(d) {                                         // সাইকেলের ধাতব বেল: অসম আংশিক সুর + দ্রুত ক্ষয়
      const c = ctx(), parts = [[2350, 0.5], [3500, 0.32], [6300, 0.16]];
      [0, 0.15].forEach(off => parts.forEach(([fr, a]) => {
        const o = c.createOscillator(), g = c.createGain(), T = c.currentTime + off;
        o.type = 'sine'; o.frequency.value = fr;
        g.gain.setValueAtTime(a * 0.5, T); g.gain.exponentialRampToValueAtTime(0.0001, T + 0.55);
        o.connect(g); g.connect(d); o.start(T); o.stop(T + 0.6);
      }));
    }
  };

  // দূরত্ব ও দিক অনুযায়ী বাজানো
  const fwd = new THREE.Vector3();
  function playAt(type, wx, wz, base) {
    if (!ctx() || !SOUNDS[type]) return;
    const dx = wx - camera.position.x, dz = wz - camera.position.z;
    const dist = Math.hypot(dx, dz);
    const vol = Math.pow(Math.max(0, 1 - dist / 75), 1.7) * (base || 1);
    if (vol < 0.02) return;
    camera.getWorldDirection(fwd);
    const len = Math.hypot(dx, dz) || 1;
    const pan = (-fwd.z * dx + fwd.x * dz) / len;   // ডান-দিক ভেক্টরের সাথে dot
    SOUNDS[type](out(vol, pan));
  }

  /* ---------- AudioSys এর পুরনো horn / bell বদলানো ---------- */
  AudioSys.horn = function () { if (suppress || !ctx()) return; SOUNDS.truck(out(0.85, 0)); };    // ট্রাকের আগমন/নামানো
  AudioSys.bell = function () { if (suppress || !ctx()) return; SOUNDS.bell(out(0.9, 0)); };     // প্লেয়ারের সাইকেল-বেল
  AudioSys.vehicleHorn = function (type, x, z) { playAt(type, x, z, 1); };

  /* ---------- NPC যানবাহনের হর্ন ধরা ---------- */
  const TYPE_VOL = { car: 1, cng: 1, moto: 0.9, bike: 1 };
  const _upd = window.updateNPCsAndTraffic;
  if (typeof _upd === 'function') {
    window.updateNPCsAndTraffic = function (dt) {
      const before = npcVehicles.map(v => !!v.honked);
      suppress = true;
      try { _upd.call(this, dt); } finally { suppress = false; }

      for (let i = 0; i < npcVehicles.length; i++) {
        const v = npcVehicles[i];
        // ১) প্লেয়ার সামনে দাঁড়ালে (পুরনো কোডের honked ফ্ল্যাগ)
        if (v.honked && !before[i]) playAt(v.type, v.group.position.x, v.group.position.z, TYPE_VOL[v.type] || 1);
        // ২) জ্যামে আটকে থাকলে মাঝে মাঝে নিজে থেকে হর্ন
        v._hornCd = (v._hornCd === undefined ? 2 + Math.random() * 6 : v._hornCd) - dt;
        if (v.speed < 0.5 && v.stuckTimer > 1.5 && v._hornCd <= 0) {
          v._hornCd = 5 + Math.random() * 7;
          playAt(v.type, v.group.position.x, v.group.position.z, 0.8 * (TYPE_VOL[v.type] || 1));
        } else if (v._hornCd <= 0) v._hornCd = 3 + Math.random() * 5;
      }
    };
  }

  window.Horns = { play: (type) => { if (ctx() && SOUNDS[type]) SOUNDS[type](out(0.9, 0)); } };
})();