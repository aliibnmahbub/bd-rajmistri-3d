const sharedSkinMat = new THREE.MeshStandardMaterial({ color: 0xc48452, roughness: 0.65 });
const sharedFaceDefault = new THREE.MeshStandardMaterial({ map: makeHumanFaceTexture(false, false), roughness: 0.6 });
const sharedFaceMalik = new THREE.MeshStandardMaterial({ map: makeHumanFaceTexture(true, true), roughness: 0.6 });
const sharedFaceMgr = new THREE.MeshStandardMaterial({ map: makeHumanFaceTexture(true, false), roughness: 0.6 });
const sharedShoeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.7 });

const geoTorso = new THREE.CylinderGeometry(0.22, 0.18, 0.64, 8);
const geoNeck = new THREE.CylinderGeometry(0.065, 0.075, 0.14, 6);
const geoHead = new THREE.SphereGeometry(0.185, 12, 10);
const geoHelmet = new THREE.SphereGeometry(0.205, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.52);
const geoThigh = new THREE.CylinderGeometry(0.082, 0.064, 0.40, 6);
const geoShin = new THREE.CylinderGeometry(0.062, 0.048, 0.36, 6);
const geoShoe = new THREE.BoxGeometry(0.11, 0.08, 0.22);
const geoUpArm = new THREE.CylinderGeometry(0.06, 0.05, 0.28, 6);
const geoFoArm = new THREE.CylinderGeometry(0.048, 0.038, 0.26, 6);
const geoTool = new THREE.CylinderGeometry(0.025, 0.025, 0.36, 6);

function createHumanModel(shirtColor, pantsColor, helmetColor, hasGlasses = false, hasBeard = false, scale = 1.0) {
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);
  root.scale.setScalar(scale);

  const faceMat = hasGlasses ? (hasBeard ? sharedFaceMalik : sharedFaceMgr) : sharedFaceDefault;
  const shirtMat = getCachedMat(shirtColor);
  const pantsMat = getCachedMat(pantsColor);

  const torso = new THREE.Mesh(geoTorso, shirtMat);
  torso.scale.set(1.18, 1, 0.76);
  torso.position.y = 1.12;
  pivot.add(torso);

  const neck = new THREE.Mesh(geoNeck, sharedSkinMat);
  neck.position.y = 1.48;
  pivot.add(neck);

  const head = new THREE.Mesh(geoHead, faceMat);
  head.scale.set(0.92, 1.1, 0.96);
  head.rotation.y = -Math.PI / 2;
  head.position.y = 1.66;
  pivot.add(head);

  let helmet = null;
  if (helmetColor !== null) {
    helmet = new THREE.Mesh(geoHelmet, getCachedMat(helmetColor));
    helmet.scale.set(0.95, 1.05, 1.02);
    helmet.position.y = 1.68;
    pivot.add(helmet);
  }

  const legMeshes = [];
  function makeLeg(x) {
    const hip = new THREE.Group();
    hip.position.set(x, 0.80, 0);
    const t = new THREE.Mesh(geoThigh, pantsMat);
    t.position.y = -0.20;
    hip.add(t);
    const s = new THREE.Mesh(geoShin, pantsMat);
    s.position.y = -0.56;
    hip.add(s);
    const sh = new THREE.Mesh(geoShoe, sharedShoeMat);
    sh.position.set(0, -0.76, 0.04);
    hip.add(sh);
    legMeshes.push({ thigh: t, shin: s });
    pivot.add(hip);
    return hip;
  }
  const lLeg = makeLeg(-0.11);
  const rLeg = makeLeg(0.11);

  let toolMesh = null;
  const armUpMeshes = [];
  function makeArm(x, withTool) {
    const sh = new THREE.Group();
    sh.position.set(x, 1.38, 0);
    const up = new THREE.Mesh(geoUpArm, shirtMat);
    up.position.y = -0.14;
    sh.add(up);
    armUpMeshes.push(up);
    const fo = new THREE.Mesh(geoFoArm, sharedSkinMat);
    fo.position.y = -0.40;
    sh.add(fo);
    if (withTool) {
      toolMesh = new THREE.Mesh(geoTool, woodMat);
      toolMesh.rotation.x = Math.PI / 2;
      toolMesh.position.set(0, -0.55, 0.16);
      sh.add(toolMesh);
    }
    pivot.add(sh);
    return sh;
  }
  const lArm = makeArm(-0.28, false);
  const rArm = makeArm(0.28, true);

  return { root, pivot, torso, helmet, armUpMeshes, legMeshes, lLeg, rLeg, lArm, rArm, toolMesh };
}

// --- Big Pond with Border & Kids Bathing ---
const pondKids = [];
const pondSplashes = [];
let playerPondSplash = null;

(function buildBigPondWithBorderAndKids() {
  const px = 16, pz = 46;
  const bank = new THREE.Mesh(new THREE.CircleGeometry(13.2, 24), new THREE.MeshStandardMaterial({ color: 0xb0986c, roughness: 0.95 }));
  bank.rotation.x = -Math.PI / 2;
  bank.position.set(px, 0.018, pz);
  scene.add(bank);

  const water = new THREE.Mesh(new THREE.CircleGeometry(11.5, 24), new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.15, metalness: 0.3 }));
  water.rotation.x = -Math.PI / 2;
  water.position.set(px, 0.04, pz);
  scene.add(water);

  const borderR = 12.6, segments = 20;
  for (let i = 0; i < segments; i++) {
    const ang = (i / segments) * Math.PI * 2;
    const bx = px + Math.cos(ang) * borderR;
    const bz = pz + Math.sin(ang) * borderR;
    if (bz < pz - 10.2 && Math.abs(bx - px) < 3.6) continue;
    const wallSeg = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.55, 0.7), brickMat);
    wallSeg.position.set(bx, 0.275, bz);
    wallSeg.rotation.y = -ang + Math.PI / 2;
    scene.add(wallSeg);
    addSolidBox(bx, bz, 2.2, 2.2, 1.5);
  }

  for (let s = 0; s < 4; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.16, 0.9), concreteMat);
    step.position.set(px, 0.22 - s * 0.07, pz - 11.8 + s * 0.85);
    scene.add(step);
  }
  const sb = createSignBoard('Big Pond / গোসল ঘাট [E]', '#0284c7', '#fff', 3.6, 0.85);
  sb.position.set(px - 4.5, 1.5, pz - 12.2);
  scene.add(sb);

  const pondHit = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.4, 3.6), new THREE.MeshBasicMaterial({ visible: false }));
  pondHit.position.set(px, 1.0, pz - 12.2);
  scene.add(pondHit);
  interactables.push({ mesh: pondHit, type: 'pond_bath', label: '[E] Take off Shirt & Bathe in Pond (পুকুরে গোসল)' });

  const splashGeo = new THREE.RingGeometry(0.35, 0.52, 12);
  const shortCols = [0xef4444, 0x2563eb, 0xfacc15, 0x10b981];
  for (let i = 0; i < 4; i++) {
    const kid = createHumanModel(0xc48452, shortCols[i], null, false, false, 0.72);
    const angle = (i / 4) * Math.PI * 2;
    const rad = 3.5 + (i % 2) * 3.0;
    const kx = px + Math.cos(angle) * rad;
    const kz = pz + Math.sin(angle) * rad;
    kid.root.position.set(kx, -0.58, kz);
    scene.add(kid.root);
    pondKids.push({ kid, phase: i * 1.5 });

    const splash = new THREE.Mesh(splashGeo, new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
    splash.rotation.x = -Math.PI / 2;
    splash.position.set(kx, 0.06, kz);
    scene.add(splash);
    pondSplashes.push({ mesh: splash });
  }

  playerPondSplash = new THREE.Mesh(splashGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
  playerPondSplash.rotation.x = -Math.PI / 2;
  playerPondSplash.visible = false;
  scene.add(playerPondSplash);
})();

// --- Interactive Football Playground ---
const fieldKids = [];
let footballMesh = null;
const footballState = { x: 85, z: 105, vx: 4, vz: 2, phase: 0 };

(function buildPlayground() {
  const fx = 85, fz = 105, fw = 32, fd = 22;
  const field = new THREE.Mesh(new THREE.PlaneGeometry(fw, fd), new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.9 }));
  field.rotation.x = -Math.PI / 2;
  field.position.set(fx, 0.025, fz);
  field.receiveShadow = true;
  scene.add(field);

  const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const midLine = new THREE.Mesh(new THREE.PlaneGeometry(0.2, fd - 2), lineMat);
  midLine.rotation.x = -Math.PI / 2;
  midLine.position.set(fx, 0.035, fz);
  scene.add(midLine);

  const centerCircle = new THREE.Mesh(new THREE.RingGeometry(3.0, 3.2, 20), lineMat);
  centerCircle.rotation.x = -Math.PI / 2;
  centerCircle.position.set(fx, 0.035, fz);
  scene.add(centerCircle);

  const postMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  [-13.5, 13.5].forEach(gx => {
    const gp = new THREE.Group();
    gp.position.set(fx + gx, 0, fz);
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 6), postMat);
    p1.position.set(0, 1.1, -2.5);
    gp.add(p1);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 6), postMat);
    p2.position.set(0, 1.1, 2.5);
    gp.add(p2);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5.1, 6), postMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(0, 2.2, 0);
    gp.add(bar);
    scene.add(gp);
  });

  const sb = createSignBoard('Playground / ফুটবল খেলো [E]', '#15803d', '#fef08a', 4.4, 0.95);
  sb.position.set(fx, 2.2, fz - 12);
  scene.add(sb);

  const playHit = new THREE.Mesh(new THREE.BoxGeometry(5.0, 2.8, 3.0), new THREE.MeshBasicMaterial({ visible: false }));
  playHit.position.set(fx, 1.2, fz - 12);
  scene.add(playHit);
  interactables.push({ mesh: playHit, type: 'football_play', label: '[E] Play / Exit Football Match' });

  footballMesh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 }));
  footballMesh.position.set(fx, 0.28, fz);
  scene.add(footballMesh);

  const jerseys = [0xef4444, 0xef4444, 0x3b82f6, 0x3b82f6];
  for (let i = 0; i < 4; i++) {
    const kid = createHumanModel(jerseys[i], 0x111827, null, false, false, 0.74);
    const kx = fx + (i < 2 ? -6 : 6);
    const kz = fz + (i % 2 === 0 ? -4 : 4);
    kid.root.position.set(kx, 0, kz);
    scene.add(kid.root);
    fieldKids.push({ kid, homeX: kx, homeZ: kz, phase: i * 1.2, speed: 5.5 });
  }
})();

function kickFootball(playerPos, playerYaw, power = 15) {
  if (!footballMesh) return false;
  const dist = Math.hypot(footballState.x - playerPos.x, footballState.z - playerPos.z);
  if (dist < 3.2) {
    footballState.vx = -Math.sin(playerYaw) * power;
    footballState.vz = -Math.cos(playerYaw) * power;
    AudioSys.kick();
    return true;
  }
  return false;
}

function updateFootball(dt, playerPos, playerYaw, isPlaying, onGoal) {
  if (!footballMesh) return;
  const now = performance.now() * 0.001;

  const pDist = Math.hypot(footballState.x - playerPos.x, footballState.z - playerPos.z);
  if (pDist < 1.15 && playerPos.y < 0.5) {
    footballState.vx = -Math.sin(playerYaw) * 9.5;
    footballState.vz = -Math.cos(playerYaw) * 9.5;
    AudioSys.kick();
  }

  footballState.x += footballState.vx * dt;
  footballState.z += footballState.vz * dt;
  footballState.vx *= Math.pow(0.45, dt);
  footballState.vz *= Math.pow(0.45, dt);

  if ((footballState.x <= 71.5 || footballState.x >= 98.5) && Math.abs(footballState.z - 105) < 2.6) {
    footballState.x = 85;
    footballState.z = 105;
    footballState.vx = 0;
    footballState.vz = 0;
    if (isPlaying && onGoal) onGoal();
  } else {
    if (footballState.x < 70 || footballState.x > 100) {
      footballState.vx *= -0.7;
      footballState.x = Math.max(70, Math.min(100, footballState.x));
    }
    if (footballState.z < 94.5 || footballState.z > 115.5) {
      footballState.vz *= -0.7;
      footballState.z = Math.max(94.5, Math.min(115.5, footballState.z));
    }
  }

  const speedBall = Math.hypot(footballState.vx, footballState.vz);
  footballState.phase += speedBall * dt;
  footballMesh.position.set(
    footballState.x,
    0.28 + Math.min(0.25, speedBall * 0.02) * Math.abs(Math.sin(footballState.phase)),
    footballState.z
  );

  if (Math.hypot(camera.position.x - 85, camera.position.z - 105) < 130) {
    fieldKids.forEach((fk, i) => {
      const tx = (!isPlaying && i === 0) ? footballState.x : fk.homeX + Math.sin(now * 1.4 + i) * 4.5;
      const tz = (!isPlaying && i === 0) ? footballState.z : fk.homeZ + Math.cos(now * 1.2 + i) * 3.5;
      const dx = tx - fk.kid.root.position.x;
      const dz = tz - fk.kid.root.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.5) {
        fk.kid.root.position.x += (dx / dist) * fk.speed * dt;
        fk.kid.root.position.z += (dz / dist) * fk.speed * dt;
        fk.kid.root.rotation.y = Math.atan2(dx, dz);
        fk.phase += dt * 12;
        fk.kid.lLeg.rotation.x = Math.sin(fk.phase) * 0.65;
        fk.kid.rLeg.rotation.x = -Math.sin(fk.phase) * 0.65;
      }
      if (!isPlaying && i === 0 && dist < 1.0) {
        footballState.vx = (Math.random() - 0.5) * 14;
        footballState.vz = (Math.random() - 0.5) * 10;
      }
    });
  }
}

// --- Player Rajmistri, Cutscene NPCs & Helpers ---
const playerModel = createHumanModel(0x2563eb, 0x1f2937, 0xeab308, false, false);
const rajmistriGroup = playerModel.root;
scene.add(rajmistriGroup);

const malikNPC = createHumanModel(0xf8fafc, 0x334155, null, true, true);
malikNPC.root.position.set(CUTSCENE_ORIGIN.x + 1.8, 0.2, CUTSCENE_ORIGIN.z - 1.65);
malikNPC.pivot.position.y = -0.32;
malikNPC.lLeg.rotation.x = -1.4;
malikNPC.rLeg.rotation.x = -1.4;
malikNPC.rArm.rotation.x = -0.7;
scene.add(malikNPC.root);

const factoryManagerNPC = createHumanModel(0x0284c7, 0x1e293b, 0xf8fafc, true, false);
factoryManagerNPC.root.position.set(290.8, 0.2, 258.3);
scene.add(factoryManagerNPC.root);

const helperGroup = createHumanModel(0x2563eb, 0x0f766e, 0xdc2626);
helperGroup.root.visible = false;
scene.add(helperGroup.root);

const painterGroup = createHumanModel(0xdb2777, 0x334155, 0xfacc15);
painterGroup.root.visible = false;
scene.add(painterGroup.root);

function setPlayerBathingVisual(isBathing) {
  window.isPlayerBathing = isBathing;
  const shirtMat = isBathing ? sharedSkinMat : getCachedMat(0x2563eb);
  const pantsMat = isBathing ? getCachedMat(0x0284c7) : getCachedMat(0x1f2937);
  playerModel.torso.material = shirtMat;
  playerModel.armUpMeshes.forEach(m => { m.material = shirtMat; });
  playerModel.legMeshes.forEach(lm => {
    lm.thigh.material = pantsMat;
    lm.shin.material = isBathing ? sharedSkinMat : pantsMat;
  });
  if (playerModel.helmet) playerModel.helmet.visible = !isBathing;
  if (playerPondSplash) playerPondSplash.visible = isBathing;
}

let walkCycle = 0;
function updateRajmistriPose(isMoving, isRiding, isSitting, swing, dt, toolIdx, isBathing = false) {
  const toolColors = [0xc48452, 0x94a3b8, 0x475569, 0x0284c7];
  playerModel.toolMesh.material = getCachedMat(toolColors[toolIdx] || 0xc48452);
  playerModel.toolMesh.visible = !isRiding && !isSitting && !isBathing && toolIdx > 0;

  if (isBathing) {
    playerModel.pivot.position.set(0, 0, 0);
    playerModel.pivot.rotation.x = 0;
    walkCycle += dt * (isMoving ? 7 : 3.5);
    playerModel.lArm.rotation.x = -0.8 + Math.sin(walkCycle) * 0.7;
    playerModel.rArm.rotation.x = -0.8 - Math.sin(walkCycle) * 0.7;
    playerModel.lLeg.rotation.x = Math.sin(walkCycle) * 0.35;
    playerModel.rLeg.rotation.x = -Math.sin(walkCycle) * 0.35;
    if (playerPondSplash) {
      playerPondSplash.position.set(rajmistriGroup.position.x, 0.06, rajmistriGroup.position.z);
      const sScale = 0.8 + ((walkCycle % 2) / 2) * 1.1;
      playerPondSplash.scale.setScalar(sScale);
      playerPondSplash.material.opacity = 0.75 * (1 - ((walkCycle % 2) / 2));
    }
  } else if (isSitting) {
    playerModel.pivot.position.set(0, -0.32, 0);
    playerModel.pivot.rotation.x = 0;
    playerModel.lLeg.rotation.x = -1.4;
    playerModel.rLeg.rotation.x = -1.4;
    playerModel.lArm.rotation.x = -0.4;
    playerModel.rArm.rotation.x = -0.4;
  } else if (isRiding) {
    playerModel.pivot.position.set(0, -0.32, -0.06);
    playerModel.pivot.rotation.x = 0.22;
    if (isMoving) walkCycle += dt * 11;
    playerModel.lLeg.rotation.x = -0.75 + Math.sin(walkCycle) * 0.45;
    playerModel.rLeg.rotation.x = -0.75 - Math.sin(walkCycle) * 0.45;
    playerModel.lArm.rotation.x = -0.92;
    playerModel.rArm.rotation.x = -0.92;
  } else {
    playerModel.pivot.position.set(0, 0, 0);
    playerModel.pivot.rotation.x = 0;
    if (isMoving) {
      walkCycle += dt * 10;
      playerModel.lLeg.rotation.x = Math.sin(walkCycle) * 0.55;
      playerModel.rLeg.rotation.x = -Math.sin(walkCycle) * 0.55;
      playerModel.lArm.rotation.x = -Math.sin(walkCycle) * 0.45;
    } else {
      playerModel.lLeg.rotation.x = 0;
      playerModel.rLeg.rotation.x = 0;
      playerModel.lArm.rotation.x = 0;
    }
    playerModel.rArm.rotation.x = swing > 0 ? -Math.sin(swing * Math.PI) * 1.35 : (isMoving ? Math.sin(walkCycle) * 0.45 : 0);
  }
}

// --- Realistic Bicycle, Car, CNG & Motorbike Builders ---
const bikeTireGeo = new THREE.TorusGeometry(0.31, 0.036, 6, 16);
const bikeRimGeo = new THREE.TorusGeometry(0.275, 0.015, 5, 16);
const bikeChromeMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.85, roughness: 0.2 });

function createBicycleMesh(frameColor) {
  const bg = new THREE.Group();
  const wheels = [];
  const frameMat = getCachedMat(frameColor);
  [-0.56, 0.56].forEach(wz => {
    const wg = new THREE.Group();
    wg.position.set(0, 0.34, wz);
    wg.rotation.y = Math.PI / 2;
    wg.add(new THREE.Mesh(bikeTireGeo, sharedShoeMat));
    wg.add(new THREE.Mesh(bikeRimGeo, bikeChromeMat));
    wheels.push(wg);
    bg.add(wg);
  });
  function tube(x1, y1, z1, x2, y2, z2, r = 0.022, mat = frameMat) {
    const p1 = new THREE.Vector3(x1, y1, z1);
    const p2 = new THREE.Vector3(x2, y2, z2);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, p1.distanceTo(p2), 6), mat);
    m.position.copy(p1).lerp(p2, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
    bg.add(m);
  }
  tube(0, 0.36, -0.08, 0, 0.80, -0.22);
  tube(0, 0.76, -0.21, 0, 0.78, 0.36);
  tube(0, 0.36, -0.08, 0, 0.72, 0.37);
  tube(0, 0.70, 0.38, 0, 0.96, 0.33);
  tube(-0.28, 1.0, 0.30, 0.28, 1.0, 0.30, 0.016, bikeChromeMat);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.26), darkWoodMat);
  seat.position.set(0, 0.86, -0.24);
  bg.add(seat);
  return { group: bg, wheels };
}

const playerBike = createBicycleMesh(0x0f5132);
const bikeGroup = playerBike.group;
const bikeWheels = playerBike.wheels;
const bikeHitbox = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.6, 2.0), new THREE.MeshBasicMaterial({ visible: false }));
bikeHitbox.position.set(0, 0.8, 0);
bikeGroup.add(bikeHitbox);
bikeGroup.position.set(-9.2, 0, 8.8);
bikeGroup.rotation.y = Math.PI / 2;
scene.add(bikeGroup);

const carWheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.24, 12);
const carHubGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.26, 8);
const hlMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
const tlMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

function createRealisticCarMesh(colorHex) {
  const cg = new THREE.Group();
  const wheels = [];
  const paintMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.3, metalness: 0.45 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.56, 4.2), paintMat);
  body.position.y = 0.55;
  cg.add(body);
  const fBump = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.18, 0.22), sharedShoeMat);
  fBump.position.set(0, 0.34, 2.08);
  cg.add(fBump);
  const rBump = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.18, 0.22), sharedShoeMat);
  rBump.position.set(0, 0.34, -2.08);
  cg.add(rBump);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.56, 2.1), paintMat);
  cabin.position.set(0, 1.1, -0.15);
  cg.add(cabin);
  const fGlass = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.46, 0.12), glassWinMat);
  fGlass.position.set(0, 1.08, 0.92);
  fGlass.rotation.x = -0.35;
  cg.add(fGlass);
  const rGlass = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.44, 0.12), glassWinMat);
  rGlass.position.set(0, 1.08, -1.2);
  rGlass.rotation.x = 0.35;
  cg.add(rGlass);
  const sGlass = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.38, 1.65), glassWinMat);
  sGlass.position.set(0, 1.12, -0.15);
  cg.add(sGlass);

  [-0.72, 0.72].forEach(lx => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), hlMat);
    hl.position.set(lx, 0.58, 2.11);
    cg.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), tlMat);
    tl.position.set(lx, 0.58, -2.11);
    cg.add(tl);
  });

  [[-1.02, 1.32], [1.02, 1.32], [-1.02, -1.32], [1.02, -1.32]].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(carWheelGeo, sharedShoeMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, 0.35, wz);
    w.add(new THREE.Mesh(carHubGeo, bikeChromeMat));
    wheels.push(w);
    cg.add(w);
  });
  return { group: cg, wheels };
}

function createRealisticCNGMesh() {
  const cg = new THREE.Group();
  const wheels = [];
  const greenMat = getCachedMat(0x15803d);

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.65, 2.55), greenMat);
  body.position.y = 0.56;
  cg.add(body);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.62, 1.95), sharedShoeMat);
  hood.position.set(0, 1.18, -0.15);
  cg.add(hood);
  const wind = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.52, 0.1), glassWinMat);
  wind.position.set(0, 1.15, 0.95);
  wind.rotation.x = -0.25;
  cg.add(wind);
  const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 8), hlMat);
  hl.rotation.x = Math.PI / 2;
  hl.position.set(0, 0.62, 1.3);
  cg.add(hl);

  const cngWheelGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.18, 10);
  [[0, 1.02], [-0.72, -0.88], [0.72, -0.88]].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(cngWheelGeo, sharedShoeMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, 0.26, wz);
    wheels.push(w);
    cg.add(w);
  });
  return { group: cg, wheels };
}

const motoTireGeo = new THREE.TorusGeometry(0.28, 0.055, 7, 14);
const motoRimGeo = new THREE.TorusGeometry(0.21, 0.02, 5, 12);

function createRealisticMotoMesh(colorHex) {
  const mg = new THREE.Group();
  const wheels = [];
  const paintMat = getCachedMat(colorHex);

  [-0.62, 0.64].forEach(wz => {
    const wg = new THREE.Group();
    wg.position.set(0, 0.33, wz);
    wg.rotation.y = Math.PI / 2;
    wg.add(new THREE.Mesh(motoTireGeo, sharedShoeMat));
    wg.add(new THREE.Mesh(motoRimGeo, bikeChromeMat));
    wheels.push(wg);
    mg.add(wg);
  });

  const engine = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.45), rebarMat);
  engine.position.set(0, 0.46, 0);
  mg.add(engine);
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.9, 8), bikeChromeMat);
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.set(0.22, 0.34, -0.35);
  mg.add(exhaust);
  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.56), paintMat);
  tank.position.set(0, 0.78, 0.16);
  mg.add(tank);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.65), sharedShoeMat);
  seat.position.set(0, 0.72, -0.34);
  mg.add(seat);
  const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 6), bikeChromeMat);
  fork.position.set(0, 0.62, 0.50);
  fork.rotation.x = -0.36;
  mg.add(fork);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.66, 6), bikeChromeMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 0.96, 0.36);
  mg.add(bar);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), hlMat);
  hl.position.set(0, 0.86, 0.52);
  mg.add(hl);
  const tl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.08), tlMat);
  tl.position.set(0, 0.68, -0.74);
  mg.add(tl);

  const rider = createHumanModel(0x111827, 0x1e293b, colorHex);
  rider.root.position.set(0, 0.42, -0.14);
  rider.pivot.position.set(0, -0.32, -0.05);
  rider.pivot.rotation.x = 0.25;
  rider.lLeg.rotation.x = -0.82;
  rider.rLeg.rotation.x = -0.82;
  rider.lArm.rotation.x = -0.95;
  rider.rArm.rotation.x = -0.95;
  mg.add(rider.root);

  return { group: mg, wheels };
}

// --- Two-Lane Left-Hand Traffic & Traffic Jam System ---
function buildLeftLaneLoop(pts, offset = 1.85) {
  const n = pts.length, normals = [];
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz) || 1;
    normals.push({ x: dz / len, z: -dx / len });
  }
  return pts.map((p, i) => {
    const prevN = normals[(i - 1 + n) % n], currN = normals[i];
    return { x: p.x + (prevN.x + currN.x) * offset, z: p.z + (prevN.z + currN.z) * offset };
  });
}

const npcWalkers = [];
const npcVehicles = [];

(function buildLivingTownTrafficAndNPCs() {
  const shirtColors = [0xef4444, 0x10b981, 0xf59e0b, 0x8b5cf6, 0x0ea5e9, 0xf8fafc, 0xbe123c];
  const pantsColors = [0x1e293b, 0x0f766e, 0x3f2314, 0x334155];

  const rawLoops = [
    [{ x: -12, z: 16 }, { x: 42, z: 16 }, { x: 42, z: 76 }, { x: -12, z: 76 }],
    [{ x: -12, z: 16 }, { x: -12, z: 76 }, { x: 42, z: 76 }, { x: 42, z: 16 }],
    [{ x: -95, z: -12 }, { x: -12, z: -12 }, { x: -12, z: 76 }, { x: -95, z: 76 }],
    [{ x: -95, z: -44 }, { x: 120, z: -44 }, { x: 120, z: 76 }, { x: 42, z: 76 }, { x: 42, z: 135 }, { x: -95, z: 135 }],
    [{ x: -95, z: -44 }, { x: -95, z: 135 }, { x: 42, z: 135 }, { x: 42, z: 76 }, { x: 120, z: 76 }, { x: 120, z: -44 }],
    [{ x: -150, z: -120 }, { x: 120, z: -120 }, { x: 120, z: -44 }, { x: -150, z: -44 }]
  ];

  // Clear separation: Bicycles on 2.85m left edge, Cars/CNGs/Motos on 1.85m left lane (3.7m apart from oncoming!)
  const bikeLoops = rawLoops.map(r => buildLeftLaneLoop(r, 2.85));
  const carLoops = rawLoops.map(r => buildLeftLaneLoop(r, 1.85));
  const sidewalkLoops = rawLoops.map(r => buildLeftLaneLoop(r, 4.3));

  for (let i = 0; i < 6; i++) {
    const npc = createHumanModel(shirtColors[i % shirtColors.length], pantsColors[i % pantsColors.length], null);
    const sx = -62 + i * 5.0, sz = -14 + (i % 2) * 3;
    npc.root.position.set(sx, 0, sz);
    scene.add(npc.root);
    npcWalkers.push({ npc, path: [{ x: sx, z: sz }, { x: sx + (i % 2 === 0 ? 11 : -11), z: sz }], targetIdx: 1, speed: 1.8, phase: i, home: null, homeState: 'roam', homeTimer: 99 });
  }
  for (let i = 0; i < 10; i++) {
    const path = sidewalkLoops[i % sidewalkLoops.length], startIdx = i % path.length;
    const npc = createHumanModel(shirtColors[(i + 1) % shirtColors.length], pantsColors[i % pantsColors.length], null);
    npc.root.position.set(path[startIdx].x, 0, path[startIdx].z);
    scene.add(npc.root);
    const home = houseFrontDoors.length > 0 ? houseFrontDoors[(i * 3) % houseFrontDoors.length] : null;
    npcWalkers.push({ npc, path, targetIdx: (startIdx + 1) % path.length, speed: 2.3, phase: i, home, homeState: 'roam', homeTimer: 12 + Math.random() * 20 });
  }

  function spawnOnLoop(loop, segIdx, tFrac) {
    const a = loop[segIdx], b = loop[(segIdx + 1) % loop.length];
    const yaw = Math.atan2(b.x - a.x, b.z - a.z);
    return { x: a.x + (b.x - a.x) * tFrac, z: a.z + (b.z - a.z) * tFrac, nextIdx: (segIdx + 1) % loop.length, yaw };
  }

  const carColors = [0xdc2626, 0x2563eb, 0xf8fafc, 0x059669, 0x475569, 0xd97706];
  for (let i = 0; i < 6; i++) {
    const loop = bikeLoops[i % bikeLoops.length];
    const sp = spawnOnLoop(loop, i % loop.length, 0.2 + (i % 3) * 0.25);
    const b = createBicycleMesh(shirtColors[i % shirtColors.length]);
    const rider = createHumanModel(shirtColors[(i + 3) % shirtColors.length], 0x1e293b, null);
    rider.root.position.set(0, 0.42, -0.15);
    rider.pivot.position.set(0, -0.32, -0.06);
    rider.pivot.rotation.x = 0.22;
    rider.lArm.rotation.x = -0.9;
    rider.rArm.rotation.x = -0.9;
    b.group.add(rider.root);
    b.group.position.set(sp.x, 0, sp.z);
    b.group.rotation.y = sp.yaw;
    scene.add(b.group);
    npcVehicles.push({ type: 'bike', group: b.group, wheels: b.wheels, rider, path: loop, targetIdx: sp.nextIdx, maxSpeed: 7.2, speed: 7, phase: 0, honked: false, stuckTimer: 0 });
  }

  for (let i = 0; i < 6; i++) {
    const loop = carLoops[(i + 1) % carLoops.length];
    const sp = spawnOnLoop(loop, (i + 1) % loop.length, 0.35 + (i % 2) * 0.35);
    const isCNG = i % 2 === 1;
    const veh = isCNG ? createRealisticCNGMesh() : createRealisticCarMesh(carColors[i]);
    veh.group.position.set(sp.x, 0, sp.z);
    veh.group.rotation.y = sp.yaw;
    scene.add(veh.group);
    npcVehicles.push({ type: isCNG ? 'cng' : 'car', group: veh.group, wheels: veh.wheels, path: loop, targetIdx: sp.nextIdx, maxSpeed: 12.5, speed: 12, honked: false, stuckTimer: 0 });
  }

  for (let i = 0; i < 6; i++) {
    const loop = carLoops[(i + 2) % carLoops.length];
    const sp = spawnOnLoop(loop, (i + 2) % loop.length, 0.5 + (i % 3) * 0.18);
    const moto = createRealisticMotoMesh(carColors[i]);
    moto.group.position.set(sp.x, 0, sp.z);
    moto.group.rotation.y = sp.yaw;
    scene.add(moto.group);
    npcVehicles.push({ type: 'moto', group: moto.group, wheels: moto.wheels, path: loop, targetIdx: sp.nextIdx, maxSpeed: 14.0, speed: 13, honked: false, stuckTimer: 0 });
  }
})();

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function updateNPCsAndTraffic(dt) {
  const camX = camera.position.x;
  const camZ = camera.position.z;
  skyDome.position.set(camX, 0, camZ);

  const plPos = (typeof state !== 'undefined' && state.riding) ? bikeGroup.position : (typeof player !== 'undefined' ? player.pos : null);

  if (Math.hypot(camX - 16, camZ - 46) < 120) {
    pondKids.forEach((pk, idx) => {
      pk.phase += dt * 3.5;
      pk.kid.root.position.y = -0.58 + Math.sin(pk.phase) * 0.08;
      pk.kid.root.rotation.y += dt * 0.6;
      pk.kid.lArm.rotation.x = -0.8 + Math.sin(pk.phase * 1.5) * 0.7;
      pk.kid.rArm.rotation.x = -0.8 - Math.sin(pk.phase * 1.5) * 0.7;
      const sp = pondSplashes[idx];
      sp.mesh.scale.setScalar(0.7 + ((pk.phase % 2) / 2) * 1.2);
      sp.mesh.material.opacity = 0.75 * (1 - ((pk.phase % 2) / 2));
    });
  }

  npcWalkers.forEach(w => {
    if (w.homeState === 'inside') {
      w.homeTimer -= dt;
      if (w.homeTimer <= 0) { w.homeState = 'roam'; w.npc.root.visible = true; w.homeTimer = 22 + Math.random() * 20; }
      return;
    }
    w.homeTimer -= dt;
    if (w.home && w.homeState === 'roam' && w.homeTimer <= 0) {
      if (Math.hypot(w.home.x - w.npc.root.position.x, w.home.z - w.npc.root.position.z) < 25) w.homeState = 'going_home';
      else w.homeTimer = 8;
    }
    const tgt = w.homeState === 'going_home' ? w.home : w.path[w.targetIdx];
    const dx = tgt.x - w.npc.root.position.x, dz = tgt.z - w.npc.root.position.z, dist = Math.hypot(dx, dz);
    if (dist < 1.1) {
      if (w.homeState === 'going_home') { w.homeState = 'inside'; w.npc.root.visible = false; w.homeTimer = 6 + Math.random() * 5; }
      else w.targetIdx = (w.targetIdx + 1) % w.path.length;
    } else {
      w.npc.root.position.x += (dx / dist) * w.speed * dt;
      w.npc.root.position.z += (dz / dist) * w.speed * dt;
      if (Math.abs(w.npc.root.position.x - camX) < 95 && Math.abs(w.npc.root.position.z - camZ) < 95) {
        w.npc.root.rotation.y = lerpAngle(w.npc.root.rotation.y, Math.atan2(dx, dz), dt * 8);
        w.phase += dt * 9;
        w.npc.lLeg.rotation.x = Math.sin(w.phase) * 0.5; w.npc.rLeg.rotation.x = -Math.sin(w.phase) * 0.5;
        w.npc.lArm.rotation.x = -Math.sin(w.phase) * 0.4; w.npc.rArm.rotation.x = Math.sin(w.phase) * 0.4;
      }
    }
  });

  npcVehicles.forEach((v, idx) => {
    const tgt = v.path[v.targetIdx];
    const dx = tgt.x - v.group.position.x, dz = tgt.z - v.group.position.z, dist = Math.hypot(dx, dz);

    let emergencyStop = false, slowDown = false, blockedByPlayer = false;
    const fwdX = Math.sin(v.group.rotation.y), fwdZ = Math.cos(v.group.rotation.y);

    // 1. Stop if Player is standing in front!
    if (plPos) {
      const pdx = plPos.x - v.group.position.x;
      const pdz = plPos.z - v.group.position.z;
      const pFwd = pdx * fwdX + pdz * fwdZ;
      const pSide = Math.abs(pdx * fwdZ - pdz * fwdX);
      if (pFwd > 0.4 && pFwd < 10.0 && pSide < 2.1) {
        slowDown = true;
        if (pFwd < 6.0) {
          emergencyStop = true;
          blockedByPlayer = true;
          if (!v.honked) {
            v.honked = true;
            if (v.type === 'bike') AudioSys.bell();
            else AudioSys.horn();
          }
        }
      } else {
        v.honked = false;
      }
    }

    // 2. Traffic Jam behind SAME-DIRECTION vehicles (NEVER deadlock with opposite-lane!)
    if (!emergencyStop) {
      for (let j = 0; j < npcVehicles.length; j++) {
        if (j === idx) continue;
        const other = npcVehicles[j];
        const ox = other.group.position.x - v.group.position.x;
        const oz = other.group.position.z - v.group.position.z;
        const forwardProj = ox * fwdX + oz * fwdZ;
        const sideDist = Math.abs(ox * fwdZ - oz * fwdX);
        if (forwardProj <= 0.5 || forwardProj >= 10.5 || sideDist >= 1.95) continue;

        const jFwdX = Math.sin(other.group.rotation.y);
        const jFwdZ = Math.cos(other.group.rotation.y);
        const dirDot = fwdX * jFwdX + fwdZ * jFwdZ;

        if (dirDot > 0.45) {
          // Same direction vehicle ahead -> form Traffic Jam!
          slowDown = true;
          if (forwardProj < 6.0) { emergencyStop = true; break; }
        } else if (Math.abs(dirDot) < 0.4 && other.speed > 1.0 && idx > j) {
          // Perpendicular crossing vehicle -> yield briefly at intersection
          slowDown = true;
          if (forwardProj < 5.5) { emergencyStop = true; break; }
        }
      }
    }

    // Anti-deadlock safety: if stuck > 5s without player blocking, allow gentle pass
    if (emergencyStop && !blockedByPlayer) {
      v.stuckTimer += dt;
      if (v.stuckTimer > 5.0) emergencyStop = false;
    } else {
      v.stuckTimer = 0;
    }

    if (emergencyStop) v.speed = 0;
    else if (slowDown) v.speed = Math.max(1.8, v.speed - 36 * dt);
    else v.speed = Math.min(v.maxSpeed, v.speed + 12 * dt);

    if (dist < 2.0) {
      v.targetIdx = (v.targetIdx + 1) % v.path.length;
    } else if (v.speed > 0.1) {
      v.group.position.x += (dx / dist) * v.speed * dt;
      v.group.position.z += (dz / dist) * v.speed * dt;
      v.group.rotation.y = lerpAngle(v.group.rotation.y, Math.atan2(dx, dz), dt * 16);
      if (Math.abs(v.group.position.x - camX) < 100 && Math.abs(v.group.position.z - camZ) < 100) {
        if (v.type === 'bike' || v.type === 'moto') {
          v.wheels.forEach(wh => { wh.rotation.z -= v.speed * dt * 2.5; });
          if (v.type === 'bike') {
            v.phase += dt * 10;
            v.rider.lLeg.rotation.x = -0.75 + Math.sin(v.phase) * 0.45;
            v.rider.rLeg.rotation.x = -0.75 - Math.sin(v.phase) * 0.45;
          }
        } else {
          v.wheels.forEach(wh => { wh.rotation.x += v.speed * dt * 2.5; });
        }
      }
    }
  });
}

// --- 3D Delivery Truck ---
const truckGroup = new THREE.Group();
const truckWheels = [];
let truckHitbox = null;
(function buildTruck() {
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 2.0), new THREE.MeshStandardMaterial({ color: 0x156839, roughness: 0.55 }));
  cab.position.set(0, 1.4, 2.2);
  cab.castShadow = true;
  truckGroup.add(cab);
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.75, 0.1), glassWinMat);
  windshield.position.set(0, 1.75, 3.22);
  truckGroup.add(windshield);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.25, 4.2), new THREE.MeshStandardMaterial({ color: 0x9e2323, roughness: 0.75 }));
  bed.position.set(0, 1.25, -1.0);
  bed.castShadow = true;
  truckGroup.add(bed);
  const cargo = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 3.6), brickMat);
  cargo.position.set(0, 2.0, -1.0);
  truckGroup.add(cargo);
  [[-1.25, 2.2], [1.25, 2.2], [-1.25, -1.9], [1.25, -1.9]].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 10), sharedShoeMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, 0.5, wz);
    truckWheels.push(w);
    truckGroup.add(w);
  });
  truckHitbox = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.8, 7.0), new THREE.MeshBasicMaterial({ visible: false }));
  truckHitbox.position.set(0, 1.4, 0.4);
  truckGroup.add(truckHitbox);
  truckGroup.position.set(-12, 0, -110);
  truckGroup.visible = false;
  scene.add(truckGroup);
})();