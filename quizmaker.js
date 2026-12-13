/* Quiz Maker: create, edit, play, delete, export and import your own quizzes.
   Quizzes are saved in this browser (localStorage). Routes: #/make, #/make/new, #/make/edit/<id>, #/make/play/<id> */
const KEY = 'anatomy_custom_quizzes';
const load = () => { try { const l = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
const store = l => { try { localStorage.setItem(KEY, JSON.stringify(l)); return true; } catch (e) { return false; } };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const LET = ['A', 'B', 'C', 'D'];

const CSS = `
.qm{max-width:900px;margin:0 auto}
.qm h1{margin:.4rem 0 .3rem}.qm h2{margin:.2rem 0 .6rem}
.qm-sub{margin:0 0 1rem;opacity:.85}
.qm-btn{background:var(--blue,#4B3DC4);color:#fff;border:0;border-radius:999px;padding:.55rem 1.3rem;font:inherit;font-weight:700;cursor:pointer;margin:.2rem .3rem .2rem 0}
.qm-btn:hover{filter:brightness(1.12)}
.qm-btn.alt{background:#fff;color:var(--blue,#4B3DC4);border:2px solid var(--blue,#4B3DC4)}
.qm-btn.red{background:#d62839}
.qm-btn:disabled{opacity:.5;cursor:default}
.qm-card{background:#fff;border:2px solid #e3def8;border-radius:18px;padding:1rem 1.2rem;margin-bottom:1rem}
.qm-row{display:flex;gap:.8rem;align-items:center;flex-wrap:wrap}
.qm-grow{flex:1 1 220px}
.qm-card h3{margin:0 0 .2rem}
.qm-q input[type=text],.qm-title,.qm-card textarea,.qm-q select{width:100%;box-sizing:border-box;font:inherit;padding:.6rem .8rem;border:2px solid #d9d3f5;border-radius:12px;background:#fff;color:inherit}
.qm-q select{width:auto}
.qm-opt{display:flex;gap:.6rem;align-items:center;margin:.4rem 0}
.qm-opt input[type=radio]{width:22px;height:22px;flex:none;accent-color:var(--blue,#4B3DC4)}
.qm-opt b{width:1.6rem;flex:none}
.qm-qh{display:flex;gap:.8rem;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:.6rem}
.qm-hint{font-size:.9rem;opacity:.75;margin:.2rem 0 .6rem}
.qm-err{color:#d62839;font-weight:700;margin:.5rem 0}
.qm-ok{color:#1f9a6a;font-weight:700;margin:.5rem 0}
.qm-bar{height:10px;background:#e3def8;border-radius:6px;overflow:hidden;margin:.5rem 0 1rem}
.qm-bar i{display:block;height:100%;background:var(--blue,#4B3DC4);transition:width .4s}
.qm-choice{display:block;width:100%;text-align:left;background:#fff;border:2px solid #d9d3f5;border-radius:12px;padding:.8rem 1rem;margin:.5rem 0;font:inherit;font-weight:600;cursor:pointer;color:inherit}
.qm-choice:hover:not(:disabled){border-color:var(--blue,#4B3DC4)}
.qm-choice.ok{background:#d9f5e6;border-color:#2fb57f}
.qm-choice.bad{background:#fde0e0;border-color:#d62839}
.qm-big{font-size:3rem;font-weight:800;color:var(--blue,#4B3DC4);margin:.2rem 0}
`;

function valid(z) {
  if (!z || typeof z.title !== 'string' || !z.title.trim() || !Array.isArray(z.questions) || !z.questions.length) return false;
  return z.questions.every(q => q && typeof q.q === 'string' && q.q.trim() && Array.isArray(q.o) && q.o.length >= 2 && q.o.length <= 4 &&
    q.o.every(x => typeof x === 'string' && x.trim()) && Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length);
}

export function renderMaker(app, a, b) {
  if (!document.getElementById('qm-css')) { const st = document.createElement('style'); st.id = 'qm-css'; st.textContent = CSS; document.head.appendChild(st); }
  if (a === 'new') return editor(app, null);
  if (a === 'edit') return editor(app, load().find(z => z.id === b) || null);
  if (a === 'play') { const z = load().find(x => x.id === b); return z ? play(app, z) : home(app); }
  return home(app);
}

/* ---------- list ---------- */
function home(app) {
  const list = load();
  app.innerHTML = `<div class="qm"><h1>Create Your Own Quiz</h1>
    <p class="qm-sub">Write your own questions, then play them any time. Your quizzes are saved in this browser.</p>
    <a class="qm-btn" href="#/make/new" style="display:inline-block;text-decoration:none">+ New quiz</a>
    <h2 style="margin-top:1.4rem">My quizzes</h2><div id="qm-list"></div>
    <div class="qm-card"><h3>Share or move a quiz</h3>
      <p class="qm-hint">Use Export on a quiz to copy its code, then paste it here on another device or browser and press Import.</p>
      <textarea id="qm-imp" rows="4" placeholder="Paste quiz code here"></textarea>
      <div id="qm-msg"></div><button class="qm-btn alt" id="qm-do-imp">Import quiz</button></div></div>`;
  const box = app.querySelector('#qm-list');
  if (!list.length) box.innerHTML = '<div class="qm-card">You have no quizzes yet. Press <b>+ New quiz</b> to create your first one.</div>';
  list.forEach(z => {
    const d = document.createElement('div'); d.className = 'qm-card qm-row';
    d.innerHTML = `<div class="qm-grow"><h3>${esc(z.title)}</h3><small>${z.questions.length} question${z.questions.length === 1 ? '' : 's'}</small></div>
      <a class="qm-btn" href="#/make/play/${z.id}" style="text-decoration:none">Play</a>
      <a class="qm-btn alt" href="#/make/edit/${z.id}" style="text-decoration:none">Edit</a>
      <button class="qm-btn alt" data-x="${z.id}">Export</button><button class="qm-btn red" data-d="${z.id}">Delete</button>`;
    box.appendChild(d);
  });
  box.querySelectorAll('[data-d]').forEach(btn => btn.onclick = () => {
    if (!confirm('Delete this quiz? This cannot be undone.')) return;
    store(load().filter(z => z.id !== btn.dataset.d)); home(app);
  });
  box.querySelectorAll('[data-x]').forEach(btn => btn.onclick = () => {
    const z = load().find(x => x.id === btn.dataset.x), code = JSON.stringify({title: z.title, questions: z.questions});
    const ta = app.querySelector('#qm-imp'), msg = app.querySelector('#qm-msg');
    ta.value = code; ta.select();
    const done = () => { msg.className = 'qm-ok'; msg.textContent = 'Quiz code copied. Paste it anywhere to share it.'; };
    (navigator.clipboard ? navigator.clipboard.writeText(code).then(done, () => { msg.className = 'qm-ok'; msg.textContent = 'Copy the code from the box below.'; }) : Promise.resolve(msg.textContent = 'Copy the code from the box below.'));
  });
  app.querySelector('#qm-do-imp').onclick = () => {
    const msg = app.querySelector('#qm-msg');
    try {
      const z = JSON.parse(app.querySelector('#qm-imp').value);
      if (!valid(z)) throw 0;
      const l = load(); l.push({id: uid(), title: z.title.trim(), questions: z.questions.map(q => ({q: q.q.trim(), o: q.o.map(x => x.trim()), a: q.a, e: typeof q.e === 'string' ? q.e : ''}))});
      store(l); home(app);
    } catch (e) { msg.className = 'qm-err'; msg.textContent = 'That code is not a valid quiz. Please paste the full code you exported.'; }
  };
}

/* ---------- editor ---------- */
function editor(app, z) {
  app.innerHTML = `<div class="qm"><h1>${z ? 'Edit quiz' : 'New quiz'}</h1>
    <div class="qm-card"><label><b>Quiz title</b></label><input class="qm-title" id="qm-title" placeholder="e.g. My Heart Quiz" maxlength="80"></div>
    <div id="qm-qs"></div>
    <button class="qm-btn alt" id="qm-add">+ Add question</button>
    <div id="qm-msg"></div>
    <div style="margin-top:.8rem"><button class="qm-btn" id="qm-save">Save quiz</button><a class="qm-btn alt" href="#/make" style="text-decoration:none;display:inline-block">Cancel</a></div></div>`;
  const qs = app.querySelector('#qm-qs');
  let n = 0;

  const opts = (blk, type, q) => {
    const wrap = blk.querySelector('.qm-opts'), id = blk.dataset.u;
    const labels = type === 'tf' ? ['True', 'False'] : ['', '', '', ''];
    wrap.innerHTML = labels.map((t, i) => `<div class="qm-opt"><input type="radio" name="c${id}" value="${i}" ${q && q.a === i ? 'checked' : ''} aria-label="Correct answer ${LET[i]}"><b>${LET[i]}</b>${
      type === 'tf' ? `<input type="text" class="qm-o" value="${t}" readonly>` : `<input type="text" class="qm-o" placeholder="Option ${LET[i]}${i > 1 ? ' (optional)' : ''}" value="${q && q.o[i] ? esc(q.o[i]) : ''}">`}</div>`).join('');
  };

  const addQ = q => {
    const blk = document.createElement('div'); blk.className = 'qm-card qm-q'; blk.dataset.u = ++n;
    const tf = q && q.o.length === 2 && q.o[0] === 'True' && q.o[1] === 'False';
    blk.innerHTML = `<div class="qm-qh"><b class="qm-num"></b><span><select class="qm-type" aria-label="Question type"><option value="mc">Multiple choice</option><option value="tf">True / False</option></select>
      <button class="qm-btn red qm-rm" type="button" style="padding:.35rem .9rem">Remove</button></span></div>
      <input type="text" class="qm-qt" placeholder="Type your question" value="${q ? esc(q.q) : ''}">
      <p class="qm-hint">Select the round button next to the correct answer.</p><div class="qm-opts"></div>
      <input type="text" class="qm-e" placeholder="Explanation (shown after the player answers)" value="${q && q.e ? esc(q.e) : ''}" style="margin-top:.4rem">`;
    blk.querySelector('.qm-type').value = tf ? 'tf' : 'mc';
    opts(blk, tf ? 'tf' : 'mc', q);
    blk.querySelector('.qm-type').onchange = e => opts(blk, e.target.value, null);
    blk.querySelector('.qm-rm').onclick = () => { if (qs.children.length > 1) { blk.remove(); number(); } };
    qs.appendChild(blk); number();
  };
  const number = () => [...qs.children].forEach((b, i) => b.querySelector('.qm-num').textContent = 'Question ' + (i + 1));

  if (z) { app.querySelector('#qm-title').value = z.title; z.questions.forEach(addQ); } else addQ(null);
  app.querySelector('#qm-add').onclick = () => { addQ(null); qs.lastChild.querySelector('.qm-qt').focus(); };

  app.querySelector('#qm-save').onclick = () => {
    const msg = app.querySelector('#qm-msg'), fail = t => { msg.className = 'qm-err'; msg.textContent = t; };
    const title = app.querySelector('#qm-title').value.trim();
    if (!title) return fail('Please give your quiz a title.');
    const questions = [];
    for (const [i, blk] of [...qs.children].entries()) {
      const text = blk.querySelector('.qm-qt').value.trim();
      if (!text) return fail(`Question ${i + 1}: please type the question.`);
      const rows = [...blk.querySelectorAll('.qm-opt')].map((r, j) => ({t: r.querySelector('.qm-o').value.trim(), on: r.querySelector('input[type=radio]').checked, j})).filter(r => r.t);
      if (rows.length < 2) return fail(`Question ${i + 1}: please write at least two options.`);
      const k = rows.findIndex(r => r.on);
      if (k < 0) return fail(`Question ${i + 1}: select the correct answer.`);
      questions.push({q: text, o: rows.map(r => r.t), a: k, e: blk.querySelector('.qm-e').value.trim()});
    }
    const l = load();
    if (z) { const t = l.find(x => x.id === z.id); if (t) { t.title = title; t.questions = questions; } else l.push({id: z.id, title, questions}); }
    else l.push({id: uid(), title, questions});
    if (!store(l)) return fail('Could not save. Your browser may be blocking storage.');
    location.hash = '#/make';
  };
}

/* ---------- play ---------- */
function play(app, z) {
  let i = 0, score = 0;
  const draw = () => {
    if (i >= z.questions.length) {
      app.innerHTML = `<div class="qm"><h1>${esc(z.title)}</h1><h2>Final score</h2><div class="qm-big">${score} / ${z.questions.length}</div>
        <button class="qm-btn" id="qm-retry">Retry</button><a class="qm-btn alt" href="#/make" style="text-decoration:none;display:inline-block">My quizzes</a></div>`;
      app.querySelector('#qm-retry').onclick = () => { i = 0; score = 0; draw(); };
      return;
    }
    const q = z.questions[i];
    app.innerHTML = `<div class="qm"><p>${esc(z.title)} · Question ${i + 1} of ${z.questions.length}</p><div class="qm-bar"><i style="width:${i / z.questions.length * 100}%"></i></div>
      <h2>${esc(q.q)}</h2>${q.o.map((t, j) => `<button class="qm-choice" data-j="${j}">${esc(t)}</button>`).join('')}<div id="qm-fb" style="margin-top:1rem"></div></div>`;
    app.querySelectorAll('.qm-choice').forEach(btn => btn.onclick = () => {
      const ok = +btn.dataset.j === q.a; if (ok) score++;
      app.querySelectorAll('.qm-choice').forEach(x => { x.disabled = true; if (+x.dataset.j === q.a) x.classList.add('ok'); });
      if (!ok) btn.classList.add('bad');
      app.querySelector('#qm-fb').innerHTML = `<b>${ok ? 'Correct!' : 'Not quite.'}</b> ${esc(q.e || '')}<br><button class="qm-btn" id="qm-next" style="margin-top:.6rem">${i + 1 === z.questions.length ? 'See score' : 'Next'}</button>`;
      app.querySelector('#qm-next').onclick = () => { i++; draw(); };
    });
  };
  draw();
}
