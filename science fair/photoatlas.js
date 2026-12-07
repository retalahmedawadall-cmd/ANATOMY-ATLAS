import {S} from './data.js';
import {mountAtlas} from './atlas.js';
import {BODY, BODY_W, BODY_H, HOT} from './atlas-images.js';

const O = S.flatMap(s => s.organs.map(o => ({...o, sys: s})));
const CSS = `
.pa{position:relative;display:inline-block;max-width:100%;line-height:0;user-select:none}
.pa-wrap{display:flex;flex-direction:column;align-items:center;background:#fff;border-radius:16px;padding:.6rem;box-shadow:0 2px 10px rgba(16,27,53,.07)}
.pa-img{display:block;height:720px;width:auto;-webkit-user-drag:none}
@media(max-width:900px){.pa-img{height:560px}}
.hs{position:absolute;border:2px solid transparent;border-radius:12px;cursor:pointer;transition:.2s}
.hs:hover{border-color:#36C5D8;background:rgba(54,197,216,.18)}
.hs.pick{border-color:#36C5D8;background:rgba(54,197,216,.25);box-shadow:0 0 14px #36C5D8}
.hs.off{display:none}
.hs .tag{display:none;position:absolute;left:50%;bottom:100%;transform:translateX(-50%);margin-bottom:4px;white-space:nowrap;background:#101B35;color:#fff;font:700 12px Inter,sans-serif;line-height:1.3;padding:3px 9px;border-radius:12px;pointer-events:none}
.hs.on .tag,.hs:hover .tag{display:block}
.pa.edit .hs{pointer-events:none;border-color:#d62839;border-style:dashed}
.pa.edit{cursor:crosshair}
.pa-bar{width:100%;margin-top:.6rem;line-height:1.4}
.pa-bar textarea{width:100%;margin-top:.4rem;font:12px monospace}
.oimg{width:100%;max-width:340px;border-radius:10px;margin:0 auto .7rem;background-color:var(--bg);border:1px solid var(--line)}`;

export function mountPhoto(el, onPick) {
  if (!document.getElementById('pa-css')) { const s = document.createElement('style'); s.id = 'pa-css'; s.textContent = CSS; document.head.appendChild(s); }
  const edit = /[?&]edit/.test(location.search);
  let sel = null, pick = null, fb = null;
  el.classList.add('pa-wrap');
  el.innerHTML = `<div class="pa${edit ? ' edit' : ''}"><img class="pa-img" src="${BODY}" alt="Human body diagram"></div>`;
  const wrap = el.querySelector('.pa'), img = el.querySelector('img');

  const apply = () => wrap.querySelectorAll('.hs').forEach(h => {
    const o = O.find(x => x.id === h.dataset.id);
    h.classList.toggle('off', !!sel && o.sys.id !== sel);
    h.classList.toggle('pick', h.dataset.id === pick);
    h.classList.toggle('on', !!sel && o.sys.id === sel || h.dataset.id === pick);
  });
  const build = () => {
    wrap.querySelectorAll('.hs').forEach(h => h.remove());
    Object.entries(HOT).forEach(([id, bx]) => [].concat(bx).forEach(b => {
      const o = O.find(x => x.id === id); if (!o) return;
      const d = document.createElement('div');
      d.className = 'hs'; d.dataset.id = id; d.title = o.n;
      d.style.cssText = `left:${b.x}%;top:${b.y}%;width:${b.w}%;height:${b.h}%`;
      d.innerHTML = `<span class="tag">${o.n}</span>`;
      d.onclick = () => { pick = id; apply(); onPick && onPick(o); };
      wrap.appendChild(d);
    }));
    apply();
  };
  build();

  img.onerror = () => {            // no body image yet -> use the drawn atlas so the page is never empty
    el.classList.remove('pa-wrap'); fb = mountAtlas(el, onPick);
    fb.system(sel); if (pick) fb.organ(pick);
  };

  if (edit) {                      // calibration mode: draw a box per organ, copy the result into atlas-images.js
    const bar = document.createElement('div'); bar.className = 'pa-bar';
    bar.innerHTML = `<select>${O.map(o => `<option value="${o.id}">${o.n}</option>`).join('')}</select> <small>اختاري العضو ثم اسحبي مربع فوقه على الصورة</small><textarea readonly rows="7"></textarea>`;
    el.appendChild(bar);
    const ta = bar.querySelector('textarea'), sl = bar.querySelector('select');
    const out = () => ta.value = 'export const HOT = ' + JSON.stringify(HOT, null, 1).replace(/\n\s*/g, ' ').replace(/}, "/g, '},\n "') + ';';
    let a = null, r = null;
    const pt = e => { const b = wrap.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 100, (e.clientY - b.top) / b.height * 100]; };
    wrap.onpointerdown = e => { e.preventDefault(); a = pt(e); r = document.createElement('div'); r.className = 'hs pick'; wrap.appendChild(r); };
    wrap.onpointermove = e => { if (!a) return; const p = pt(e); r.style.cssText = `left:${Math.min(a[0], p[0])}%;top:${Math.min(a[1], p[1])}%;width:${Math.abs(p[0] - a[0])}%;height:${Math.abs(p[1] - a[1])}%`; };
    wrap.onpointerup = e => {
      if (!a) return; const p = pt(e), f = n => Math.round(n * 10) / 10;
      const b = {x: f(Math.min(a[0], p[0])), y: f(Math.min(a[1], p[1])), w: f(Math.abs(p[0] - a[0])), h: f(Math.abs(p[1] - a[1]))};
      a = null; r.remove();
      if (b.w > .5 && b.h > .5) { HOT[sl.value] = b; build(); out(); }
    };
    out();
  }
  return {
    system(id) { sel = id || null; fb ? fb.system(sel) : apply(); },
    organ(id) { pick = id; fb ? fb.organ(id) : apply(); }
  };
}

/* تكبير العضو من نفس صورة الجسم (بدل صورة منفصلة لكل عضو) */
export function zoom(id) {
  if (id === 'skin' || !HOT[id]) return '';
  const bs = [].concat(HOT[id]);
  let x0 = Math.min(...bs.map(b => b.x)), y0 = Math.min(...bs.map(b => b.y));
  let x1 = Math.max(...bs.map(b => b.x + b.w)), y1 = Math.max(...bs.map(b => b.y + b.h));
  const px = Math.max(3, (x1 - x0) * .15), py = Math.max(2, (y1 - y0) * .15);
  x0 = Math.max(0, x0 - px); x1 = Math.min(100, x1 + px); y0 = Math.max(0, y0 - py); y1 = Math.min(100, y1 + py);
  const w = x1 - x0, h = y1 - y0, ar = (w / 100 * BODY_W) / (h / 100 * BODY_H);
  return `<div class="oimg" role="img" aria-label="${id}" style="aspect-ratio:${ar.toFixed(3)};background:url(${BODY}) ${(x0 / (100 - w) * 100).toFixed(2)}% ${(y0 / (100 - h) * 100).toFixed(2)}%/${(10000 / w).toFixed(1)}% auto no-repeat"></div>`;
}
