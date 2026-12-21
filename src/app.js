import { ALL_MODULES, ALL_LESSONS, PRACTICE_QUESTIONS, CF_BANDS, CF_CHECKLIST, FLASHCARDS, MOCK_PROMPTS, FIND_LESSON, FIND_MODULE, FIND_MOCK } from './data/index.js'
import { REAL_WORLD } from './data/realworld.js'
import * as E from './engine.js'
import { bubbleSortFrames, binarySearchFrames, bfsGridFrames, slidingWindowFrames, lcsFrames } from './visualizers.js'

const KEY = 'dsa.arena.state.v1'
const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
let mem = null
const getRaw = () => { try { return localStorage.getItem(KEY) } catch { return mem } }
const setRaw = (v) => { try { localStorage.setItem(KEY, v) } catch { mem = v } }
function load() { const raw = getRaw(); if (!raw) return E.createState(); try { return E.importState(raw) } catch { return E.createState() } }
let state = load(); save()
function save() { setRaw(E.exportState(state)) }
let cleanupFn = null, toastTimer = null

const NAV = [
  { group: 'Train', items: [
    { href: '#/dashboard', label: 'Dashboard', icon: '◈' }, { href: '#/learn', label: 'Curriculum', icon: '📚' },
    { href: '#/visualizers', label: 'Visualizers', icon: '👁️' }, { href: '#/practice', label: 'Practice Arena', icon: '🎯' },
  ] },
  { group: 'Targets', items: [
    { href: '#/companies', label: 'Companies', icon: '🏢' }, { href: '#/codeforces', label: 'Codeforces IM', icon: '📈' },
    { href: '#/cards', label: 'Flashcards', icon: '🃏' }, { href: '#/mock', label: 'Mock Interviews', icon: '⏱️' },
    { href: '#/progress', label: 'Progress', icon: '🏆' },
  ] },
]
const BOTTOM = [{ href: '#/dashboard', label: 'Home', icon: '◈' }, { href: '#/learn', label: 'Learn', icon: '📚' }, { href: '#/practice', label: 'Practice', icon: '🎯' }, { href: '#/codeforces', label: 'CF', icon: '📈' }, { href: '#/progress', label: 'Progress', icon: '🏆' }]
const COMPANIES = {
  Google: { icon: 'G', tag: 'Algorithms + Googleyness', summary: '45-min coding rounds focused on clean reasoning, optimal complexity, edge cases and communication. Expect graphs, trees, DP, strings and follow-up scaling questions.', focus: ['Clarify + examples first', 'Brute force → optimal with invariant', 'Complexity proof', 'Test edge cases aloud', 'Googleyness & leadership stories'], loop: '2–3 coding rounds, 1 system design (L4+), 1 behavioral, hiring committee packet review.' },
  Amazon: { icon: 'A', tag: 'Leadership Principles + coding', summary: 'Every round blends technical depth with Leadership Principles. STAR stories with metrics are mandatory; bar raiser probes ownership, conflict and customer obsession.', focus: ['16 Leadership Principles stories (2 each)', 'Hash maps, heaps, trees, BFS/DFS, DP', 'System design + scalability tradeoffs', 'Data-driven results in STAR format', 'Ownership & bias for action'], loop: 'Online assessment, 2 coding, 1 system design, 1 bar raiser (LP-heavy), 1 hiring manager.' },
  Microsoft: { icon: 'M', tag: 'Practical coding + collaboration', summary: 'Collaborative coding, debugging and design with a growth-mindset behavioral component. Interviewers value clear communication and test-driven reasoning.', focus: ['Linked lists, trees, strings, arrays, heaps', 'Debug existing code / find bugs', 'Design with tradeoffs', 'Growth mindset stories', 'Testing and edge cases'], loop: '3–4 rounds: coding, design, behavioral, sometimes debugging/pairing.' },
  HFT: { icon: '⚡', tag: 'Low latency + probability + C++', summary: 'Algorithmic coding at speed plus low-level systems (ring buffers, order books, concurrency, cache/memory) and probability/EV puzzles under time pressure.', focus: ['Fast bug-free coding (C++/Python)', 'Ring buffer, order book, matching engine', 'Cache locality, atomics, false sharing', 'Probability, EV, Markov chains, puzzles', 'Market microstructure & risk'], loop: 'OA (coding + aptitude/probability), phone screen, onsite: algorithms, systems/C++, probability/market-making, behavioral.' },
  Codeforces: { icon: 'CF', tag: 'Rating ladder to Candidate Master', summary: 'Contest-style problems from 800 to 2400+: greedy, DP, data structures, graph modeling and constructive observations with strict time limits.', focus: ['Read constraints → intended complexity', 'Greedy/DP correctness proofs', 'Segment tree/Fenwick/DSU templates', 'Stress testing with brute force', 'Upsolving Div2 D/E, Div1 C'], loop: 'Virtual contests + tag-focused practice + mandatory upsolving + error retrospectives.' },
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200) }
function award(n, label = '') { E.addXp(state, n); save(); updateChrome(); if (n > 0) toast(`+${n} XP${label ? ' · ' + label : ''}`) }
function updateChrome() {
  const lv = E.levelForXp(state.xp)
  const ov = E.overallProgress(state, ALL_MODULES)
  $('#hudLevel').textContent = `Lv ${lv.index} · ${lv.title}`
  $('#hudXp').textContent = `${state.xp} XP`
  $('#hudStreak').textContent = `${state.streak || 0}d`
  $('#sideRating').textContent = state.cfRating || 1200
  $('#sidePct').textContent = `${ov.percent}%`
  $('#sideBar').style.width = `${ov.percent}%`
  const hash = location.hash || '#/dashboard'
  $$('.side-nav a,.bottom-nav a').forEach((a) => { const h = a.getAttribute('href'); a.classList.toggle('active', hash === h || (h !== '#/dashboard' && hash.startsWith(h + '/'))) })
}
function buildNav() {
  $('#sideNav').innerHTML = NAV.map((g) => `<div class="sep">${g.group}</div>` + g.items.map((i) => `<a href="${i.href}"><span class="ic">${i.icon}</span>${i.label}</a>`).join('')).join('')
  $('#bottomNav').innerHTML = BOTTOM.map((i) => `<a href="${i.href}"><span class="ic">${i.icon}</span>${i.label}</a>`).join('')
}
function applyTheme() { const t = state.settings?.theme || 'dark'; document.documentElement.setAttribute('data-theme', t === 'light' ? 'light' : 'dark') }
function ring(score, size = 34) { const r = (size - 6) / 2, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(100, score)) / 100); return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle class="bg" cx="${size / 2}" cy="${size / 2}" r="${r}"/><circle class="fg" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/></svg>` }
function moduleCard(m) {
  const ma = E.moduleMastery(state, m), mins = m.lessons.reduce((n, l) => n + l.minutes, 0)
  return `<article class="card hover mod-card" data-go="#/module/${m.id}" tabindex="0" role="button">
    <div class="top"><span class="mod-ico">${m.icon}</span>${ring(ma.score)}</div>
    <span class="tag muted">${m.level} · ${m.lessons.length} lessons · ${mins} min</span>
    <h3>${esc(m.title)}</h3><p class="tagline">${esc(m.tagline)}</p>
    <div class="meta-row"><span>${ma.done}/${ma.total} lessons${ma.accuracy ? ` · ${Math.round(ma.accuracy * 100)}% quiz` : ''}</span><span style="color:var(--accent)">${ma.complete ? 'Complete ✓' : 'Open →'}</span></div></article>`
}
function lessonRow(l, idx) { const done = !!state.completedLessons[l.id]; return `<div class="lesson-row ${done ? 'done' : ''}" data-go="#/lesson/${l.id}" tabindex="0" role="button"><span class="lesson-num">${done ? '✓' : idx + 1}</span><span class="lt"><b>${esc(l.title)}</b><span>${esc(l.oneLiner)}</span></span><span class="tag muted">${l.minutes} min</span></div>` }
function notFound(root) { root.innerHTML = `<section class="mast"><div class="kicker">404</div><h1>Not found</h1><p class="dek">That page doesn’t exist.</p><div class="mast-actions"><a class="btn primary" href="#/dashboard">Dashboard</a></div></section>` }

/* Dashboard */
function viewDashboard(root) {
  const lv = E.levelForXp(state.xp), ov = E.overallProgress(state, ALL_MODULES)
  const next = ALL_LESSONS.find((l) => !state.completedLessons[l.id]) || ALL_LESSONS[0]
  const quests = E.dailyQuests(state)
  const acc = state.quiz.total ? Math.round((state.quiz.correct / state.quiz.total) * 100) : 0
  root.innerHTML = `<section class="mast"><div class="kicker">DSA Arena</div><h1><span class="grad">Code sharp. Think fast. Interview ready.</span></h1>
    <p class="dek">From first loops to Codeforces Candidate Master and HFT low-latency rounds: <b>${ALL_MODULES.length} modules</b>, <b>${ALL_LESSONS.length} deep lessons</b>, <b>${PRACTICE_QUESTIONS.length} practice questions</b>, interactive visualizers and company playbooks.</p>
    <div class="mast-actions"><a class="btn primary" href="#/lesson/${next.id}">Continue learning →</a><a class="btn" href="#/practice">Practice arena</a><a class="btn" href="#/codeforces">Codeforces IM path</a></div>
    <dl class="ticker"><div><dt>Level</dt><dd>${lv.index} <span style="font-family:var(--sans);font-size:12px;color:var(--muted)">${lv.title}</span></dd></div><div><dt>CF rating</dt><dd>${state.cfRating || 1200}</dd></div><div><dt>Accuracy</dt><dd>${acc}%</dd></div><div><dt>Streak</dt><dd>${state.streak || 0}d</dd></div></dl></section>
    <div class="grid g2" style="align-items:start"><div>
      <div class="sec-head"><h2>Today's quests</h2><span class="tag">${quests.filter((q) => q.done && !q.claimed).length} to claim</span></div>
      <div class="quests">${quests.map((q) => `<div class="quest ${q.done ? 'done' : ''}"><div class="qtitle">${q.done ? '✅' : '◻'} ${esc(q.label)}</div><button class="btn sm ${q.done && !q.claimed ? 'primary' : ''}" data-claim="${q.id}" ${!q.done || q.claimed ? 'disabled' : ''}>${q.claimed ? 'Claimed' : q.done ? 'Claim +50 XP' : 'In progress'}</button><div class="qmeta"><div class="bar"><i style="width:${Math.round((q.value / q.target) * 100)}%"></i></div><span>${q.value}/${q.target} ${q.unit}</span></div></div>`).join('')}</div>
      <div class="sec-head"><h2>Continue</h2><a href="#/learn">All modules →</a></div>
      <div class="card hover" data-go="#/lesson/${next.id}" role="button" tabindex="0" style="cursor:pointer"><div class="meta-row"><span class="tag">${esc(next.moduleTitle)}</span><span>${next.minutes} min</span></div><h3 style="margin-top:8px">${esc(next.title)}</h3><p>${esc(next.oneLiner)}</p><div class="mast-actions"><span class="btn sm primary">Open lesson →</span></div></div>
    </div><div>
      <div class="sec-head"><h2>Train your weak spots</h2></div>
      <div class="grid" style="gap:12px">
        <a class="card hover" href="#/visualizers"><h3>👁️ Algorithm visualizers</h3><p>Step through sorting, binary search, BFS shortest path, sliding window and LCS DP tables.</p></a>
        <a class="card hover" href="#/companies"><h3>🏢 Company tracks</h3><p>Google, Amazon, Microsoft and HFT: loops, signals and curated practice sessions.</p></a>
        <a class="card hover" href="#/codeforces"><h3>📈 Codeforces Candidate Master</h3><p>800 → 2400+ ladder, weekly routine and live rating simulator.</p></a>
        <a class="card hover" href="#/mock"><h3>⏱️ Timed mock interviews</h3><p>${MOCK_PROMPTS.length} prompts: LRU/LFU, order book, DP, probability, behavioral.</p></a>
      </div></div></div>
    <div class="sec-head"><h2>Curriculum · ${ALL_MODULES.length} modules</h2><a href="#/learn">Open curriculum →</a></div>
    <div class="mod-grid">${ALL_MODULES.map(moduleCard).join('')}</div>`
  $$('[data-claim]', root).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); if (E.claimQuest(state, b.dataset.claim)) { save(); updateChrome(); toast('+50 XP · Quest claimed!'); viewDashboard(root) } }))
}
function viewLearn(root) { root.innerHTML = `<section class="mast"><div class="kicker">Curriculum</div><h1>From Big-O to Codeforces IM.</h1><p class="dek">Core patterns first, then advanced DP, data structures, graph/string algorithms, HFT systems and company-specific playbooks. Every lesson has recognition cues, invariants, code (Python/JS/C++), pitfalls and a quiz.</p></section><div class="mod-grid">${ALL_MODULES.map(moduleCard).join('')}</div>` }
function viewModule(root, id) {
  const m = FIND_MODULE(id); if (!m) return notFound(root)
  const ma = E.moduleMastery(state, m)
  root.innerHTML = `<nav class="meta-row" style="margin-bottom:14px"><a href="#/learn" style="color:var(--accent)">← Curriculum</a><span>${m.level}</span></nav>
    <section class="mast"><div class="kicker">${m.icon} ${esc(m.level)} module</div><h1>${esc(m.title)}</h1><p class="dek">${esc(m.tagline)}</p><div class="meta-row" style="margin-top:14px;max-width:420px"><span>${ma.done}/${ma.total} lessons · ${Math.round(ma.score)}% mastery</span><span>${ma.accuracy ? Math.round(ma.accuracy * 100) + '% quiz accuracy' : 'No quiz attempts yet'}</span></div></section>
    <div class="lesson-list">${m.lessons.map((l, i) => lessonRow(l, i)).join('')}</div>
    <div class="mast-actions"><a class="btn primary" href="#/lesson/${m.lessons.find((l) => !state.completedLessons[l.id])?.id || m.lessons[0].id}">Start module →</a><a class="btn" href="#/practice">Practice questions</a></div>`
}
/* Lesson */
function viewLesson(root, id) {
  const l = FIND_LESSON(id); if (!l) return notFound(root)
  const m = FIND_MODULE(l.moduleId), idx = m.lessons.findIndex((x) => x.id === l.id)
  const prev = m.lessons[idx - 1], next = m.lessons[idx + 1], done = !!state.completedLessons[l.id]
  const langs = ['python', 'js', 'cpp']
  root.innerHTML = `<div class="lesson-layout"><article class="reading">
    <nav class="meta-row" style="margin-bottom:14px"><a href="#/module/${m.id}" style="color:var(--accent)">← ${esc(m.title)}</a><span>Lesson ${idx + 1}/${m.lessons.length} · ${l.minutes} min</span></nav>
    <div class="kicker">${esc(l.moduleTitle)}</div><h1 style="font-size:clamp(1.9rem,3.8vw,2.7rem)">${esc(l.title)}</h1>
    <p class="one">${esc(l.oneLiner)}</p>
    <div class="box-callout recognize"><b>Recognize it</b><p>${esc(l.recognize)}</p></div>
    <div class="box-callout invariant"><b>Invariant / mental model</b><p>${esc(l.invariant)}</p></div>
    ${l.sections.map((s) => `<section><h2>${esc(s.h)}</h2>${s.body.map((p) => `<p>${esc(p)}</p>`).join('')}</section>`).join('')}
    <h2 style="font-size:1.4rem">Code</h2>
    <div class="codebox"><div class="code-head">
      ${langs.map((lg, i) => `<button type="button" data-lang="${lg}" class="${i === 0 ? 'on' : ''}">${lg === 'cpp' ? 'C++' : lg === 'js' ? 'JavaScript' : 'Python'}</button>`).join('')}
      <button type="button" class="copy" data-copy>Copy</button></div>
      ${langs.map((lg, i) => `<pre class="code" data-code="${lg}" ${i ? 'hidden' : ''}><code>${esc(l.code[lg])}</code></pre>`).join('')}
    </div>
    <div class="meta-row" style="justify-content:flex-start;gap:12px;flex-wrap:wrap;margin:10px 0 18px"><span class="complexity">⏱ ${esc(l.complexity)}</span></div>
    <div class="box-callout pitfall"><b>Pitfalls</b><ul style="margin:0;padding-left:1.1em">${l.pitfalls.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
    <div class="box-callout"><b>Variants & follow-ups</b><ul style="margin:0;padding-left:1.1em">${l.variants.map((v) => `<li>${esc(v)}</li>`).join('')}</ul></div>
    ${REAL_WORLD[l.id] ? `<section class="realworld"><h2>🌍 Real-world applications</h2>
      <ul class="rw-list">${REAL_WORLD[l.id].usedIn.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <h3 class="rw-h">Real interview questions on this pattern</h3>
      <div class="qa-list">${REAL_WORLD[l.id].interview.map((qa) => `<div class="qa-card"><div class="qtext">“${esc(qa.q)}”</div><div class="meta-row" style="justify-content:flex-start;margin-bottom:7px"><span class="tag violet">${esc(qa.context)}</span></div><details><summary>How to answer / solve</summary><p>${esc(qa.answer)}</p></details></div>`).join('')}</div>
      ${REAL_WORLD[l.id].cf?.length ? `<h3 class="rw-h">Seen in Codeforces / contest problems</h3><div class="cf-links">${REAL_WORLD[l.id].cf.map((c) => c.url ? `<a class="cf-link" href="${c.url}" target="_blank" rel="noopener"><b>${esc(c.name)} ↗</b><span>${esc(c.why)}</span></a>` : `<div class="cf-link"><b>${esc(c.name)}</b><span>${esc(c.why)}</span></div>`).join('')}</div>` : ''}
    </section>` : ''}
    <div class="quiz-box" data-quiz><h3>✅ Checkpoint quiz</h3>
      ${l.quiz.map((q, qi) => `<div class="quiz-q" data-q="${qi}"><div class="qtext">${qi + 1}. ${esc(q.q)}</div><div class="opts">${q.options.map((o, oi) => `<button class="opt" type="button" data-opt="${oi}">${String.fromCharCode(65 + oi)}. ${esc(o)}</button>`).join('')}</div><div class="explain" hidden></div></div>`).join('')}
    </div>
    <div class="mast-actions" style="margin-bottom:26px"><button class="btn primary" id="completeLesson" ${done ? 'disabled' : ''}>${done ? '✓ Lesson completed' : 'Mark lesson complete (+40 XP)'}</button>${prev ? `<a class="btn" href="#/lesson/${prev.id}">← Previous</a>` : ''}${next ? `<a class="btn" href="#/lesson/${next.id}">Next lesson →</a>` : `<a class="btn" href="#/practice">Practice →</a>`}</div>
  </article>
  <aside class="aside-sticky"><div class="card"><h3 style="font-size:1rem">${m.icon} ${esc(m.title)}</h3><div class="lesson-list" style="border:0;background:transparent">${m.lessons.map((x, i) => `<div class="lesson-row ${state.completedLessons[x.id] ? 'done' : ''}" style="padding:9px 4px;gap:9px" data-go="#/lesson/${x.id}"><span class="lesson-num" style="width:24px;height:24px;font-size:10px">${state.completedLessons[x.id] ? '✓' : i + 1}</span><span class="lt"><b style="font-size:.9rem">${esc(x.title)}</b></span></div>`).join('')}</div></div>
  <div class="card"><h3 style="font-size:1rem">Progress</h3><div class="meta-row"><span>Lessons complete</span><b>${Object.keys(state.completedLessons).length}/${ALL_LESSONS.length}</b></div><div class="bar" style="margin-top:8px"><i style="width:${Math.round((Object.keys(state.completedLessons).length / ALL_LESSONS.length) * 100)}%"></i></div></div>
  <div class="card"><h3 style="font-size:1rem">Next up</h3><p style="font-size:13px;color:var(--muted)">${next ? esc(next.title) : 'Module complete — try practice or a mock.'}</p></div></aside></div>`
  $$('[data-lang]', root).forEach((b) => b.addEventListener('click', () => {
    $$('[data-lang]', root).forEach((x) => x.classList.toggle('on', x === b))
    $$('[data-code]', root).forEach((p) => { p.hidden = p.dataset.code !== b.dataset.lang })
  }))
  $$('[data-copy]', root).forEach((b) => b.addEventListener('click', () => {
    const visible = $$('[data-code]', root).find((p) => !p.hidden)
    if (!visible) return
    navigator.clipboard?.writeText(visible.textContent || '').then(() => { b.textContent = 'Copied ✓'; setTimeout(() => (b.textContent = 'Copy'), 1200) }).catch(() => {})
  }))
  $$('[data-quiz] .quiz-q', root).forEach((qEl) => {
    const qi = Number(qEl.dataset.q), q = l.quiz[qi]
    $$('[data-opt]', qEl).forEach((btn) => btn.addEventListener('click', () => {
      if (qEl.dataset.answered) return
      qEl.dataset.answered = '1'
      const chosen = Number(btn.dataset.opt), ok = chosen === q.answer
      $$('[data-opt]', qEl).forEach((b, i) => { b.disabled = true; if (i === q.answer) b.classList.add('correct'); if (i === chosen && !ok) b.classList.add('wrong') })
      const ex = $('.explain', qEl); ex.hidden = false; ex.textContent = (ok ? 'Correct — ' : 'Not quite — ') + q.explain
      E.recordQuizAnswer(state, { moduleId: l.moduleId, correct: ok }); save(); updateChrome(); toast(ok ? '+12 XP · Correct!' : '+2 XP')
    }))
  })
  $('#completeLesson', root)?.addEventListener('click', () => { const { first } = E.completeLesson(state, l.id); save(); updateChrome(); toast(first ? '+40 XP · Lesson complete!' : 'Already completed'); viewLesson(root, l.id) })
}

/* Visualizers */
let vizTimer = null, viz = null
const VIZ_LIST = [
  { id: 'sort', name: 'Sorting (Bubble)', icon: '📊', desc: 'Watch comparisons and swaps in bubble sort; O(n²).' },
  { id: 'binary', name: 'Binary Search', icon: '🔍', desc: 'Halve the interval each step; O(log n).' },
  { id: 'bfs', name: 'BFS Shortest Path', icon: '🗺️', desc: 'Grid wavefront expansion finds shortest path; O(V+E).' },
  { id: 'window', name: 'Sliding Window Max Sum', icon: '🪟', desc: 'Fixed-size window max sum in O(n).' },
  { id: 'lcs', name: 'LCS DP Table', icon: '🧮', desc: 'Fill dp[i][j] for longest common subsequence; O(nm).' },
]
function initViz(id) {
  if (vizTimer) { clearInterval(vizTimer); vizTimer = null }
  if (id === 'sort') viz = { frames: bubbleSortFrames([38, 12, 74, 5, 61, 23, 49, 31]), i: 0, playing: false }
  else if (id === 'binary') viz = { frames: binarySearchFrames([3, 11, 19, 27, 34, 42, 58, 61, 77, 89], 42), i: 0, playing: false }
  else if (id === 'bfs') {
    const grid = [[0,0,0,0,0],[1,1,0,1,0],[0,0,0,1,0],[0,1,1,1,0],[0,0,0,0,0]]
    const r = bfsGridFrames(grid, [0,0], [4,4]); viz = { ...r, i: 0, playing: false, grid }
  } else if (id === 'window') viz = { ...slidingWindowFrames([2, 1, 5, 1, 3, 2, 8, 1], 3), i: 0, playing: false }
  else if (id === 'lcs') viz = { ...lcsFrames('abcde', 'ace'), i: 0, playing: false }
}
function renderViz(root, activeId) {
  const stage = $('#vizStage', root); if (!stage || !viz) return
  const frame = viz.frames[Math.min(viz.i, viz.frames.length - 1)]
  if (activeId === 'sort') {
    const f = frame, max = Math.max(...f.arr)
    stage.innerHTML = `<div class="viz-array">${f.arr.map((v, i) => `<div class="viz-bar ${f.sorted?.includes(i) ? 'done' : i === f.j && f.swapped === true ? 'swap' : i === f.j || i === f.i ? 'active' : ''}" style="height:${Math.max(8, (v / max) * 170)}px">${v}</div>`).join('')}</div><div class="viz-note">Step ${viz.i + 1}/${viz.frames.length} · comparing indices ${f.i} and ${f.j}${f.swapped === true ? ' → swapped' : f.swapped === false ? ' → in order' : ''}</div>`
  } else if (activeId === 'binary') {
    const f = frame
    stage.innerHTML = `<div class="viz-cells">${f.arr.map((v, i) => `<div class="viz-chip ${i === f.mid ? 'best' : i >= f.lo && i <= f.hi ? 'l' : ''}">${v}</div>`).join('')}</div><div class="viz-note">lo=${f.lo} · hi=${f.hi} · mid=${f.mid} → ${f.found ? `found ${f.arr[f.mid]}!` : f.arr[f.mid] < 42 ? 'target is right' : 'target is left'}</div>`
  } else if (activeId === 'bfs') {
    const f = frame, visited = new Set(f.visited.map((p) => p.join(','))), pathSet = new Set(viz.path.map((p) => p.join(',')))
    const showPath = viz.i >= viz.frames.length - 1
    stage.innerHTML = `<div class="viz-grid-board" style="grid-template-columns:repeat(${viz.grid[0].length},42px)">${f.grid.map((row, r) => row.map((cell, c) => { const k = `${r},${c}`; const cls = cell === 1 ? 'wall' : showPath && pathSet.has(k) ? 'path' : k === f.current.join(',') ? 'current' : visited.has(k) ? 'visited' : ''; return `<div class="viz-cell ${cls}">${cell === 1 ? '#' : visited.has(k) || (showPath && pathSet.has(k)) ? '•' : ''}</div>` }).join('')).join('')}</div><div class="viz-note">BFS queue expansion step ${viz.i + 1}/${viz.frames.length}${showPath ? ` · shortest path length ${viz.path.length - 1} moves` : ''}</div>`
  } else if (activeId === 'window') {
    const f = frame, n = f.arr.length
    stage.innerHTML = `<div class="viz-cells">${f.arr.map((v, i) => `<div class="viz-chip ${i >= f.l && i <= f.r ? 'l' : ''} ${i >= f.bestL && i < f.bestL + 3 ? 'best' : ''}">${v}</div>`).join('')}</div><div class="viz-note">window [${f.l}..${f.r}] sum=${f.sum} · best=${f.best} starting at ${f.bestL}</div>`
  } else if (activeId === 'lcs') {
    const f = frame
    stage.innerHTML = `<div class="viz-grid-board" style="grid-template-columns:repeat(${f.dp[0].length},42px)">${f.dp.map((row, i) => row.map((val, j) => `<div class="viz-cell ${i === f.dp.length - 1 && j === f.dp[0].length - 1 ? (f.match ? 'match' : 'current') : i === f.dp.length - 1 ? 'l' : j === f.dp[0].length - 1 ? 'r' : ''}">${val}</div>`).join('')).join('')}</div><div class="viz-note">step ${viz.i + 1}/${viz.frames.length} · dp[${f.i}][${f.j}] = ${f.value}${f.match ? ' (characters match)' : ''} · LCS = “${viz.lcs}”</div>`
  }
  const label = $('#vizStatus', root); if (label) label.textContent = `Step ${Math.min(viz.i + 1, viz.frames.length)} / ${viz.frames.length}`
}
function viewVisualizers(root, activeId = 'sort') {
  if (cleanupFn) { cleanupFn(); cleanupFn = null }
  if (!viz || viz.id !== activeId) { initViz(activeId); viz.id = activeId }
  root.innerHTML = `<section class="mast"><div class="kicker">Interactive labs</div><h1>See the invariant move.</h1><p class="dek">Step through classic algorithms frame by frame. Change the input, run it slower or faster, and connect each highlighted state to the invariant you wrote in the lesson.</p></section>
    <div class="viz-grid">${VIZ_LIST.map((v) => `<div class="card hover viz-card ${v.id === activeId ? 'on' : ''}" data-viz="${v.id}" role="button" tabindex="0"><span class="mod-ico">${v.icon}</span><span><b>${v.name}</b><br><small style="color:var(--muted)">${v.desc}</small></span></div>`).join('')}</div>
    <div class="viz-stage"><div class="meta-row" style="margin-bottom:12px"><span class="tag">${VIZ_LIST.find((v) => v.id === activeId).name}</span><span id="vizStatus"></span></div><div id="vizStage"></div>
      <div class="viz-controls"><button class="btn sm" id="vizStep">Step →</button><button class="btn sm primary" id="vizPlay">▶ Play</button><button class="btn sm" id="vizReset">↺ Reset</button><button class="btn sm" id="vizDone">Mark lab done (+25 XP)</button></div></div>`
  renderViz(root, activeId)
  $$('[data-viz]', root).forEach((el) => el.addEventListener('click', () => { location.hash = `#/visualizers/${el.dataset.viz}` }))
  const step = () => { if (viz.i < viz.frames.length - 1) viz.i++; renderViz(root, activeId) }
  $('#vizStep', root).addEventListener('click', step)
  $('#vizReset', root).addEventListener('click', () => { initViz(activeId); viz.id = activeId; renderViz(root, activeId) })
  $('#vizPlay', root).addEventListener('click', (e) => {
    if (vizTimer) { clearInterval(vizTimer); vizTimer = null; e.target.textContent = '▶ Play'; return }
    e.target.textContent = '⏸ Pause'
    vizTimer = setInterval(() => { if (viz.i >= viz.frames.length - 1) { clearInterval(vizTimer); vizTimer = null; return } step() }, 420)
  })
  $('#vizDone', root).addEventListener('click', () => { const { first } = E.completeVisualizer(state, activeId); save(); updateChrome(); toast(first ? '+25 XP · Visualizer lab complete!' : 'Lab already completed') })
  cleanupFn = () => { if (vizTimer) { clearInterval(vizTimer); vizTimer = null } }
}

/* Practice */
let practice = null, practiceCompany = 'all'
function startPracticeSession(filter) {
  practice = { index: 0, correct: 0, answered: false, combo: 0, bestCombo: 0, questions: filter }
  viewPractice($('#view'))
}
function viewPractice(root, company) {
  if (company) practiceCompany = company
  if (!practice) {
    const companies = ['all', ...Object.keys(COMPANIES)]
    root.innerHTML = `<section class="mast"><div class="kicker">Practice arena</div><h1>${PRACTICE_QUESTIONS.length} questions. Instant explanations. Combo XP.</h1><p class="dek">Filter by module, company tag or difficulty. Questions cover output prediction, complexity, invariants, pitfalls and company/HFT concepts from the curriculum.</p></section>
      <div class="card" style="max-width:720px">
        <div class="filters">
          <select class="select" id="fModule"><option value="all">All modules (${PRACTICE_QUESTIONS.length})</option>${ALL_MODULES.map((m) => `<option value="${m.id}">${esc(m.title)}</option>`).join('')}</select>
          <select class="select" id="fCompany">${companies.map((c) => `<option value="${c}" ${c === practiceCompany ? 'selected' : ''}>${c === 'all' ? 'All companies' : c}</option>`).join('')}</select>
          <select class="select" id="fDiff"><option value="all">Any difficulty</option><option>Easy</option><option>Medium</option><option>Hard</option><option>Lesson</option></select>
          <select class="select" id="fCount"><option value="10">10 questions</option><option value="20">20 questions</option><option value="999">All matching</option></select>
        </div>
        <p id="poolCount" style="font-size:13px;color:var(--muted)"></p>
        <button class="btn primary" id="startPractice">Start session →</button>
      </div>`
    const getPool = () => {
      const mod = $('#fModule', root).value, comp = $('#fCompany', root).value, diff = $('#fDiff', root).value
      return PRACTICE_QUESTIONS.filter((q) => (mod === 'all' || q.moduleId === mod) && (comp === 'all' || (q.company || []).includes(comp)) && (diff === 'all' || q.difficulty === diff))
    }
    const refresh = () => { $('#poolCount', root).textContent = `${getPool().length} matching questions` }
    ;['#fModule', '#fCompany', '#fDiff'].forEach((s) => $(s, root).addEventListener('change', refresh))
    refresh()
    $('#startPractice', root).addEventListener('click', () => {
      practiceCompany = $('#fCompany', root).value
      const pool = getPool().slice()
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]] }
      const n = Math.min(Number($('#fCount', root).value), pool.length)
      if (!n) { toast('No questions match those filters'); return }
      startPracticeSession(pool.slice(0, n))
    })
    return
  }
  const p = practice
  if (p.index >= p.questions.length) {
    const pct = Math.round((p.correct / p.questions.length) * 100)
    root.innerHTML = `<section class="mast"><div class="kicker">Session complete</div><h1>${pct >= 80 ? 'Sharp.' : pct >= 50 ? 'Solid foundation.' : 'Keep drilling.'}</h1><p class="dek">You answered <b>${p.correct}/${p.questions.length}</b> correctly (${pct}%) · best combo ×${p.bestCombo}.</p></section>
      <div class="card" style="max-width:520px"><div class="grid g2"><div class="card"><div class="big-num">${pct}%</div><p>Accuracy</p></div><div class="card"><div class="big-num">×${p.bestCombo}</div><p>Best combo</p></div></div><div class="mast-actions"><button class="btn primary" id="againPractice">New session</button><a class="btn" href="#/learn">Review lessons</a></div></div>`
    $('#againPractice', root).addEventListener('click', () => { practice = null; viewPractice(root) })
    return
  }
  const q = p.questions[p.index]
  root.innerHTML = `<div class="pq-card"><div class="pq-progress"><span>Question ${p.index + 1} / ${p.questions.length}</span><span>${p.correct} correct · combo ×${Math.max(1, p.combo)}</span></div><div class="pq-bar"><i style="width:${Math.round((p.index / p.questions.length) * 100)}%"></i></div>
    <div class="card"><div class="meta-row" style="margin-bottom:10px"><span class="tag">${esc(q.moduleTitle || q.moduleId)}</span><span>${esc(q.difficulty || '')} ${(q.company || []).length ? '· ' + q.company.join(', ') : ''}</span></div>
      <h2 style="font-size:1.32rem">${esc(q.q)}</h2>
      <div class="opts" id="practiceOpts">${q.options.map((o, i) => `<button class="opt" type="button" data-opt="${i}">${String.fromCharCode(65 + i)}. ${esc(o)}</button>`).join('')}</div>
      <div class="explain" id="practiceExplain" hidden></div><div class="mast-actions" id="practiceNextWrap" hidden><button class="btn primary" id="practiceNext">Next →</button></div></div></div>`
  $$('#practiceOpts .opt', root).forEach((btn) => btn.addEventListener('click', () => {
    if (p.answered) return
    p.answered = true
    const chosen = Number(btn.dataset.opt), ok = chosen === q.answer
    if (ok) { p.correct++; p.combo++; p.bestCombo = Math.max(p.bestCombo, p.combo) } else p.combo = 0
    $$('#practiceOpts .opt', root).forEach((b, i) => { b.disabled = true; if (i === q.answer) b.classList.add('correct'); if (i === chosen && !ok) b.classList.add('wrong') })
    E.recordQuizAnswer(state, { moduleId: q.moduleId, correct: ok }); save(); updateChrome()
    const ex = $('#practiceExplain', root); ex.hidden = false; ex.innerHTML = `<b>${ok ? 'Correct' : 'Not quite'}.</b> ${esc(q.explain)}`
    $('#practiceNextWrap', root).hidden = false
    toast(ok ? `+12 XP · Combo ×${p.combo}` : '+2 XP')
  }))
  $('#practiceNext', root)?.addEventListener('click', () => { p.index++; p.answered = false; viewPractice(root) })
  const quit = document.createElement('button'); quit.className = 'btn sm ghost'; quit.textContent = 'End session'; quit.style.marginTop = '12px'
  quit.addEventListener('click', () => { practice = null; viewPractice(root) }); $('.pq-card', root).appendChild(quit)
}

/* Companies */
function viewCompanies(root) {
  root.innerHTML = `<section class="mast"><div class="kicker">Company playbooks</div><h1>Know the loop. Train the signals.</h1><p class="dek">Each track maps the interview process to concrete question types, focus areas and a one-click practice session from the question bank.</p></section>
    <div class="company-grid">${Object.entries(COMPANIES).map(([name, c]) => `<article class="card hover company-card"><div class="meta-row"><span class="logo">${c.icon}</span><span class="tag">${esc(c.tag)}</span></div><h3>${esc(name)}</h3><p>${esc(c.summary)}</p><div class="chips">${c.focus.slice(0, 4).map((f) => `<span class="tag muted">${esc(f)}</span>`).join('')}</div><div class="mast-actions" style="margin-top:6px"><a class="btn sm primary" href="#/company/${name}">Open track →</a></div></article>`).join('')}</div>`
}
function viewCompany(root, name) {
  const c = COMPANIES[name]; if (!c) return notFound(root)
  const qs = PRACTICE_QUESTIONS.filter((q) => (q.company || []).includes(name))
  root.innerHTML = `<nav class="meta-row" style="margin-bottom:14px"><a href="#/companies" style="color:var(--accent)">← Companies</a><span>${esc(c.tag)}</span></nav>
    <section class="mast"><div class="kicker">${c.icon} Company track</div><h1>${esc(name)} interview playbook</h1><p class="dek">${esc(c.summary)}</p></section>
    <div class="grid g2" style="align-items:start"><div>
      <div class="card"><h3>What they evaluate</h3><ul>${c.focus.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>
      <div class="card" style="margin-top:14px"><h3>Loop structure</h3><p style="color:var(--ink-2)">${esc(c.loop)}</p></div>
      <div class="card" style="margin-top:14px"><h3>Curated questions (${qs.length})</h3>${qs.length ? `<div class="lesson-list" style="margin-top:8px">${qs.slice(0, 12).map((q) => `<div class="lesson-row" style="cursor:default"><span class="lesson-num">?</span><span class="lt"><b style="font-size:.92rem">${esc(q.q)}</b><span>${esc(q.moduleTitle || q.moduleId)} · ${esc(q.difficulty || '')}</span></span></div>`).join('')}</div>` : '<p style="color:var(--muted)">No company-tagged questions yet — use the general practice arena.</p>'}
      <div class="mast-actions"><button class="btn primary" id="practiceCompanyBtn">Practice ${esc(name)} questions (${qs.length})</button><a class="btn" href="#/mock">Timed mock →</a></div></div>
    </div><aside class="aside-sticky"><div class="card"><h3 style="font-size:1rem">Suggested 7-day sprint</h3><ul style="padding-left:1.1em;font-size:13.5px;color:var(--ink-2)"><li>Days 1–2: core module lessons + visualizers for weak patterns</li><li>Days 3–4: 20 company-tagged questions, log every miss</li><li>Day 5: timed mock interview + rubric self-score</li><li>Day 6: re-implement missed patterns from scratch</li><li>Day 7: 1 virtual contest / mixed mock + STAR stories</li></ul></div></aside></div>`
  $('#practiceCompanyBtn', root).addEventListener('click', () => {
    const pool = PRACTICE_QUESTIONS.filter((q) => (q.company || []).includes(name))
    if (!pool.length) { toast('No tagged questions yet'); return }
    const shuffled = pool.slice().sort(() => Math.random() - 0.5)
    practiceCompany = name
    practice = { index: 0, correct: 0, answered: false, combo: 0, bestCombo: 0, questions: shuffled.slice(0, Math.min(20, shuffled.length)) }
    location.hash = '#/practice'
  })
}

/* Codeforces */
function viewCodeforces(root) {
  const doneCount = Object.keys(state.cfProgress || {}).length
  root.innerHTML = `<section class="mast"><div class="kicker">Codeforces path</div><h1>From Newbie to Candidate Master.</h1><p class="dek">Eight rating bands from 800 to 2400+, each with the dominant bottleneck, focus topics, a concrete plan and a weekly routine. Track bands and simulate rating changes.</p></section>
    <div class="grid g2" style="align-items:start"><div>
      <div class="card" style="padding:0;overflow:hidden">${CF_BANDS.map((b) => { const done = !!state.cfProgress?.[b.id]; return `<div class="cf-band"><div><div class="cf-rating">${esc(b.rating)}</div><span class="tag ${b.color}">${esc(b.title)}</span></div><div><h3>${esc(b.focus)}</h3><p>${esc(b.target)}</p><div class="cf-topics">${b.topics.map((t) => `<span class="tag muted">${esc(t)}</span>`).join('')}</div><ul class="cf-plan">${b.plan.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div><button class="btn sm ${done ? '' : 'primary'}" data-cf="${b.id}" ${done ? 'disabled' : ''}>${done ? '✓ Done' : 'Mark done'}</button></div>` }).join('')}</div>
      <div class="sec-head"><h2>Weekly routine</h2><span class="tag">${doneCount}/${CF_BANDS.length} bands done</span></div>
      <div class="checklist">${CF_CHECKLIST.map((c) => `<label><input type="checkbox" data-routine="${c.id}" ${state.cfProgress?.[c.id] ? 'checked' : ''} ${state.cfProgress?.[c.id] ? 'disabled' : ''}><span>${esc(c.label)}</span></label>`).join('')}</div>
    </div><aside class="aside-sticky">
      <div class="card"><h3 style="font-size:1rem">Rating simulator</h3><p style="font-size:12.5px;color:var(--muted)">Elo-style estimate: expected score = 1/(1+10^((field−you)/400)).</p>
        <div class="meta-row" style="margin-bottom:8px"><span>Current rating</span><b style="color:var(--accent);font-size:15px">${state.cfRating || 1200}</b></div>
        <div class="filters" style="flex-direction:column;align-items:stretch"><input class="select" id="simRank" type="number" min="1" placeholder="Your rank (e.g. 450)"><input class="select" id="simPart" type="number" min="2" placeholder="Participants (e.g. 12000)" value="12000"><input class="select" id="simField" type="number" min="0" placeholder="Field avg rating (default = yours)"></div>
        <button class="btn primary" id="simBtn">Simulate contest →</button>
        <div id="simResult" style="margin-top:12px"></div>
      </div>
      ${(state.cfHistory || []).length ? `<div class="card"><h3 style="font-size:1rem">Rating history</h3><div class="rating-history">${(() => { const h = state.cfHistory.slice(-12); const min = Math.min(...h.map((x) => x.rating)) - 50, max = Math.max(...h.map((x) => x.rating)) + 50; return h.map((x) => `<div class="rb" style="height:${Math.max(8, ((x.rating - min) / Math.max(1, max - min)) * 80)}px" title="${x.date}: ${x.rating} (${x.delta >= 0 ? '+' : ''}${x.delta})"></div>`).join('') })()}</div><p style="font-size:11.5px;color:var(--muted);margin-top:8px">Last ${Math.min(12, state.cfHistory.length)} simulated contests</p></div>` : ''}
      <div class="card"><h3 style="font-size:1rem">Contest checklist</h3><ul style="padding-left:1.1em;font-size:13px;color:var(--ink-2);margin:0"><li>Read A–C quickly; solve easiest first</li><li>Aim A+B &lt; 25 min with zero WA</li><li>Stress-test with brute force</li><li>Re-read constraints before submit</li><li>Upsolve missed problems after</li></ul></div>
    </aside></div>`
  $$('[data-cf]', root).forEach((b) => b.addEventListener('click', () => { const { first } = E.completeCfItem(state, b.dataset.cf); save(); updateChrome(); toast(first ? '+20 XP · Band marked done!' : 'Already done'); viewCodeforces(root) }))
  $$('[data-routine]', root).forEach((c) => c.addEventListener('change', () => { if (c.checked) { const { first } = E.completeCfItem(state, c.dataset.routine); save(); updateChrome(); toast(first ? '+20 XP · Routine item done!' : 'Saved'); viewCodeforces(root) } }))
  $('#simBtn', root).addEventListener('click', () => {
    const rank = Number($('#simRank', root).value), participants = Number($('#simPart', root).value) || 12000, field = Number($('#simField', root).value) || undefined
    if (!rank || rank < 1) { toast('Enter your contest rank'); return }
    const before = state.cfRating
    const r = E.simulateContest(state, { rank, participants, fieldRating: field }); save(); updateChrome()
    $('#simResult', root).innerHTML = `<div class="box-callout" style="margin:0"><b>Result</b><p>${before} → <b style="color:var(--accent)">${r.newRating}</b> (${r.delta >= 0 ? '+' : ''}${r.delta})<br>Actual score ${r.actual.toFixed(3)} · expected ${r.expectedScore.toFixed(3)} · performance ≈ ${r.performance}</p></div>`
    toast(`Rating ${r.delta >= 0 ? '+' : ''}${r.delta} · +30 XP`)
    viewCodeforces(root)
  })
}

/* Flashcards */
let cardSession = null
function viewCards(root) {
  if (!cardSession) cardSession = { queue: E.dueCards(state, FLASHCARDS).sort(() => Math.random() - 0.5), index: 0, flipped: false, reviewed: 0 }
  const s = cardSession
  if (!s.queue.length || s.index >= s.queue.length) {
    const due = E.dueCards(state, FLASHCARDS).length
    root.innerHTML = `<section class="mast"><div class="kicker">Spaced repetition</div><h1>Flashcards</h1><p class="dek">${s.reviewed ? `Reviewed ${s.reviewed} cards this session.` : 'No cards due right now.'} SM-2 style scheduling spreads reviews over days.</p></section><div class="card" style="max-width:560px"><p><b>${due}</b> due now · <b>${FLASHCARDS.length - due}</b> scheduled later.</p><div class="mast-actions"><button class="btn primary" id="cardRestart">Review due cards</button><button class="btn" id="cardAll">Practice all ${FLASHCARDS.length}</button></div></div>`
    $('#cardRestart', root).addEventListener('click', () => { cardSession = null; viewCards(root) })
    $('#cardAll', root).addEventListener('click', () => { cardSession = { queue: [...FLASHCARDS].sort(() => Math.random() - 0.5), index: 0, flipped: false, reviewed: 0 }; viewCards(root) })
    return
  }
  const c = s.queue[s.index]
  root.innerHTML = `<div class="flash-wrap"><div class="pq-progress"><span>Card ${s.index + 1} / ${s.queue.length}</span><span>${s.reviewed} reviewed</span></div>
    <div class="flashcard" id="flashcard" tabindex="0" role="button" aria-label="Flashcard — click to flip"><span class="side-label">${s.flipped ? 'Answer' : 'Question'}</span>${s.flipped ? `<div class="back">${esc(c.back)}</div>` : `<div class="front">${esc(c.front)}</div>`}<span class="tiny">${s.flipped ? 'Grade recall below' : 'Click or press Space to reveal'}</span></div>
    <div class="flash-actions" ${s.flipped ? '' : 'hidden'}>${[['0', 'Again', 'danger'], ['1', 'Hard', ''], ['2', 'Good', 'primary'], ['3', 'Easy', '']].map(([g, l, cls]) => `<button class="btn sm ${cls}" data-grade="${g}">${l}</button>`).join('')}</div></div>`
  $('#flashcard', root).addEventListener('click', () => { s.flipped = !s.flipped; viewCards(root) })
  $$('[data-grade]', root).forEach((b) => b.addEventListener('click', () => { E.reviewCard(state, c.id, Number(b.dataset.grade)); save(); updateChrome(); s.reviewed++; s.index++; s.flipped = false; toast('+6 XP · Scheduled'); viewCards(root) }))
}

/* Mock */
let mock = null
function viewMock(root, id) {
  if (cleanupFn) { cleanupFn(); cleanupFn = null }
  if (id && (!mock || mock.id !== id)) mock = { id, remaining: (FIND_MOCK(id)?.minutes || 30) * 60, paused: false, notes: '', checked: [], timer: null }
  if (!mock) {
    root.innerHTML = `<section class="mast"><div class="kicker">Mock interviews</div><h1>Practice under the clock.</h1><p class="dek">Pick a prompt, set the timer, write your solution/notes, then self-score with the rubric. Covers coding, HFT order books, probability, DP, behavioral and Codeforces walkthroughs.</p></section><div class="grid g2">${MOCK_PROMPTS.map((m) => `<article class="card hover" data-go="#/mock/${m.id}" role="button" tabindex="0" style="cursor:pointer"><div class="meta-row"><span class="tag amber">${esc(m.difficulty)}</span><span>${m.minutes} min</span></div><h3 style="margin-top:8px">${esc(m.title)}</h3><p>${esc(m.prompt.slice(0, 130))}…</p><div class="chips" style="margin-top:10px">${(m.company || []).map((c) => `<span class="tag">${esc(c)}</span>`).join('')}${m.tags.map((t) => `<span class="tag muted">${esc(t)}</span>`).join('')}</div></article>`).join('')}</div>`
    return
  }
  const p = FIND_MOCK(mock.id); if (!p) { mock = null; return viewMock(root) }
  const m = mock
  root.innerHTML = `<div class="reading" style="max-width:900px"><nav class="meta-row" style="margin-bottom:12px"><a href="#/mock" style="color:var(--accent)">← All prompts</a><span>${esc(p.difficulty)} · ${p.minutes} min</span></nav><div class="chips" style="margin-bottom:10px">${(p.company || []).map((c) => `<span class="tag">${esc(c)}</span>`).join('')}${p.tags.map((t) => `<span class="tag muted">${esc(t)}</span>`).join('')}</div><h1 style="font-size:clamp(1.8rem,3.6vw,2.6rem)">${esc(p.title)}</h1>
    <div class="card" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin:14px 0"><div class="timer-ring"><span class="mock-timer" id="mockTimer">${fmtTime(m.remaining)}</span><span class="tag muted">remaining</span></div><div class="mast-actions" style="margin:0"><button class="btn sm" id="mockPause">Pause</button><button class="btn sm primary" id="mockFinish">Finish & self-score</button></div></div>
    <div class="box-callout"><b>Prompt</b><p>${esc(p.prompt)}</p></div>
    <h2 style="font-size:1.25rem">Your notes / solution sketch</h2><textarea class="notes" id="mockNotes" placeholder="Clarifying questions, brute force, invariant, complexity, code sketch, edge cases, follow-ups…">${esc(m.notes || '')}</textarea>
    <h2 style="font-size:1.25rem;margin-top:20px">Rubric — check what you covered</h2><div class="checklist">${p.rubric.map((r, i) => `<label><input type="checkbox" data-rubric="${i}" ${m.checked?.includes(i) ? 'checked' : ''}><span>${esc(r)}</span></label>`).join('')}</div>
    <div class="mast-actions"><button class="btn primary" id="mockSave">Save notes</button><span class="tag" id="mockScoreTag">Covered ${m.checked?.length || 0}/${p.rubric.length}</span></div></div>`
  const saveMock = () => { m.notes = $('#mockNotes', root).value; m.checked = $$('[data-rubric]', root).filter((x) => x.checked).map((x) => Number(x.dataset.rubric)); $('#mockScoreTag', root).textContent = `Covered ${m.checked.length}/${p.rubric.length}` }
  $('#mockSave', root).addEventListener('click', () => { saveMock(); toast('Mock progress saved') })
  $$('[data-rubric]', root).forEach((c) => c.addEventListener('change', saveMock))
  $('#mockNotes', root).addEventListener('input', () => { m.notes = $('#mockNotes', root).value })
  $('#mockPause', root).addEventListener('click', () => { m.paused = !m.paused; $('#mockPause', root).textContent = m.paused ? 'Resume' : 'Pause' })
  const finish = () => {
    saveMock(); if (m.timer) clearInterval(m.timer)
    const score = m.checked.length
    E.completeMock(state, p.id, score); save(); updateChrome()
    root.innerHTML = `<div class="reading" style="max-width:760px"><div class="kicker">Mock complete</div><h1>Self-score: ${score}/${p.rubric.length}</h1><p class="dek">${score === p.rubric.length ? 'Every rubric item covered — strong signal.' : score >= p.rubric.length - 1 ? 'Nearly complete. Review the missed item and retry under time pressure.' : 'Re-read the related lessons and retry — focus on the missed rubric items.'}</p><div class="card"><h3>Missed rubric items</h3><ul>${p.rubric.filter((_, i) => !m.checked.includes(i)).map((r) => `<li>${esc(r)}</li>`).join('') || '<li>Nothing missed — practice speed next.</li>'}</ul></div><div class="mast-actions"><button class="btn primary" id="mockAgain">Retake prompt</button><a class="btn" href="#/mock">Other prompts</a><a class="btn" href="#/companies">Company tracks</a></div></div>`
    $('#mockAgain', root).addEventListener('click', () => { mock = { id: p.id, remaining: p.minutes * 60, paused: false, notes: '', checked: [], timer: null }; viewMock(root) })
  }
  $('#mockFinish', root).addEventListener('click', finish)
  m.timer = setInterval(() => { if (m.paused) return; m.remaining = Math.max(0, m.remaining - 1); const el = $('#mockTimer', root); if (el) el.textContent = fmtTime(m.remaining); if (m.remaining === 0) finish() }, 1000)
  cleanupFn = () => { if (m.timer) clearInterval(m.timer) }
}
function fmtTime(s) { const m = Math.floor(s / 60), r = s % 60; return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` }

/* Progress */
function viewProgress(root) {
  const lv = E.levelForXp(state.xp), acc = state.quiz.total ? Math.round((state.quiz.correct / state.quiz.total) * 100) : 0
  const badges = [['first-step', 'First Step', 'Complete 1 lesson'], ['five-lessons', 'Pattern Seeker', 'Complete 5 lessons'], ['ten-lessons', 'Grinder', 'Complete 10 lessons'], ['twenty-lessons', 'Algorithmist', 'Complete 20 lessons'], ['quiz-ace', 'Quiz Ace', '80%+ on 20+ answers'], ['streak-3', 'Consistent', '3-day streak'], ['streak-7', 'Relentless', '7-day streak'], ['visualizer', 'Visual Learner', 'Run a visualizer lab'], ['mock-ready', 'Interview Ready', 'Complete a timed mock'], ['cf-1300', 'Specialist', 'CF 1300 in simulator'], ['cf-1600', 'Expert', 'CF 1600 in simulator'], ['cf-1900', 'CM Track', 'CF 1900 in simulator']]
  const today = new Date(), cells = []
  for (let i = 83; i >= 0; i--) { const d = new Date(today.getTime() - i * 86400000), k = E.dayKey(d), xp = state.activity?.[k] || 0, l = xp === 0 ? 0 : xp < 40 ? 1 : xp < 100 ? 2 : xp < 200 ? 3 : 4; cells.push(`<i class="l${l}" title="${k}: ${xp} XP"></i>`) }
  root.innerHTML = `<section class="mast"><div class="kicker">Progress</div><h1>Your arena record.</h1><p class="dek">Level ${lv.index} · ${lv.title} — ${lv.xpIntoLevel}/${lv.levelSpan} XP to next level. ${Object.keys(state.completedLessons).length} of ${ALL_LESSONS.length} lessons complete.</p></section>
    <div class="grid g4"><div class="card"><div class="big-num">${state.xp}</div><p>Total XP</p></div><div class="card"><div class="big-num">${acc}%</div><p>Accuracy · ${state.quiz.total} answers</p></div><div class="card"><div class="big-num">${state.cfRating || 1200}</div><p>CF rating (simulator)</p></div><div class="card"><div class="big-num">${state.streak || 0}d</div><p>Streak · best ${state.bestStreak || 0}d</p></div></div>
    <div class="sec-head"><h2>Activity · last 12 weeks</h2><span class="tag muted">${Object.values(state.activity || {}).reduce((a, b) => a + b, 0)} XP earned</span></div><div class="card"><div class="heat">${cells.join('')}</div></div>
    <div class="sec-head"><h2>Module mastery</h2><a href="#/learn">Open curriculum →</a></div><div class="card">${ALL_MODULES.map((m) => { const ma = E.moduleMastery(state, m); return `<div style="margin-bottom:13px"><div class="meta-row"><span><b>${m.icon} ${esc(m.title)}</b></span><span>${ma.done}/${ma.total} · ${Math.round(ma.score)}%</span></div><div class="bar" style="margin-top:5px"><i style="width:${ma.score}%"></i></div></div>` }).join('')}</div>
    <div class="sec-head"><h2>Achievements</h2><span class="tag">${state.badges.length}/${badges.length} earned</span></div><div class="badge-grid">${badges.map(([id, name, desc]) => `<div class="badge ${state.badges.includes(id) ? 'on' : ''}"><span class="bdot"></span><span><b>${esc(name)}</b><small>${esc(desc)}</small></span></div>`).join('')}</div>
    <div class="sec-head"><h2>Your data</h2></div><div class="card"><p>Progress lives in this browser only. Export/import a JSON backup.</p><div class="mast-actions"><button class="btn" id="exportBtn">⬇ Export progress</button><label class="btn" style="cursor:pointer">⬆ Import<input type="file" id="importFile" accept="application/json" hidden></label><button class="btn danger" id="resetBtn">Reset all progress</button></div></div>`
  $('#exportBtn', root).addEventListener('click', () => { const blob = new Blob([E.exportState(state)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'dsa-arena-progress.json'; a.click(); URL.revokeObjectURL(a.href) })
  $('#importFile', root).addEventListener('change', (e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { state = E.importState(String(r.result)); save(); applyTheme(); updateChrome(); toast('Progress imported'); viewProgress(root) } catch { toast('Invalid file') } }; r.readAsText(f) })
  $('#resetBtn', root).addEventListener('click', () => { if (confirm('Reset all DSA Arena progress?')) { state = E.createState(); save(); applyTheme(); updateChrome(); toast('Progress reset'); viewProgress(root) } })
}

/* Router */
function route() {
  if (cleanupFn) { cleanupFn(); cleanupFn = null }
  if (!location.hash.startsWith('#/practice')) practice = null
  if (!location.hash.startsWith('#/cards')) cardSession = null
  if (!location.hash.startsWith('#/mock')) mock = null
  if (!location.hash.startsWith('#/visualizers')) viz = null
  $('#sidebar').classList.remove('open')
  const root = $('#view')
  const [page, arg] = location.hash.replace(/^#\/?/, '').split('/')
  const map = { dashboard: ['Dashboard', viewDashboard], learn: ['Curriculum', viewLearn], module: ['Module', viewModule], lesson: ['Lesson', viewLesson], visualizers: ['Visualizers', viewVisualizers], practice: ['Practice Arena', viewPractice], companies: ['Companies', viewCompanies], company: ['Company Track', viewCompany], codeforces: ['Codeforces IM', viewCodeforces], cards: ['Flashcards', viewCards], mock: ['Mock Interviews', viewMock], progress: ['Progress', viewProgress] }
  const entry = map[page || 'dashboard'] || ['Not found', notFound]
  $('#crumb').textContent = entry[0]
  window.scrollTo(0, 0)
  if (page === 'visualizers') viewVisualizers(root, arg || 'sort'); else if (arg && ['module', 'lesson', 'company', 'mock'].includes(page)) entry[1](root, arg); else entry[1](root)
  updateChrome()
}

/* Search palette */
const searchIndex = [
  ...ALL_LESSONS.map((l) => ({ kind: 'Lesson', title: l.title, sub: l.moduleTitle, href: `#/lesson/${l.id}`, hay: `${l.title} ${l.oneLiner} ${l.moduleTitle} ${l.recognize} ${(REAL_WORLD[l.id]?.usedIn || []).join(' ')} ${(REAL_WORLD[l.id]?.interview || []).map((x) => x.q).join(' ')} ${(REAL_WORLD[l.id]?.cf || []).map((x) => x.name).join(' ')}` })),
  ...ALL_MODULES.map((m) => ({ kind: 'Module', title: m.title, sub: m.tagline, href: `#/module/${m.id}`, hay: `${m.title} ${m.tagline}` })),
  ...Object.keys(COMPANIES).map((c) => ({ kind: 'Company', title: c, sub: COMPANIES[c].tag, href: `#/company/${c}`, hay: `${c} ${COMPANIES[c].summary} ${COMPANIES[c].focus.join(' ')}` })),
  ...CF_BANDS.map((b) => ({ kind: 'CF Band', title: `${b.rating} · ${b.title}`, sub: b.focus, href: '#/codeforces', hay: `${b.rating} ${b.title} ${b.focus} ${b.topics.join(' ')}` })),
  ...FLASHCARDS.map((c) => ({ kind: 'Card', title: c.front, sub: c.back.slice(0, 80), href: '#/cards', hay: `${c.front} ${c.back}` })),
  { kind: 'Lab', title: 'Algorithm visualizers', sub: 'Sorting, binary search, BFS, sliding window, LCS', href: '#/visualizers', hay: 'visualizer sorting binary search bfs sliding window lcs dp' },
]
const palette = $('#palette'), pInput = $('#paletteInput'), pResults = $('#paletteResults'); let pCursor = 0, pMatches = []
function openPalette() { palette.showModal(); pInput.value = ''; pInput.focus(); renderPalette('') }
function renderPalette(q) {
  const query = q.trim().toLowerCase(); pMatches = query ? searchIndex.filter((r) => r.hay.toLowerCase().includes(query)).slice(0, 10) : searchIndex.slice(0, 8)
  pCursor = Math.min(pCursor, Math.max(0, pMatches.length - 1))
  pResults.innerHTML = pMatches.map((r, i) => `<div class="palette-item ${i === pCursor ? 'sel' : ''}" data-href="${r.href}"><span class="pkind">${r.kind}</span><span><b>${esc(r.title)}</b><br><small style="color:var(--muted)">${esc(r.sub)}</small></span></div>`).join('') || '<p class="empty">No matches</p>'
  $$('.palette-item', pResults).forEach((el) => el.addEventListener('click', () => { palette.close(); location.hash = el.dataset.href }))
}
$('#openSearch').addEventListener('click', openPalette)
$('#paletteClose').addEventListener('click', () => palette.close())
pInput.addEventListener('input', () => { pCursor = 0; renderPalette(pInput.value) })
pInput.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); pCursor = (pCursor + 1) % Math.max(1, pMatches.length); renderPalette(pInput.value) } if (e.key === 'ArrowUp') { e.preventDefault(); pCursor = (pCursor - 1 + pMatches.length) % Math.max(1, pMatches.length); renderPalette(pInput.value) } if (e.key === 'Enter' && pMatches[pCursor]) { palette.close(); location.hash = pMatches[pCursor].href } })
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement?.tagName || '')) { e.preventDefault(); openPalette() }
  if (e.key === 'Escape' && palette.open) palette.close()
  if (e.key === ' ' || e.key === 'Enter') { const el = document.activeElement; if (el && (el.id === 'flashcard' || el.classList?.contains('mod-card'))) { e.preventDefault(); el.click() } }
})
document.addEventListener('click', (e) => { const go = e.target.closest?.('[data-go]'); if (go) { location.hash = go.dataset.go; return } const a = e.target.closest?.('a[href^="#/"]'); if (a) location.hash = a.getAttribute('href') })
$('#menuBtn').addEventListener('click', () => $('#sidebar').classList.toggle('open'))
$('#themeBtn').addEventListener('click', () => { state.settings = state.settings || {}; state.settings.theme = (state.settings.theme || 'dark') === 'dark' ? 'light' : 'dark'; save(); applyTheme(); toast(state.settings.theme === 'dark' ? 'Dark theme' : 'Light theme') })
window.addEventListener('hashchange', route)
buildNav(); applyTheme(); updateChrome(); if (!location.hash) location.hash = '#/dashboard'; route()
