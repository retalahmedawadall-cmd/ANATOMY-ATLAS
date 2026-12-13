import {S} from './data.js';

/* "Build the Body" puzzle.
   Needs body-puzzle.png (same folder). Each organ is a round crop of that picture:
   drag it (or tap it, then tap the body) to put it back in its place. */
const IMG = 'body-puzzle.png', W = 687, H = 1024;
const D = {};
S.forEach(s => s.organs.forEach(o => D[o.id] = o));
const PIECES = [
  {id: 'brain', name: 'Brain', c: [345, 66], r: [46, 37], fn: D.brain.fn, loc: D.brain.loc},
  {id: 'lungs', name: 'Lungs', c: [345, 289], r: [78, 68], fn: D.lungs.fn, loc: D.lungs.loc},
  {id: 'heart', name: 'Heart', c: [352, 296], r: [34, 42], fn: D.heart.fn, loc: D.heart.loc},
  {id: 'liver', name: 'Liver', c: [324, 375], r: [52, 34], fn: D.liver.fn, loc: D.liver.loc},
  {id: 'stomach', name: 'Stomach', c: [370, 391], r: [40, 26], fn: D.stomach.fn, loc: D.stomach.loc},
  {id: 'intestines', name: 'Intestines', c: [344, 456], r: [70, 62], fn: 'The small intestine is the main site of digestion and nutrient absorption; the large intestine absorbs water.', loc: 'Central abdomen'},
  {id: 'bladder', name: 'Urinary Bladder', c: [345, 526], r: [24, 20], fn: D.bladder.fn, loc: D.bladder.loc}
];

const CSS = `
.gm{max-width:1100px;margin:0 auto}
.gm h1{margin:.4rem 0 .2rem}
.gm-sub{margin:0 0 1rem;opacity:.85}
.gm-top{display:flex;gap:1rem;align-items:center;flex-wrap:wrap;margin-bottom:1rem;font-weight:700}
.gm-top span{background:#fff;border:2px solid #e3def8;border-radius:999px;padding:.35rem 1rem}
.gm-btn{background:var(--blue,#4B3DC4);color:#fff;border:0;border-radius:999px;padding:.55rem 1.3rem;font:inherit;font-weight:700;cursor:pointer}
.gm-btn:hover{filter:brightness(1.12)}
.gm-main{display:flex;gap:1.5rem;align-items:flex-start;flex-wrap:wrap}
.gm-stage{flex:0 1 460px;min-width:260px;width:100%;max-width:460px}
.gm-body{position:relative;width:100%;user-select:none;-webkit-user-select:none;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 4px 18px rgba(20,24,58,.12)}
.gm-body>img{display:block;width:100%;height:auto}
.gm-veil{position:absolute;inset:0;background:rgba(255,255,255,.88);transition:opacity .8s;pointer-events:none}
.gm-body.done .gm-veil{opacity:0}
.gm-zone{position:absolute;border:3px dashed var(--blue,#4B3DC4);border-radius:50%;box-sizing:border-box;pointer-events:none;background:rgba(75,61,196,.06)}
.gm-zone.hint{animation:gmPulse .7s ease-in-out 3}
@keyframes gmPulse{50%{background:rgba(255,200,87,.7);transform:scale(1.06)}}
.gm-placed{position:absolute;border-radius:50%;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,.3);pointer-events:none;animation:gmPop .35s ease-out}
@keyframes gmPop{from{transform:scale(1.25);opacity:.4}to{transform:scale(1);opacity:1}}
.gm-pieceimg{position:absolute;max-width:none;pointer-events:none}
.gm-side{flex:1 1 320px;min-width:280px}
.gm-tray{display:flex;flex-wrap:wrap;gap:1rem;align-items:flex-end;background:#f3f0ff;border-radius:18px;padding:1rem;min-height:140px}
.gm-item{display:flex;flex-direction:column;align-items:center;gap:.35rem;font-weight:700;font-size:.95rem;touch-action:none;cursor:grab}
.gm-piece{position:relative;overflow:hidden;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,.25);background:#fff;touch-action:none}
.gm-item.sel .gm-piece{outline:4px solid #FFC857;outline-offset:3px}
.gm-item.lift{opacity:.35}
.gm-item.shake{animation:gmShake .4s}
@keyframes gmShake{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.gm-ghost{position:fixed;z-index:9999;pointer-events:none;border-radius:50%;overflow:hidden;box-shadow:0 8px 22px rgba(0,0,0,.4);transform:scale(1.04)}
.gm-info{margin-top:1rem;background:#fff;border:2px solid #e3def8;border-radius:18px;padding:1rem 1.2rem;line-height:1.55;min-height:96px}
.gm-info.good{border-color:#2fb57f}
.gm-info.bad{border-color:#d62839}
.gm-info.win{border-color:#FFC857;background:#fff8e6}
`;

export function renderGame(app) {
  if (!document.getElementById('gm-css')) {
    const st = document.createElement('style'); st.id = 'gm-css'; st.textContent = CSS; document.head.appendChild(st);
  }
  app.innerHTML = `<div class="gm"><h1>Build the Body</h1>
    <p class="gm-sub">Drag each organ to its correct place on the body. You can also tap an organ, then tap its place on the body.</p>
    <div class="gm-top"><span id="gm-score"></span><span id="gm-miss"></span><button class="gm-btn" id="gm-reset">Restart</button></div>
    <div class="gm-main">
      <div class="gm-stage"><div class="gm-body" id="gm-body"><img src="${IMG}" alt="Human body with the organs hidden" draggable="false"><div class="gm-veil"></div></div></div>
      <div class="gm-side"><div class="gm-tray" id="gm-tray"></div><div class="gm-info" id="gm-info">Pick an organ from the tray and put it where it belongs.</div></div>
    </div></div>`;

  const $ = s => app.querySelector(s);
  const body = $('#gm-body'), tray = $('#gm-tray'), info = $('#gm-info'), img = body.querySelector('img');
  const root = app.querySelector('.gm');
  let placed, miss, sel, tries;

  const pct = (v, t) => (v / t * 100) + '%';
  const crop = p => `<img class="gm-pieceimg" src="${IMG}" alt="" draggable="false" style="width:${W / (2 * p.r[0]) * 100}%;height:${H / (2 * p.r[1]) * 100}%;left:${-(p.c[0] - p.r[0]) / (2 * p.r[0]) * 100}%;top:${-(p.c[1] - p.r[1]) / (2 * p.r[1]) * 100}%">`;
  const say = (html, cls = '') => { info.className = 'gm-info ' + cls; info.innerHTML = html; };
  const stats = () => { $('#gm-score').textContent = `Placed: ${placed.size} / ${PIECES.length}`; $('#gm-miss').textContent = `Mistakes: ${miss}`; };

  const setScale = () => root.style.setProperty('--s', (img.clientWidth || 460) / W);
  new ResizeObserver(setScale).observe(img);

  function reset() {
    placed = new Set(); miss = 0; sel = null; tries = {};
    body.classList.remove('done');
    body.querySelectorAll('.gm-zone,.gm-placed').forEach(e => e.remove());
    PIECES.forEach(p => {
      const z = document.createElement('div'); z.className = 'gm-zone'; z.dataset.id = p.id;
      z.style.cssText = `left:${pct(p.c[0] - p.r[0], W)};top:${pct(p.c[1] - p.r[1], H)};width:${pct(2 * p.r[0], W)};height:${pct(2 * p.r[1], H)}`;
      body.appendChild(z);
    });
    const order = [...PIECES].sort(() => Math.random() - .5);
    tray.innerHTML = '';
    order.forEach(p => {
      const it = document.createElement('div'); it.className = 'gm-item'; it.dataset.id = p.id;
      it.innerHTML = `<div class="gm-piece" style="width:calc(var(--s) * ${2 * p.r[0]}px);height:calc(var(--s) * ${2 * p.r[1]}px)">${crop(p)}</div><span>${p.name}</span>`;
      it.addEventListener('pointerdown', e => startDrag(e, p, it));
      tray.appendChild(it);
    });
    setScale(); stats();
    say('Pick an organ from the tray and put it where it belongs.');
  }

  function select(id) {
    sel = sel === id ? null : id;
    tray.querySelectorAll('.gm-item').forEach(i => i.classList.toggle('sel', i.dataset.id === sel));
    if (sel) say(`<b>${PIECES.find(p => p.id === sel).name}</b> selected. Now tap its place on the body.`);
  }

  function inside(p, cx, cy) {            // client point -> is it on the organ's place?
    const b = img.getBoundingClientRect();
    const x = (cx - b.left) / b.width * W, y = (cy - b.top) / b.height * H;
    const rx = Math.max(p.r[0] * 1.3, p.r[0] + 18), ry = Math.max(p.r[1] * 1.3, p.r[1] + 18);
    return ((x - p.c[0]) / rx) ** 2 + ((y - p.c[1]) / ry) ** 2 <= 1;
  }

  function attempt(p, cx, cy, itemEl) {
    if (placed.has(p.id)) return;
    if (inside(p, cx, cy)) {
      placed.add(p.id); sel = null;
      const el = document.createElement('div'); el.className = 'gm-placed';
      el.style.cssText = `left:${pct(p.c[0] - p.r[0], W)};top:${pct(p.c[1] - p.r[1], H)};width:${pct(2 * p.r[0], W)};height:${pct(2 * p.r[1], H)};z-index:${200 - p.r[0]}`;
      el.innerHTML = crop(p);
      body.appendChild(el);
      body.querySelector(`.gm-zone[data-id="${p.id}"]`).remove();
      itemEl.remove(); stats();
      say(`<b>Correct! ${p.name}</b><br>${p.fn}<br><small>Location: ${p.loc}</small>`, 'good');
      if (placed.size === PIECES.length) {
        body.classList.add('done');
        say(`<b>Well done!</b> You built the whole body with ${miss} mistake${miss === 1 ? '' : 's'}. Press Restart to play again.`, 'win');
      }
    } else {
      miss++; tries[p.id] = (tries[p.id] || 0) + 1; stats();
      itemEl.classList.remove('shake'); void itemEl.offsetWidth; itemEl.classList.add('shake');
      say('Not quite. Think about where this organ sits in the body and try again.', 'bad');
      if (tries[p.id] >= 2) {
        const z = body.querySelector(`.gm-zone[data-id="${p.id}"]`);
        z.classList.remove('hint'); void z.offsetWidth; z.classList.add('hint');
        say(`Not quite. Hint: the place for the <b>${p.name}</b> is flashing on the body.`, 'bad');
      }
    }
    tray.querySelectorAll('.gm-item').forEach(i => i.classList.remove('sel'));
    sel = null;
  }

  function startDrag(e, p, it) {
    if (e.button > 0) return;
    e.preventDefault();
    const pieceEl = it.querySelector('.gm-piece'), r = pieceEl.getBoundingClientRect();
    const ghost = pieceEl.cloneNode(true); ghost.className = 'gm-ghost';
    ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px';
    const ox = e.clientX - r.left, oy = e.clientY - r.top, sx = e.clientX, sy = e.clientY;
    let moved = false, cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const place = (x, y) => { ghost.style.left = (x - ox) + 'px'; ghost.style.top = (y - oy) + 'px'; cx = x - ox + r.width / 2; cy = y - oy + r.height / 2; };
    const move = ev => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) { moved = true; document.body.appendChild(ghost); it.classList.add('lift'); }
      if (moved) place(ev.clientX, ev.clientY);
    };
    const end = ev => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
      ghost.remove(); it.classList.remove('lift');
      if (moved) attempt(p, cx, cy, it); else select(p.id);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }

  body.addEventListener('click', ev => {            // tap mode: organ selected, then tap the body
    if (!sel) return;
    const p = PIECES.find(x => x.id === sel), it = tray.querySelector(`.gm-item[data-id="${sel}"]`);
    if (p && it) attempt(p, ev.clientX, ev.clientY, it);
  });
  $('#gm-reset').onclick = reset;
  reset();
}
