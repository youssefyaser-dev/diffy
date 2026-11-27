import { diffSeq } from './myers.js';

// Three-way merge of line arrays (diff3 style). Returns {text, conflicts, chunks}
export function merge3(base, ours, theirs) {
  const B = base === '' ? [] : base.split('\n'), O = ours === '' ? [] : ours.split('\n'), T = theirs === '' ? [] : theirs.split('\n');
  const mapOf = (X) => { const m = new Map(); for (const o of diffSeq(B, X)) if (o.t === 'eq') m.set(o.a, o.b); return m; };
  const mo = mapOf(O), mt = mapOf(T);
  // anchors: base lines kept unchanged by both sides
  const anchors = [];
  for (let i = 0; i < B.length; i++) if (mo.has(i) && mt.has(i)) anchors.push([i, mo.get(i), mt.get(i)]);
  anchors.push([B.length, O.length, T.length]);
  const chunks = []; let bi = 0, oi = 0, ti = 0;
  for (const [ab, ao, at] of anchors) {
    const b = B.slice(bi, ab), o = O.slice(oi, ao), t = T.slice(ti, at);
    const same = (x, y) => x.length === y.length && x.every((l, i) => l === y[i]);
    if (b.length || o.length || t.length) {
      if (same(o, t)) chunks.push({ type: 'ok', lines: o });
      else if (same(b, o)) chunks.push({ type: 'ok', lines: t, from: 'theirs' });
      else if (same(b, t)) chunks.push({ type: 'ok', lines: o, from: 'ours' });
      else chunks.push({ type: 'conflict', ours: o, theirs: t, base: b });
    }
    if (ab < B.length) chunks.push({ type: 'ok', lines: [B[ab]] });
    bi = ab + 1; oi = ao + 1; ti = at + 1;
  }
  const out = []; let conflicts = 0;
  for (const c of chunks) {
    if (c.type === 'ok') out.push(...c.lines);
    else { conflicts++; out.push('<<<<<<< ours', ...c.ours, '=======', ...c.theirs, '>>>>>>> theirs'); }
  }
  return { text: out.join('\n'), conflicts, chunks };
}
