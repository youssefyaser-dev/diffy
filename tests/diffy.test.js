import test from 'node:test';
import assert from 'node:assert/strict';
import { diffSeq } from '../src/myers.js';
import { diffLines, diffWords, stats, sideBySide } from '../src/diff.js';
import { toUnified, applyPatch, PatchError } from '../src/patch.js';
import { merge3 } from '../src/three.js';

const rebuild = (ops, a, b) => ({ a: ops.filter((o) => o.t !== 'add').map((o) => a[o.a]), b: ops.filter((o) => o.t !== 'del').map((o) => b[o.b]) });

test('myers reproduces both sequences', () => {
  const a = 'ABCABBA'.split(''), b = 'CBABAC'.split('');
  const ops = diffSeq(a, b), r = rebuild(ops, a, b);
  assert.deepEqual(r.a, a); assert.deepEqual(r.b, b);
  assert.equal(ops.filter((o) => o.t !== 'eq').length, 5);
});

test('identical and empty inputs', () => {
  assert.equal(diffLines('a\nb', 'a\nb').every((o) => o.t === 'eq'), true);
  assert.deepEqual(stats(diffLines('', 'x\ny')), { added: 2, removed: 0, same: 0 });
  assert.deepEqual(stats(diffLines('x', '')), { added: 0, removed: 1, same: 0 });
});

test('line options', () => {
  assert.equal(stats(diffLines('Hello  World', 'hello world', { ignoreCase: true, ignoreSpace: true })).added, 0);
  assert.equal(stats(diffLines('Hello', 'hello')).added, 1);
});

test('word diff isolates the change', () => {
  const w = diffWords('the quick brown fox', 'the slow brown fox');
  assert.deepEqual(w.filter((x) => x.t === 'del').map((x) => x.text), ['quick']);
  assert.deepEqual(w.filter((x) => x.t === 'add').map((x) => x.text), ['slow']);
});

test('side by side pairs replaced lines', () => {
  const rows = sideBySide(diffLines('a\nb\nc', 'a\nB\nc'));
  assert.equal(rows.length, 3);
  assert.equal(rows[1].l.text, 'b'); assert.equal(rows[1].r.text, 'B');
});

test('unified output and round trip through applyPatch', () => {
  const a = Array.from({ length: 30 }, (_, i) => 'line ' + (i + 1)).join('\n');
  const b = a.replace('line 5\n', 'line five\n').replace('line 25\n', '').concat('\nextra');
  const p = toUnified(a, b);
  assert.match(p, /^--- a\/file\n\+\+\+ b\/file\n@@ /);
  assert.equal((p.match(/^@@/gm) || []).length, 2);
  assert.equal(applyPatch(a, p), b);
});

test('patch creates and deletes whole content', () => {
  assert.equal(applyPatch('', toUnified('', 'one\ntwo')), 'one\ntwo');
  assert.equal(toUnified('same', 'same'), '');
});

test('patch refuses a source that does not match', () => {
  const p = toUnified('a\nb\nc', 'a\nX\nc');
  assert.throws(() => applyPatch('a\nzzz\nc', p), PatchError);
});

test('three way merge: clean and conflicting', () => {
  const base = 'one\ntwo\nthree\nfour', ours = 'ONE\ntwo\nthree\nfour', theirs = 'one\ntwo\nthree\nFOUR';
  const clean = merge3(base, ours, theirs);
  assert.equal(clean.conflicts, 0); assert.equal(clean.text, 'ONE\ntwo\nthree\nFOUR');
  const bad = merge3(base, 'one\nTWO\nthree\nfour', 'one\n2\nthree\nfour');
  assert.equal(bad.conflicts, 1);
  assert.match(bad.text, /<<<<<<< ours\nTWO\n=======\n2\n>>>>>>> theirs/);
});

test('performance on 3000 line files with few edits', () => {
  const a = Array.from({ length: 3000 }, (_, i) => 'row ' + i);
  const b = a.slice(); b[100] = 'x'; b.splice(2000, 1); b.push('end');
  const t = Date.now(); const s = stats(diffLines(a.join('\n'), b.join('\n')));
  assert.equal(s.added, 2); assert.equal(s.removed, 2); assert.ok(Date.now() - t < 2000);
});
