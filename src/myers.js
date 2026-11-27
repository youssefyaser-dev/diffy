// Myers O(ND) diff. Returns a list of ops: {t:'eq'|'del'|'add', a?:index, b?:index}
export function diffSeq(a, b, eq = (x, y) => x === y) {
  const n = a.length, m = b.length, max = n + m, off = max;
  const trace = [];
  let v = new Array(2 * max + 2).fill(0);
  let found = -1;
  for (let d = 0; d <= max && found < 0; d++) {
    trace.push(v.slice());
    for (let k = -d; k <= d; k += 2) {
      let x = (k === -d || (k !== d && v[off + k - 1] < v[off + k + 1])) ? v[off + k + 1] : v[off + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && eq(a[x], b[y])) { x++; y++; }
      v[off + k] = x;
      if (x >= n && y >= m) { found = d; break; }
    }
  }
  const ops = [];
  let x = n, y = m;
  for (let d = found; d > 0; d--) {
    const vv = trace[d], k = x - y;
    const prevK = (k === -d || (k !== d && vv[off + k - 1] < vv[off + k + 1])) ? k + 1 : k - 1;
    const px = vv[off + prevK], py = px - prevK;
    while (x > px && y > py) { x--; y--; ops.push({ t: 'eq', a: x, b: y }); }
    if (x === px) { y--; ops.push({ t: 'add', b: y }); } else { x--; ops.push({ t: 'del', a: x }); }
  }
  while (x > 0 && y > 0) { x--; y--; ops.push({ t: 'eq', a: x, b: y }); }
  return ops.reverse();
}
