import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {S} from './data.js';
import {B, ell, G} from './organs.js';
import {BB, decor, shell} from './bones.js';

const O = S.flatMap(s => s.organs.map(o => ({...o, sys: s})));
const MIR = new Set(['femur', 'quadriceps']);   // paired organs drawn on both sides
/* head organs are drawn smaller and the windpipe is moved down so the proportions look human */
const L = {skull: {p: [0, 3.55, 0], k: .7}, brain: {p: [0, 3.64, .02], k: .7}, pituitary: {p: [0, 3.3, .13], k: .7}, trachea: {p: [0, 2.75, .05]}};
const BASE = {skull: .5};                        // translucent so the brain shows through
const RC = {brain: '#e7a9b0', heart: '#b3303a', lungs: '#e9a0a6', liver: '#7a2a1f', stomach: '#d9877a', smallint: '#e3a08e',
  kidneys: '#8c2f2f', bladder: '#d9a5a0', pancreas: '#e0b45a', spleen: '#6c2a4a', thyroid: '#c46a58', thymus: '#e5c2a0',
  pituitary: '#e4b04a', skull: '#e9e1cc', ribcage: '#e6dcc3', femur: '#ece4d0', biceps: '#b5453d', quadriceps: '#b04038',
  diaphragm: '#c97a6a', trachea: '#dcd0c0', aorta: '#c4283a', spinalcord: '#f0e08a', uterus: '#d98aa0', testes: '#d9a590'};

const mk = o => {
  const bone = o.sys.id === 'skeletal';
  const c = new THREE.Color(RC[o.id] || '#cccccc').lerp(new THREE.Color(o.sys.color), .15);
  const m = new THREE.MeshPhysicalMaterial({color: c, roughness: bone ? .65 : .42, clearcoat: bone ? 0 : .55, clearcoatRoughness: .35, sheen: .3});
  m.userData.base = BASE[o.id] ?? 1;
  return m;
};

export function mount3D(el, mini, onPick) {
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, .1, 100);
  cam.position.set(0, -.2, 15);
  const r = new THREE.WebGLRenderer({antialias: true, alpha: true});
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.3;
  el.appendChild(r.domElement);
  sc.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture;
  sc.add(new THREE.AmbientLight(0xffffff, .25));
  const key = new THREE.DirectionalLight(0xffffff, 2); key.position.set(3, 5, 6); sc.add(key);
  const rim = new THREE.DirectionalLight(0x36C5D8, 1.6); rim.position.set(-4, 2, -5); sc.add(rim);
  const fill = new THREE.DirectionalLight(0x9fb8ff, .6); fill.position.set(-5, 1, 4); sc.add(fill);

  const ctl = new OrbitControls(cam, r.domElement);
  ctl.target.set(0, -.2, 0); ctl.enableDamping = true; ctl.autoRotate = mini; ctl.autoRotateSpeed = 1.5;
  ctl.enableZoom = !mini; ctl.enablePan = !mini; ctl.minDistance = 3; ctl.maxDistance = 20;

  /* glowing platform */
  [[2.3, .7], [1.7, .3]].forEach(([rad, op]) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(rad, .018, 8, 96), new THREE.MeshBasicMaterial({color: 0x2878D0, transparent: true, opacity: op}));
    t.rotation.x = Math.PI / 2; t.position.y = -5.05; sc.add(t);
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.3, 64), new THREE.MeshBasicMaterial({color: 0x2878D0, transparent: true, opacity: .12}));
  disc.rotation.x = -Math.PI / 2; disc.position.y = -5.05; sc.add(disc);

  /* body surface: fresnel "glass" look */
  const skinMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: {c: {value: new THREE.Color('#f3c9a5')}, o: {value: 1}},
    vertexShader: 'varying vec3 n;varying vec3 v;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=-mv.xyz;gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'uniform vec3 c;uniform float o;varying vec3 n;varying vec3 v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.2);gl_FragColor=vec4(mix(c,vec3(.72,.4,.26),f),(.16+f*.5)*o);}'
  });

  const items = [];
  const add = (o, g, sys) => { const it = {o, g, sys}; g.userData.it = it; sc.add(g); items.push(it); return it; };

  add(O.find(o => o.id === 'skin'), shell(skinMat), 'integumentary');
  const bones = mk(O.find(o => o.id === 'ribcage'));
  add(null, decor(bones), 'skeletal');
  O.filter(o => o.id !== 'skin').forEach(o => (o.m || MIR.has(o.id) ? [1, -1] : [1]).forEach(k => {
    const m = mk(o), w = (B[o.id] || BB[o.id] || ((s, mm) => ell(s, mm)))(o.s, m);
    w.scale.x = k;
    const lo = L[o.id] || {}, p = lo.p || o.p;
    const g = G(w); g.position.set(p[0] * k, p[1], p[2]); if (lo.k) g.scale.setScalar(lo.k);
    add(o, g, o.sys.id);
  }));

  let sel = null, pick = null;
  const active = it => !sel || it.sys === sel;
  const apply = () => items.forEach(it => it.g.traverse(m => {
    if (!m.isMesh) return;
    const mt = m.material;
    if (mt.isShaderMaterial) { mt.uniforms.o.value = !sel ? 1 : sel === 'integumentary' ? 2.2 : .25; return; }
    const op = active(it) ? (mt.userData.base ?? 1) : .05;
    mt.opacity = op; mt.transparent = op < .99; mt.depthWrite = op > .99;
    mt.emissive.set(it.o && it.o.id === pick ? 0x36C5D8 : 0x000000); mt.emissiveIntensity = .55;
  }));

  const size = () => { const w = el.clientWidth, h = el.clientHeight || 500; r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(size); ro.observe(el); size();

  const ray = new THREE.Raycaster(), v = new THREE.Vector2(); let down;
  r.domElement.onpointerdown = e => down = [e.clientX, e.clientY];
  r.domElement.onpointerup = e => {
    if (mini || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
    const b = r.domElement.getBoundingClientRect();
    v.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(v, cam);
    let skin = null, hit = null;
    for (const h of ray.intersectObjects(items.filter(i => i.o && active(i)).map(i => i.g), true)) {
      let n = h.object; while (n && !n.userData.it) n = n.parent;
      if (!n) continue;
      if (n.userData.it.o.id === 'skin') { skin = skin || n.userData.it.o; continue; }
      hit = n.userData.it.o; break;
    }
    hit = hit || skin;
    if (hit) { pick = hit.id; apply(); onPick && onPick(hit); }
  };

  const clock = new THREE.Clock();
  (function loop() {
    if (!el.isConnected) { ro.disconnect(); r.dispose(); r.forceContextLoss(); return; }
    const t = clock.getElapsedTime();
    items.forEach(it => {
      if (!it.o) return;
      if (it.o.id === 'heart') it.g.scale.setScalar(1 + .04 * Math.pow(Math.max(0, Math.sin(t * 7)), 3));
      if (it.o.id === 'lungs') it.g.scale.setScalar(1 + .018 * Math.sin(t * 2));
    });
    ctl.update(); r.render(sc, cam); requestAnimationFrame(loop);
  })();
  apply();

  return {
    system(id) { sel = id; apply(); },
    organ(id) { pick = id; apply(); },
    view(z) { cam.position.set(0, -.2, Math.sign(z) * 15); ctl.update(); }
  };
}
