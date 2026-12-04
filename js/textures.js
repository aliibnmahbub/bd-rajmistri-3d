function makeSignTexture(text, bg, fg) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 148);
  ctx.fillStyle = fg;
  ctx.font = 'bold 38px "Segoe UI", "Nirmala UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 80);
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

const signFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });

function createSignBoard(text, bg, fg, w = 4.0, h = 1.05) {
  const g = new THREE.Group();
  const tex = makeSignTexture(text, bg, fg);
  const faceMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide });
  g.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.08), signFrameMat));
  const frontPlane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat);
  frontPlane.position.z = 0.045;
  g.add(frontPlane);
  const backPlane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat);
  backPlane.position.z = -0.045;
  backPlane.rotation.y = Math.PI;
  g.add(backPlane);
  return g;
}

function makeBrickTextures() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const b = document.createElement('canvas');
  b.width = 256;
  b.height = 256;
  const ctx = c.getContext('2d');
  const bctx = b.getContext('2d');
  ctx.fillStyle = '#8c8c84';
  ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#333';
  bctx.fillRect(0, 0, 256, 256);
  const rows = 8, cols = 4, bh = 256 / rows, bw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw / 2);
    for (let col = -1; col <= cols; col++) {
      const x = col * bw + offset + 3;
      const y = r * bh + 3;
      const shade = 140 + Math.floor(Math.random() * 35);
      ctx.fillStyle = `rgb(${shade}, ${Math.floor(shade * 0.36)}, ${Math.floor(shade * 0.24)})`;
      ctx.fillRect(x, y, bw - 6, bh - 6);
      bctx.fillStyle = '#ddd';
      bctx.fillRect(x, y, bw - 6, bh - 6);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.encoding = THREE.sRGBEncoding;
  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  return { map, bump };
}

function makeGroundTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4f5d38';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const p = Math.random();
    ctx.fillStyle = p < 0.35 ? '#424f2d' : (p < 0.7 ? '#5b6940' : '#6b5e42');
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(90, 90);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function makeAsphaltTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2d333b';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 500; i++) {
    const v = 35 + Math.floor(Math.random() * 26);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 25);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function makeWoodTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#9e6b3b';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 3) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(60,30,10,0.14)' : 'rgba(220,170,110,0.1)';
    ctx.fillRect(0, y, 128, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function makeHouseFacadeTexture(wallHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#7b828c';
  ctx.fillRect(0, 114, 256, 14);
  ctx.fillStyle = '#5c2d16';
  ctx.fillRect(108, 52, 40, 62);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(140, 82, 4, 4);
  [36, 178].forEach(wx => {
    ctx.fillStyle = '#8b949e';
    ctx.fillRect(wx - 4, 34, 50, 6);
    ctx.fillStyle = '#5c2d16';
    ctx.fillRect(wx, 40, 42, 40);
    ctx.fillStyle = '#67a8d4';
    ctx.fillRect(wx + 4, 44, 34, 32);
    ctx.fillStyle = '#5c2d16';
    ctx.fillRect(wx + 19, 44, 4, 32);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function makeHumanFaceTexture(hasGlasses = false, hasBeard = false) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(128, 64, 15, 128, 64, 110);
  grad.addColorStop(0, '#d69966');
  grad.addColorStop(0.65, '#c28250');
  grad.addColorStop(1, '#9f6538');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = hasBeard ? '#2d2926' : '#181412';
  ctx.fillRect(0, 0, 256, 34);
  ctx.fillRect(0, 34, 75, 55);
  ctx.fillRect(181, 34, 75, 55);
  ctx.strokeStyle = '#1b1410';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(96, 49);
  ctx.quadraticCurveTo(107, 45, 117, 49);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(139, 49);
  ctx.quadraticCurveTo(149, 45, 160, 49);
  ctx.stroke();
  [106, 150].forEach(ex => {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(ex, 59, 7.5, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d1b10';
    ctx.beginPath();
    ctx.arc(ex, 59, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(ex, 59, 1.6, 0, Math.PI * 2);
    ctx.fill();
  });
  if (hasGlasses) {
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2;
    ctx.strokeRect(96, 53, 20, 12);
    ctx.strokeRect(140, 53, 20, 12);
    ctx.beginPath();
    ctx.moveTo(116, 59);
    ctx.lineTo(140, 59);
    ctx.stroke();
  }
  ctx.fillStyle = '#1c1512';
  ctx.beginPath();
  ctx.moveTo(115, 82);
  ctx.quadraticCurveTo(128, 77, 141, 82);
  ctx.quadraticCurveTo(128, 85, 115, 82);
  ctx.fill();
  ctx.fillStyle = '#8b4a39';
  ctx.beginPath();
  ctx.ellipse(128, 89, 8.5, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  if (hasBeard) {
    ctx.fillStyle = '#2d2926';
    ctx.beginPath();
    ctx.arc(128, 97, 21, 0, Math.PI);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function makeSkyTexture() {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#1e40af');
  g.addColorStop(0.45, '#60a5fa');
  g.addColorStop(0.75, '#bae6fd');
  g.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

// --- Shared Materials ---
const brickTexSet = makeBrickTextures();
const brickMat = new THREE.MeshStandardMaterial({ map: brickTexSet.map, bumpMap: brickTexSet.bump, bumpScale: 0.04, roughness: 0.88 });
const woodMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture(), roughness: 0.82 });
const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c2d16, roughness: 0.85 });
const bambooMat = new THREE.MeshStandardMaterial({ color: 0xb59b52, roughness: 0.72 });
const rebarMat = new THREE.MeshStandardMaterial({ color: 0x3f4756, metalness: 0.78, roughness: 0.35 });
const concreteMat = new THREE.MeshStandardMaterial({ color: 0x8f969e, roughness: 0.92 });
const wetConcreteMat = new THREE.MeshStandardMaterial({ color: 0x5d6570, roughness: 0.45 });
const glassWinMat = new THREE.MeshStandardMaterial({ color: 0x67a8d4, metalness: 0.6, roughness: 0.15 });
const ghostMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.35 });
const ghostHighlightMat = new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.65 });
const nailGhostMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.88 });
const nailDoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9 });

const matCache = {};
function getCachedMat(hex) {
  if (!matCache[hex]) {
    matCache[hex] = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.8 });
  }
  return matCache[hex];
}