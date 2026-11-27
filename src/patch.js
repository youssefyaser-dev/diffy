import { diffLines } from './diff.js';

// Unified diff text with `ctx` lines of context.
export function toUnified(a, b, { ctx = 3, nameA = 'a/file', nameB = 'b/file' } = {}) {
  const ops = diffLines(a, b);
  const changed = ops.map((o, i) => (o.t === 'eq' ? -1 : i)).filter((i) => i >= 0);
  if (!changed.length) return '';
  const hunks = []; let cur = null;
  for (const i of changed) {
    const s = Math.max(0, i - ctx), e = Math.min(ops.length - 1, i + ctx);
    if (cur && s <= cur.e + 1) cur.e = e; else { cur = { s, e }; hunks.push(cur); }
  }
  const out = [`--- ${nameA}`, `+++ ${nameB}`];
  for (const h of hunks) {
    const seg = ops.slice(h.s, h.e + 1);
    const first = seg.find((o) => o.t !== 'add'), firstB = seg.find((o) => o.t !== 'del');
    const la = seg.filter((o) => o.t !== 'add').length, lb = seg.filter((o) => o.t !== 'del').length;
    const sa = la ? first.a + 1 : (seg[0].a ?? 0), sb = lb ? firstB.b + 1 : (seg[0].b ?? 0);
    out.push(`@@ -${la ? sa : sa},${la} +${lb ? sb : sb},${lb} @@`);
    for (const o of seg) out.push((o.t === 'eq' ? ' ' : o.t === 'del' ? '-' : '+') + o.text);
  }
  return out.join('\n') + '\n';
}

export function parsePatch(text) {
  const hunks = []; let h = null;
  for (const line of text.replace(/\r\n/g, '\n').split('\n')) {
    const m = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line);
    if (m) { h = { a: +m[1], la: m[2] === undefined ? 1 : +m[2], lines: [] }; hunks.push(h); continue; }
    if (!h || line.startsWith('---') && !h.lines.length || line.startsWith('+++') && !h.lines.length) continue;
    if (line === '' ) continue;
    const c = line[0]; if (c === ' ' || c === '-' || c === '+') h.lines.push([c, line.slice(1)]);
  }
  return hunks;
}

export class PatchError extends Error {}

export function applyPatch(source, patch) {
  const src = source === '' ? [] : source.split('\n');
  const out = []; let pos = 0;
  for (const h of parsePatch(patch)) {
    const start = h.la === 0 ? h.a : h.a - 1;
    if (start < pos) throw new PatchError('Hunks overlap or are out of order');
    while (pos < start) out.push(src[pos++]);
    for (const [c, t] of h.lines) {
      if (c === '+') { out.push(t); continue; }
      if (src[pos] !== t) throw new PatchError(`Hunk at line ${h.a} does not match: expected "${t}", found "${src[pos] ?? '(end of file)'}"`);
      if (c === ' ') out.push(t);
      pos++;
    }
  }
  while (pos < src.length) out.push(src[pos++]);
  return out.join('\n');
}
