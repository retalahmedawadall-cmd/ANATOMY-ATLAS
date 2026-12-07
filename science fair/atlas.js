import {S} from './data.js';

/* Illustrated anatomy atlas (front view). Every organ in data.js is a clickable SVG group.
   Body coordinates: x centre = 250, y from 0 (top of head) to ~900 (feet). */
const O = S.flatMap(s => s.organs.map(o => ({...o, sys: s})));
const X0 = 70;                                  // body is shifted right to leave room for labels

const RC = {brain: '#e7a9b0', heart: '#c23a44', lungs: '#eeaab0', liver: '#8a3326', stomach: '#e08e80', smallint: '#e9a894',
  kidneys: '#9c3a36', bladder: '#dfaaa4', pancreas: '#e6bb62', spleen: '#7a3558', thyroid: '#cf766a', thymus: '#ebc9a8',
  pituitary: '#e9b64f', skull: '#ece4d0', ribcage: '#ece4d0', femur: '#ece4d0', biceps: '#c0504a', quadriceps: '#b9473f',
  diaphragm: '#d68676', trachea: '#d9cdbc', aorta: '#c4283a', spinalcord: '#e8d46a', uterus: '#de93a8', testes: '#dfae9a'};
const BONE = '#ece4d0', BONE_D = '#b8a67c';

const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgb = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const light = (h, t) => rgb(hex(h).map(v => v + (255 - v) * t));
const dark = (h, t) => rgb(hex(h).map(v => v * (1 - t)));

let defs = '';
const fill = id => {
  defs += `<radialGradient id="g-${id}" cx="38%" cy="28%" r="85%"><stop offset="0" stop-color="${light(RC[id], .38)}"/><stop offset="1" stop-color="${RC[id]}"/></radialGradient>`;
  return `url(#g-${id})`;
};
const ln = id => dark(RC[id], .38);
const P = (id, d, x = '') => `<path d="${d}" fill="${fill(id)}" stroke="${ln(id)}" stroke-width="1.4" stroke-linejoin="round" ${x}/>`;
const E = (id, cx, cy, rx, ry, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill(id)}" stroke="${ln(id)}" stroke-width="1.4" ${x}/>`;
const T = (id, d, w) => `<path d="${d}" fill="none" stroke="${ln(id)}" stroke-width="${w + 2.4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${RC[id]}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const bone = (d, w) => `<path d="${d}" fill="none" stroke="${BONE_D}" stroke-width="${w + 3}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${BONE}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const line = (d, c, w, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
const mir = s => s + `<g transform="translate(500 0) scale(-1 1)">${s}</g>`;

/* ---------- shapes ---------- */
const armD = 'M152 212 C126 228 118 300 112 380 C108 450 104 520 98 590 L132 596 C140 530 150 450 158 390 C166 330 172 280 174 236 Z';
const legD = 'M164 545 C158 640 170 750 176 805 C174 842 170 865 168 884 L232 884 C232 862 232 832 230 805 C234 750 238 660 238 590 L246 566 Z';
const torsoD = 'M192 188 C165 192 152 206 150 236 C152 300 176 340 180 400 C172 450 160 500 164 560 L336 560 C340 500 328 450 320 400 C324 340 348 300 350 236 C348 206 335 192 308 188 Z';
const SK = 'fill="url(#skin)" stroke="#d29b78" stroke-width="2" stroke-linejoin="round"';

const D = {
  skin: () => mir(`<g ${SK}><path d="${armD}"/><ellipse cx="115" cy="615" rx="17" ry="28"/><path d="${legD}"/><ellipse cx="198" cy="890" rx="34" ry="12"/></g>`)
    + `<g ${SK}><path d="${torsoD}"/><path d="M236 150 L264 150 L267 194 L233 194 Z"/><ellipse cx="250" cy="108" rx="43" ry="56"/></g>`,

  spinalcord: () => T('spinalcord', 'M250 168 V 470', 5) + line('M250 168 V 470', 'rgba(0,0,0,0)', 16),

  kidneys: () => mir(line('M211 404 C214 440 236 480 246 524', '#d9a93a', 2.4)
    + P('kidneys', 'M204 380 C192 386 192 418 204 424 C214 426 215 412 211 402 C213 394 217 384 204 380 Z')
    + E('kidneys', 210, 376, 8, 4, 'fill="#e0b040" stroke="#a37d1c"')),

  quadriceps: () => mir(P('quadriceps', 'M178 575 C168 650 172 720 190 742 L224 742 C234 670 234 610 230 560 Z')
    + line('M192 590 C188 650 192 705 200 735 M204 580 C202 650 205 705 208 738 M216 575 C216 640 218 700 216 738', dark(RC.quadriceps, .35), 1.3, .7)),

  biceps: () => mir(P('biceps', 'M148 246 C128 266 126 322 140 352 C152 340 162 300 160 268 C160 254 156 244 148 246 Z')
    + line('M146 256 C138 286 140 320 144 344 M154 262 C150 290 150 320 148 338', dark(RC.biceps, .35), 1.2, .7)),

  femur: () => mir(bone('M216 556 C212 620 208 680 207 730', 12) + bone('M228 540 L 217 556', 9)
    + `<circle cx="229" cy="538" r="12" fill="${BONE}" stroke="${BONE_D}" stroke-width="1.6"/>`
    + `<ellipse cx="199" cy="737" rx="12" ry="9" fill="${BONE}" stroke="${BONE_D}" stroke-width="1.6"/><ellipse cx="216" cy="737" rx="12" ry="9" fill="${BONE}" stroke="${BONE_D}" stroke-width="1.6"/>`),

  lungs: () => `<g class="breath">`
    + P('lungs', 'M245 212 C228 196 204 206 192 236 C180 270 182 316 198 334 C222 342 246 332 246 306 C242 270 246 240 245 212 Z')
    + P('lungs', 'M255 212 C272 196 296 206 308 236 C320 270 318 316 302 334 C284 340 264 330 262 312 C250 290 256 240 255 212 Z')
    + mir(line('M238 240 L218 262 M238 256 L214 290 M238 272 L222 312 M226 270 L208 284', dark(RC.lungs, .3), 1.3, .55)) + `</g>`,

  trachea: () => T('trachea', 'M250 166 V 236', 9) + T('trachea', 'M250 236 L 228 262', 6) + T('trachea', 'M250 236 L 272 262', 6)
    + [172, 178, 184, 190, 196, 202, 208, 214, 220, 226, 232].map(y => line(`M245 ${y} H255`, dark(RC.trachea, .3), 1.2, .8)).join(''),

  ribcage: () => {
    let s = '';
    for (let i = 0; i < 12; i++) {
      const y = 214 + i * 9.5, rx = 56 + 38 * Math.sin(Math.PI * (i + 1) / 13.5), k = i > 9 ? .55 : 1;
      s += mir(bone(`M242 ${y} C ${250 - rx * .6} ${y - 10}, ${250 - rx * k} ${y + 4}, ${250 - rx * k + 4} ${y + 24 * k}`, 2.4));
    }
    return s + bone('M250 212 V 300', 9) + bone('M250 300 V 312', 4);
  },

  diaphragm: () => P('diaphragm', 'M186 348 C205 314 295 314 314 348 C290 336 210 336 186 348 Z', 'stroke-width="2"'),

  thymus: () => E('thymus', 241, 246, 8, 14, 'transform="rotate(8 241 246)"') + E('thymus', 259, 246, 8, 14, 'transform="rotate(-8 259 246)"'),

  liver: () => P('liver', 'M180 352 C190 336 252 334 270 350 C272 374 252 390 226 390 C200 390 182 374 180 352 Z')
    + `<circle cx="232" cy="388" r="5.5" fill="#6b9a3f" stroke="#3f6a22" stroke-width="1.2"/>`
    + line('M200 358 C220 350 244 352 260 360', dark(RC.liver, .4), 1.2, .5),

  stomach: () => P('stomach', 'M262 350 C292 340 320 352 318 380 C316 406 288 414 272 400 C262 390 276 380 282 374 C270 372 262 366 262 350 Z')
    + line('M264 344 C262 338 258 334 256 330', '#d49a8a', 4),

  spleen: () => E('spleen', 328, 372, 10, 23, 'transform="rotate(14 328 372)"'),

  pancreas: () => T('pancreas', 'M222 406 C246 396 270 410 302 394', 11),

  smallint: () => {
    let d = 'M206 422';
    for (let j = 0; j < 6; j++) {
      const y = 422 + j * 10, fw = j % 2 === 0, end = fw ? 294 : 206;
      d += ` C ${fw ? 236 : 264} ${y - 8} ${fw ? 264 : 236} ${y + 8} ${end} ${y}`;
      if (j < 5) d += ` Q ${fw ? 306 : 194} ${y + 5} ${end} ${y + 10}`;
    }
    return T('smallint', d, 8);
  },

  uterus: () => mir(T('uterus', 'M240 494 C222 484 206 492 203 506', 2.4) + `<circle cx="203" cy="509" r="5" fill="#e3c9a0" stroke="#b59a68" stroke-width="1.2"/>`)
    + P('uterus', 'M250 484 C263 484 267 500 263 514 C259 522 241 522 237 514 C233 500 237 484 250 484 Z'),

  bladder: () => P('bladder', 'M250 524 C236 524 232 540 236 552 C242 560 258 560 264 552 C268 540 264 524 250 524 Z'),

  testes: () => E('testes', 243, 600, 7, 10) + E('testes', 257, 600, 7, 10),

  heart: () => `<g class="pulse">` + P('heart', 'M266 262 C252 248 232 262 240 288 C246 306 262 318 268 336 C278 320 298 308 294 284 C290 262 274 250 266 262 Z', 'transform="rotate(-16 267 292)"')
    + line('M258 262 C256 246 252 238 247 232', '#4a6fd0', 6) + line('M272 258 C282 246 292 246 297 252', '#4a6fd0', 5) + `</g>`,

  aorta: () => T('aorta', 'M266 268 C270 232 254 214 241 226 C232 236 240 262 242 300 L244 445 M244 445 L232 480 M244 445 L256 480', 5),

  thyroid: () => E('thyroid', 241, 181, 7, 11, 'transform="rotate(-12 241 181)"') + E('thyroid', 259, 181, 7, 11, 'transform="rotate(12 259 181)"')
    + `<rect x="246" y="179" width="8" height="6" fill="${fill('thyroid')}"/>`,

  skull: () => `<ellipse cx="250" cy="108" rx="41" ry="53" fill="${BONE}" fill-opacity=".28" stroke="${BONE_D}" stroke-width="3"/>`
    + `<path d="M224 150 C232 174 268 174 276 150" fill="${BONE}" fill-opacity=".4" stroke="${BONE_D}" stroke-width="3"/>`
    + `<ellipse cx="236" cy="126" rx="7" ry="5" fill="#3a352c"/><ellipse cx="264" cy="126" rx="7" ry="5" fill="#3a352c"/><path d="M250 132 L245 142 H255 Z" fill="#3a352c"/>`
    + `<path d="M238 158 H262" stroke="${BONE_D}" stroke-width="2"/>`,

  brain: () => E('brain', 250, 118, 14, 6, 'fill="#c98a92"') + P('brain', 'M250 68 C225 64 217 84 219 99 C221 113 238 119 250 115 C262 119 279 113 281 99 C283 84 275 64 250 68 Z')
    + line('M250 70 V 114 M231 80 C238 86 232 93 239 99 M269 80 C262 86 268 93 261 99 M225 97 C232 101 230 107 238 109 M275 97 C268 101 270 107 262 109', dark(RC.brain, .35), 1.3, .7),

  pituitary: () => `<circle cx="250" cy="113" r="4.5" fill="${fill('pituitary')}" stroke="${ln('pituitary')}" stroke-width="1.2"/><circle cx="250" cy="113" r="10" fill="rgba(0,0,0,0)"/>`
};

/* non-clickable skeleton parts (spine, pelvis, arm and leg bones, collar bones) */
const decoBack = (() => {
  let s = '';
  for (let i = 0; i < 18; i++) s += `<rect x="242" y="${190 + i * 17}" width="16" height="12" rx="3" fill="${BONE}" stroke="${BONE_D}" stroke-width="1.2"/>`;
  s += mir(bone('M142 222 L132 388 L122 545', 6) + bone('M208 748 L204 870', 8)
    + bone('M246 500 C214 470 168 478 166 514 C166 545 190 562 214 568 C226 560 234 545 240 530', 5));
  return s;
})();
const decoFront = mir(bone('M247 204 Q 205 194 162 208', 5));

/* draw order: back to front */
const ORDER = [
  ['skin'], {deco: decoBack}, ['spinalcord'], ['kidneys'], ['quadriceps'], ['biceps'], ['femur'], ['lungs'], ['trachea'], ['ribcage'], {deco: decoFront}, ['aorta'],
  ['diaphragm'], ['thymus'], ['liver'], ['stomach'], ['spleen'], ['pancreas'], ['smallint'], ['uterus'], ['bladder'], ['testes'],
  ['heart'], ['thyroid'], ['skull'], ['brain'], ['pituitary']
];

const body = ORDER.map(it => {
  if (it.deco) return `<g class="org deco" data-sys="skeletal">${it.deco}</g>`;
  const o = O.find(x => x.id === it[0]);
  return `<g class="org${o.id === 'skin' ? ' skin' : ''}" data-id="${o.id}" data-sys="${o.sys.id}"><title>${o.n}</title>${D[o.id]()}</g>`;
}).join('');

/* label anchor [x,y] in body coordinates + side of the label */
const LB = {
  skull: [[290, 92], 'R'], ribcage: [[200, 300], 'L'], femur: [[206, 640], 'L'],
  biceps: [[138, 290], 'L'], quadriceps: [[226, 640], 'R'],
  brain: [[226, 92], 'L'], spinalcord: [[252, 430], 'R'],
  heart: [[285, 300], 'R'], aorta: [[242, 380], 'L'],
  lungs: [[200, 275], 'L'], trachea: [[252, 205], 'R'], diaphragm: [[300, 334], 'R'],
  liver: [[200, 366], 'L'], stomach: [[300, 376], 'R'], smallint: [[212, 440], 'L'],
  kidneys: [[207, 402], 'L'], bladder: [[258, 540], 'R'],
  pituitary: [[254, 113], 'R'], thyroid: [[241, 181], 'L'], pancreas: [[296, 398], 'R'],
  thymus: [[241, 246], 'L'], spleen: [[328, 372], 'R'],
  skin: [[182, 440], 'L'],
  uterus: [[240, 498], 'L'], testes: [[257, 600], 'R']
};

const CSS = `
.atlas{height:720px;border-radius:16px;background:radial-gradient(circle at 50% 35%,#ffffff,#dde6f2);overflow:hidden;position:relative}
.atlas svg{display:block;width:100%;height:100%}
.atlas .org{cursor:pointer;transition:opacity .3s,filter .2s}
.atlas .org:hover{filter:brightness(1.1) drop-shadow(0 0 4px #36C5D8)}
.atlas .org.pick{filter:drop-shadow(0 0 3px #36C5D8) drop-shadow(0 0 7px #36C5D8)}
.atlas .org.dim{opacity:.1;pointer-events:none}
.atlas .org.skin.dim{opacity:.4}
.atlas .org.deco{pointer-events:none}
.atlas .pulse,.atlas .breath{transform-box:fill-box;transform-origin:center}
.atlas .pulse{animation:hb 1.1s ease-in-out infinite}
.atlas .breath{animation:br 4.5s ease-in-out infinite}
@keyframes hb{0%,60%,100%{transform:scale(1)}15%{transform:scale(1.06)}30%{transform:scale(.99)}}
@keyframes br{0%,100%{transform:scale(1)}50%{transform:scale(1.025)}}
.atlas .lab{cursor:pointer}
.atlas .lab line{stroke:#101B35;stroke-width:1.2;opacity:.55}
.atlas .lab text{font:700 15px Inter,system-ui,sans-serif;fill:#101B35;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round}
.atlas .hint{position:absolute;left:12px;bottom:10px;font:600 12px Inter,system-ui,sans-serif;color:#5a6b86}
@media(max-width:900px){.atlas{height:560px}}
@media(prefers-reduced-motion:reduce){.atlas .pulse,.atlas .breath{animation:none}}`;

export function mountAtlas(el, onPick) {
  if (!document.getElementById('atlas-css')) {
    const st = document.createElement('style'); st.id = 'atlas-css'; st.textContent = CSS; document.head.appendChild(st);
  }
  el.innerHTML = `<svg viewBox="0 0 640 920" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Illustrated human anatomy, front view">
    <defs><linearGradient id="skin" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fbe8d6"/><stop offset="1" stop-color="#f1cdaa"/></linearGradient>${defs}</defs>
    <g transform="translate(${X0} 0)">${body}</g><g class="labs"></g></svg><div class="hint">Front view · click any organ</div>`;
  const svg = el.querySelector('svg'), labs = svg.querySelector('.labs');
  let sel = null, pick = null;

  const lab = id => {
    const o = O.find(x => x.id === id), [a, side] = LB[id], ax = a[0] + X0, y = a[1], L = side === 'L';
    return `<g class="lab" data-id="${id}"><line x1="${ax}" y1="${y}" x2="${L ? 164 : 480}" y2="${y}"/><circle cx="${ax}" cy="${y}" r="3.6" fill="${o.sys.color}" stroke="#101B35" stroke-width="1"/>
      <text x="${L ? 160 : 484}" y="${y + 5}" text-anchor="${L ? 'end' : 'start'}">${o.n}</text></g>`;
  };
  const apply = () => {
    svg.querySelectorAll('.org').forEach(g => {
      g.classList.toggle('dim', !!sel && g.dataset.sys !== sel);
      g.classList.toggle('pick', !!g.dataset.id && g.dataset.id === pick);
    });
    const ids = new Set(O.filter(o => o.sys.id === sel).map(o => o.id));
    if (pick) ids.add(pick);
    labs.innerHTML = [...ids].filter(id => LB[id]).map(lab).join('');
  };
  svg.addEventListener('click', e => {
    const g = e.target.closest('[data-id]');
    if (!g) return;
    pick = g.dataset.id; apply(); onPick && onPick(O.find(o => o.id === pick));
  });
  apply();
  return {
    system(id) { sel = id || null; apply(); },
    organ(id) { pick = id; apply(); }
  };
}
