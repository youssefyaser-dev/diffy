# Diffy

Text comparison without dependencies: a line and word diff, unified patches you can apply again, and a three-way merge. Includes a browser viewer.

![Side by side](docs/screenshots/side-by-side.png)

## What is inside
- `src/myers.js`: the Myers O(ND) shortest edit script for any two sequences.
- `src/diff.js`: line diff (with ignore-case and ignore-spaces), word diff inside changed lines, and the pairing used for the side by side view.
- `src/patch.js`: `toUnified` writes standard unified diff hunks with context, `applyPatch` replays them and refuses a source that does not match.
- `src/three.js`: `merge3(base, ours, theirs)` returns merged text and marks real conflicts with `<<<<<<<`, `=======`, `>>>>>>>`.

Because Myers cost grows with the number of differences, comparing two 3,000 line files with a few edits takes a few milliseconds.

## API
```js
import { diffLines } from './src/diff.js';
import { toUnified, applyPatch } from './src/patch.js';
import { merge3 } from './src/three.js';

const patch = toUnified(oldText, newText, { ctx: 3 });
applyPatch(oldText, patch) === newText;           // true
merge3(base, ours, theirs).conflicts;              // number of conflicting regions
```

## Views
| Patch | Merge |
|---|---|
| ![Patch](docs/screenshots/patch-dark.png) | ![Merge](docs/screenshots/merge.png) |

## Run and test
```
npm start      # http://localhost:8710
npm test
```
MIT licensed.
