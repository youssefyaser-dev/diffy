import { diffLines, diffWords, stats, sideBySide } from './src/diff.js';
import { toUnified } from './src/patch.js';
import { merge3 } from './src/three.js';
import { EXAMPLES } from './examples.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
let view = 'split';
$('ex').innerHTML = EXAMPLES.map((e, i) => `<option value="${i}">${e.name}</option>`).join('');

function words(l, r) {
  const w = diffWords(l, r);
  return { l: w.filter((x) => x.t !== 'add').map((x) => (x.t === 'del' ? `<del>${esc(x.text)}</del>` : esc(x.text))).join(''), r: w.filter((x) => x.t !== 'del').map((x) => (x.t === 'add' ? `<ins>${esc(x.text)}</ins>` : esc(x.text))).join('') };
}
function cell(o, cls, html) { return `<div class="cell ${o ? cls : 'e'}"><span class="n">${o ? (o.a ?? o.b) + 1 : ''}</span><span>${o ? html : ''}</span></div>`; }

function render() {
  const opts = { ignoreCase: $('ic').checked, ignoreSpace: $('is').checked };
  const a = $('a').value, b = $('b').value, ops = diffLines(a, b, opts), s = stats(ops);
  $('kadd').textContent = '+' + s.added; $('kdel').textContent = '-' + s.removed; $('ksame').textContent = s.same + ' unchanged';
  const v = $('view');
  if (view === 'split') {
    v.innerHTML = '<div class="sp">' + sideBySide(ops).map(({ l, r }) => {
      if (l && r && l.t === 'eq') return cell(l, 'e', esc(l.text)) + cell(r, 'e', esc(r.text));
      if (l && r) { const w = words(l.text, r.text); return cell(l, 'd', w.l) + cell(r, 'a', w.r); }
      return (l ? cell(l, 'd', esc(l.text)) : cell(null)) + (r ? cell(r, 'a', esc(r.text)) : cell(null));
    }).join('') + '</div>';
  } else if (view === 'patch') {
    const p = toUnified(a, b);
    v.innerHTML = '<pre>' + (p ? esc(p).split('\n').map((l) => `<div class="${l.startsWith('@@') ? 'ph' : l[0] === '+' && !l.startsWith('+++') ? 'pa' : l[0] === '-' && !l.startsWith('---') ? 'pd' : ''}">${l || ' '}</div>`).join('') : 'No differences.') + '</pre>';
  } else {
    v.innerHTML = '<div class="mg"><div><div class="pane"><h2>Base</h2></div><textarea id="m0" spellcheck="false"></textarea></div><div><div class="pane"><h2>Ours</h2></div><textarea id="m1" spellcheck="false"></textarea></div><div><div class="pane"><h2>Theirs</h2></div><textarea id="m2" spellcheck="false"></textarea></div></div><div id="mres"></div>';
    const base = a, ours = b, theirs = a.replace(/(.*?)(\n*)$/s, (m, x, nl) => x + '  // reviewed' + nl);
    $('m0').value = base; $('m1').value = ours; $('m2').value = theirs;
    const run = () => { const r = merge3($('m0').value, $('m1').value, $('m2').value); $('mres').innerHTML = `<div class="cf">${r.conflicts ? r.conflicts + ' conflict' + (r.conflicts > 1 ? 's' : '') : 'Merged cleanly'}</div><pre>${esc(r.text)}</pre>`; };
    ['m0', 'm1', 'm2'].forEach((i) => $(i).addEventListener('input', run)); run();
  }
}
function load(i) { $('a').value = EXAMPLES[i].a; $('b').value = EXAMPLES[i].b; render(); }
$('ex').onchange = (e) => load(+e.target.value);
['a', 'b', 'ic', 'is'].forEach((i) => $(i).addEventListener('input', render));
document.querySelectorAll('.tab').forEach((t) => (t.onclick = () => { document.querySelectorAll('.tab').forEach((x) => x.classList.remove('on')); t.classList.add('on'); view = t.dataset.v; render(); }));
$('theme').onclick = () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'dark' ? '' : 'dark'; render(); };
load(0); window.__ready = true;
