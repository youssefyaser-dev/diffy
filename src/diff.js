import { diffSeq } from './myers.js';

const lines = (s) => (s === '' ? [] : s.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n'));
const norm = (l, o) => { let r = l; if (o.ignoreCase) r = r.toLowerCase(); if (o.ignoreSpace) r = r.replace(/\s+/g, ' ').trim(); return r; };

export function diffLines(a, b, opts = {}) {
  const A = lines(a), B = lines(b);
  const ops = diffSeq(A, B, (x, y) => norm(x, opts) === norm(y, opts));
  return ops.map((o) => o.t === 'eq' ? { t: 'eq', a: o.a, b: o.b, text: A[o.a] } : o.t === 'del' ? { t: 'del', a: o.a, text: A[o.a] } : { t: 'add', b: o.b, text: B[o.b] });
}

// Word level diff inside a changed line pair
export function diffWords(a, b) {
  const tok = (s) => s.match(/\s+|\w+|[^\w\s]/g) || [];
  const A = tok(a), B = tok(b);
  return diffSeq(A, B).map((o) => o.t === 'eq' ? { t: 'eq', text: A[o.a] } : o.t === 'del' ? { t: 'del', text: A[o.a] } : { t: 'add', text: B[o.b] });
}

export function stats(ops) {
  return { added: ops.filter((o) => o.t === 'add').length, removed: ops.filter((o) => o.t === 'del').length, same: ops.filter((o) => o.t === 'eq').length };
}

// Pair a run of deletions with the following run of additions for side by side display
export function sideBySide(ops) {
  const rows = []; let i = 0;
  while (i < ops.length) {
    if (ops[i].t === 'eq') { rows.push({ l: ops[i], r: ops[i] }); i++; continue; }
    const dels = [], adds = [];
    while (i < ops.length && ops[i].t === 'del') dels.push(ops[i++]);
    while (i < ops.length && ops[i].t === 'add') adds.push(ops[i++]);
    const n = Math.max(dels.length, adds.length);
    for (let k = 0; k < n; k++) rows.push({ l: dels[k] || null, r: adds[k] || null });
  }
  return rows;
}
