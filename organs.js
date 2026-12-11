import * as THREE from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';

export const V = a => new THREE.Vector3(a[0], a[1], a[2]);
/* blob: sphere whose vertices are moved by fn(nx,ny,nz) -> [x,y,z], then scaled by s */
export function blob(fn, s, detail = 20) {
  let g = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  g = mergeVertices(g);
  const p = g.attributes.position, n = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    n.fromBufferAttribute(p, i).normalize();
    const q = fn(n.x, n.y, n.z);
    p.setXYZ(i, q[0] * s[0], q[1] * s[1], q[2] * s[2]);
  }
  g.computeVertexNormals();
  return g;
}
export const M = (g, m) => new THREE.Mesh(g, m);
export const ell = (s, m, d = 16) => M(blob((x, y, z) => [x, y, z], s, d), m);
export const tube = (pts, r, m, seg = 48, rs = 10) =>
  M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), seg, r, rs, false), m);
export const tint = (m, c) => { const k = m.clone(); k.color = new THREE.Color(c); return k; };
export const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
export const G = (...c) => { const g = new THREE.Group(); c.forEach(x => g.add(x)); return g; };

/* soft organs: each builder (size s, material m) -> Object3D centred on its own origin */
export const B = {
  brain: (s, m) => G(
    M(blob((x, y, z) => {
      let r = 1 + .045 * Math.sin(x * 17 + z * 6) * Math.sin(y * 15 + x * 5) + .035 * Math.sin(z * 19 + y * 3) * Math.sin(x * 12);
      r -= .14 * Math.exp(-x * x * 260) * Math.max(0, y + .2);
      return [x * r, y * r * (y < -.4 ? .85 : 1), z * r * 1.12];
    }, s, 32), m),
    at(ell([s[0] * .5, s[1] * .34, s[2] * .38], tint(m, '#c98a92'), 14), 0, -.62 * s[1], -.7 * s[2])),

  heart: (s, m) => G(
    M(blob((x, y, z) => {
      const t = (1 - y) / 2, w = 1 - .5 * Math.pow(t, 1.4);
      return [x * w + .28 * t * t, y, z * (1 - .18 * t) * (1 + .08 * Math.max(0, y))];
    }, s, 24), m),
    tube([[-.15, .7, .45], [-.05, 1.15, .2], [.4, 1.45, -.1]].map(a => [a[0] * s[0], a[1] * s[1], a[2] * s[2]]), .04, tint(m, '#4a6fd0'), 24, 8)),

  lungs: (s, m) => M(blob((x, y, z) => {
    const w = 1 - .35 * Math.max(0, y) ** 2;
    let r = 1 - .32 * Math.exp(-((y + .2) ** 2) * 5) * Math.max(0, -x) * 1.2;
    r += .03 * Math.sin(x * 14 + y * 9) * Math.sin(z * 12);
    const yy = y < -.6 ? -.6 + (y + .6) * .5 : y;
    return [x * w * r, yy, z * (.9 + .1 * (1 - y) / 2) * r];
  }, s, 28), m),

  trachea: (s, m) => {
    const r = s[0], pink = tint(m, '#d6a090'), g = G(
      tube([[0, .5, 0], [0, -.5, 0]], r * .9, pink, 20, 12),
      tube([[0, -.5, 0], [.3, -.88, 0]], r * .75, pink, 10, 10),
      tube([[0, -.5, 0], [-.3, -.88, 0]], r * .75, pink, 10, 10));
    const ring = tint(m, '#efe6d6');
    for (let i = 0; i < 14; i++) {
      const t = M(new THREE.TorusGeometry(r * 1.05, .016, 8, 18), ring);
      t.rotation.x = Math.PI / 2; t.position.y = .48 - i * .07; g.add(t);
    }
    return g;
  },

  diaphragm: (s, m) => {
    m.side = THREE.DoubleSide;
    return M(new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(s[0], .22, s[2]), m);
  },

  liver: (s, m) => G(
    M(blob((x, y, z) => {
      const lx = Math.max(0, x);
      return [x, y * (1 - .65 * lx) * (y < 0 ? .7 : 1), z * (1 - .3 * lx)];
    }, s, 24), m),
    at(ell([.05, .08, .05], tint(m, '#5c8a3a'), 10), -.3 * s[0], -.55 * s[1], .6 * s[2])),

  stomach: (s, m) => G(
    M(blob((x, y, z) => {
      const k = 1 - .3 * Math.exp(-((x + .35) ** 2 + (y - .15) ** 2) * 6);
      const r = k * (1 + .06 * Math.sin(x * 9 + y * 7));
      return [x * r * (1 + .1 * y), y * r, z * r];
    }, s, 22), m),
    tube([[-.08, .2, 0], [-.1, .45, -.02], [-.1, .7, -.03]], .028, tint(m, '#d49a8a'), 12, 8)),

  smallint: (s, m) => {
    const pts = [];
    for (let j = 0; j < 6; j++) for (let i = 0; i < 10; i++) {
      const t = i / 9;
      pts.push([(j % 2 ? 1 - 2 * t : 2 * t - 1) * s[0] * .86, (.78 - j * .31) * s[1] + Math.sin(i * 1.3 + j) * .04, Math.sin(i * 2.1 + j * 1.7) * s[2] * .5]);
    }
    return G(tube(pts, .04, m, 420, 8),
      tube([[-.72, -.5, 0], [-.74, .1, 0], [-.66, .5, 0], [0, .56, 0], [.66, .5, 0], [.74, .1, 0], [.72, -.5, 0]], .075, tint(m, '#c98370'), 80, 10));
  },

  kidneys: (s, m) => G(
    M(blob((x, y, z) => {
      const r = 1 - .4 * Math.exp(-y * y * 10) * Math.max(0, -x - .15) * 1.2;
      return [x * r, y, z * r];
    }, s, 22), m),
    at(ell([s[0] * .7, s[1] * .22, s[2] * .7], tint(m, '#e0b040'), 10), .1 * s[0], 1.02 * s[1], 0)),

  bladder: (s, m) => M(blob((x, y, z) => {
    const w = 1 - .45 * Math.max(0, -y) ** 2;
    return [x * w, y * (y > 0 ? .9 : 1), z * w];
  }, s, 20), m),

  pituitary: (s, m) => ell(s, m, 12),

  thyroid: (s, m) => G(
    at(ell([s[0] * .38, s[1] * 1.25, s[2] * 1.1], m, 14), -.6 * s[0], 0, 0),
    at(ell([s[0] * .38, s[1] * 1.25, s[2] * 1.1], m, 14), .6 * s[0], 0, 0),
    ell([s[0] * .35, s[1] * .4, s[2] * .8], m, 10)),

  pancreas: (s, m) => G(
    tube([[-.38, -.05, 0], [-.15, 0, 0], [.12, .04, 0], [.38, .1, 0], [.5, .15, 0]], .055, m, 24, 8),
    at(ell([.1, .12, .07], m, 12), -.4, -.08, 0)),

  spleen: (s, m) => M(blob((x, y, z) => [x * (1 - .2 * (1 - y * y) * (x < 0 ? 1 : 0)), y, z], s, 18), m),

  thymus: (s, m) => G(
    at(ell([s[0] * .55, s[1], s[2]], m, 14), -.5 * s[0], 0, 0),
    at(ell([s[0] * .55, s[1] * .95, s[2]], m, 14), .5 * s[0], 0, 0)),

  aorta: (s, m) => {
    const red = tint(m, '#c4283a');
    return G(
      tube([[.17, 1.1, .34], [.16, 1.38, .3], [.08, 1.5, .12], [0, 1.45, -.02], [.06, 1.2, -.05], [.08, .5, -.03], [.07, -.5, -.02], [0, -1.05, 0]], .075, red, 80, 12),
      tube([[0, -1.05, 0], [.15, -1.3, .03]], .045, red, 8, 8),
      tube([[0, -1.05, 0], [-.15, -1.3, .03]], .045, red, 8, 8));
  },

  spinalcord: (s, m) => tube([[0, 1.6, -.27], [0, .8, -.3], [0, 0, -.27], [0, -.8, -.3], [0, -1.6, -.27]], .055, m, 40, 8),

  uterus: (s, m) => {
    const tb = k => tube([[k * .55 * s[0], .8 * s[1], 0], [k * 1.3 * s[0], 1.05 * s[1], 0], [k * 2 * s[0], .7 * s[1], 0], [k * 2.2 * s[0], .3 * s[1], 0]], .012, tint(m, '#e8a8a0'), 24, 6);
    const ov = k => at(ell([.045, .03, .03], tint(m, '#e3c9a0'), 10), k * 2.25 * s[0], .1 * s[1], 0);
    return G(M(blob((x, y, z) => { const w = .42 + .58 * (y + 1) / 2; return [x * w, y, z * w * .8]; }, s, 20), m), tb(1), tb(-1), ov(1), ov(-1));
  },

  testes: (s, m) => ell(s, m, 16)
};
