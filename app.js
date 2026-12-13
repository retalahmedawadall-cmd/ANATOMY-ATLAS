import {mountPhoto, zoom} from './photoatlas.js';
import {S, QZ} from './data.js';
import {renderGame} from './game.js';
import {renderMaker} from './quizmaker.js';

const $ = s => document.querySelector(s), app = $('#app');
const O = S.flatMap(s => s.organs.map(o => ({...o, sys: s})));
const sysCard = s => `<a class="card" href="#/system/${s.id}" style="--c:${s.color}"><h3>${s.name}</h3><p>${s.desc}</p><span>Explore →</span></a>`;
const orgCard = o => `<a class="card" href="#/organ/${o.id}" style="--c:${o.sys.color}"><h3>${o.n}</h3><p>${o.fn}</p><span>Details →</span></a>`;
const cats = [['general', 'General Anatomy'], ...S.map(s => [s.id, s.name])].filter(c => QZ.some(q => q.s === c[0]));


/* ---------- pages ---------- */
const pages = { 
   game() { renderGame(app); },  make(a, b) { renderMaker(app, a, b); }, 
  home() {
    const f = O.find(o => o.id === 'heart');
    app.innerHTML = `<section class="hero"><div><h1>Discover the Human Body</h1><p>Explore the amazing systems that keep the human body alive.</p>
      <a class="btn" href="#/atlas">Explore the Human Body</a> <a class="btn alt" href="#/systems">Start Learning</a></div><div class="mini"><img src="images/body.png" alt="Human body"></div></section>
      <h2>Explore Body Systems</h2><div class="grid">${S.map(sysCard).join('')}</div>
      <h2>Featured Organ</h2><div class="feat" style="--c:${f.sys.color}"><h3>${f.n}</h3><p>${f.fn}</p><a class="btn" href="#/organ/${f.id}">Learn More</a></div>
      <h2>Did You Know?</h2><div class="grid">${['skull', 'heart', 'skin'].map(id => `<div class="card"><p>${O.find(o => o.id === id).f}</p></div>`).join('')}</div>
      <h2>Learning Statistics</h2><div class="stats"><div><b>${S.length}</b>Body systems</div><div><b>${O.length}</b>Organs explained</div><div><b>${QZ.length}</b>Quiz questions</div></div>`;
  },
  systems() {
    app.innerHTML = `<h1>Body Systems</h1><div class="grid">${S.map(sysCard).join('')}</div>
      <h2>How Body Systems Work Together</h2><div class="grid">
      ${[['Respiratory + Circulatory', 'Oxygen enters the alveoli of the lungs, diffuses into capillary blood, and is carried by red blood cells to every cell; CO₂ travels back to be exhaled.'],
        ['Nervous + Muscular', 'Motor neurons release acetylcholine at the neuromuscular junction, triggering muscle fibres to contract.'],
        ['Digestive + Circulatory', 'Nutrients absorbed by the small intestine enter blood capillaries and are carried to the liver and then to body cells.'],
        ['Urinary + Circulatory', 'Kidneys filter blood in nephrons, returning water and electrolytes as needed and removing waste in urine.']]
        .map(([t, d]) => `<div class="card link"><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>`;
  },
  system(id) {
    const s = S.find(x => x.id === id); if (!s) return pages.systems();
    const hasQ = QZ.some(q => q.s === id);
    app.innerHTML = `<h1 style="color:${s.color}">${s.name}</h1><p>${s.desc}</p>
      <h2>How the System Works</h2><p>${s.how}</p><h2>Main Organs</h2><div class="grid">${s.organs.map(o => orgCard({...o, sys: s})).join('')}</div>
      <h2>Connections With Other Systems</h2><p>${s.links}</p>
      <a class="btn" href="#/atlas/${id}">View in Atlas</a> <a class="btn alt" href="#/quiz/${hasQ ? id : 'general'}">Knowledge Check</a>`;
  },
  organ(id) {
    const i = O.findIndex(o => o.id === id); if (i < 0) return pages.systems();
    const o = O[i], sib = o.sys.organs, k = sib.findIndex(x => x.id === id);
    const nav = (x, t) => x ? `<a class="btn alt" href="#/organ/${x.id}">${t}</a>` : '';
    app.innerHTML = `<p><a href="#/system/${o.sys.id}">← ${o.sys.name}</a></p><h1 style="color:${o.sys.color}">${o.n}</h1>
      <div class="info">${zoom(o.id)}<p><b>Location:</b> ${o.loc}</p><p><b>Main function:</b> ${o.fn}</p><p><b>Related system:</b> ${o.sys.name}</p>
      <p><b>Fact:</b> ${o.f}</p><p><b>Works with:</b> ${o.sys.links}</p></div>
      <a class="btn" href="#/atlas/${o.sys.id}/${o.id}">Find in Atlas</a> ${nav(sib[k - 1], '← Previous organ')} ${nav(sib[k + 1], 'Next organ →')}`;
  },
  atlas(sid, oid) {
    app.innerHTML = `<h1>Illustrated Anatomy Atlas</h1><div class="x3d"><aside><button data-s="">All systems</button>
      ${S.map(s => `<button data-s="${s.id}" style="border-left:6px solid ${s.color}">${s.name}</button>`).join('')}</aside><div id="atl"></div><div id="pnl" class="panel">Pick a system to see its organs labelled, or click any organ.</div></div>`;
    const show = o => $('#pnl').innerHTML = `${zoom(o.id)}<h3>${o.n}</h3><p>${o.fn}</p><p><b>Location:</b> ${o.loc}</p><p><b>Fact:</b> ${o.f}</p><p><small>${o.sys.name}</small></p><a class="btn" href="#/organ/${o.id}">Full details</a>`;
    const m = mountPhoto($('#atl'), show);
    const choose = id => {
      m.system(id || null);
      const s = S.find(x => x.id === id);
      $('#pnl').innerHTML = s ? `<h3>${s.name}</h3><p>${s.desc}</p>${s.organs.map(o => `<a class="chip" href="#/atlas/${s.id}/${o.id}">${o.n}</a>`).join('')}` : 'Pick a system to see its organs labelled, or click any organ.';
    };
    document.querySelectorAll('aside [data-s]').forEach(b => b.onclick = () => choose(b.dataset.s));
    if (sid) choose(sid);
    if (oid) { m.organ(oid); show(O.find(o => o.id === oid)); }
  },
  quiz(cat) {
    if (!cat) return app.innerHTML = `<h1>Quizzes</h1><div class="grid">${cats.map(([id, n]) => `<a class="card" href="#/quiz/${id}"><h3>${n}</h3><p>${QZ.filter(q => q.s === id).length} question(s)</p><span>Start →</span></a>`).join('')}</div>`;
    const qs = QZ.filter(q => q.s === cat); let i = 0, score = 0;
    const draw = () => {
      if (i >= qs.length) return app.innerHTML = `<h1>Final Score</h1><p class="big">${score} / ${qs.length}</p><a class="btn" href="#/quiz/${cat}" onclick="setTimeout(()=>location.reload())">Retry</a> <a class="btn alt" href="#/quiz">All quizzes</a>`;
      const q = qs[i];
      app.innerHTML = `<p>Question ${i + 1} of ${qs.length}</p><div class="bar"><i style="width:${i / qs.length * 100}%"></i></div><h2>${q.q}</h2>
        ${q.o.map((t, j) => `<button class="opt" data-j="${j}">${t}</button>`).join('')}<p id="fb2"></p>`;
      document.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        const ok = +b.dataset.j === q.a; if (ok) score++;
        document.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (+x.dataset.j === q.a) x.classList.add('ok'); });
        if (!ok) b.classList.add('bad');
        $('#fb2').innerHTML = `<b>${ok ? 'Correct!' : 'Not quite.'}</b> ${q.e}<br><button class="btn" id="nx">Next</button>`;
        $('#nx').onclick = () => { i++; draw(); };
      });
    };
    draw();
  },
  about() {
    app.innerHTML = `<h1>About Anatomy Atlas</h1><p>Anatomy Atlas is an educational science fair project that helps students explore the human body: its systems, organs and how they cooperate to maintain homeostasis.</p>
      <h2>Objectives</h2><p>Make anatomy visual and interactive, support self-study with quizzes, and encourage curiosity about biology.</p>
      <h2>Technologies</h2><p>HTML5, CSS3 and JavaScript (ES modules). Content is stored in structured data (data.js).</p>
      <h2>Note</h2><p>The body diagram is a simplified educational illustration, not a medical-grade image. Content is educational, not medical advice. Check facts against OpenStax Anatomy &amp; Physiology and MedlinePlus.</p>`;
  }
};

/* ---------- router ---------- */
function route() {
  const [, p = '', a, b] = location.hash.split('/');
  (pages[p || 'home'] || pages.home)(a, b);
  window.scrollTo(0, 0);
  document.querySelectorAll('nav a').forEach(x => x.classList.toggle('on', x.getAttribute('href') === '#/' + p));
}
addEventListener('hashchange', route); route();

/* ---------- search ---------- */
const score = (t, ws) => ws.reduce((n, w) => n + (t.includes(w) ? 1 : 0), 0);
const words = s => s.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2);
$('#q').oninput = e => {
  const ws = words(e.target.value);
  if (!ws.length) return $('#res').innerHTML = '';
  const r = [...S.map(s => [score((s.name + s.desc + s.how).toLowerCase(), ws), s.name, '#/system/' + s.id]),
    ...O.map(o => [score((o.n + o.fn + o.loc + o.f).toLowerCase(), ws), o.n, '#/organ/' + o.id])].filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 6);
  $('#res').innerHTML = r.length ? r.map(x => `<a href="${x[2]}" onclick="document.querySelector('#res').innerHTML=''">${x[1]}</a>`).join('') : '<span>No results</span>';
};

/* ---------- BioBot (FAQ fallback: answers only from the site's own data) ---------- */
$('#bot-btn').onclick = () => $('#bot').classList.toggle('open');
$('#bot-form').onsubmit = e => {
  e.preventDefault();
  const inp = $('#bot-in'), ws = words(inp.value); if (!ws.length) return;
  const best = O.map(o => [score((o.n + ' ' + o.fn + ' ' + o.loc + ' ' + o.f).toLowerCase(), ws) + (ws.some(w => o.n.toLowerCase().includes(w)) ? 2 : 0), o]).sort((a, b) => b[0] - a[0])[0];
  const msg = best[0] ? `<b>${best[1].n}</b> (${best[1].sys.name}): ${best[1].fn} <a href="#/organ/${best[1].id}">Read more</a>` : "I can't verify an answer to that from my educational content. Try searching an organ or system name.";
  $('#bot-log').innerHTML += `<p class="u">${inp.value.replace(/</g, '&lt;')}</p><p>${msg}</p>`;
  inp.value = '';
};
