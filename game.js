import { mulberry32, generatePuzzle } from './generator.js';

const FLOORS = [
    { name: 'Threshold of Twos', size: 4, clues: 7, warden: { name: 'Pebble Imp', emoji: '👺' }, lore: 'A small thing of gravel and spite guards the way in.' },
    { name: 'Gallery of Echoes', size: 4, clues: 6, warden: { name: 'Echo Bat', emoji: '🦇' }, lore: 'It answers every glyph with a shriek from the dark.' },
    { name: 'Hall of Sixes', size: 6, clues: 15, warden: { name: 'Silt Golem', emoji: '🗿' }, lore: 'River-mud remembers every number ever drowned in it.' },
    { name: 'The Fog Archive', size: 6, clues: 13, mod: 'fog', warden: { name: 'Mist Wraith', emoji: '👻' }, lore: 'Some carved givens sleep under mist. Inscribe beside them to wake them.' },
    { name: 'Cursed Chapel', size: 6, clues: 12, mod: 'curse', warden: { name: 'Hex Abbot', emoji: '🧙' }, lore: 'His liturgy is subtraction. A mistake burns one of your placed glyphs.' },
    { name: 'Descent of Nines', size: 9, clues: 36, edict: true, warden: { name: 'Basalt Knight', emoji: '🛡️' }, lore: 'Nine glyphs. Nine oaths. He has never knelt. His edict binds each turn to a marked line; obey, and the crypt pays half again.' },
    { name: 'The Drowned Ledger', size: 9, clues: 33, mod: 'fog', warden: { name: 'Drowned Scribe', emoji: '📜' }, lore: 'Her ledger is waterlogged. Mist hides the givens again.' },
    { name: 'The Thorn Reliquary', size: 9, clues: 31, mod: 'thorns', edict: true, warden: { name: 'Thorn Saint', emoji: '🌵' }, lore: 'A missed cell is gripped by thorns for a few breaths. The Saint\'s edict binds each turn to a marked line.' },
    { name: 'The Ninth Seal', size: 9, clues: 29, mod: 'curse', edict: true, boss: true, warden: { name: 'The Archivist', emoji: '💀' }, lore: 'The last Warden keeps the only book with every number. Burn his margins. His edict binds each turn to a marked line.' },
];

// floor numbers after which the peddler opens his shop (Dylan, 02:05: keep 2/3/4 size split, shops just before growth = after 2 and 5)
const SHOP_AFTER_FLOORS = [2, 5];
const SHOP_ITEMS = [
    { id: 'mend', emoji: '❤️', name: 'Mend a Heart', text: 'Knit one lost heart back together.', cost: 600, stock: 2 },
    { id: 'sigil', emoji: '🛡️', name: 'Warding Sigil', text: 'Absorbs your next mistake or run-out glass instead of a heart.', cost: 1000, stock: 1 },
    { id: 'sight', emoji: '👁️', name: 'Rune of Sight', text: 'One extra reveal on the next floor: the true glyph appears in your selected hollow.', cost: 800, stock: 1 },
    { id: 'vial', emoji: '⚗️', name: 'Heart Vial', text: '+1 max heart, and mend one right now.', cost: 1500, stock: 1 },
    { id: 'flash', emoji: '🕯️', name: 'Candleflash', text: 'One glimpse of the whole true grid. Remember fast.', cost: 500, stock: 2 },
];

const RELICS = [
    { id: 'heart', emoji: '❤️', name: 'Heart Vial', text: '+1 max heart, and mend one right now.' },
    { id: 'lantern', emoji: '🏮', name: 'Lantern of Truths', text: 'Three glyphs reveal themselves at the start of every floor.' },
    { id: 'sigil', emoji: '🛡️', name: 'Warding Sigil', text: 'Absorbs your next mistake or run-out glass instead of a heart. Stackable.' },
    { id: 'stylus', emoji: '✒️', name: 'Gilded Stylus', text: 'Every essence gain is half again as rich (x1.5).' },
    { id: 'hourglass', emoji: '⌛', name: 'Still Hourglass', text: 'Thorns can no longer hold your cells.' },
    { id: 'sight', emoji: '👁️', name: 'Rune of Sight', text: 'One free reveal per floor: the true glyph appears in your selected hollow.' },
    { id: 'sundial', emoji: '⏳', name: 'Gilded Sundial', text: 'The turn glass holds 8 more seconds of sand.' },
    { id: 'obol', emoji: '🪙', name: "Hoarder's Obol", text: 'Sand left in the glass when you inscribe a true glyph mints bonus essence.' },
    { id: 'dareflame', emoji: '🔥', name: 'Dareflame', text: 'The turn glass runs 10 seconds shorter, but all essence gains double.' },
    { id: 'candle', emoji: '🕯️', name: 'Candle of Insight', text: 'Start each floor with a Candleflash: a 2.5s glimpse of the whole true grid. Taking it again lengthens the glimpse.' },
    { id: 'ladder', emoji: '🪜', name: 'The Ladder', text: 'Four ascending true glyphs in a row (like 3-4-5-6) earn a Candleflash.' },
    { id: 'echo', emoji: '🔁', name: 'Twin Echo', text: 'Two equal true glyphs in a row mint bonus essence.' },
    { id: 'downbeat', emoji: '🎼', name: 'The Downbeat', text: 'Three descending true glyphs in a row (like 5-4-3) pour 3 seconds of sand back into the glass.' },
    { id: 'sandbank', emoji: '🏺', name: 'The Sandbank', text: 'Sand left in the glass when you turn it over carries into the next turn. It stacks without limit.' },
    { id: 'phoenix', emoji: '🪶', name: 'Phoenix Plume', text: 'When your last heart gutters out, you rise again with one heart. One use, then it is ash.' },
    { id: 'lastword', emoji: '📯', name: 'The Last Word', text: 'The glyph that breaks a seal joins your glass: +Xs per turn for the rest of the delve, X being that glyph. Seals stack.' },
    { id: 'warp', emoji: '🧵', name: 'The Warp', rare: true, text: 'Finish a column and the row crossing your final glyph is revealed for a breath.' },
    { id: 'weft', emoji: '🪡', name: 'The Weft', rare: true, text: 'Finish a row and the column crossing your final glyph is revealed for a breath.' },
];

function el(tag, cls, text) {
    const d = document.createElement(tag);
    if (cls) d.className = cls;
    if (text !== undefined && text !== null) d.textContent = text;
    return d;
}

export function mountGame(root, opts) {
    const hero = opts && opts.hero;
    root.innerHTML = '';
    const S = {
        seed: 0, rand: null, screen: 'title',
        floorIdx: 0, hearts: 3, maxHearts: 3, essence: 0,
        relics: [], sigilCharges: 0, hintsLeft: 0, bonusHints: 0,
        relicStacks: {}, flashCharges: 0, peekUntil: 0, seq: [],
        bonusTurnMs: 0, lastPlaced: 0, lastWordGain: 0, linePeek: {},
        edict: null,
        mistakes: 0, glyphsPlaced: 0, runStart: 0,
        // floor state
        n: 0, solution: null, givens: null, user: null,
        fogged: null, thorned: null, selected: null,
        hp: 0, hpMax: 0, combo: 0, over: false, coachStep: -1,
        // turn clock state; pauseLeft -1 = the glass was not falling when paused
        paused: false, turnEnd: 0, pauseLeft: -1,
    };
    const timers = [];
    let clockTimer = null;

    function later(fn, ms) { const t = setTimeout(fn, ms); timers.push(t); return t; }
    function stopClock() { if (clockTimer) { clearInterval(clockTimer); clockTimer = null; } }

    function hasRelic(id) { return S.relics.indexOf(id) >= 0; }

    // ---------- screens ----------
    const wrap = el('div', 'sk');
    root.appendChild(wrap);

    function clear() { wrap.innerHTML = ''; veilEl = null; }

    function showTitle() {
        S.screen = 'title';
        stopClock();
        clear();
        const t = el('div', 'sk-title');
        if (hero) {
            const img = document.createElement('img');
            img.src = hero; img.alt = 'A candlelit stone crypt whose walls are carved with a giant Sudoku grid';
            img.className = 'sk-hero';
            t.appendChild(img);
        }
        t.appendChild(el('div', 'sk-logo', 'SUDOKRYPT'));
        t.appendChild(el('div', 'sk-tag', 'A Sudoku roguelike in nine seals'));
        const rules = el('div', 'sk-rules');
        rules.innerHTML =
            '<p>You are the Glyphsage. Nine floors of Sudoku seals stand between you and the bottom of the Number Crypt.</p>' +
            '<p><b>Inscribe true glyphs</b> to wound each floor&#39;s Warden. Break the seal to descend.</p>' +
            '<p><b>The turn glass is always falling.</b> Inscribe any glyph, true or false, to turn it over. Let it run out and a heart pays the toll. Pause whenever you must; the board sleeps under a veil.</p>' +
            '<p><b>Mistakes cost hearts.</b> Lose them all and the crypt keeps you. Choose a relic after every floor. Die, and the delve begins anew.</p>' +
            '<p><b>A peddler waits after Seals ' + SHOP_AFTER_FLOORS.join(' and ') + '.</b> Essence buys mending, wards and reveals, but only for the delve that minted it.</p>';
        t.appendChild(rules);
        const btn = el('button', 'sk-btn sk-btn-big', 'Begin the descent');
        btn.type = 'button';
        btn.addEventListener('click', startRun);
        t.appendChild(btn);
        wrap.appendChild(t);
    }

    function startRun() {
        S.seed = Math.floor(Math.random() * 900000) + 100000;
        S.rand = mulberry32(S.seed);
        S.floorIdx = 0; S.hearts = 3; S.maxHearts = 3; S.essence = 0;
        S.relics = []; S.sigilCharges = 0; S.mistakes = 0; S.glyphsPlaced = 0;
        S.bonusHints = 0;
        S.relicStacks = {}; S.flashCharges = 0; S.peekUntil = 0; S.seq = [];
        S.bonusTurnMs = 0; S.lastPlaced = 0; S.lastWordGain = 0; S.linePeek = {};
        S.runStart = Date.now();
        startFloor(0);
    }

    function startFloor(i) {
        stopClock();
        S.floorIdx = i;
        const def = FLOORS[i];
        const n = def.size;
        S.n = n; S.over = false; S.combo = 0; S.selected = null;
        S.paused = false; S.turnEnd = 0; S.pauseLeft = -1;
        S.thorned = {};
        const gen = generatePuzzle(n, def.clues, S.rand);
        S.solution = gen.solution;
        S.givens = gen.puzzle.map((row) => row.slice());
        S.user = Array.from({ length: n }, () => Array(n).fill(0));
        S.fogged = Array.from({ length: n }, () => Array(n).fill(false));
        S.hintsLeft = (hasRelic('sight') ? 1 : 0) + S.bonusHints;
        S.bonusHints = 0;
        S.seq = [];
        S.linePeek = {};
        S.edict = null;
        if (hasRelic('candle')) S.flashCharges++;
        // fog: hide about a third of givens
        if (def.mod === 'fog') {
            for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
                if (S.givens[r][c] && S.rand() < 0.35) S.fogged[r][c] = true;
            }
        }
        // warden HP = total damage the grid can deal
        let hp = 0;
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
            if (!S.givens[r][c]) hp += S.solution[r][c] + 2;
        }
        S.hp = hp; S.hpMax = hp;
        if (hasRelic('lantern')) {
            let revealed = 0;
            const empt = [];
            for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!S.givens[r][c]) empt.push([r, c]);
            while (revealed < 3 && empt.length) {
                const k = Math.floor(S.rand() * empt.length);
                const rc = empt.splice(k, 1)[0];
                S.givens[rc[0]][rc[1]] = S.solution[rc[0]][rc[1]];
                S.hp -= S.solution[rc[0]][rc[1]] + 2;
                revealed++;
            }
        }
        S.coachStep = (i === 0) ? 0 : -1;
        renderGame();
        if (S.coachStep < 0) startClock();
        if (def.edict) issueEdict();
        if (def.mod || def.boss || def.edict || i === 0) {
            toast(def.lore, 4200);
        }
    }

    // ---------- turn clock ----------
    function turnLimit() {
        return 30000 + (hasRelic('sundial') ? 8000 : 0) - (hasRelic('dareflame') ? 10000 : 0) + S.bonusTurnMs;
    }

    function essenceMult() {
        return (1 + Math.floor(S.combo / 5) * 0.5) * (hasRelic('stylus') ? 1.5 : 1) * (hasRelic('dareflame') ? 2 : 1);
    }

    function startClock() {
        stopClock();
        if (S.screen !== 'game' || S.over || S.paused) return;
        S.turnEnd = Date.now() + turnLimit();
        clockTimer = setInterval(tickClock, 100);
        tickClock();
    }

    function ensureClock() {
        // never start the glass while the tutorial owl is still talking
        if (!clockTimer && S.screen === 'game' && !S.over && !S.paused && (S.coachStep < 0 || S.coachStep >= COACH.length)) startClock();
    }

    function resetClock() {
        S.turnEnd = Date.now() + turnLimit();
    }

    function tickClock() {
        if (S.screen !== 'game' || S.over) { stopClock(); return; }
        if (S.paused) return;
        const left = S.turnEnd - Date.now();
        paintClock(left);
        if (left <= 0) turnTimeout();
    }

    function paintClock(leftMs) {
        if (!clockFillEl || !clockLabelEl) return;
        const lim = turnLimit();
        const left = Math.max(0, leftMs);
        clockFillEl.style.width = Math.min(100, (left / lim) * 100) + '%';
        clockLabelEl.textContent = '⌛ ' + Math.ceil(left / 1000) + 's';
        const low = left <= 10000;
        clockFillEl.classList.toggle('is-low', low);
        clockLabelEl.classList.toggle('is-low', low);
    }

    // every cell of the line holds a glyph (given or inscribed)?
    function lineDone(kind, idx) {
        for (let i = 0; i < S.n; i++) {
            const rr = kind === 'col' ? i : idx;
            const cc = kind === 'col' ? idx : i;
            if (!S.givens[rr][cc] && !S.user[rr][cc]) return false;
        }
        return true;
    }

    // The Warp / The Weft: finishing a line flashes the crossing line
    function checkLines(r, c) {
        const warp = hasRelic('warp') && lineDone('col', c);
        const weft = hasRelic('weft') && lineDone('row', r);
        if (!warp && !weft) return;
        const until = Date.now() + 2500;
        if (warp) {
            for (let cc = 0; cc < S.n; cc++) S.linePeek[r + ',' + cc] = until;
            toast('The Warp hums: the crossing row shows itself for a breath.', 1800);
        }
        if (weft) {
            for (let rr = 0; rr < S.n; rr++) S.linePeek[rr + ',' + c] = until;
            toast('The Weft hums: the crossing column shows itself for a breath.', 1800);
        }
        paintCells();
        later(() => { if (S.screen === 'game') paintCells(); }, 2550);
    }

    // ---------- the Edict (advanced floors): each inscribe must land in the marked line ----------
    function inEdict(r, c) {
        const e = S.edict;
        if (!e) return true;
        if (e.kind === 'row') return r === e.idx;
        if (e.kind === 'col') return c === e.idx;
        return Math.floor(r / 3) === Math.floor(e.idx / 3) && Math.floor(c / 3) === e.idx % 3;
    }

    function zoneCell(kind, idx, i) {
        if (kind === 'row') return [idx, i];
        if (kind === 'col') return [i, idx];
        return [Math.floor(idx / 3) * 3 + Math.floor(i / 3), (idx % 3) * 3 + (i % 3)];
    }

    function cellCandidates(r, c) {
        // visibility rule (same as paintCells): a fogged given is unread,
        // so it constrains nothing the player can reason from
        const vis = (rr, cc) => S.fogged[rr][cc] ? 0 : (S.givens[rr][cc] || S.user[rr][cc]);
        const used = new Set();
        for (let i = 0; i < S.n; i++) {
            used.add(vis(r, i));
            used.add(vis(i, c));
        }
        const bbr = S.n === 6 ? 2 : (S.n === 4 ? 2 : 3);
        const bbc = S.n === 6 ? 3 : (S.n === 4 ? 2 : 3);
        const r0 = Math.floor(r / bbr) * bbr, c0 = Math.floor(c / bbc) * bbc;
        for (let rr = r0; rr < r0 + bbr; rr++) for (let cc = c0; cc < c0 + bbc; cc++) {
            used.add(vis(rr, cc));
        }
        const out = [];
        for (let v = 1; v <= S.n; v++) if (!used.has(v)) out.push(v);
        return out;
    }

    // a glyph the player can deduce from VISIBLE state only: a naked single
    // (one candidate left) or a hidden single (a candidate that fits nowhere
    // else in this cell's row, column or box)
    function deducibleValue(r, c) {
        if (S.givens[r][c] || S.user[r][c]) return 0;
        const cands = cellCandidates(r, c);
        if (cands.length === 1) return cands[0];
        for (const v of cands) {
            const units = [];
            const rowCells = [], colCells = [], boxCells = [];
            for (let i = 0; i < S.n; i++) { if (i !== c) rowCells.push([r, i]); if (i !== r) colCells.push([i, c]); }
            const bbr = S.n === 6 ? 2 : (S.n === 4 ? 2 : 3);
            const bbc = S.n === 6 ? 3 : (S.n === 4 ? 2 : 3);
            const r0 = Math.floor(r / bbr) * bbr, c0 = Math.floor(c / bbc) * bbc;
            for (let rr = r0; rr < r0 + bbr; rr++) for (let cc = c0; cc < c0 + bbc; cc++) {
                if (rr !== r || cc !== c) boxCells.push([rr, cc]);
            }
            units.push(rowCells, colCells, boxCells);
            for (const unit of units) {
                let fitsElsewhere = false;
                for (const cell of unit) {
                    const ur = cell[0], uc = cell[1];
                    if (S.givens[ur][uc] || S.user[ur][uc]) continue;
                    if (cellCandidates(ur, uc).indexOf(v) >= 0) { fitsElsewhere = true; break; }
                }
                if (!fitsElsewhere) return v;
            }
        }
        return 0;
    }

    function edictText(e) {
        return e.kind === 'row' ? 'row ' + (e.idx + 1) : e.kind === 'col' ? 'column ' + (e.idx + 1) : 'region ' + (e.idx + 1);
    }

    function paintEdict() {
        if (!edictEl) return;
        if (S.edict && FLOORS[S.floorIdx].edict) {
            edictEl.textContent = '⚜️ Edict: ' + edictText(S.edict);
            edictEl.style.display = 'block';
        } else {
            edictEl.style.display = 'none';
        }
    }

    function issueEdict() {
        if (!FLOORS[S.floorIdx].edict || S.over) { S.edict = null; paintEdict(); return; }
        const kinds = ['row', 'col', 'box'];
        const zones = [];
        for (const kind of kinds) for (let idx = 0; idx < S.n; idx++) {
            let open = 0, deducible = 0;
            for (let i = 0; i < S.n; i++) {
                const cell = zoneCell(kind, idx, i);
                const rr = cell[0], cc = cell[1];
                if (!S.givens[rr][cc] && !S.user[rr][cc] && !S.thorned[rr + ',' + cc]) {
                    open++;
                    if (deducibleValue(rr, cc)) deducible++;
                }
            }
            // fairness: a zone only binds the player when it holds a glyph
            // they can deduce from what they can see
            if (open > 0 && deducible > 0) zones.push({ kind, idx });
        }
        if (!zones.length) {
            // escape: nothing anywhere is fairly deducible, so the edict lifts
            S.edict = null;
            paintEdict();
            paintCells();
            toast('The Warden\'s edict fades; no line can be fairly read. Inscribe freely.', 2400);
            return;
        }
        S.edict = zones[Math.floor(S.rand() * zones.length)];
        paintEdict();
        paintCells();
        toast('The Warden\'s edict: your next glyph belongs to ' + edictText(S.edict) + '. Obey, and it pays half again.', 2200);
    }

    // the Phoenix Plume: rise once with one heart instead of dying
    function cheatDeath() {
        const i = S.relics.indexOf('phoenix');
        if (i < 0) return false;
        S.relics.splice(i, 1);
        S.hearts = 1;
        toast('The Phoenix Plume ignites! You rise again with one heart.', 2600);
        paintHud();
        return true;
    }

    function turnTimeout() {
        if (S.over || S.screen !== 'game') return;
        const def = FLOORS[S.floorIdx];
        S.combo = 0;
        S.seq = [];
        if (S.sigilCharges > 0) {
            S.sigilCharges--;
            toast('The sands run out, but the Warding Sigil shatters in your place.', 2400);
        } else {
            S.hearts--;
            S.mistakes++;
            toast('The sands run out! The ' + def.warden.name + ' takes a heart. -1 ♥', 2400);
        }
        if (gridEl) {
            gridEl.classList.add('sk-shake');
            later(() => { if (gridEl) gridEl.classList.remove('sk-shake'); }, 500);
        }
        paintHud();
        if (S.hearts <= 0) {
            if (!cheatDeath()) { S.over = true; stopClock(); later(() => showEnd(false, false), 900); return; }
        }
        resetClock();
    }

    // ---------- pause ----------
    function pauseGame() {
        if (S.screen !== 'game' || S.over || S.paused) return;
        S.paused = true;
        // -1 marks "the glass was not falling" (e.g. tutorial still up), so a
        // later resume never invents an already-empty deadline
        S.pauseLeft = clockTimer ? Math.max(0, S.turnEnd - Date.now()) : -1;
        stopClock();
        paintClock(S.pauseLeft >= 0 ? S.pauseLeft : turnLimit());
        showVeil();
    }

    function resumeGame() {
        if (!S.paused) return;
        S.paused = false;
        hideVeil();
        if (S.pauseLeft < 0) {
            // glass had not started: leave it stopped while the coach talks,
            // or start a fresh full glass once the tutorial is done
            paintClock(turnLimit());
            ensureClock();
            return;
        }
        S.turnEnd = Date.now() + S.pauseLeft;
        stopClock();
        clockTimer = setInterval(tickClock, 100);
        tickClock();
    }

    function showVeil() {
        hideVeil();
        const bw = wrap.querySelector('.sk-boardwrap');
        if (!bw) return;
        veilEl = el('div', 'sk-veil');
        veilEl.appendChild(el('div', 'sk-veil-emoji', '⏸️'));
        veilEl.appendChild(el('div', 'sk-veil-title', 'The delve holds its breath'));
        veilEl.appendChild(el('div', 'sk-veil-sub', 'The board sleeps under a veil. The glass is stopped.'));
        const btn = el('button', 'sk-btn sk-btn-big', 'Resume the delve');
        btn.type = 'button';
        btn.addEventListener('click', resumeGame);
        veilEl.appendChild(btn);
        bw.appendChild(veilEl);
    }

    function hideVeil() {
        if (veilEl && veilEl.parentNode) veilEl.parentNode.removeChild(veilEl);
        veilEl = null;
    }

    // ---------- game screen ----------
    let gridEl, hudEl, padEl, coachEl, toastEl, hpBarEl, comboEl, clockFillEl, clockLabelEl, veilEl, edictEl;

    function renderGame() {
        S.screen = 'game';
        clear();
        const def = FLOORS[S.floorIdx];
        const top = el('div', 'sk-top');
        const fl = el('div', 'sk-floor');
        fl.appendChild(el('div', 'sk-floor-num', 'Seal ' + (S.floorIdx + 1) + ' of 9'));
        fl.appendChild(el('div', 'sk-floor-name', def.name));
        top.appendChild(fl);
        const stats = el('div', 'sk-stats');
        stats.appendChild(el('span', 'sk-seed', 'Delve #' + S.seed));
        hudEl = el('span', 'sk-essence', '✦ ' + S.essence);
        stats.appendChild(hudEl);
        top.appendChild(stats);

        const warden = el('div', 'sk-warden' + (def.boss ? ' is-boss' : ''));
        warden.appendChild(el('div', 'sk-warden-emoji', def.warden.emoji));
        const wmid = el('div', 'sk-warden-mid');
        wmid.appendChild(el('div', 'sk-warden-name', def.warden.name));
        const hpbar = el('div', 'sk-hpbar');
        hpBarEl = el('div', 'sk-hpfill');
        hpbar.appendChild(hpBarEl);
        wmid.appendChild(hpbar);
        warden.appendChild(wmid);
        comboEl = el('div', 'sk-combo', '');
        warden.appendChild(comboEl);

        const heartsRow = el('div', 'sk-heartsrow');
        heartsRow.appendChild(el('span', 'sk-hearts', heartsText()));
        if (S.sigilCharges > 0) heartsRow.appendChild(el('span', 'sk-sigils', ' 🛡️x' + S.sigilCharges));
        if (S.relics.length) {
            const rr = el('span', 'sk-relics');
            rr.textContent = ' ' + S.relics.map((id) => RELICS.find((x) => x.id === id).emoji).join(' ');
            rr.title = S.relics.map((id) => RELICS.find((x) => x.id === id).name).join(', ');
            heartsRow.appendChild(rr);
        }

        const clock = el('div', 'sk-clock');
        const clockBar = el('div', 'sk-clockbar');
        clockFillEl = el('div', 'sk-clockfill');
        clockBar.appendChild(clockFillEl);
        clock.appendChild(clockBar);
        clockLabelEl = el('span', 'sk-clocklabel', '');
        clock.appendChild(clockLabelEl);

        gridEl = el('div', 'sk-grid sk-grid-' + S.n);
        gridEl.setAttribute('role', 'grid');
        const bbr = S.n === 6 ? 2 : (S.n === 4 ? 2 : 3);
        const bbc = S.n === 6 ? 3 : (S.n === 4 ? 2 : 3);
        for (let r = 0; r < S.n; r++) {
            for (let c = 0; c < S.n; c++) {
                const cell = el('div', 'sk-cell');
                if (c === S.n - 1) cell.classList.add('sk-nor');
                else if ((c + 1) % bbc === 0) cell.classList.add('sk-br');
                if (r === S.n - 1) cell.classList.add('sk-nob');
                else if ((r + 1) % bbr === 0) cell.classList.add('sk-bb');
                cell.dataset.r = r; cell.dataset.c = c;
                cell.addEventListener('click', () => selectCell(r, c));
                gridEl.appendChild(cell);
            }
        }

        padEl = el('div', 'sk-pad');
        buildPad(padEl);

        coachEl = el('div', 'sk-coach');
        coachEl.style.display = 'none';
        toastEl = el('div', 'sk-toast');
        toastEl.style.display = 'none';

        const boardWrap = el('div', 'sk-boardwrap');
        boardWrap.appendChild(gridEl);
        boardWrap.appendChild(padEl);

        const gamePanel = el('div', 'sk-gamepanel');
        gamePanel.appendChild(top);
        gamePanel.appendChild(warden);
        gamePanel.appendChild(heartsRow);
        gamePanel.appendChild(clock);
        edictEl = el('div', 'sk-edictlabel');
        edictEl.style.display = 'none';
        gamePanel.appendChild(edictEl);
        gamePanel.appendChild(boardWrap);
        gamePanel.appendChild(coachEl);
        gamePanel.appendChild(toastEl);
        wrap.appendChild(gamePanel);

        paintCells();
        paintHud();
        paintClock(turnLimit());
        if (S.coachStep >= 0) coach();
    }

    function buildPad(p) {
        const digits = el('div', 'sk-digits');
        for (let v = 1; v <= S.n; v++) {
            const b = el('button', 'sk-digit', String(v));
            b.type = 'button';
            b.addEventListener('click', () => placeDigit(v));
            digits.appendChild(b);
        }
        p.appendChild(digits);
        const tools = el('div', 'sk-tools');
        const pauseBtn = el('button', 'sk-tool', '⏸ Pause');
        pauseBtn.type = 'button';
        pauseBtn.addEventListener('click', pauseGame);
        tools.appendChild(pauseBtn);
        if (S.hintsLeft > 0) {
            const hintBtn = el('button', 'sk-tool', '👁️ Reveal (' + S.hintsLeft + ')');
            hintBtn.type = 'button';
            hintBtn.addEventListener('click', useHint);
            tools.appendChild(hintBtn);
        }
        if (S.flashCharges > 0) {
            const flashBtn = el('button', 'sk-tool sk-flash', '🕯️ Flash (' + S.flashCharges + ')');
            flashBtn.type = 'button';
            flashBtn.title = 'Glimpse the whole true grid for a heartbeat, then it fades.';
            flashBtn.addEventListener('click', useFlash);
            tools.appendChild(flashBtn);
        }
        const abandon = el('button', 'sk-tool sk-abandon', 'Abandon delve');
        abandon.type = 'button';
        abandon.addEventListener('click', () => {
            if (abandon.dataset.arm) { showEnd(false, true); }
            else { abandon.dataset.arm = '1'; abandon.textContent = 'Really abandon?'; later(() => { delete abandon.dataset.arm; abandon.textContent = 'Abandon delve'; }, 2500); }
        });
        tools.appendChild(abandon);
        p.appendChild(tools);
    }

    function heartsText() {
        let s = '';
        for (let i = 0; i < S.maxHearts; i++) s += i < S.hearts ? '♥' : '♡';
        return s;
    }

    function paintHud() {
        if (!gridEl) return;
        const row = wrap.querySelector('.sk-heartsrow');
        if (row) {
            row.innerHTML = '';
            row.appendChild(el('span', 'sk-hearts', heartsText()));
            if (S.sigilCharges > 0) row.appendChild(el('span', 'sk-sigils', ' 🛡️x' + S.sigilCharges));
            if (S.relics.length) {
                const rr = el('span', 'sk-relics');
                rr.textContent = ' ' + S.relics.map((id) => RELICS.find((x) => x.id === id).emoji).join(' ');
                row.appendChild(rr);
            }
        }
        if (hudEl) hudEl.textContent = '✦ ' + S.essence;
        if (hpBarEl) hpBarEl.style.width = Math.max(0, (S.hp / S.hpMax) * 100) + '%';
        if (comboEl) comboEl.textContent = S.combo >= 3 ? 'Combo x' + S.combo : '';
    }

    function cellEl(r, c) { return gridEl.children[r * S.n + c]; }

    function paintCells() {
        const n = S.n;
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                const d = cellEl(r, c);
                const keep = ['sk-cell', 'sk-nor', 'sk-nob', 'sk-br', 'sk-bb'];
                d.className = keep.filter((k) => d.classList.contains(k)).join(' ');
                d.innerHTML = '';
                const g = S.givens[r][c], u = S.user[r][c];
                const nowMs = Date.now();
                const peeking = nowMs < S.peekUntil || (S.linePeek[r + ',' + c] || 0) > nowMs;
                if (g) {
                    if (S.fogged[r][c] && !peeking) {
                        d.classList.add('sk-fog');
                        d.appendChild(el('span', 'sk-fogmark', '~'));
                    } else if (S.fogged[r][c]) {
                        d.classList.add('sk-given', 'sk-peek');
                        d.appendChild(el('span', 'sk-val sk-peekval', String(g)));
                    } else {
                        d.classList.add('sk-given');
                        d.appendChild(el('span', 'sk-val', String(g)));
                    }
                } else if (!u && peeking) {
                    d.classList.add('sk-peek');
                    d.appendChild(el('span', 'sk-val sk-peekval', String(S.solution[r][c])));
                } else if (u) {
                    d.classList.add('sk-sealed');
                    d.appendChild(el('span', 'sk-val', String(u)));
                }
                if (S.thorned[r + ',' + c]) d.classList.add('sk-thorned');
                if (S.edict && inEdict(r, c)) d.classList.add('sk-edict');
                if (S.selected && S.selected[0] === r && S.selected[1] === c) d.classList.add('sk-sel');
            }
        }
        // same-digit highlight
        if (S.selected) {
            const sr = S.selected[0], sc = S.selected[1];
            const v = S.fogged[sr][sc] ? 0 : (S.givens[sr][sc] || S.user[sr][sc]);
            if (v) {
                for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
                    if (!S.fogged[r][c] && (S.givens[r][c] === v || S.user[r][c] === v)) cellEl(r, c).classList.add('sk-peer');
                }
            }
            // row/col/box soft highlight
            const br = S.n === 6 ? 2 : (S.n === 4 ? 2 : 3);
            const bc = S.n === 6 ? 3 : (S.n === 4 ? 2 : 3);
            for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
                const sameBand = r === sr || c === sc ||
                    (Math.floor(r / br) === Math.floor(sr / br) && Math.floor(c / bc) === Math.floor(sc / bc));
                if (sameBand) cellEl(r, c).classList.add('sk-line');
            }
        }
    }

    function selectCell(r, c) {
        if (S.paused || S.over) return;
        ensureClock();
        S.selected = [r, c];
        paintCells();
        if (S.coachStep === 0) { S.coachStep = 1; coach(); }
    }

    function placeDigit(v) {
        if (S.over || S.paused || !S.selected) return;
        const r = S.selected[0], c = S.selected[1];
        if (S.givens[r][c]) { shakeCell(r, c); return; }
        if (S.edict && !inEdict(r, c)) {
            shakeCell(r, c);
            toast('The Edict holds. Your glyph belongs to ' + edictText(S.edict) + '.', 1600);
            return;
        }
        const key = r + ',' + c;
        if (S.thorned[key]) { shakeCell(r, c); toast('Thorns hold this cell.', 1200); return; }
        if (S.user[r][c]) { shakeCell(r, c); return; }
        ensureClock();
        // any inscribe attempt, true or false, turns the glass over -- but only
        // a falling glass turns; never set a hidden deadline behind the coach
        const leftMs = clockTimer ? Math.max(0, S.turnEnd - Date.now()) : 0;
        const leftSec = leftMs / 1000;
        if (clockTimer) {
            resetClock();
            // The Sandbank: leftover sand carries into the new glass, and stacks
            if (hasRelic('sandbank')) S.turnEnd += leftMs;
        }
        if (v === S.solution[r][c]) {
            S.user[r][c] = v;
            S.glyphsPlaced++;
            S.combo++;
            S.seq.push(v);
            if (S.seq.length > 4) S.seq.shift();
            S.lastPlaced = v;
            checkSequences();
            checkLines(r, c);
            const dmg = v + 2;
            S.hp = Math.max(0, S.hp - dmg);
            const mult = essenceMult();
            let gain = Math.round(dmg * 10 * mult);
            if (hasRelic('obol')) gain += Math.round(leftSec * 10 * mult);
            if (S.edict) gain = Math.round(gain * 1.5);
            S.essence += gain;
            paintCells();
            floatDmg(r, c, dmg);
            // fog reveal around this cell
            if (FLOORS[S.floorIdx].mod === 'fog') revealFogAround(r, c);
            paintHud();
            if (S.coachStep === 1) { S.coachStep = 2; coach(); }
            if (FLOORS[S.floorIdx].edict) issueEdict();
            if (isSolved()) { later(() => floorComplete(), 450); }
        } else {
            mistake(r, c);
        }
    }

    function revealFogAround(r, c) {
        const n = S.n;
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        let any = false;
        for (const d of dirs) {
            const rr = r + d[0], cc = c + d[1];
            if (rr >= 0 && rr < n && cc >= 0 && cc < n && S.fogged[rr][cc]) {
                S.fogged[rr][cc] = false; any = true;
                const dEl = cellEl(rr, cc);
                dEl.classList.add('sk-unfog');
            }
        }
        if (any) paintCells();
    }

    function mistake(r, c) {
        const def = FLOORS[S.floorIdx];
        S.combo = 0;
        S.seq = [];
        if (S.sigilCharges > 0) {
            S.sigilCharges--;
            toast('The Warding Sigil shatters. Your heart holds.', 2200);
        } else {
            S.hearts--;
            S.mistakes++;
            toast('The ' + def.warden.name + ' strikes! -1 ♥', 2200);
        }
        const d = cellEl(r, c);
        d.classList.add('sk-wrong');
        gridEl.classList.add('sk-shake');
        later(() => gridEl.classList.remove('sk-shake'), 500);
        // mod fallout
        if (def.mod === 'thorns' && !hasRelic('hourglass')) {
            S.thorned[r + ',' + c] = true;
            later(() => { delete S.thorned[r + ',' + c]; if (S.screen === 'game') paintCells(); }, 8000);
        }
        if (def.mod === 'curse') {
            const filled = [];
            for (let rr = 0; rr < S.n; rr++) for (let cc = 0; cc < S.n; cc++) if (S.user[rr][cc]) filled.push([rr, cc]);
            if (filled.length) {
                const k = Math.floor(S.rand() * filled.length);
                const t = filled[k];
                const val = S.user[t[0]][t[1]];
                S.user[t[0]][t[1]] = 0;
                S.hp = Math.min(S.hpMax, S.hp + val + 2);
                toast('The curse burns your ' + val + ' elsewhere.', 2200);
            }
        }
        later(() => { d.classList.remove('sk-wrong'); paintCells(); paintHud(); }, 600);
        paintHud();
        if (FLOORS[S.floorIdx].edict && !S.over) issueEdict();
        if (S.hearts <= 0) {
            if (!cheatDeath()) { S.over = true; stopClock(); later(() => showEnd(false, false), 900); }
        }
    }

    function isSolved() {
        for (let r = 0; r < S.n; r++) for (let c = 0; c < S.n; c++) {
            const v = S.givens[r][c] || S.user[r][c];
            if (v !== S.solution[r][c]) return false;
        }
        return true;
    }

    function useHint() {
        if (S.hintsLeft <= 0 || S.over || S.paused) return;
        if (!S.selected) { toast('Select a hollow cell first.', 1600); return; }
        const r = S.selected[0], c = S.selected[1];
        if (S.givens[r][c] || S.user[r][c]) { toast('That cell already knows its glyph.', 1600); return; }
        S.hintsLeft--;
        ensureClock();
        if (clockTimer) resetClock();
        const v = S.solution[r][c];
        S.user[r][c] = v;
        S.glyphsPlaced++;
        S.hp = Math.max(0, S.hp - (v + 2));
        if (FLOORS[S.floorIdx].mod === 'fog') revealFogAround(r, c);
        paintCells(); paintHud();
        renderPadFresh();
        if (isSolved()) later(() => floorComplete(), 450);
    }

    function renderPadFresh() {
        // refresh pad so hint count stays true
        if (S.screen === 'game' && padEl) {
            padEl.innerHTML = '';
            buildPad(padEl);
        }
    }

    // passives that fire on the last true glyphs you inscribed (S.seq)
    function checkSequences() {
        const q = S.seq, n = q.length;
        if (hasRelic('echo') && n >= 2 && q[n - 1] === q[n - 2]) {
            const gain = 40 * q[n - 1];
            S.essence += gain;
            S.seq = [];
            toast('Twin Echo! The repeated ' + q[n - 1] + ' mints ✦ ' + gain + '.', 1800);
            paintHud();
            return;
        }
        if (hasRelic('downbeat') && n >= 3 && q[n - 3] === q[n - 2] + 1 && q[n - 2] === q[n - 1] + 1) {
            if (S.paused) { if (S.pauseLeft >= 0) S.pauseLeft += 3000; }
            else if (clockTimer) { S.turnEnd += 3000; }
            S.seq = [];
            toast('The Downbeat! The glass gains 3s of sand.', 1800);
            return;
        }
        if (hasRelic('ladder') && n >= 4 && q[n - 4] + 1 === q[n - 3] && q[n - 3] + 1 === q[n - 2] && q[n - 2] + 1 === q[n - 1]) {
            S.flashCharges++;
            S.seq = [];
            toast('The Ladder climbs! A Candleflash is earned.', 2000);
            renderPadFresh();
        }
    }

    // the active bonus: a brief glimpse of the whole true grid
    function useFlash() {
        if (S.flashCharges <= 0 || S.over || S.paused || S.screen !== 'game') return;
        S.flashCharges--;
        const stacks = S.relicStacks.candle || 0;
        const dur = 2500 + 750 * Math.max(0, stacks - 1);
        S.peekUntil = Date.now() + dur;
        paintCells();
        renderPadFresh();
        toast('The candle flares. Remember the grid!', 1400);
        later(() => {
            if (Date.now() >= S.peekUntil) {
                S.peekUntil = 0;
                if (S.screen === 'game') paintCells();
            }
        }, dur);
    }

    function floatDmg(r, c, dmg) {
        const d = cellEl(r, c);
        const f = el('span', 'sk-dmg', '-' + dmg);
        d.appendChild(f);
        later(() => { if (f.parentNode) f.parentNode.removeChild(f); }, 900);
    }

    function shakeCell(r, c) {
        const d = cellEl(r, c);
        d.classList.add('sk-shake1');
        later(() => d.classList.remove('sk-shake1'), 400);
    }

    function floorComplete() {
        if (S.over) return;
        stopClock();
        const def = FLOORS[S.floorIdx];
        S.essence += (S.floorIdx + 1) * 50;
        S.hearts = Math.min(S.maxHearts, S.hearts + 1);
        S.lastWordGain = 0;
        if (hasRelic('lastword') && S.lastPlaced) {
            S.lastWordGain = S.lastPlaced;
            S.bonusTurnMs += S.lastPlaced * 1000;
        }
        if (S.floorIdx === FLOORS.length - 1) { showEnd(true, false); return; }
        showReward(def);
    }

    function showReward(def) {
        S.screen = 'reward';
        stopClock();
        clear();
        const t = el('div', 'sk-reward');
        t.appendChild(el('div', 'sk-reward-bang', '🔓'));
        t.appendChild(el('div', 'sk-reward-title', 'The ' + def.name + ' breaks'));
        let sub = 'The ' + def.warden.name + ' dissolves into loose numerals. You mend a heart and take one relic.';
        if (S.lastWordGain) sub += ' The Last Word: the closing ' + S.lastWordGain + ' adds +' + S.lastWordGain + 's to every turn.';
        t.appendChild(el('p', 'sk-reward-sub', sub));
        const opts = pickRelics(3);
        const row = el('div', 'sk-relics-row');
        opts.forEach((rel) => {
            const card = el('button', 'sk-relic-card');
            card.type = 'button';
            card.appendChild(el('div', 'sk-relic-emoji', rel.emoji));
            card.appendChild(el('div', 'sk-relic-name', rel.name));
            card.appendChild(el('div', 'sk-relic-text', rel.text));
            card.addEventListener('click', () => {
                applyRelic(rel.id);
                const cleared = S.floorIdx + 1; // floor number just broken
                if (SHOP_AFTER_FLOORS.indexOf(cleared) >= 0) showShop(cleared);
                else startFloor(cleared);
            });
            row.appendChild(card);
        });
        t.appendChild(row);
        wrap.appendChild(t);
    }

    // ---------- peddler shop (essence spends only on this delve) ----------
    function showShop(cleared) {
        S.screen = 'shop';
        stopClock();
        clear();
        const stock = {};
        SHOP_ITEMS.forEach((it) => { stock[it.id] = it.stock; });
        const t = el('div', 'sk-reward');
        t.appendChild(el('div', 'sk-reward-bang', '🪙'));
        t.appendChild(el('div', 'sk-reward-title', 'A peddler blocks the stair'));
        t.appendChild(el('p', 'sk-reward-sub', 'He trades in candle-smoke and promises. Essence spends here, only on this delve.'));
        const bal = el('div', 'sk-shop-bal', '✦ ' + S.essence);
        t.appendChild(bal);
        const row = el('div', 'sk-relics-row');
        t.appendChild(row);
        const cont = el('button', 'sk-btn sk-btn-big', 'Continue the descent');
        cont.type = 'button';
        cont.addEventListener('click', () => startFloor(cleared));

        function paintShop() {
            bal.textContent = '✦ ' + S.essence;
            row.innerHTML = '';
            SHOP_ITEMS.forEach((it) => {
                const left = stock[it.id];
                const card = el('button', 'sk-relic-card sk-shop-card');
                card.type = 'button';
                card.appendChild(el('div', 'sk-relic-emoji', it.emoji));
                card.appendChild(el('div', 'sk-relic-name', it.name));
                card.appendChild(el('div', 'sk-relic-text', it.text));
                card.appendChild(el('div', 'sk-shop-cost', '✦ ' + it.cost + (it.stock > 1 ? ' · ' + left + ' left' : '')));
                const soldOut = left <= 0;
                const poor = S.essence < it.cost;
                const full = it.id === 'mend' && S.hearts >= S.maxHearts;
                if (soldOut || poor || full) {
                    card.disabled = true;
                    card.classList.add('is-disabled');
                    if (soldOut) card.appendChild(el('div', 'sk-shop-note', 'Sold out'));
                    else if (full) card.appendChild(el('div', 'sk-shop-note', 'Already whole'));
                    else card.appendChild(el('div', 'sk-shop-note', 'Not enough essence'));
                } else {
                    card.addEventListener('click', () => {
                        if (stock[it.id] <= 0 || S.essence < it.cost) return;
                        S.essence -= it.cost;
                        stock[it.id]--;
                        if (it.id === 'mend') S.hearts = Math.min(S.maxHearts, S.hearts + 1);
                        else if (it.id === 'sigil') S.sigilCharges++;
                        else if (it.id === 'sight') S.bonusHints++;
                        else if (it.id === 'vial') { S.maxHearts++; S.hearts = Math.min(S.maxHearts, S.hearts + 1); }
                        else if (it.id === 'flash') S.flashCharges++;
                        paintShop();
                    });
                }
                row.appendChild(card);
            });
        }
        paintShop();
        t.appendChild(cont);
        wrap.appendChild(t);
    }

    function pickRelics(k) {
        // rare relics (Warp/Weft) draw at a tenth of the normal weight and never repeat
        const pool = RELICS.filter((rel) => !(rel.rare && S.relics.indexOf(rel.id) >= 0));
        const out = [];
        while (out.length < k && pool.length) {
            let total = 0;
            for (const rel of pool) total += rel.rare ? 1 : 10;
            let roll = S.rand() * total;
            let i = 0;
            for (; i < pool.length - 1; i++) {
                roll -= pool[i].rare ? 1 : 10;
                if (roll <= 0) break;
            }
            out.push(pool.splice(i, 1)[0]);
        }
        return out;
    }

    function applyRelic(id) {
        S.relicStacks[id] = (S.relicStacks[id] || 0) + 1;
        if (id === 'heart') { S.maxHearts++; S.hearts = Math.min(S.maxHearts, S.hearts + 1); }
        else if (id === 'sigil') { S.sigilCharges++; }
        if (S.relics.indexOf(id) < 0) S.relics.push(id);
    }

    function showEnd(won, abandoned) {
        S.screen = 'end';
        S.over = true;
        stopClock();
        clear();
        const t = el('div', 'sk-end');
        const mins = Math.floor((Date.now() - S.runStart) / 60000);
        const secs = Math.floor(((Date.now() - S.runStart) % 60000) / 1000);
        const time = mins + ':' + String(secs).padStart(2, '0');
        t.appendChild(el('div', 'sk-end-emoji', won ? '👑' : '🕯️'));
        t.appendChild(el('div', 'sk-end-title', won ? 'The Ninth Seal shatters' : (abandoned ? 'You climb back to the sun' : 'The crypt keeps you')));
        t.appendChild(el('p', 'sk-end-sub', won
            ? 'The Archivist closes his book on your name. The Number Crypt is empty, and you are its only number now.'
            : (abandoned ? 'Delve #' + S.seed + ' ends on Seal ' + (S.floorIdx + 1) + '. The crypt waits. It is patient.'
                : 'Your last heart gutters out on Seal ' + (S.floorIdx + 1) + '. Delve #' + S.seed + ' is over.')));
        const stats = el('div', 'sk-endstats');
        stats.appendChild(el('div', 'sk-endstat', '✦ ' + S.essence + ' essence'));
        stats.appendChild(el('div', 'sk-endstat', S.glyphsPlaced + ' glyphs inscribed'));
        stats.appendChild(el('div', 'sk-endstat', S.mistakes + ' mistakes'));
        stats.appendChild(el('div', 'sk-endstat', time + ' below ground'));
        t.appendChild(stats);
        const btn = el('button', 'sk-btn sk-btn-big', 'Delve again');
        btn.type = 'button';
        btn.addEventListener('click', startRun);
        t.appendChild(btn);
        wrap.appendChild(t);
    }

    // ---------- coach ----------
    const COACH = [
        'Tap a hollow square to select it.',
        'Now inscribe a glyph: tap a number below, or press 1-' + 4 + ' on a keyboard.',
        'True glyphs seal in gold and wound the Warden. A wrong glyph costs a heart.',
        'The glass above the board is always falling. Inscribe any glyph, true or false, to turn it over. Let it run out and a heart pays. Pause hides the board and stops the sand.',
        'Break the seal by filling every hollow. Between floors you will choose a relic. Now descend.',
    ];

    function coach() {
        if (S.coachStep < 0 || S.coachStep >= COACH.length) { coachEl.style.display = 'none'; ensureClock(); return; }
        coachEl.style.display = 'flex';
        coachEl.innerHTML = '';
        coachEl.appendChild(el('span', 'sk-coach-owl', '🦉'));
        const txt = el('span', 'sk-coach-text', COACH[S.coachStep]);
        coachEl.appendChild(txt);
        const next = el('button', 'sk-coach-next', S.coachStep < COACH.length - 1 ? 'Next' : 'Descend');
        next.type = 'button';
        next.addEventListener('click', () => { S.coachStep++; coach(); });
        coachEl.appendChild(next);
    }

    function toast(msg, ms) {
        if (!toastEl) return;
        toastEl.textContent = msg;
        toastEl.style.display = 'block';
        later(() => { if (toastEl) toastEl.style.display = 'none'; }, ms || 2500);
    }

    // ---------- keyboard ----------
    function onKey(e) {
        if (S.screen !== 'game') return;
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        const k = e.key;
        if (S.paused) {
            if (k === 'p' || k === 'P' || k === 'Escape' || k === 'Enter') { resumeGame(); e.preventDefault(); }
            return;
        }
        if (k >= '1' && k <= '9') {
            const v = parseInt(k, 10);
            if (v <= S.n) { placeDigit(v); e.preventDefault(); }
        } else if (k === 'p' || k === 'P' || k === 'Escape') { pauseGame(); e.preventDefault(); }
        else if (k.indexOf('Arrow') === 0) {
            if (!S.selected) S.selected = [0, 0];
            let r = S.selected[0], c = S.selected[1];
            if (k === 'ArrowUp') r = Math.max(0, r - 1);
            if (k === 'ArrowDown') r = Math.min(S.n - 1, r + 1);
            if (k === 'ArrowLeft') c = Math.max(0, c - 1);
            if (k === 'ArrowRight') c = Math.min(S.n - 1, c + 1);
            selectCell(r, c);
            e.preventDefault();
        }
    }
    document.addEventListener('keydown', onKey);

    function onVis() { if (document.hidden) pauseGame(); }
    document.addEventListener('visibilitychange', onVis);

    showTitle();

    // test/debug handle
    if (typeof window !== 'undefined') window.__sk = S;

    return function unmount() {
        document.removeEventListener('keydown', onKey);
        document.removeEventListener('visibilitychange', onVis);
        stopClock();
        timers.forEach(clearTimeout);
    };
}
