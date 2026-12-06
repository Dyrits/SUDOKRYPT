// Sudoku generator for 4x4 (2x2 boxes), 6x6 (2x3 boxes), 9x9 (3x3 boxes) and 12x12 (3x4 boxes).

export function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const BOX = { 4: [2, 2], 6: [2, 3], 9: [3, 3], 12: [3, 4] };

export function boxDims(n) { return BOX[n]; }

function shuffled(arr, rand) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
}

function canPlace(g, n, br, bc, r, c, v, diag) {
    for (let i = 0; i < n; i++) {
        if (g[r][i] === v || g[i][c] === v) return false;
    }
    const r0 = Math.floor(r / br) * br;
    const c0 = Math.floor(c / bc) * bc;
    for (let i = 0; i < br; i++) {
        for (let j = 0; j < bc; j++) {
            if (g[r0 + i][c0 + j] === v) return false;
        }
    }
    if (diag) {
        if (r === c) {
            for (let i = 0; i < n; i++) if (g[i][i] === v) return false;
        }
        if (r + c === n - 1) {
            for (let i = 0; i < n; i++) if (g[i][n - 1 - i] === v) return false;
        }
    }
    return true;
}

function fillGrid(g, n, br, bc, rand, diag) {
    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            if (!g[r][c]) {
                const vals = shuffled(Array.from({ length: n }, (_, i) => i + 1), rand);
                for (const v of vals) {
                    if (canPlace(g, n, br, bc, r, c, v, diag)) {
                        g[r][c] = v;
                        if (fillGrid(g, n, br, bc, rand, diag)) return true;
                        g[r][c] = 0;
                    }
                }
                return false;
            }
        }
    }
    return true;
}

function countSolutions(g, n, br, bc, cap, diag) {
    let count = 0;
    function solve() {
        if (count >= cap) return;
        // Most-constrained empty cell first (keeps 9x9 carving fast).
        let bestR = -1, bestC = -1, bestOpts = null;
        for (let r = 0; r < n && count < cap; r++) {
            for (let c = 0; c < n; c++) {
                if (!g[r][c]) {
                    const opts = [];
                    for (let v = 1; v <= n; v++) {
                        if (canPlace(g, n, br, bc, r, c, v, diag)) opts.push(v);
                    }
                    if (opts.length === 0) return;
                    if (bestOpts === null || opts.length < bestOpts.length) {
                        bestR = r; bestC = c; bestOpts = opts;
                        if (opts.length === 1) break;
                    }
                }
            }
            if (bestOpts && bestOpts.length === 1) break;
        }
        if (bestOpts === null) { count++; return; }
        for (const v of bestOpts) {
            g[bestR][bestC] = v;
            solve();
            g[bestR][bestC] = 0;
            if (count >= cap) return;
        }
    }
    solve();
    return count;
}

export function generatePuzzle(n, clues, rand, diag) {
    const [br, bc] = BOX[n];
    const solution = Array.from({ length: n }, () => Array(n).fill(0));
    fillGrid(solution, n, br, bc, rand, diag);
    const puzzle = solution.map((row) => row.slice());
    const order = shuffled(Array.from({ length: n * n }, (_, i) => i), rand);
    let emptiesLeft = n * n - clues;
    for (const idx of order) {
        if (emptiesLeft <= 0) break;
        const r = Math.floor(idx / n);
        const c = idx % n;
        const saved = puzzle[r][c];
        puzzle[r][c] = 0;
        const test = puzzle.map((row) => row.slice());
        if (countSolutions(test, n, br, bc, 2, diag) === 1) {
            emptiesLeft--;
        } else {
            puzzle[r][c] = saved;
        }
    }
    return { solution, puzzle };
}

export function candidatesFor(grid, n, r, c, diag) {
    const [br, bc] = BOX[n];
    const out = [];
    for (let v = 1; v <= n; v++) {
        if (canPlace(grid, n, br, bc, r, c, v, diag)) out.push(v);
    }
    return out;
}
