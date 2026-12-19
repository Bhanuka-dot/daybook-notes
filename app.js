/* Daybook Notes · v1
   A few fixed notes that each work the way Bhanuka works:
   Team briefing keeps the last 5 ticked, New tasks sends 10 ticked to Completed works,
   Purchasing runs month by month. Data stays on this phone (localStorage) + backup file. */
(function () {
'use strict';
const VERSION = 'v1';
const KEY = 'dn.data.v1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/* ---------- dates (UTC+5 phone time, 24 h, DD Mon YYYY) ---------- */
const pad = n => String(n).padStart(2, '0');
const MOS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const WDS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ymd(new Date());
const ymOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1);
const ymName = ym => { const p = ym.split('-').map(Number); return MOS[p[1] - 1] + ' ' + p[0]; };
const ymNext = ym => { let p = ym.split('-').map(Number), y = p[0], m = p[1] + 1; if (m > 12) { m = 1; y++; } return y + '-' + pad(m); };
const dayLong = s => { const p = s.split('-').map(Number), d = new Date(p[0], p[1] - 1, p[2]); return WDS[d.getDay()].slice(0, 3) + ' ' + p[2] + ' ' + MOS[p[1] - 1].slice(0, 3) + ' ' + p[0]; };
const dayShort = s => { const p = s.split('-').map(Number); return p[2] + ' ' + MOS[p[1] - 1].slice(0, 3); };
function when(ts) {
  if (!ts) return '';
  const d = new Date(ts), t = today(), s = ymd(d);
  if (s === t) return pad(d.getHours()) + ':' + pad(d.getMinutes());
  const n = Math.round((new Date(t) - new Date(s)) / 864e5);
  if (n === 1) return 'Yesterday';
  if (n < 7) return WDS[d.getDay()];
  return d.getDate() + ' ' + MOS[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear();
}

/* ---------- icons ---------- */
const I = {
  dots: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8.5"/><path d="M8 12.5l2.7 2.7L16 9.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bul: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="5" cy="7" r="1.3" fill="currentColor"/><circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="5" cy="17" r="1.3" fill="currentColor"/><path d="M10 7h10M10 12h10M10 17h10"/></svg>',
  text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7.5 7.5L12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  move: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  sweep: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l4 4L19 6"/><path d="M5 20h14"/></svg>',
  save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/></svg>',
  open: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V9M7.5 13.5L12 9l4.5 4.5M5 5h14"/></svg>',
  bin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M6 7l1 13h10l1-13M9 7V4h6v3M9.5 13.5l2.5-2.5 2.5 2.5"/></svg>'
};

/* ---------- data ---------- */
/* note: {id, space:'work'|'personal', title, kind, rule, items[], months[], ord, ts, up, del}
   kind: check · list · free · sites (OXA/OSL headings) · month (Purchasing) · log (Completed works)
   rule: keep5 (Team briefing) · tolog10 (New tasks) */
function seed() {
  const t = Date.now(), d = { notes: {}, tomb: {}, set: { space: 'work', lastBackup: 0 } };
  let o = 0;
  const add = (space, title, kind, rule, extra) => { const id = uid() + o; d.notes[id] = Object.assign({ id, space, title, kind, rule: rule || '', items: [], ord: o++, ts: t, up: t }, extra || {}); };
  add('work', 'Team briefing', 'check', 'keep5');
  add('work', 'New tasks', 'check', 'tolog10');
  add('work', 'Completed works', 'log');
  add('work', 'OXA & OSL', 'sites');
  add('work', 'Purchasing list', 'month', '', { months: [{ ym: ymOf(new Date()), items: [] }] });
  add('work', 'Meeting note', 'list');
  add('work', 'My reminder', 'free');
  add('personal', 'Shopping list', 'check');
  add('personal', 'To do list', 'check');
  return d;
}
function load() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!d || !d.notes) d = seed();
  d.tomb = d.tomb || {};
  d.set = Object.assign({ space: 'work', lastBackup: 0 }, d.set || {});
  const cut = Date.now() - 30 * 864e5;
  Object.values(d.notes).forEach(n => {
    if (n.del && n.del < cut) { d.tomb[n.id] = n.del; delete d.notes[n.id]; return; }
    n.items = n.items || [];
    if (n.kind === 'month' && !(n.months && n.months.length)) n.months = [{ ym: ymOf(new Date()), items: [] }];
  });
  return d;
}
let D = load();
let saveT = null;
function flush() { clearTimeout(saveT); saveT = null; try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { toast('Phone storage is full. Save a backup now.'); } }
function save() { clearTimeout(saveT); saveT = setTimeout(flush, 200); }
window.addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
const touch = n => { n.up = Date.now(); save(); };
const snap = () => JSON.stringify(D);
const restoreSnap = s => { D = JSON.parse(s); flush(); render(); };
const notesIn = sp => Object.values(D.notes).filter(n => n.space === sp && !n.del).sort((a, b) => a.ord - b.ord);
const cur = n => n.kind === 'month' ? n.months[0].items : n.items;
function findItem(n, id) { const a = cur(n); const i = a.findIndex(x => x.id === id); return i < 0 ? null : { arr: a, i, it: a[i] }; }
function logNote(space) {
  let n = notesIn(space).find(x => x.kind === 'log');
  if (!n) { const t = Date.now(); n = { id: uid(), space, title: 'Completed works', kind: 'log', rule: '', items: [], ord: t, ts: t, up: t }; D.notes[n.id] = n; }
  return n;
}
const itemKind = (n, it) => n.kind === 'free' ? (it.k || 'text') : (n.kind === 'check' || n.kind === 'month') ? 'check' : 'bullet';
function noteText(n) {
  const all = n.kind === 'month' ? n.months.flatMap(m => m.items) : n.items;
  return (n.title + '\n' + all.map(i => i.x).join('\n')).toLowerCase();
}
/* drop empty lines when leaving a note */
function tidy(n) {
  if (!n) return;
  const before = JSON.stringify(cur(n));
  const keep = cur(n).filter(i => (i.x || '').trim());
  if (n.kind === 'month') n.months[0].items = keep; else n.items = keep;
  if (JSON.stringify(keep) !== before) save();
}

/* ---------- rules ---------- */
function tick(n, id) {
  const f = findItem(n, id); if (!f) return;
  const before = snap(), it = f.it;
  it.done = !it.done; it.at = it.done ? Date.now() : 0;
  if (n.rule === 'keep5') {
    const t = n.items.filter(i => i.done).sort((a, b) => b.at - a.at);
    if (t.length > 5) { const drop = new Set(t.slice(5).map(i => i.id)); n.items = n.items.filter(i => !drop.has(i.id)); }
  }
  if (n.rule === 'tolog10' && it.done) {
    const t = n.items.filter(i => i.done && (i.x || '').trim());
    if (t.length >= 10) {
      const log = logNote(n.space);
      t.sort((a, b) => a.at - b.at).forEach(i => log.items.push({ id: uid(), x: i.x, d: ymd(new Date(i.at)) }));
      const ids = new Set(t.map(i => i.id));
      n.items = n.items.filter(i => !ids.has(i.id));
      touch(log);
      toast('10 done tasks moved to Completed works', 'Undo', () => restoreSnap(before));
    }
  }
  touch(n);
  renderBody(n);
}
function closeMonth(n) {
  tidy(n);
  const before = snap(), m = n.months[0];
  const carry = m.items.filter(i => !i.done).map(i => ({ id: uid(), x: i.x, done: false }));
  n.months.unshift({ ym: ymNext(m.ym), items: carry });
  touch(n); closeSheet(); renderBody(n); scrollTo(0, 0);
  toast(ymName(m.ym) + ' closed · ' + carry.length + ' carried over', 'Undo', () => restoreSnap(before));
}

/* ---------- toast + sheet ---------- */
let toastT = null;
function toast(msg, label, fn) {
  const t = $('#toast');
  t.innerHTML = '<span>' + esc(msg) + '</span>' + (label ? '<button type="button">' + esc(label) + '</button>' : '');
  if (label) t.querySelector('button').onclick = () => { t.classList.remove('on'); fn(); };
  t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), label ? 5000 : 2600);
}
function openSheet(html, focusSel) {
  const s = $('#sheet'); s.innerHTML = '<div class="grab"></div>' + html;
  $('#scrim').classList.add('on'); s.classList.add('on'); s.scrollTop = 0;
  if (focusSel) setTimeout(() => { const f = $(focusSel, s); if (f) f.focus(); }, 80);
}
function closeSheet() { $('#scrim').classList.remove('on'); $('#sheet').classList.remove('on'); }
$('#scrim').addEventListener('click', closeSheet);

/* ---------- routing ---------- */
const route = () => { const p = (location.hash.slice(1) || '/').split('/').filter(Boolean); return { v: p[0] || 'home', id: decodeURIComponent(p[1] || '') }; };
const go = h => { if (location.hash !== h) location.hash = h; else render(); };
let openId = null, Q = '', lastFocus = null;
function render() {
  const r = route(), want = r.v === 'n' ? r.id : null;
  if (openId && openId !== want) { tidy(D.notes[openId]); openId = null; }
  const n = want && D.notes[want];
  if (n && !n.del) { openId = n.id; renderNote(n); } else renderHome();
}
window.addEventListener('hashchange', () => { if (/^#add=/.test(location.hash)) return handleAdd(); closeSheet(); render(); scrollTo(0, 0); });

/* ---------- home ---------- */
function preview(n) {
  const L = [], line = (cls, ic, x) => L.push('<div class="pl ' + cls + '">' + ic + '<span>' + esc(x) + '</span></div>');
  const tick = d => '<i class="' + (d ? 'on' : '') + '"></i>', dot = '<i class="d"></i>';
  if (n.kind === 'check') {
    n.items.filter(i => !i.done).concat(n.items.filter(i => i.done).sort((a, b) => b.at - a.at)).slice(0, 8).forEach(i => line(i.done ? 'dn' : '', tick(i.done), i.x));
  } else if (n.kind === 'month') {
    L.push('<div class="pl h"><span>' + esc(ymName(n.months[0].ym)) + '</span></div>');
    n.months[0].items.slice(0, 7).forEach(i => line(i.done ? 'dn' : '', tick(i.done), i.x));
  } else if (n.kind === 'sites') {
    ['OXA', 'OSL'].forEach(s => { L.push('<div class="pl h"><span>' + s + '</span></div>'); n.items.filter(i => i.sec === s).slice(0, 3).forEach(i => line('', dot, i.x)); });
  } else if (n.kind === 'log') {
    const by = {}; n.items.forEach(i => { (by[i.d] = by[i.d] || []).push(i); });
    Object.keys(by).sort().reverse().slice(0, 2).forEach(d => { L.push('<div class="pl h"><span>' + dayShort(d) + '</span></div>'); by[d].slice(0, 3).forEach(i => line('', dot, i.x)); });
  } else {
    n.items.slice(0, 8).forEach(i => { const k = itemKind(n, i); line(k === 'check' && i.done ? 'dn' : '', k === 'check' ? tick(i.done) : k === 'bullet' ? dot : '', i.x); });
  }
  return L.join('');
}
function foot(n) {
  if (n.kind === 'check') { const o = n.items.filter(i => !i.done && i.x).length; return o ? o + ' open' : 'All done'; }
  if (n.kind === 'month') { const a = n.months[0].items.filter(i => i.x), d = a.filter(i => i.done).length; return d + ' of ' + a.length + ' bought'; }
  if (n.kind === 'log') { const d = n.items.map(i => i.d).sort().pop(); return d ? 'Last · ' + dayShort(d) : 'Empty'; }
  const c = n.items.filter(i => i.x).length; return c ? c + ' point' + (c === 1 ? '' : 's') + ' · ' + when(n.up) : 'Empty';
}
function renderHome() {
  const sp = D.set.space, all = notesIn(sp), q = Q.trim().toLowerCase();
  const list = q ? all.filter(n => noteText(n).includes(q)) : all;
  const d = new Date(), fri = d.getDay() === 5, since = D.set.lastBackup ? Math.floor((Date.now() - D.set.lastBackup) / 864e5) : null;
  const nudge = (fri && (since == null || since >= 5)) || (since == null && Object.values(D.notes).some(n => cur(n).length)) || since >= 10;
  $('#app').innerHTML =
    '<header class="top"><div class="sp"></div><button class="circ" data-act="homemenu" aria-label="More">' + I.dots + '</button></header>' +
    '<h1 class="big">My Notes</h1><p class="sub">' + WDS[d.getDay()].slice(0, 3) + ' ' + d.getDate() + ' ' + MOS[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear() + '</p>' +
    '<div class="seg" role="tablist"><button role="tab" class="' + (sp === 'work' ? 'on' : '') + '" data-act="space" data-v="work">Work</button><button role="tab" class="' + (sp === 'personal' ? 'on' : '') + '" data-act="space" data-v="personal">Personal</button></div>' +
    (nudge && !q ? '<div class="hint"><span class="sp"><b>' + (fri ? 'Friday backup' : 'Backup') + '</b> · ' + (since == null ? 'never saved' : 'last ' + since + ' days ago') + '</span><button class="pill" data-act="backup">Save</button></div>' : '') +
    (list.length || !q ? '<div class="gal">' + list.map(n =>
      '<div class="cw" data-lp="note" data-id="' + n.id + '"><button class="card" data-go="#/n/' + n.id + '"><b class="ct">' + esc(n.title || 'Untitled') + '</b><div class="pv">' + preview(n) + '</div></button><div class="cap">' + esc(foot(n)) + '</div></div>').join('') +
      (q ? '' : '<div class="cw"><button class="card new" data-act="newnote"><span>' + I.plus + 'New note</span></button></div>') + '</div>'
      : '<p class="empty">Nothing found for “' + esc(Q) + '”</p>');
  if (!$('#bar .bbar')) {
    $('#bar').innerHTML = '<div class="bbar"><label class="search">' + I.search + '<input id="q" type="search" placeholder="Search" autocomplete="off" enterkeyhint="search"><button class="x" data-act="clearq" aria-label="Clear" hidden>' + I.x + '</button></label><button class="circ add" data-act="quick" aria-label="Quick add">' + I.plus + '</button></div>';
    $('#q').addEventListener('input', e => { Q = e.target.value; $('#bar .x').hidden = !Q; renderHome(); });
  }
  if ($('#q').value !== Q) $('#q').value = Q;
}

/* ---------- note page ---------- */
function row(n, it, ro) {
  const k = itemKind(n, it), ph = n.kind === 'check' || n.kind === 'month' ? 'Item' : 'Write here';
  const lead = k === 'check' ? '<button class="tick' + (it.done ? ' on' : '') + '" data-act="tick" aria-label="' + (it.done ? 'Untick' : 'Tick') + '"' + (ro ? ' disabled' : '') + '></button>' : k === 'bullet' ? '<span class="dot"></span>' : '';
  return '<div class="it ' + k + (it.done && k === 'check' ? ' done' : '') + '" data-id="' + it.id + '">' + lead + '<textarea rows="1" data-f="x" placeholder="' + ph + '" enterkeyhint="next"' + (ro ? ' readonly' : '') + '>' + esc(it.x) + '</textarea></div>';
}
const addRow = (label, sec) => '<button class="addr" data-act="additem"' + (sec ? ' data-sec="' + sec + '"' : '') + '>' + I.plus + esc(label || 'Add item') + '</button>';
function bodyHtml(n) {
  let h = '';
  if (n.kind === 'check') {
    const open = n.items.filter(i => !i.done), done = n.items.filter(i => i.done).sort((a, b) => b.at - a.at);
    h += '<div class="pn">' + open.map(i => row(n, i)).join('') + addRow() + '</div>';
    if (done.length) {
      const r = n.rule === 'keep5' ? 'Last 5 kept' : n.rule === 'tolog10' ? done.length + ' of 10 · then to Completed works' : '';
      h += '<div class="lbl"><span>Ticked</span><span>' + r + '</span></div><div class="pn">' + done.map(i => row(n, i)).join('') + '</div>';
    }
    if (n.rule === 'keep5') h += '<p class="note">Ticked points move down. Only the last 5 ticked stay; older ones are removed.</p>';
    if (n.rule === 'tolog10') h += '<p class="note">Ticked tasks wait here. When 10 are ticked they move to Completed works, by the date you ticked them.</p>';
  } else if (n.kind === 'month') {
    const m = n.months[0], a = m.items.filter(i => i.x), dn = a.filter(i => i.done).length;
    h += '<div class="lbl"><b>' + esc(ymName(m.ym)) + '</b><span>' + dn + ' of ' + a.length + ' bought</span></div>';
    h += '<div class="pn">' + m.items.map(i => row(n, i)).join('') + addRow() + '</div>';
    h += '<button class="wide" data-act="monthdone">' + I.arrow + 'Done · start ' + esc(MOS[+ymNext(m.ym).slice(5) - 1]) + '</button>';
    h += '<p class="note">Not-ticked items move to next month. This month stays below as a record.</p>';
    if (n.months.length > 1) {
      h += '<div class="lbl"><span>Past months</span></div>' + n.months.slice(1).map(p => {
        const pa = p.items.filter(i => i.x), pd = pa.filter(i => i.done).length;
        return '<details class="pm"><summary>' + I.chev + esc(ymName(p.ym)) + '<span>' + pd + ' of ' + pa.length + ' bought</span></summary>' +
          pa.map(i => '<div class="it check' + (i.done ? ' done' : '') + '"><span class="tick' + (i.done ? ' on' : '') + '"></span><span style="flex:1;' + (i.done ? 'color:var(--t3)' : '') + '">' + esc(i.x) + '</span></div>').join('') + '</details>';
      }).join('');
    }
  } else if (n.kind === 'sites') {
    ['OXA', 'OSL'].forEach(s => { h += '<div class="lbl"><b>' + s + '</b></div><div class="pn">' + n.items.filter(i => i.sec === s).map(i => row(n, i)).join('') + addRow('Add point', s) + '</div>'; });
  } else if (n.kind === 'log') {
    const by = {}; n.items.forEach(i => { (by[i.d] = by[i.d] || []).push(i); });
    const days = Object.keys(by).sort().reverse();
    h += days.length ? days.map(d => '<div class="lbl"><b>' + dayLong(d) + '</b><span>' + by[d].length + '</span></div><div class="pn">' + by[d].map(i => row(n, i)).join('') + '</div>').join('')
      : '<p class="empty">Done tasks arrive here from New tasks, 10 at a time, grouped by date.</p>';
  } else {
    h += '<div class="pn">' + n.items.map(i => row(n, i)).join('') + addRow(n.kind === 'list' ? 'Add point' : 'Add line') + '</div>';
    if (n.kind === 'free') h += '<p class="note">Use the bar above the keyboard to switch a line between tick, point and text.</p>';
  }
  return h;
}
function renderNote(n) {
  $('#app').innerHTML =
    '<header class="top"><button class="back" data-act="back">' + I.back + '<span>My Notes</span></button><div class="sp"></div><button class="circ" data-act="notemenu" aria-label="More">' + I.dots + '</button></header>' +
    '<textarea id="ttl" class="ttl" rows="1" data-f="title" placeholder="Title" enterkeyhint="next">' + esc(n.title) + '</textarea>' +
    '<p class="when">' + (n.space === 'work' ? 'Work' : 'Personal') + ' · edited ' + esc(when(n.up)) + '</p>' +
    '<div id="body">' + bodyHtml(n) + '</div>';
  $('#bar').innerHTML = '<div class="tb">' + (n.kind === 'free' ? '<button data-tb="check" aria-label="Tick item">' + I.check + '</button><button data-tb="bullet" aria-label="Point">' + I.bul + '</button><button data-tb="text" aria-label="Text">' + I.text + '</button>' : '') + '<button class="done" data-tb="done">Done</button></div>';
  fitAll();
}
function renderBody(n) { const b = $('#body'); if (!b) return; b.innerHTML = bodyHtml(n); fitAll(); }
function fit(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }
function fitAll() { $$('#app textarea').forEach(fit); requestAnimationFrame(() => $$('#app textarea').forEach(fit)); }
function focusItem(id, pos) {
  const t = $('#body [data-id="' + id + '"] textarea'); if (!t) return;
  t.focus(); const p = pos == null ? t.value.length : pos; try { t.setSelectionRange(p, p); } catch (e) {}
  const r = t.getBoundingClientRect(); if (r.bottom > innerHeight - 120 || r.top < 80) t.scrollIntoView({ block: 'center' });
}
function newItem(n, after, sec) {
  const a = cur(n), it = { id: uid(), x: '' };
  if (n.kind === 'sites') it.sec = sec || (after && after.sec) || 'OXA';
  if (n.kind === 'free') it.k = after && after.k ? after.k : 'text';
  if (n.kind === 'log') it.d = after && after.d ? after.d : today();
  if (n.kind === 'check' || n.kind === 'month' || (n.kind === 'free' && it.k === 'check')) it.done = false;
  if (after && !(after.done && n.kind === 'check')) a.splice(a.indexOf(after) + 1, 0, it); else a.push(it);
  return it;
}

/* typing */
document.addEventListener('input', e => {
  const t = e.target; if (t.tagName !== 'TEXTAREA' || !t.closest('#app')) return;
  const n = D.notes[openId]; if (!n) return;
  if (t.id === 'ttl') n.title = t.value.replace(/\n/g, ' ');
  else { const w = t.closest('[data-id]'), f = w && findItem(n, w.dataset.id); if (f) f.it.x = t.value; }
  fit(t); touch(n);
});
document.addEventListener('keydown', e => {
  const t = e.target; if (t.tagName !== 'TEXTAREA' || !t.closest('#app')) return;
  const n = D.notes[openId]; if (!n) return;
  if (t.id === 'ttl') {
    if (e.key === 'Enter') { e.preventDefault(); const first = $('#body textarea:not([readonly])'); if (first) first.focus(); else { const it = newItem(n, null); touch(n); renderBody(n); focusItem(it.id, 0); } }
    return;
  }
  const w = t.closest('[data-id]'), f = w && findItem(n, w.dataset.id); if (!f) return;
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    const s = t.selectionStart, en = t.selectionEnd, v = f.it.x || '';
    f.it.x = v.slice(0, s);
    const it = newItem(n, f.it); it.x = v.slice(en);
    touch(n); renderBody(n); focusItem(it.id, 0);
  } else if (e.key === 'Backspace' && t.selectionStart === 0 && t.selectionEnd === 0 && !(f.it.x || '')) {
    e.preventDefault();
    const all = $$('#body textarea:not([readonly])'), idx = all.indexOf(t), prev = all[idx - 1];
    f.arr.splice(f.i, 1); touch(n);
    const pid = prev && prev.closest('[data-id]') && prev.closest('[data-id]').dataset.id;
    renderBody(n); if (pid) focusItem(pid);
  }
});
/* keyboard bar shows only while typing */
let kbT = null;
document.addEventListener('focusin', e => {
  if (e.target.matches && e.target.matches('#app textarea')) { clearTimeout(kbT); document.body.classList.add('kb'); const w = e.target.closest('[data-id]'); lastFocus = w ? w.dataset.id : null; markTb(); }
});
document.addEventListener('focusout', () => { clearTimeout(kbT); kbT = setTimeout(() => { if (!(document.activeElement && document.activeElement.matches('#app textarea'))) document.body.classList.remove('kb'); }, 180); });
function markTb() {
  const n = D.notes[openId]; if (!n || n.kind !== 'free') return;
  const f = lastFocus && findItem(n, lastFocus), k = f ? (f.it.k || 'text') : '';
  $$('#bar [data-tb]').forEach(b => b.classList.toggle('on', b.dataset.tb === k));
}
function vv() { const v = window.visualViewport; if (!v) return; const off = Math.max(0, Math.round(innerHeight - v.height - v.offsetTop)); document.documentElement.style.setProperty('--kb', off + 'px'); }
if (window.visualViewport) { visualViewport.addEventListener('resize', vv); visualViewport.addEventListener('scroll', vv); }
$('#bar').addEventListener('pointerdown', e => { if (e.target.closest('[data-tb]')) e.preventDefault(); });
$('#bar').addEventListener('click', e => {
  const b = e.target.closest('[data-tb]'); if (!b) return;
  const n = D.notes[openId], op = b.dataset.tb;
  if (op === 'done') { if (document.activeElement) document.activeElement.blur(); return; }
  if (!n) return;
  const f = lastFocus && findItem(n, lastFocus); if (!f) return;
  const t = $('#body [data-id="' + f.it.id + '"] textarea'), pos = t ? t.selectionStart : null;
  f.it.k = (f.it.k || 'text') === op ? 'text' : op;
  if (f.it.k !== 'check') { delete f.it.done; delete f.it.at; } else f.it.done = !!f.it.done;
  touch(n); renderBody(n); focusItem(f.it.id, pos); markTb();
});

/* ---------- quick add ---------- */
function quickSheet(text) {
  const sp = D.set.space, list = notesIn(sp).filter(n => n.kind !== 'log');
  openSheet('<h3>Where do you want to add?</h3><textarea id="qa" class="field" placeholder="One item per line">' + esc(text || '') + '</textarea>' +
    '<p>' + (sp === 'work' ? 'Work' : 'Personal') + ' notes · tap one to add</p><div class="grp">' +
    list.map(n => n.kind === 'sites'
      ? '<div class="act split"><span>' + esc(n.title) + '</span><button data-act="qto" data-id="' + n.id + '" data-sec="OXA">OXA</button><button data-act="qto" data-id="' + n.id + '" data-sec="OSL">OSL</button></div>'
      : '<button class="act" data-act="qto" data-id="' + n.id + '">' + esc(n.title || 'Untitled') + '<small>' + esc(foot(n)) + '</small></button>').join('') + '</div>', '#qa');
}
function addLines(n, lines, sec) {
  const a = cur(n);
  for (let i = a.length - 1; i >= 0 && !(a[i].x || '').trim(); i--) a.splice(i, 1);
  lines.forEach(x => { const it = { id: uid(), x }; if (n.kind === 'sites') it.sec = sec || 'OXA'; if (n.kind === 'free') it.k = 'text'; if (n.kind === 'check' || n.kind === 'month') it.done = false; a.push(it); });
  touch(n);
}
const splitLines = s => String(s || '').split(/\n+/).map(x => x.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean);
/* iPhone Shortcut: …/#add=Check pool pots&to=team   (to = any word of a note title, or oxa / osl) */
function handleAdd() {
  const p = new URLSearchParams(location.hash.slice(1)), lines = splitLines(p.get('add')), to = (p.get('to') || '').trim().toLowerCase();
  history.replaceState(null, '', location.pathname + location.search + '#/');
  render();
  if (!lines.length) return;
  let n = null, sec = '';
  if (to === 'oxa' || to === 'osl') { n = Object.values(D.notes).find(x => !x.del && x.kind === 'sites'); sec = to.toUpperCase(); }
  else if (to) {
    const live = Object.values(D.notes).filter(x => !x.del && x.kind !== 'log');
    n = live.find(x => x.space === D.set.space && x.title.toLowerCase().includes(to)) || live.find(x => x.title.toLowerCase().includes(to));
  }
  if (!n) return quickSheet(lines.join('\n'));
  addLines(n, lines, sec); render();
  toast('Added ' + lines.length + ' to ' + n.title + (sec ? ' · ' + sec : ''), 'Open', () => go('#/n/' + n.id));
}

/* ---------- backup ---------- */
function saveFile(name, blob) {
  try {
    const f = new File([blob], name, { type: blob.type });
    if (navigator.canShare && navigator.canShare({ files: [f] }) && /iPhone|iPad|iPod/.test(navigator.userAgent)) {
      navigator.share({ files: [f] }).catch(err => { if (!err || err.name !== 'AbortError') download(name, blob); }); return;
    }
  } catch (e) {}
  download(name, blob);
}
function download(name, blob) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 4000); }
function pickFile() {
  return new Promise((res, rej) => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.style.display = 'none'; document.body.appendChild(i);
    i.onchange = () => { const f = i.files && i.files[0]; if (!f) { i.remove(); return; } const r = new FileReader(); r.onload = () => { i.remove(); res(String(r.result)); }; r.onerror = () => { i.remove(); rej(r.error); }; r.readAsText(f); };
    i.click();
  });
}
function exportData(scope) {
  const o = { app: 'daybook-notes', v: 1, at: Date.now(), scope, notes: {}, tomb: D.tomb };
  Object.values(D.notes).forEach(n => { if (scope === 'both' || n.space === scope) o.notes[n.id] = n; });
  return o;
}
function backup(scope) {
  flush();
  const o = exportData(scope), name = 'DaybookNotes_' + (scope === 'both' ? 'All' : scope === 'work' ? 'Work' : 'Personal') + '_' + today() + '.json';
  saveFile(name, new Blob([JSON.stringify(o)], { type: 'application/json' }));
  D.set.lastBackup = Date.now(); flush(); closeSheet(); render();
}
function mergeIn(o) {
  if (!o || o.app !== 'daybook-notes' || !o.notes) throw new Error('That file is not a Daybook Notes backup');
  let n = 0;
  Object.entries(o.tomb || {}).forEach(([id, t]) => { const a = D.notes[id]; if (a && (a.up || 0) <= t) delete D.notes[id]; D.tomb[id] = Math.max(D.tomb[id] || 0, t); });
  Object.values(o.notes).forEach(b => {
    if (!b || !b.id || !b.kind) return;
    if (D.tomb[b.id] && D.tomb[b.id] >= (b.up || 0)) return;
    const a = D.notes[b.id];
    if (!a || (b.up || 0) > (a.up || 0)) { D.notes[b.id] = b; n++; }
  });
  flush(); return n;
}
function restore() {
  closeSheet();
  pickFile().then(txt => {
    let o; try { o = JSON.parse(txt); } catch (e) { throw new Error('That file is not a backup'); }
    const n = mergeIn(o); D = load(); render();
    toast(n ? n + ' note' + (n === 1 ? '' : 's') + ' restored' : 'Already up to date');
  }).catch(err => toast(err.message || 'Could not read that file'));
}

/* ---------- menus ---------- */
function homeMenu() {
  const gone = Object.values(D.notes).filter(n => n.del).length, since = D.set.lastBackup ? when(D.set.lastBackup) : 'never';
  openSheet('<h3>Backup and settings</h3><p>Your notes live only on this phone. Save a backup file every Friday (Files or iCloud Drive). Last backup: ' + esc(since) + '.</p>' +
    '<div class="grp"><button class="act" data-act="backup">' + I.save + 'Save backup file</button><button class="act" data-act="restore">' + I.open + 'Restore from file</button>' +
    (gone ? '<button class="act" data-act="trash">' + I.bin + 'Recently deleted<small>' + gone + '</small></button>' : '') + '</div>' +
    '<p>Daybook Notes ' + VERSION + ' · works offline</p>');
}
function backupMenu() {
  openSheet('<h3>Save backup</h3><p>Pick what goes in the file.</p><div class="grp">' +
    '<button class="act" data-act="bk" data-v="both">Work and Personal</button><button class="act" data-act="bk" data-v="work">Work only</button><button class="act" data-act="bk" data-v="personal">Personal only</button></div>');
}
function trashMenu() {
  const list = Object.values(D.notes).filter(n => n.del).sort((a, b) => b.del - a.del);
  if (!list.length) return closeSheet();
  openSheet('<h3>Recently deleted</h3><p>Removed for good after 30 days.</p><div class="grp">' +
    list.map(n => '<button class="act" data-act="undel" data-id="' + n.id + '">' + esc(n.title || 'Untitled') + '<small>Restore</small></button>').join('') + '</div>');
}
function cardMenu(n) {
  const other = n.space === 'work' ? 'Personal' : 'Work';
  openSheet('<h3>' + esc(n.title || 'Untitled') + '</h3><div class="grp">' +
    '<button class="act" data-act="rename" data-id="' + n.id + '">' + I.edit + 'Rename</button>' +
    '<button class="act" data-act="mvspace" data-id="' + n.id + '">' + I.move + 'Move to ' + other + '</button>' +
    '<button class="act" data-act="mvord" data-id="' + n.id + '" data-v="-1">' + I.up + 'Move earlier</button>' +
    '<button class="act" data-act="mvord" data-id="' + n.id + '" data-v="1">' + I.down + 'Move later</button></div>' +
    '<div class="grp"><button class="act danger" data-act="delnote" data-id="' + n.id + '">' + I.trash + 'Delete note</button></div>');
}
function noteMenu(n) {
  const canClear = (n.kind === 'check' || n.kind === 'free') && n.items.some(i => i.done);
  const other = n.space === 'work' ? 'Personal' : 'Work';
  openSheet('<h3>' + esc(n.title || 'Untitled') + '</h3><div class="grp">' +
    '<button class="act" data-act="sharenote" data-id="' + n.id + '">' + I.share + 'Share as text</button>' +
    (canClear ? '<button class="act" data-act="clearticked" data-id="' + n.id + '">' + I.sweep + 'Clear ticked</button>' : '') +
    '<button class="act" data-act="mvspace" data-id="' + n.id + '">' + I.move + 'Move to ' + other + '</button></div>' +
    '<div class="grp"><button class="act danger" data-act="delnote" data-id="' + n.id + '">' + I.trash + 'Delete note</button></div>');
}
function renameSheet(n) {
  openSheet('<h3>Rename</h3><input id="rn" class="field" value="' + esc(n.title) + '" enterkeyhint="done"><button class="btn" data-act="rnok" data-id="' + n.id + '">Save</button>', '#rn');
  $('#rn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ACT.rnok($('#sheet [data-act=rnok]')); } });
}
function newNoteSheet() {
  openSheet('<h3>New note</h3><input id="nn" class="field" placeholder="Name" enterkeyhint="done"><p>What kind?</p><div class="grp">' +
    '<button class="act" data-act="mknote" data-v="check">' + I.check + 'Checklist</button>' +
    '<button class="act" data-act="mknote" data-v="list">' + I.bul + 'List (points)</button>' +
    '<button class="act" data-act="mknote" data-v="free">' + I.text + 'Free note</button></div>', '#nn');
}
function shareText(n) {
  const L = [n.title, ''], it = (i, k) => (k === 'check' ? (i.done ? '☑ ' : '☐ ') : k === 'bullet' ? '• ' : '') + i.x;
  if (n.kind === 'sites') ['OXA', 'OSL'].forEach(s => { L.push(s); n.items.filter(i => i.sec === s && i.x).forEach(i => L.push('• ' + i.x)); L.push(''); });
  else if (n.kind === 'month') { L.push(ymName(n.months[0].ym)); n.months[0].items.filter(i => i.x).forEach(i => L.push(it(i, 'check'))); }
  else if (n.kind === 'log') { const by = {}; n.items.forEach(i => { (by[i.d] = by[i.d] || []).push(i); }); Object.keys(by).sort().reverse().forEach(d => { L.push(dayLong(d)); by[d].forEach(i => L.push('• ' + i.x)); L.push(''); }); }
  else { const a = n.kind === 'check' ? n.items.filter(i => !i.done).concat(n.items.filter(i => i.done)) : n.items; a.filter(i => i.x).forEach(i => L.push(it(i, itemKind(n, i)))); }
  return L.join('\n').trim();
}

/* ---------- taps ---------- */
const ACT = {
  space: el => { D.set.space = el.dataset.v; Q = ''; save(); renderHome(); },
  homemenu: homeMenu,
  backup: backupMenu,
  bk: el => backup(el.dataset.v),
  restore,
  trash: trashMenu,
  undel: el => { const n = D.notes[el.dataset.id]; if (n) { delete n.del; touch(n); } trashMenu(); render(); toast('Restored'); },
  quick: () => quickSheet(''),
  clearq: () => { Q = ''; $('#q').value = ''; $('#bar .x').hidden = true; renderHome(); },
  qto: el => {
    const lines = splitLines($('#qa').value), n = D.notes[el.dataset.id];
    if (!lines.length) { toast('Type something first'); $('#qa').focus(); return; }
    addLines(n, lines, el.dataset.sec); closeSheet(); render();
    toast('Added ' + lines.length + ' to ' + n.title + (el.dataset.sec ? ' · ' + el.dataset.sec : ''), 'Open', () => go('#/n/' + n.id));
  },
  newnote: newNoteSheet,
  mknote: el => {
    const t = Date.now(), title = ($('#nn').value || '').trim() || 'New note', id = uid();
    const ord = Math.max(0, ...notesIn(D.set.space).map(n => n.ord)) + 1;
    D.notes[id] = { id, space: D.set.space, title, kind: el.dataset.v, rule: '', items: [], ord, ts: t, up: t };
    const it = newItem(D.notes[id], null); save(); closeSheet(); go('#/n/' + id); setTimeout(() => focusItem(it.id, 0), 60);
  },
  back: () => go('#/'),
  notemenu: () => { const n = D.notes[openId]; if (n) noteMenu(n); },
  tick: el => { const n = D.notes[openId], w = el.closest('[data-id]'); if (n && w) tick(n, w.dataset.id); },
  additem: el => { const n = D.notes[openId]; if (!n) return; const it = newItem(n, null, el.dataset.sec); touch(n); renderBody(n); focusItem(it.id, 0); },
  monthdone: () => {
    const n = D.notes[openId]; if (!n) return; const m = n.months[0], left = m.items.filter(i => !i.done && (i.x || '').trim()).length, nx = ymName(ymNext(m.ym));
    openSheet('<h3>Close ' + esc(ymName(m.ym)) + '?</h3><p>' + left + ' not-ticked item' + (left === 1 ? '' : 's') + ' move to ' + esc(nx) + '. ' + esc(ymName(m.ym)) + ' stays below as a record.</p><button class="btn" data-act="monthok">Done · start ' + esc(nx) + '</button><button class="btn grey" data-act="cancel">Cancel</button>');
  },
  monthok: () => { const n = D.notes[openId]; if (n) closeMonth(n); },
  cancel: closeSheet,
  sharenote: el => {
    const n = D.notes[el.dataset.id], text = shareText(n); closeSheet();
    if (navigator.share) navigator.share({ title: n.title, text }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast('Copied'), () => toast('Could not copy'));
  },
  clearticked: el => { const n = D.notes[el.dataset.id], before = snap(); n.items = n.items.filter(i => !i.done); touch(n); closeSheet(); render(); toast('Ticked items cleared', 'Undo', () => restoreSnap(before)); },
  rename: el => renameSheet(D.notes[el.dataset.id]),
  rnok: el => { const n = D.notes[el.dataset.id], v = ($('#rn').value || '').trim(); if (v) { n.title = v; touch(n); } closeSheet(); render(); },
  mvspace: el => { const n = D.notes[el.dataset.id], before = snap(); n.space = n.space === 'work' ? 'personal' : 'work'; n.ord = Date.now(); touch(n); closeSheet(); go('#/'); render(); toast('Moved to ' + (n.space === 'work' ? 'Work' : 'Personal'), 'Undo', () => restoreSnap(before)); },
  mvord: el => {
    const n = D.notes[el.dataset.id], list = notesIn(n.space), i = list.indexOf(n), j = i + (+el.dataset.v);
    if (j < 0 || j >= list.length) return closeSheet();
    list.splice(i, 1); list.splice(j, 0, n); list.forEach((x, k) => { if (x.ord !== k) { x.ord = k; x.up = Date.now(); } });
    save(); closeSheet(); renderHome();
  },
  delnote: el => { const n = D.notes[el.dataset.id], before = snap(); n.del = Date.now(); touch(n); closeSheet(); go('#/'); render(); toast('Note deleted', 'Undo', () => restoreSnap(before)); }
};
let lpT = null, lpFired = false, lpX = 0, lpY = 0, lpEl = null;
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('[data-lp]'); if (!el) return;
  lpFired = false; lpX = e.clientX; lpY = e.clientY; lpEl = el; el.classList.add('press');
  lpT = setTimeout(() => { lpFired = true; el.classList.remove('press'); const n = D.notes[el.dataset.id]; if (n) cardMenu(n); }, 480);
});
const lpStop = () => { clearTimeout(lpT); if (lpEl) lpEl.classList.remove('press'); lpEl = null; };
document.addEventListener('pointermove', e => { if (lpEl && (Math.abs(e.clientX - lpX) > 10 || Math.abs(e.clientY - lpY) > 10)) lpStop(); });
document.addEventListener('pointerup', lpStop); document.addEventListener('pointercancel', lpStop);
document.addEventListener('contextmenu', e => { if (e.target.closest('[data-lp]')) e.preventDefault(); });
document.addEventListener('click', e => {
  if (lpFired) { lpFired = false; e.preventDefault(); e.stopPropagation(); return; }
  const el = e.target.closest('[data-act],[data-go]'); if (!el || el.closest('#bar .tb')) return;
  if (el.dataset.go) { e.preventDefault(); go(el.dataset.go); return; }
  const f = ACT[el.dataset.act]; if (f) { e.preventDefault(); f(el, e); }
}, true);

/* ---------- start ---------- */
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').then(reg => {
    reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) toast('New version ready', 'Reload', () => location.reload()); }); });
  }).catch(() => {});
}
if (/^#add=/.test(location.hash)) handleAdd(); else render();
document.addEventListener('touchstart', () => {}, { passive: true });
window.DN = { get data() { return D; }, VERSION };
})();
