// --- Player Actions (Bicycle, Pond, Football, Workers) ---
let helperTimer = 0, painterTimer = 0, mixerTimer = 0;

// স্মুদ ক্যামেরা: লক্ষ্য-অবস্থানের দিকে নরমভাবে এগোয় (হঠাৎ ঝাঁকুনি নেই)
let camSnap = true;
const camGoal = new THREE.Vector3();
function followCamera(dt, rate, x, y, z, lx, ly, lz) {
  camGoal.set(x, y, z);
  if (camSnap || camera.position.distanceTo(camGoal) > 9) { camera.position.copy(camGoal); camSnap = false; }
  else camera.position.lerp(camGoal, 1 - Math.exp(-dt * rate));
  camera.lookAt(lx, ly, lz);
}

// স্ক্রিনের প্রম্পট (ভাষা অনুযায়ী অনুবাদ হয়)
function setPrompt(text) {
  promptEl.textContent = (typeof trBn === 'function') ? trBn(text) : text;
}

function updateWorkers(dt) {
  if (state.helperHired) {
    helperTimer += dt;
    const t = clock.elapsedTime * 0.8;
    helperGroup.root.position.set(Math.sin(t) * 5.2, 0, Math.cos(t) * 5.2);
    helperGroup.root.rotation.y = Math.atan2(Math.cos(t), -Math.sin(t));
    if (helperTimer >= 4.0) {
      helperTimer = 0;
      const p = pillars.find(pl => pl.stage === 'rebar');
      if (p && state.siteStock.rod >= 1) {
        state.siteStock.rod--;
        p.stage = 'shutter';
        refreshAllVisuals();
        showToast('👷 রহিম ভাই একটি পিলারে রড বেঁধে দিয়েছে!');
      }
    }
  }
  if (state.painterHired) {
    painterTimer += dt;
    const t = clock.elapsedTime * 0.7 + 2.0;
    painterGroup.root.position.set(Math.sin(t) * 5.8, 0, Math.cos(t) * 5.8);
    painterGroup.root.rotation.y = Math.atan2(Math.cos(t), -Math.sin(t));
    if (painterTimer >= 4.5) {
      painterTimer = 0;
      const wb = wallBricks.find(w => !w.built);
      if (pillars.every(p => p.stage === 'done') && wb && state.siteStock.bricks >= 1) {
        state.siteStock.bricks--;
        wb.built = true;
        refreshAllVisuals();
        showToast('🧱 করিম ভাই দেয়ালের ইট গাঁথছে!');
      }
    }
  }
  if (state.mixerBought) {
    mixerDrum.rotation.y += 3.5 * dt;
    mixerTimer += dt;
    if (mixerTimer >= 6.0) {
      mixerTimer = 0;
      if (state.siteStock.cement > 0 && state.siteStock.sand > 0 && state.pit.mortarReady < 30) {
        state.siteStock.cement--;
        state.siteStock.sand--;
        state.pit.mortarReady += 4;
        showToast('🚧 মিক্সার মেশিন ৪ ভাগ মসলা তৈরি করেছে!');
        updateHUD();
      }
    }
  }
}

function toggleBicycle() {
  if (!state.started || state.modalOpen || state.mapOpen || state.settingsOpen || state.inCutscene || state.bathing || state.playingFootball) return;
  if (state.riding) {
    state.riding = false;
    state.bikeSpeed = 0;
    player.pos.set(bikeGroup.position.x + 1.4, 0, bikeGroup.position.z);
    resolveCollision(player.pos, 0.45, player.pos.y);
    showToast('🚶 Dismounted Bicycle');
  } else {
    const dist = Math.hypot(player.pos.x - bikeGroup.position.x, player.pos.z - bikeGroup.position.z);
    if (dist > 5.5) {
      showToast('Walk near the bicycle and press [V]!', '#ca8a04');
      return;
    }
    state.riding = true;
    AudioSys.bell();
    showToast('🚲 Riding Bicycle! Press [M] for Mega Map!');
  }
  camSnap = true;
  updateHUD();
}

function toggleBathing() {
  if (state.riding) { showToast('Dismount bicycle [V] first!', '#ca8a04'); return; }
  state.bathing = !state.bathing;
  setPlayerBathingVisual(state.bathing);
  AudioSys.splash();
  if (state.bathing) {
    player.pos.set(16, -0.58, 39.0);
    showToast('🏊 জামা খুলে পুকুরে গোসল করছো! বের হতে [E] চাপো।', '#0284c7');
  } else {
    player.pos.set(16, 0, 32.8);
    showToast('👕 গোসল শেষ! জামা পরে ঘাটে উঠেছো।');
  }
  camSnap = true;
  updateHUD();
}

function toggleFootballMatch() {
  if (state.riding) { showToast('Dismount bicycle [V] first!', '#ca8a04'); return; }
  state.playingFootball = !state.playingFootball;
  if (state.playingFootball) {
    player.pos.set(85, 0, 100);
    showToast('⚽ ফুটবল ম্যাচ শুরু! বলের কাছে যাও আর [E] / Click করে গোল দাও!');
  } else {
    player.pos.set(85, 0, 91.2);
    showToast('⚽ খেলা শেষ করে মাঠ থেকে বের হয়েছো!');
  }
  camSnap = true;
  updateHUD();
}

// --- Raycasting & Interaction ---
const raycaster = new THREE.Raycaster();
let currentTarget = null;

function checkTarget() {
  promptEl.style.display = 'none';
  currentTarget = null;
  if (state.inCutscene) return;

  if (state.bathing) {
    currentTarget = { kind: 'exit_bath' };
    setPrompt('[E] Exit Pond & Wear Clothes (গোসল শেষ)');
    promptEl.style.display = 'block';
    return;
  }
  if (state.playingFootball) {
    if (Math.hypot(footballState.x - player.pos.x, footballState.z - player.pos.z) < 3.2) {
      currentTarget = { kind: 'kick_ball' };
      setPrompt('[E / Click] Power Shoot Football! ⚽');
      promptEl.style.display = 'block';
      return;
    }
  }
  if (state.riding) {
    let nearest = null, bestD = 10.0;
    interactables.forEach(it => {
      if (it.type.startsWith('fac_') || it.type === 'malik_house' || it.type === 'shop_hardware') {
        const d = Math.hypot(bikeGroup.position.x - it.mesh.position.x, bikeGroup.position.z - it.mesh.position.z);
        if (d < bestD) { bestD = d; nearest = it; }
      }
    });
    if (nearest) {
      currentTarget = { kind: 'station', st: nearest };
      setPrompt(nearest.label);
      promptEl.style.display = 'block';
    }
    return;
  }

  pillars.forEach(p => { p.ghostBox.material = ghostMat; });
  wallBricks.forEach(wb => { wb.ghost.material = ghostMat; });

  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
  const targets = [...interactables.map(i => i.mesh), bikeHitbox, ...(state.truckState === 'parked' ? [truckHitbox] : [])];

  pillars.forEach(p => {
    if (p.stage === 'nail') p.nailSpots.forEach(ns => { if (ns.hits < 3) targets.push(ns.mesh); });
    else if (p.stage !== 'done') targets.push(p.hitbox);
  });
  if (pillars.every(p => p.stage === 'done')) wallBricks.forEach(wb => { if (!wb.built) targets.push(wb.ghost); });
  if (roofData.stage === 'bamboo') roofData.bambooProps.forEach(b => { if (!b.placed) targets.push(b.ghost); });
  else if (roofData.stage === 'planks') roofData.ceilingPlanks.forEach(c => { if (!c.placed) targets.push(c.ghost); else if (!c.nailed) targets.push(c.real); });
  else if (roofData.stage === 'rebar') roofData.rebarGrids.forEach(r => { if (!r.placed) targets.push(r.ghost); });
  else if (roofData.stage === 'pour') roofData.concreteSlabs.forEach(cs => { if (!cs.poured) targets.push(cs.ghost); });
  else if (roofData.stage === 'strip') roofData.ceilingPlanks.forEach(c => { if (c.placed) targets.push(c.real); });

  const maxRayDist = state.cameraMode === '3rd' ? 11.5 : 7.0;
  const hits = raycaster.intersectObjects(targets, false);
  if (hits.length > 0 && hits[0].distance <= maxRayDist) {
    const obj = hits[0].object;
    if (Math.hypot(hits[0].point.x - player.pos.x, hits[0].point.z - player.pos.z) > 6.8) return;

    let promptText = '';
    if (obj === bikeHitbox) { currentTarget = { kind: 'bike' }; promptText = '[E / V] Ride Bicycle'; }
    else if (obj === truckHitbox) { currentTarget = { kind: 'truck_unload' }; promptText = '[E / Click] Unload Truck Cargo'; }
    else if (obj.userData.pillar) {
      const p = obj.userData.pillar; p.ghostBox.material = ghostHighlightMat;
      currentTarget = { kind: 'pillar', p };
      if (p.stage === 'rebar') promptText = `[E] ${p.name}: Tie Rebar (1 Rod, 2 Wire)`;
      else if (p.stage === 'shutter') promptText = `[E] ${p.name}: Place Shuttering (${p.planksPlaced}/4)`;
      else if (p.stage === 'pour') promptText = `[E] ${p.name}: Pour Concrete [4] (${p.pours}/3)`;
      else if (p.stage === 'curing') promptText = `⏳ Curing (${Math.round(p.curing)}%) — [T] Fast`;
      else if (p.stage === 'strip') promptText = `[E] Strip Shuttering with Hammer [2]`;
    } else if (obj.userData.nailSpot) {
      const { pillar, spot } = obj.userData.nailSpot;
      currentTarget = { kind: 'nail', pillar, spot };
      promptText = `[E / Click] Hammer Nail [2] (${spot.hits}/3)`;
    } else if (obj.userData.wallBrick) {
      obj.material = ghostHighlightMat;
      currentTarget = { kind: 'wall_brick', wb: obj.userData.wallBrick };
      promptText = '[E] Lay Brick with Mortar';
    } else if (obj.userData.roofBamboo) { currentTarget = { kind: 'roof_bamboo', bp: obj.userData.roofBamboo }; promptText = '[E] Place Bamboo Prop'; }
    else if (obj.userData.roofPlank) { currentTarget = { kind: 'roof_plank', cp: obj.userData.roofPlank }; promptText = '[E] Place Ceiling Plank'; }
    else if (obj.userData.roofPlankNail) {
      currentTarget = { kind: roofData.stage === 'strip' ? 'roof_strip' : 'roof_plank_nail', cp: obj.userData.roofPlankNail };
      promptText = roofData.stage === 'strip' ? '[E] Strip Bamboo & Planks' : '[E] Nail Ceiling Plank';
    } else if (obj.userData.roofRebar) { currentTarget = { kind: 'roof_rebar', rg: obj.userData.roofRebar }; promptText = '[E] Place Roof Rebar Grid'; }
    else if (obj.userData.roofConcrete) { currentTarget = { kind: 'roof_concrete', cs: obj.userData.roofConcrete }; promptText = '[E] Pour Roof Concrete [4]'; }
    else {
      const st = interactables.find(i => i.mesh === obj);
      if (st) { currentTarget = { kind: 'station', st }; promptText = st.label; }
    }
    if (currentTarget) { setPrompt(promptText); promptEl.style.display = 'block'; }
  }
}

function interact() {
  if (!state.started || state.modalOpen || state.mapOpen || state.settingsOpen || state.inCutscene || !currentTarget) return;
  state.swing = 1.0;

  if (currentTarget.kind === 'exit_bath') { toggleBathing(); return; }
  if (currentTarget.kind === 'kick_ball') { kickFootball(player.pos, player.yaw, 17); return; }
  if (currentTarget.kind === 'bike') { toggleBicycle(); return; }
  if (currentTarget.kind === 'truck_unload') {
    const pl = state.truckPayload || {};
    Object.keys(pl).forEach(k => { state.siteStock[k] = (state.siteStock[k] || 0) + pl[k]; });
    state.truckPayload = null; state.truckState = 'leaving';
    AudioSys.horn(); AudioSys.cash(); showToast('📦 Truck Cargo Unloaded to Site!');
    refreshAllVisuals(); saveGame(); updateHUD(); return;
  }

  if (currentTarget.kind === 'station') {
    const t = currentTarget.st.type;
    if (t === 'pond_bath') { toggleBathing(); return; }
    if (t === 'football_play') { toggleFootballMatch(); return; }
    if (t === 'malik_house' || t.startsWith('fac_')) startCutscene(t, () => openBuildingModal(t));
    else if (t === 'shop_hardware') { state.bikeSpeed = 0; openBuildingModal(t); }
    else if (t === 'mixer_pit') {
      state.modalOpen = true;
      if (document.pointerLockElement) document.exitPointerLock();
      mixerModal.style.display = 'flex'; updateHUD();
    } else if (t === 'tubewell') {
      if (state.tool !== 3) return showToast('Select Bucket [4] first!', '#ca8a04');
      state.bucket = { type: 'water', count: 3 }; AudioSys.pump(); showToast('💧 Filled Bucket with Water!');
    } else if (t === 'take_bricks') {
      if (state.siteStock.bricks <= 0) return showToast('Out of Bricks!', '#dc2626');
      const n = Math.min(4, state.siteStock.bricks); state.siteStock.bricks -= n; state.inv.bricks += n; AudioSys.wood();
    } else if (t === 'take_cement') {
      if (state.siteStock.cement <= 0) return showToast('Out of Cement!', '#dc2626');
      state.siteStock.cement--; state.inv.cement++; AudioSys.wood();
    } else if (t === 'take_sand') {
      if (state.siteStock.sand <= 0 && state.siteStock.khoaa <= 0) return showToast('Out of Sand!', '#dc2626');
      const sTake = Math.min(2, state.siteStock.sand), kTake = Math.min(2, state.siteStock.khoaa);
      state.siteStock.sand -= sTake; state.inv.sand += sTake; state.siteStock.khoaa -= kTake; state.inv.khoaa += kTake; AudioSys.wood();
    } else if (t === 'take_rod') {
      if (state.siteStock.rod <= 0) return showToast('Out of Rods!', '#dc2626');
      const n = Math.min(2, state.siteStock.rod); state.siteStock.rod -= n; state.inv.rod += n; AudioSys.wood();
    } else if (t === 'take_wood') {
      if (state.siteStock.wood <= 0 && state.siteStock.bamboo <= 0) return showToast('Out of Wood!', '#dc2626');
      const wTake = Math.min(2, state.siteStock.wood), bTake = Math.min(2, state.siteStock.bamboo);
      state.siteStock.wood -= wTake; state.inv.wood += wTake; state.siteStock.bamboo -= bTake; state.inv.bamboo += bTake; AudioSys.wood();
    }
    refreshAllVisuals(); saveGame(); updateHUD(); return;
  }

  if (currentTarget.kind === 'pillar') {
    const p = currentTarget.p;
    if (p.stage === 'rebar') {
      if (state.inv.rod < 1 || state.inv.wire < 2) return showToast('Need 1 Rod & 2 Wire!', '#dc2626');
      state.inv.rod--; state.inv.wire -= 2; p.stage = 'shutter'; AudioSys.wood(); showToast('🔩 Rebar Tied!');
    } else if (p.stage === 'shutter') {
      if (state.inv.wood < 1) return showToast('No Wood Planks!', '#dc2626');
      state.inv.wood--; p.planksPlaced++; AudioSys.wood();
      if (p.planksPlaced >= 4) { p.stage = 'nail'; showToast('📌 Shuttering Placed! Nail it with [2]'); }
    } else if (p.stage === 'pour') {
      if (state.tool !== 3 || state.bucket.type !== 'concrete' || state.bucket.count < 1) return showToast('Need Concrete in Bucket [4]!', '#dc2626');
      state.bucket.count--; if (state.bucket.count === 0) state.bucket.type = 'empty';
      p.pours++; AudioSys.pour();
      if (p.pours >= 3) { p.stage = 'curing'; showToast('⏳ Curing... [T] to fast-forward'); }
    } else if (p.stage === 'strip') {
      if (state.tool !== 1) return showToast('Use Hammer [2]!', '#ca8a04');
      p.stage = 'done'; state.inv.wood += 2; AudioSys.hammer(); AudioSys.cash(); showToast('🏛️ Pillar Complete!');
    }
  } else if (currentTarget.kind === 'nail') {
    if (state.tool !== 1) return showToast('Equip Hammer [2]!', '#ca8a04');
    const { pillar, spot } = currentTarget;
    if (spot.hits === 0) { if (state.inv.nails < 1) return showToast('No Nails!', '#dc2626'); state.inv.nails--; }
    spot.hits++; AudioSys.hammer();
    if (pillar.nailSpots.every(ns => ns.hits >= 3)) { pillar.stage = 'pour'; showToast('🔨 Nailed! Mix Concrete.'); }
  } else if (currentTarget.kind === 'wall_brick') {
    if (state.inv.bricks < 1 || state.bucket.type !== 'mortar' || state.bucket.count < 1) return showToast('Need Bricks & Mortar in Bucket [4]!', '#dc2626');
    state.inv.bricks--; state.bucket.count--; if (state.bucket.count === 0) state.bucket.type = 'empty';
    currentTarget.wb.built = true; AudioSys.wood();
    if (wallBricks.every(w => w.built)) { roofData.stage = 'bamboo'; showToast('🧱 Walls Done! Place Bamboo Props.'); }
  } else if (currentTarget.kind === 'roof_bamboo') {
    if (state.inv.bamboo < 1) return showToast('No Bamboo!', '#dc2626');
    state.inv.bamboo--; currentTarget.bp.placed = true; AudioSys.wood();
    if (roofData.bambooProps.every(b => b.placed)) { roofData.stage = 'planks'; showToast('🎋 Bamboo Props Placed!'); }
  } else if (currentTarget.kind === 'roof_plank') {
    if (state.inv.wood < 1) return showToast('No Wood!', '#dc2626');
    state.inv.wood--; currentTarget.cp.placed = true; AudioSys.wood();
  } else if (currentTarget.kind === 'roof_plank_nail') {
    if (state.tool !== 1 || state.inv.nails < 1) return showToast('Need Hammer & Nails!', '#dc2626');
    state.inv.nails--; currentTarget.cp.nailed = true; AudioSys.hammer();
    if (roofData.ceilingPlanks.every(c => c.placed && c.nailed)) { roofData.stage = 'rebar'; showToast('🔩 Ceiling Nailed! Lay Rebar.'); }
  } else if (currentTarget.kind === 'roof_rebar') {
    if (state.inv.rod < 1 || state.inv.wire < 1) return showToast('Need Rod & Wire!', '#dc2626');
    state.inv.rod--; state.inv.wire--; currentTarget.rg.placed = true; AudioSys.wood();
    if (roofData.rebarGrids.every(r => r.placed)) { roofData.stage = 'pour'; showToast('🪣 Pour Roof Concrete [4].'); }
  } else if (currentTarget.kind === 'roof_concrete') {
    if (state.tool !== 3 || state.bucket.type !== 'concrete' || state.bucket.count < 1) return showToast('Need Concrete in Bucket [4]!', '#dc2626');
    state.bucket.count--; if (state.bucket.count === 0) state.bucket.type = 'empty';
    currentTarget.cs.poured = true; AudioSys.pour();
    if (roofData.concreteSlabs.every(c => c.poured)) { roofData.stage = 'curing'; showToast('⏳ Roof Curing ([T] to fast-forward)'); }
  } else if (currentTarget.kind === 'roof_strip') {
    if (state.tool !== 1) return showToast('Use Hammer [2]!', '#ca8a04');
    roofData.stage = 'done'; state.inv.bamboo += 5; state.inv.wood += 3; AudioSys.hammer(); AudioSys.cash();
    showToast('🎉 House & Roof Complete! Visit Owner House for Final Bonus!');
  }
  refreshAllVisuals(); saveGame(); updateHUD();
}

// --- Mixer Events ---
document.getElementById('btn-add-cement').addEventListener('click', () => { if (state.inv.cement < 1) return showToast('No Cement!', '#dc2626'); state.inv.cement--; state.pit.cement++; AudioSys.wood(); saveGame(); updateHUD(); });
document.getElementById('btn-add-sand').addEventListener('click', () => { if (state.inv.sand < 1) return showToast('No Sand!', '#dc2626'); state.inv.sand--; state.pit.sand++; AudioSys.wood(); saveGame(); updateHUD(); });
document.getElementById('btn-add-khoaa').addEventListener('click', () => { if (state.inv.khoaa < 1) return showToast('No Khoaa!', '#dc2626'); state.inv.khoaa--; state.pit.khoaa++; AudioSys.wood(); saveGame(); updateHUD(); });
document.getElementById('btn-add-water').addEventListener('click', () => {
  if (state.bucket.type !== 'water' || state.bucket.count < 1) return showToast('Fetch Water!', '#dc2626');
  state.bucket.count--; if (state.bucket.count === 0) state.bucket.type = 'empty';
  state.pit.water++; AudioSys.pour(); saveGame(); updateHUD();
});
document.getElementById('btn-stir-mix').addEventListener('click', () => {
  const p = state.pit;
  if (p.isMixing) return;
  const canConcrete = p.cement >= 1 && p.sand >= 1 && p.khoaa >= 1 && p.water >= 1;
  const canMortar = p.cement >= 1 && p.sand >= 2 && p.water >= 1;
  if (!canConcrete && !canMortar) return showToast('সঠিক অনুপাতে মাল ও পানি ঢালো!', '#dc2626');
  if (canConcrete) {
    p.cement--; p.sand--; p.khoaa--; p.water--; p.mixType = 'concrete';
  } else {
    p.cement--; p.sand -= 2; p.water--; p.mixType = 'mortar';
  }
  p.isMixing = true;
  p.mixTimer = 0;
  pitWetMesh.visible = true;
  AudioSys.saw();
  showToast('🔄 মিক্সার বাটি চালু হয়েছে! সুষমভাবে ঘুরে মসলা তৈরি হচ্ছে...');
  saveGame();
  updateHUD();
});
document.getElementById('btn-take-concrete').addEventListener('click', () => {
  if (state.pit.concreteReady < 1) return showToast('No Concrete ready!', '#dc2626');
  const take = Math.min(3, state.pit.concreteReady); state.pit.concreteReady -= take; state.bucket = { type: 'concrete', count: take };
  selectTool(3); AudioSys.pour(); showToast(`🪣 Took ${take} Concrete`); refreshAllVisuals(); saveGame(); updateHUD();
});
document.getElementById('btn-take-mortar').addEventListener('click', () => {
  if (state.pit.mortarReady < 1) return showToast('No Mortar ready!', '#dc2626');
  const take = Math.min(4, state.pit.mortarReady); state.pit.mortarReady -= take; state.bucket = { type: 'mortar', count: take };
  selectTool(3); AudioSys.pour(); showToast(`🧱 Took ${take} Mortar`); refreshAllVisuals(); saveGame(); updateHUD();
});

// --- Initialization & Controls ---
const hasSave = loadGame();
applyLanguage();
if (hasSave) {
  document.getElementById('continue-note').style.display = 'block';
  document.getElementById('reset-btn').style.display = 'inline-block';
  document.getElementById('start-btn').textContent = I18N[state.lang].contBtn;
}

// গেম শুরুর কাজ (ইন্ট্রো শেষে বা সেভ করা গেমে "Continue" চাপলে)
function beginGame(afterIntro) {
  document.getElementById('start-screen').style.display = 'none';
  hud.style.display = 'block';
  state.started = true;
  camSnap = true;
  selectTool(0); updateHUD();
  if (afterIntro) showToast('🏭 প্রথমে ফ্যাক্টরিতে গিয়ে মালামাল অর্ডার দাও! সাইকেল: [V], ম্যাপ: [M]', '#0284c7');
  else if (!state.malikClaimed[0]) showToast('💡 Ride Bicycle [V] to Owner House for funds!', '#0284c7');
}

document.getElementById('start-btn').addEventListener('click', () => {
  AudioSys.init();
  // সেভ করা গেম থাকলে সরাসরি শুরু; নতুন গেমে গল্পের ইন্ট্রো চলে
  const introReady = typeof BDIntro !== 'undefined';
  if (introReady && BDIntro.active) return;
  if (hasSave || !introReady) { beginGame(false); return; }
  document.getElementById('start-screen').style.display = 'none';
  BDIntro.play({
    lang: state.lang,
    onInstallment(amount) {
      state.taka += amount;          // প্রথম কিস্তি জমা
      state.malikClaimed[0] = true;  // মালিকের "Installment 1" দ্বিতীয়বার নেওয়া যাবে না
      saveGame();
      updateHUD();
    },
    onDone() { beginGame(true); }
  });
});

document.getElementById('lang-en-btn').addEventListener('click', () => { state.lang = 'en'; applyLanguage(); saveGame(); });
document.getElementById('lang-bn-btn').addEventListener('click', () => { state.lang = 'bn'; applyLanguage(); saveGame(); });
document.getElementById('cam-mode-btn').addEventListener('click', toggleCameraMode);
document.getElementById('shadow-toggle-btn').addEventListener('click', () => {
  state.shadowsOn = !state.shadowsOn; renderer.shadowMap.enabled = state.shadowsOn; saveGame(); updateHUD();
});
document.getElementById('close-settings').addEventListener('click', toggleSettings);
document.getElementById('settings-btn').addEventListener('click', toggleSettings);
document.getElementById('close-shop').addEventListener('click', closeModals);
document.getElementById('close-mixer').addEventListener('click', closeModals);
document.getElementById('close-map').addEventListener('click', toggleFullMap);
document.getElementById('map-btn').addEventListener('click', toggleFullMap);
document.getElementById('cam-btn').addEventListener('click', toggleCameraMode);
document.getElementById('wait-btn').addEventListener('click', fastForward);
document.getElementById('lock-btn').addEventListener('click', () => { if (renderer.domElement.requestPointerLock) renderer.domElement.requestPointerLock(); });
document.getElementById('reset-btn').addEventListener('click', () => { if (confirm('Reset?')) { localStorage.removeItem(SAVE_KEY); location.reload(); } });
document.getElementById('reset-hud-btn').addEventListener('click', () => { if (confirm('Reset?')) { localStorage.removeItem(SAVE_KEY); location.reload(); } });
document.querySelectorAll('#hotbar .slot').forEach(el => el.addEventListener('click', () => selectTool(Number(el.dataset.tool))));

// প্রতি ৩০ সেকেন্ডে স্বয়ংক্রিয় সেভ
setInterval(() => { if (state.started && !state.inCutscene) saveGame(); }, 30000);

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (!state.started) return;
  if (state.inCutscene) { if (e.code === 'Space') endCutscene(); return; }
  if (e.code === 'Digit1') selectTool(0);
  if (e.code === 'Digit2') selectTool(1);
  if (e.code === 'Digit3') selectTool(2);
  if (e.code === 'Digit4') selectTool(3);
  if (e.code === 'KeyE') interact();
  if (e.code === 'KeyV') toggleBicycle();
  if (e.code === 'KeyC') toggleCameraMode();
  if (e.code === 'KeyM') toggleFullMap();
  if (e.code === 'KeyP') toggleSettings();
  if (e.code === 'KeyT') fastForward();
  if (e.code === 'Escape') closeModals();
  if (e.code === 'KeyL' && !state.modalOpen && !state.mapOpen && !state.settingsOpen && renderer.domElement.requestPointerLock) renderer.domElement.requestPointerLock();
  if (e.code === 'Space') {
    if (state.riding) AudioSys.bell();
    else if (state.playingFootball && kickFootball(player.pos, player.yaw, 16)) return;
    else if (!state.bathing && player.onGround && !state.modalOpen && !state.mapOpen && !state.settingsOpen) { player.velY = 6.8; player.onGround = false; }
  }
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

renderer.domElement.addEventListener('mousedown', (e) => {
  if (!state.started || state.modalOpen || state.mapOpen || state.settingsOpen || state.inCutscene) return;
  AudioSys.init(); isDragging = true; dragDist = 0; lastMouse = { x: e.clientX, y: e.clientY };
});
window.addEventListener('mousemove', (e) => {
  if (!state.started || state.modalOpen || state.mapOpen || state.settingsOpen || state.inCutscene) return;
  if (document.pointerLockElement === renderer.domElement) {
    player.yaw -= e.movementX * 0.0024; player.pitch -= e.movementY * 0.0024;
  } else if (isDragging) {
    const dx = e.clientX - lastMouse.x, dy = e.clientY - lastMouse.y;
    dragDist += Math.abs(dx) + Math.abs(dy);
    player.yaw -= dx * 0.004; player.pitch -= dy * 0.004;
    lastMouse = { x: e.clientX, y: e.clientY };
  }
  player.pitch = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, player.pitch));
});
window.addEventListener('mouseup', (e) => {
  if (!state.started || state.modalOpen || state.mapOpen || state.settingsOpen || state.inCutscene) return;
  if (document.pointerLockElement === renderer.domElement) {
    if (state.playingFootball && kickFootball(player.pos, player.yaw, 16)) {} else interact();
  } else if (isDragging && dragDist < 6 && e.target === renderer.domElement) {
    if (state.playingFootball && kickFootball(player.pos, player.yaw, 16)) {} else interact();
  }
  isDragging = false;
});
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function getFloorY(x, z, curY) {
  let maxFloor = 0;
  for (const box of walkableBoxes) {
    if (!box.enabled) continue;
    if (x >= box.minX && x <= box.maxX && z >= box.minZ && z <= box.maxZ) {
      if (box.topY <= curY + 0.55 && box.topY > maxFloor) maxFloor = box.topY;
    }
  }
  return maxFloor;
}

// --- Main Animation Loop ---
const clock = new THREE.Clock();
let hudTick = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (state.started) {
    updateNPCsAndTraffic(dt);
    updateWorkers(dt);
    if (state.pit.isMixing && siteMixerBowl) {
      siteMixerBowl.rotation.y += 4.5 * dt;
      state.pit.mixTimer += dt;
      if (state.pit.mixTimer >= 4.0) {
        state.pit.isMixing = false;
        state.pit.mixTimer = 0;
        if (state.pit.mixType === 'concrete') {
          state.pit.concreteReady += 4;
          showToast('✅ ৪ বালতি ঢালাই তৈরি হয়েছে!');
        } else {
          state.pit.mortarReady += 6;
          showToast('✅ ৬ ভাগ গাঁথুনি মসলা তৈরি হয়েছে!');
        }
        refreshAllVisuals();
        saveGame();
        updateHUD();
      }
    }
    updateFootball(dt, player.pos, player.yaw, state.playingFootball, () => {
      state.footballGoals++; state.taka += 50; AudioSys.cash();
      showToast(`⚽ GOAL!! (+৳ 50 Bonus | Goals: ${state.footballGoals})`);
      saveGame(); updateHUD();
    });

    if (tvScreenMat) tvScreenMat.color.setHSL((clock.elapsedTime * 0.25) % 1, 0.7, 0.55);

    if (state.inCutscene && activeCutscene) {
      const curStep = activeCutscene.steps[activeCutscene.stepIdx];
      activeCutscene.timer += dt;
      if (activeCutscene.type === 'malik_house') {
        const ox = CUTSCENE_ORIGIN.x, oz = CUTSCENE_ORIGIN.z;
        rajmistriGroup.visible = true; fpHand.visible = false;
        if (curStep.walk) {
          const t = Math.min(1, activeCutscene.timer / curStep.dur);
          rajmistriGroup.position.set(ox - 1.4, 0.2, oz + 2.5 - t * 3.8);
          rajmistriGroup.rotation.y = Math.PI;
          updateRajmistriPose(true, false, false, 0, dt, 0);
        } else {
          rajmistriGroup.position.set(ox - 1.4, 0.58, oz - 1.4);
          rajmistriGroup.rotation.y = Math.PI / 2;
          updateRajmistriPose(false, false, true, 0, dt, 0);
        }
        camera.position.set(ox + 0.5, 2.35, oz + 2.6);
        camera.lookAt(ox + 0.2, 1.35, oz - 1.4);
      } else {
        const fx = 290, fz = 260;
        rajmistriGroup.visible = true; fpHand.visible = false;
        rajmistriGroup.position.set(fx + 0.8, 0.2, fz + 0.4);
        rajmistriGroup.rotation.y = Math.PI;
        updateRajmistriPose(curStep.walk, false, false, 0, dt, 0);
        camera.position.set(fx - 2.0, 2.2, fz + 2.4);
        camera.lookAt(fx + 0.8, 1.4, fz - 1.2);
      }
      if (activeCutscene.timer >= curStep.dur) {
        activeCutscene.stepIdx++; activeCutscene.timer = 0;
        if (activeCutscene.stepIdx >= activeCutscene.steps.length) endCutscene();
        else {
          const ns = activeCutscene.steps[activeCutscene.stepIdx];
          csSpeaker.textContent = ns.speaker; csText.textContent = ns.text; speakBengaliHint(ns.text);
        }
      }
      camSnap = true;
      renderer.render(scene, camera);
      return;
    }

    if (!state.modalOpen && !state.settingsOpen) {
      let orderHudChanged = false;
      state.activeOrders.forEach(o => { if (o.timeLeft > 0) { o.timeLeft = Math.max(0, o.timeLeft - dt); orderHudChanged = true; } });
      if (state.truckState === 'idle') {
        const readyIdx = state.activeOrders.findIndex(o => o.timeLeft <= 0);
        if (readyIdx !== -1) {
          const order = state.activeOrders.splice(readyIdx, 1)[0];
          state.truckPayload = order.payload; state.truckState = 'arriving';
          truckGroup.position.set(-12, 0, -110); truckGroup.visible = true;
          AudioSys.horn(); showToast(`🚛 ${order.label} Truck Incoming!`); orderHudChanged = true;
        }
      }

      if (state.truckState === 'arriving') {
        truckGroup.position.z += 15 * dt; truckWheels.forEach(w => { w.rotation.x += 15 * dt; });
        if (truckGroup.position.z >= -0.5) {
          truckGroup.position.z = -0.5; state.truckState = 'parked'; AudioSys.horn();
          showToast('🚛 Delivery Truck Arrived! Press [E] near Truck to Unload!', '#0284c7'); orderHudChanged = true;
        }
      } else if (state.truckState === 'leaving') {
        truckGroup.position.z += 16 * dt; truckWheels.forEach(w => { w.rotation.x += 16 * dt; });
        if (truckGroup.position.z >= 145) { truckGroup.visible = false; state.truckState = 'idle'; orderHudChanged = true; }
      }

      let isMoving = false;
      if (!state.mapOpen) {
        let forward = 0, right = 0;
        if (keys['KeyW'] || keys['ArrowUp']) forward += 1;
        if (keys['KeyS'] || keys['ArrowDown']) forward -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) right += 1;
        if (keys['KeyA'] || keys['ArrowLeft']) right -= 1;

        if (state.riding) {
          if (forward !== 0) state.bikeSpeed += forward * 20 * dt;
          else state.bikeSpeed *= Math.pow(0.06, dt);
          state.bikeSpeed = Math.max(-8, Math.min(20, state.bikeSpeed));
          isMoving = Math.abs(state.bikeSpeed) > 0.3;
          if (Math.abs(state.bikeSpeed) > 0.25 && right !== 0) bikeGroup.rotation.y -= right * 2.3 * dt * Math.sign(state.bikeSpeed);
          bikeGroup.position.x = Math.max(-WORLD_LIMIT, Math.min(WORLD_LIMIT, bikeGroup.position.x + Math.sin(bikeGroup.rotation.y) * state.bikeSpeed * dt));
          bikeGroup.position.z = Math.max(-WORLD_LIMIT, Math.min(WORLD_LIMIT, bikeGroup.position.z + Math.cos(bikeGroup.rotation.y) * state.bikeSpeed * dt));
          resolveCollision(bikeGroup.position, 0.85, 0);
          bikeWheels.forEach(w => { w.rotation.z -= state.bikeSpeed * dt * 2.5; });

          rajmistriGroup.visible = true;
          rajmistriGroup.position.set(bikeGroup.position.x - Math.sin(bikeGroup.rotation.y) * 0.15, 0.42, bikeGroup.position.z - Math.cos(bikeGroup.rotation.y) * 0.15);
          rajmistriGroup.rotation.y = bikeGroup.rotation.y; fpHand.visible = false;

          followCamera(dt, 16,
            bikeGroup.position.x - Math.sin(bikeGroup.rotation.y) * 5.0, 3.0, bikeGroup.position.z - Math.cos(bikeGroup.rotation.y) * 5.0,
            bikeGroup.position.x, 1.35, bikeGroup.position.z);
        } else {
          isMoving = (forward !== 0 || right !== 0);
          const walkSpd = state.bathing ? 4.2 : 7.4;
          if (isMoving) {
            const moveDir = new THREE.Vector3(-Math.sin(player.yaw) * forward + Math.cos(player.yaw) * right, 0, -Math.cos(player.yaw) * forward - Math.sin(player.yaw) * right).normalize();
            player.pos.x = Math.max(-WORLD_LIMIT, Math.min(WORLD_LIMIT, player.pos.x + moveDir.x * walkSpd * dt));
            player.pos.z = Math.max(-WORLD_LIMIT, Math.min(WORLD_LIMIT, player.pos.z + moveDir.z * walkSpd * dt));
          }
          resolveCollision(player.pos, 0.45, player.pos.y);

          if (state.bathing) {
            const dPond = Math.hypot(player.pos.x - 16, player.pos.z - 46);
            if (player.pos.z < 34.4 && Math.abs(player.pos.x - 16) < 2.8) toggleBathing();
            else {
              if (dPond > 10.6) { player.pos.x = 16 + ((player.pos.x - 16) / dPond) * 10.6; player.pos.z = 46 + ((player.pos.z - 46) / dPond) * 10.6; }
              player.pos.y = -0.58 + Math.sin(clock.elapsedTime * 3.5) * 0.06; player.velY = 0;
            }
          } else {
            player.velY -= 18 * dt; player.pos.y += player.velY * dt;
            const floorY = getFloorY(player.pos.x, player.pos.z, player.pos.y);
            if (player.pos.y <= floorY) { player.pos.y = floorY; player.velY = 0; player.onGround = true; }
            else player.onGround = false;

            if (state.playingFootball && (player.pos.x < 68 || player.pos.x > 102 || player.pos.z < 92 || player.pos.z > 118)) {
              state.playingFootball = false; showToast('⚽ Left Football Field'); updateHUD();
            }
          }

          rajmistriGroup.position.copy(player.pos);
          rajmistriGroup.rotation.y = player.yaw + Math.PI;

          if (state.cameraMode === '3rd') {
            rajmistriGroup.visible = true; fpHand.visible = false;
            followCamera(dt, 18,
              player.pos.x + Math.sin(player.yaw) * 3.6, Math.max(0.6, player.pos.y + 2.2 - Math.sin(player.pitch) * 1.8), player.pos.z + Math.cos(player.yaw) * 3.6,
              player.pos.x, player.pos.y + 1.35 + Math.sin(player.pitch) * 1.4, player.pos.z);
          } else {
            rajmistriGroup.visible = false; fpHand.visible = true;
            camera.position.set(player.pos.x, player.pos.y + 1.65, player.pos.z);
            camera.rotation.order = 'YXZ'; camera.rotation.y = player.yaw; camera.rotation.x = player.pitch;
            camSnap = true;
          }
        }

        if (state.swing > 0) { state.swing = Math.max(0, state.swing - dt * 6); fpHand.rotation.x = -Math.sin(state.swing * Math.PI) * 0.9; }
        else fpHand.rotation.x = 0;

        updateRajmistriPose(isMoving, state.riding, false, state.swing, dt, state.tool, state.bathing);
      }

      const focusX = state.riding ? bikeGroup.position.x : player.pos.x;
      const focusZ = state.riding ? bikeGroup.position.z : player.pos.z;
      sun.position.set(focusX + 36, 54, focusZ + 24);
      sun.target.position.set(focusX, 0, focusZ);
      sun.target.updateMatrixWorld();

      let curedNow = false;
      pillars.forEach(p => {
        if (p.stage === 'curing') {
          p.curing += dt * 7;
          if (p.curing >= 100) { p.curing = 100; p.stage = 'strip'; curedNow = true; showToast(`✅ ${p.name} Cured! Strip with Hammer [2]`); }
        }
      });
      if (roofData.stage === 'curing') {
        roofData.curing += dt * 6;
        if (roofData.curing >= 100) { roofData.curing = 100; roofData.stage = 'strip'; curedNow = true; showToast('✅ Roof Cured! Strip Bamboo & Planks with Hammer [2]'); }
      }
      if (curedNow) { refreshAllVisuals(); saveGame(); updateHUD(); }

      hudTick += dt;
      if (orderHudChanged && hudTick >= 0.5) { hudTick = 0; updateHUD(); }

      const pyaw = state.riding ? bikeGroup.rotation.y + Math.PI : player.yaw;
      drawMapCanvas(mmCtx, 166, focusX, focusZ, pyaw, truckGroup.visible, state.lang);
      if (state.mapOpen) drawMapCanvas(fmCtx, 480, focusX, focusZ, pyaw, truckGroup.visible, state.lang);

      checkTarget();
    }
  }

  renderer.render(scene, camera);
}
animate();