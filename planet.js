/* =========================================================
   Planète balélec — planète "planet 2.png" + objets variés autour de
   l'anneau (cycliste, bombe, ticket, notes), tous en noir détouré.
   Three.js r167.

   Scène 3D : planète qui flotte, anneau 3D incliné/tournant (style papier
   dessiné) qui s'enroule autour, objets qui orbitent en 3D et passent
   derrière la planète.
   ========================================================= */

import * as THREE from 'three';

/* ---------- RÉGLAGES ---------- */
const PLANET_FILE    = 'planet 2.png';
const PLANET_R       = 1.35;
const PLANET_IMG     = PLANET_R * 2.2;
const RING_IN        = 1.62;
const RING_OUT       = 2.70;
const RING_DIV       = 5;         // -> 6 lignes
const TILT_X         = -1.00;
const TILT_Z         = 0.12;
const BASE_Z         = 7.8;
const FRAME_X        = 1.65;
const FRAME_Y        = 0.75;
const SCROLL_TO_SPIN = 0.0026;
const SPIN_DIR       = +1;        // -1 pour réinverser
const SPIN_LERP      = 0.08;
const FLOAT_AMP      = 0.10;
const FLOAT_SPEED    = 0.85;
const OBJECT_R       = 2.15;      // rayon d'orbite
const OBJECT_SIZE    = 0.84;      // hauteur de référence des objets

/* Les objets répartis autour de l'anneau (s = facteur de taille).
   2 cyclistes + bombe + ticket + notes -> diversité. Tous détourés du blanc. */
const OBJECTS = [
  { file: 'cycliste.png', s: 1.00 },
  { file: '1.png',        s: 0.72 },   // bombe de graff
  { file: '2.png',        s: 0.70 },   // tickets
  { file: 'cycliste.png', s: 1.00 },
  { file: '3.png',        s: 0.74 },   // notes de musique
  { file: '1.png',        s: 0.72 },
];

/* ---------- DOM + Renderer ---------- */
const canvas = document.getElementById('planet-canvas');
const stage  = canvas.parentElement;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene  = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.set(0, 0, BASE_Z);

scene.add(new THREE.AmbientLight(0xffffff, 0.95));
const key = new THREE.DirectionalLight(0xfff1e2, 0.9);
key.position.set(-2, 5, 4); scene.add(key);

/* ---------- Hiérarchie ---------- */
const floatGroup = new THREE.Group(); scene.add(floatGroup);
const system = new THREE.Group(); system.rotation.x = TILT_X; system.rotation.z = TILT_Z;
floatGroup.add(system);

let ring, planet, frameX = FRAME_X;
let scrollTarget = window.scrollY, scrollCurrent = scrollTarget;
window.addEventListener('scroll', () => { scrollTarget = window.scrollY; }, { passive: true });
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clock = new THREE.Clock();

/* ---------- Charge planète + toutes les illustrations (blanc -> transparent) ---------- */
const objFiles = [...new Set(OBJECTS.map((o) => o.file))];
Promise.all([loadTex(PLANET_FILE, true), ...objFiles.map((f) => loadTex(f, true))])
  .then((res) => {
    const pTex = res[0];
    const texMap = {}; objFiles.forEach((f, i) => { texMap[f] = res[i + 1]; });
    build(pTex, texMap); resize(); animate();
  });

function build(pTex, texMap) {
  // Planète : panneau face caméra (détouré -> écrit la profondeur)
  planet = new THREE.Mesh(
    new THREE.PlaneGeometry(PLANET_IMG, PLANET_IMG),
    new THREE.MeshBasicMaterial({ map: pTex, transparent: false, alphaTest: 0.4 })
  );
  planet.renderOrder = -10;
  floatGroup.add(planet);

  // Anneau (n'écrit pas la profondeur -> n'occulte pas les objets)
  ring = new THREE.Mesh(
    new THREE.RingGeometry(RING_IN, RING_OUT, 240, 1),
    new THREE.MeshBasicMaterial({ map: makeRingTexture(), side: THREE.DoubleSide, transparent: true, depthWrite: false })
  );
  ring.renderOrder = 1;
  system.add(ring);

  // Objets variés autour de l'anneau (orbitent avec lui, face caméra)
  OBJECTS.forEach((o, i) => {
    const tex = texMap[o.file]; if (!tex) return;
    const a = (i / OBJECTS.length) * Math.PI * 2;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.3, depthWrite: false }));
    const aspect = (tex.image && tex.image.width / tex.image.height) || 1;
    const h = OBJECT_SIZE * o.s;
    sp.scale.set(h * aspect, h, 1);                 // respecte le format de chaque illustration
    sp.position.set(Math.cos(a) * OBJECT_R, Math.sin(a) * OBJECT_R, 0);
    sp.renderOrder = 2;
    ring.add(sp);
  });
}

function animate() {
  requestAnimationFrame(animate);
  if (!ring) return;
  const t = clock.getElapsedTime();

  scrollCurrent += (scrollTarget - scrollCurrent) * SPIN_LERP;
  ring.rotation.z = SPIN_DIR * scrollCurrent * SCROLL_TO_SPIN;

  floatGroup.position.x = frameX;
  if (!reduceMotion) {
    floatGroup.position.y = FRAME_Y + Math.sin(t * FLOAT_SPEED) * FLOAT_AMP;
    system.rotation.z = TILT_Z + Math.sin(t * FLOAT_SPEED * 0.6) * 0.010;
  } else {
    floatGroup.position.y = FRAME_Y;
  }
  renderer.render(scene, camera);
}

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  const aspect = w / h;
  camera.aspect = aspect;
  camera.position.z = aspect < 1.2 ? BASE_Z * (1.2 / aspect) : BASE_Z;
  frameX = FRAME_X * Math.min(1, aspect / 1.2);
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

/* ---------- Chargement texture, fond blanc -> transparent ---------- */
function loadTex(url, keyWhite) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
      const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0);
      if (keyWhite) {
        const im = cx.getImageData(0, 0, cv.width, cv.height); const d = im.data;
        for (let i = 0; i < d.length; i += 4) if (d[i] > 234 && d[i + 1] > 234 && d[i + 2] > 234) d[i + 3] = 0;
        cx.putImageData(im, 0, 0);
      }
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      resolve(tex);
    };
    img.onerror = () => resolve(null);
    img.src = encodeURI(url);                       // gère les espaces ("planet 2.png")
  });
}

/* ---------- Anneau « papier dessiné » : grain + lignes tremblées ---------- */
function makeRingTexture() {
  const S = 2048, c = document.createElement('canvas'); c.width = S; c.height = S;
  const x = c.getContext('2d'); const cx = S / 2, cy = S / 2;
  const pr = (rW) => rW * S / (2 * RING_OUT);
  const rin = pr(RING_IN), rout = pr(RING_OUT);

  const shades = ['#EAEFF2', '#DFE7EC', '#E6EDF1'];
  for (let r = RING_OUT; r >= RING_IN; r -= 0.012) {
    const t = (r - RING_IN) / (RING_OUT - RING_IN);
    x.fillStyle = shades[Math.floor(t * 3) % shades.length];
    x.beginPath(); x.arc(cx, cy, pr(r), 0, 6.2832); x.fill();
  }
  for (let i = 0; i < 16000; i++) {
    const ang = Math.random() * 6.2832, rr = rin + Math.random() * (rout - rin);
    const px = cx + Math.cos(ang) * rr, py = cy + Math.sin(ang) * rr;
    const g = 70 + Math.random() * 120;
    x.fillStyle = `rgba(${g | 0},${(g + 12) | 0},${(g + 28) | 0},${(0.05 + Math.random() * 0.13).toFixed(3)})`;
    x.fillRect(px, py, 1.7, 1.7);
  }
  x.strokeStyle = '#1b1d31'; x.lineJoin = 'round'; x.lineCap = 'round';
  for (let i = 0; i <= RING_DIV; i++) {
    const baseR = pr(RING_IN + (i / RING_DIV) * (RING_OUT - RING_IN));
    x.lineWidth = (i === 0 || i === RING_DIV) ? 3.2 : 1.9;
    x.beginPath();
    const N = 240;
    for (let k = 0; k <= N; k++) {
      const ang = (k / N) * 6.2832;
      const rr = baseR + Math.sin(ang * 7 + i * 1.7) * 1.4 + (Math.random() - 0.5) * 2.0;
      const px = cx + Math.cos(ang) * rr, py = cy + Math.sin(ang) * rr;
      k === 0 ? x.moveTo(px, py) : x.lineTo(px, py);
    }
    x.closePath(); x.stroke();
  }

  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}
