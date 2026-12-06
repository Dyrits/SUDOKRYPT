import { mulberry32, generatePuzzle, boxDims } from './generator.js';

const FLOORS = [
    { name: 'Threshold of Twos', size: 4, clues: 7, warden: { name: 'Pebble Imp', emoji: '👺' }, lore: 'A small thing of gravel and spite guards the way in.' },
    { name: 'Gallery of Echoes', size: 4, clues: 6, warden: { name: 'Echo Bat', emoji: '🦇' }, lore: 'It answers every glyph with a shriek from the dark.' },
    { name: 'Hall of Sixes', size: 6, clues: 15, warden: { name: 'Silt Golem', emoji: '🗿' }, lore: 'River-mud remembers every number ever drowned in it.' },
    { name: 'The Fog Archive', size: 6, clues: 13, mod: 'fog', warden: { name: 'Mist Wraith', emoji: '👻' }, lore: 'Some carved givens sleep under mist. Inscribe beside them to wake them.' },
    { name: 'Cursed Chapel', size: 6, clues: 12, mod: 'curse', warden: { name: 'Hex Abbot', emoji: '🧙' }, lore: 'His liturgy is subtraction. A mistake burns one of your placed glyphs.' },
    { name: 'Descent of Nines', size: 9, clues: 36, edict: true, warden: { name: 'Basalt Knight', emoji: '🛡️' }, lore: 'Nine glyphs. Nine oaths. He has never knelt. His edict binds each turn to a marked line; obey, and the crypt pays half again.' },
    { name: 'The Drowned Ledger', size: 9, clues: 33, mod: 'fog', warden: { name: 'Drowned Scribe', emoji: '📜' }, lore: 'Her ledger is waterlogged. Mist hides the givens again.' },
    { name: 'The Thorn Reliquary', size: 9, clues: 31, mod: 'thorns', edict: true, warden: { name: 'Thorn Saint', emoji: '🌵' }, lore: 'A missed cell is gripped by thorns for a few breaths. The Saint\'s edict binds each turn to a marked line.' },
    { name: 'The Ninth Seal', size: 9, clues: 29, mod: 'curse', edict: true, warden: { name: 'Vow Keeper', emoji: '🗝️' }, lore: 'He keeps the stair down to the deep vaults. A mistake burns one of your placed glyphs, and his edict binds each turn to a marked line.' },
    { name: 'The Pale Nave', size: 12, clues: 60, mod: 'fog', edict: true, warden: { name: 'Pale Cantor', emoji: '🌫️' }, lore: 'Twelve glyphs now, and the mist returns with a choir behind it. Her edict binds each turn to a marked line; obey, and the crypt pays half again.' },
    { name: 'The Briar Scriptorium', size: 12, clues: 58, mod: 'thorns', edict: true, warden: { name: 'Briar Abbess', emoji: '🥀' }, lore: 'Her scriptorium is all thorns and ink. A missed cell is gripped for a few breaths, and her edict binds each turn to a marked line.' },
    { name: 'The Twelfth Seal', size: 12, clues: 56, mod: 'curse', edict: true, boss: true, warden: { name: 'The Archivist', emoji: '💀' }, lore: 'The last Warden keeps the only book with every number. Burn his margins. His edict binds each turn to a marked line.' },
];

// floor numbers after which the peddler opens his shop (Dylan, 02:05: keep the
// size split, shops just before growth = after 2 and 5; the 12x12 vaults get the
// same treatment, so he waits after 9 too)
const SHOP_AFTER_FLOORS = [2, 5, 9];
const SHOP_ITEMS = [
    { id: 'mend', emoji: '❤️', name: 'Mend a Heart', text: 'Knit one lost heart back together.', cost: 600, stock: 2 },
    { id: 'sigil', emoji: '🛡️', name: 'Warding Sigil', text: 'Absorbs your next mistake or run-out glass instead of a heart.', cost: 1000, stock: 1 },
    { id: 'sight', emoji: '👁️', name: 'Rune of Sight', text: 'One extra reveal on the next floor: the true glyph appears in your selected hollow.', cost: 800, stock: 1 },
    { id: 'vial', emoji: '⚗️', name: 'Heart Vial', text: '+1 max heart, and mend one right now.', cost: 1500, stock: 1 },
    { id: 'flash', emoji: '🕯️', name: 'Candleflash', text: 'One glimpse of the whole true grid. Remember fast.', cost: 500, stock: 2 },
    { id: 'torch', emoji: '🔥', name: 'Torch of Revealing', text: 'Burns away all fog on your next foggy floor.', cost: 700, stock: 1 },
];

// The Second Peddler (Chronicle memento): late shop after Seal 6, so a Torch
// can still reach Seal 7's fog and late essence has somewhere to go
const SHOP2_AFTER_FLOOR = 6;
const SHOP2_ITEMS = [
    { id: 'torch', emoji: '🔥', name: 'Torch of Revealing', text: 'Burns away all fog on your next foggy floor.', cost: 700, stock: 2 },
    { id: 'mend', emoji: '❤️', name: 'Mend a Heart', text: 'Knit one lost heart back together.', cost: 600, stock: 2 },
    { id: 'sigil', emoji: '🛡️', name: 'Warding Sigil', text: 'Absorbs your next mistake or run-out glass instead of a heart.', cost: 1000, stock: 1 },
    { id: 'flash', emoji: '🕯️', name: 'Candleflash', text: 'One glimpse of the whole true grid. Remember fast.', cost: 500, stock: 2 },
];

// relics that still do something when taken twice (everything else leaves the pool once owned)
const STACKABLE_RELICS = ['heart', 'sigil', 'candle', 'phoenix'];

// ---------- the Chronicle: lasting records and mementos across delves ----------
const CHRONICLE_KEY = 'sudokrypt.chronicle.v1';
const MEMENTOS = [
    { id: 'candleglow', emoji: '🕯️', name: 'Candleglow', text: 'Begin every delve with one Candleflash.', how: 'Break the Twelfth Seal.' },
    { id: 'peddler2', emoji: '🪙', name: 'The Second Peddler', text: 'Another peddler waits after Seal 6, with stranger stock.', how: 'Win a delve without a single mistake.' },
];

function defaultChronicle() {
    return {
        delves: 0, wins: 0, bestEssence: 0, deepestSeal: 0, flawlessWins: 0, bestWinMs: null,
        unlocked: { candleglow: false, peddler2: false, appeal: false }, memento: null,
    };
}

function loadChronicle() {
    try {
        const raw = localStorage.getItem(CHRONICLE_KEY);
        if (raw) {
            const c = JSON.parse(raw);
            if (c && typeof c === 'object') {
                const d = defaultChronicle();
                return Object.assign(d, c, { unlocked: Object.assign(d.unlocked, c.unlocked || {}) });
            }
        }
    } catch (e) { /* private mode or old data: play without a Chronicle */ }
    return defaultChronicle();
}

function saveChronicle(chronicle) {
    try { localStorage.setItem(CHRONICLE_KEY, JSON.stringify(chronicle)); } catch (e) { /* no storage, no Chronicle */ }
}

const RELICS = [
    { id: 'heart', emoji: '❤️', name: 'Heart Vial', text: '+1 max heart, and mend one right now.' },
    { id: 'lantern', emoji: '🏮', name: 'Lantern of Truths', text: 'Two glyphs reveal themselves at the start of every floor.' },
    { id: 'sigil', emoji: '🛡️', name: 'Warding Sigil', text: 'Absorbs your next mistake or run-out glass instead of a heart. Stackable.' },
    { id: 'stylus', emoji: '✒️', name: 'Gilded Stylus', text: 'Every essence gain is half again as rich (x1.5).' },
    { id: 'hourglass', emoji: '⌛', name: 'Still Hourglass', text: 'Thorns can no longer hold your cells.' },
    { id: 'sight', emoji: '👁️', name: 'Rune of Sight', text: 'One free reveal per floor: the true glyph appears in your selected hollow.' },
    { id: 'sundial', emoji: '⏳', name: 'Gilded Sundial', text: 'The turn glass holds 8 more seconds of sand.' },
    { id: 'obol', emoji: '🪙', name: "Hoarder's Obol", text: 'Sand left in the glass when you inscribe a true glyph mints bonus essence.' },
    { id: 'dareflame', emoji: '🔥', name: 'Dareflame', text: 'The turn glass runs 10 seconds shorter, but all essence gains double.' },
    { id: 'candle', emoji: '🕯️', name: 'Candle of Insight', text: 'Start each floor with a Flash charge. Tap Flash to glimpse the whole true grid for 2s. Taking it again lengthens the glimpse.' },
    { id: 'ladder', emoji: '🪜', name: 'The Ladder', text: 'Four ascending true glyphs in a row (like 3-4-5-6) earn a Candleflash.' },
    { id: 'echo', emoji: '🔁', name: 'Twin Echo', text: 'Two equal true glyphs in a row mint bonus essence.' },
    { id: 'downbeat', emoji: '🎼', name: 'The Downbeat', text: 'Three descending true glyphs in a row (like 5-4-3) pour 3 seconds of sand back into the glass.' },
    { id: 'sandbank', emoji: '🏺', name: 'The Sandbank', text: 'Sand left in the glass when you turn it over carries into the next turn. It stacks without limit.' },
    { id: 'phoenix', emoji: '🪶', name: 'Phoenix Plume', text: 'When your last heart gutters out, you rise again with one heart. One use, then it is ash.' },
    { id: 'lastword', emoji: '📯', name: 'The Last Word', text: 'The glyph that breaks a seal joins your glass: +Xs per turn for the rest of the delve, X being that glyph. Seals stack.' },
    { id: 'mothwing', emoji: '🦋', name: 'Mothwing Lantern', text: 'True glyphs stir the mist diagonally too: fog wakes all around them.' },
    { id: 'anchor', emoji: '⚓', name: 'Anchor of Rhythm', text: 'The first mistake on each floor does not break your combo.' },
    { id: 'scholar', emoji: '🎓', name: "Scholar's Mark", text: "Obeying the Warden's edict pays double essence instead of half again." },
    { id: 'appeal', emoji: '⚖️', name: 'Edict Appeal', text: 'Once per floor, refuse the edict and hear a new one.', locked: true },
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
        relicStacks: {}, flashCharges: 0, peekUntil: 0, fogPeekUntil: 0, seq: [],
        bonusTurnMs: 0, lastPlaced: 0, lastWordGain: 0, linePeek: {},
        edict: null,
        mistakes: 0, glyphsPlaced: 0, runStart: 0,
        chronicle: loadChronicle(),
        appealLeft: 0, anchorSpent: false, torches: 0, diag: false,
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
    // a queued defeat belongs to the delve that queued it: it never lands on an
    // abandoned or replaced delve, and the end screen finalizes only once
    function endLater() {
        const token = S.runToken;
        later(() => { if (token === S.runToken && S.screen === 'game') showEnd(false, false); }, 900);
    }
    function stopClock() { if (clockTimer) { clearInterval(clockTimer); clockTimer = null; } }

    function hasRelic(id) { return S.relics.indexOf(id) >= 0; }

    // names may already carry their article ('The Fog Archive', 'The Archivist')
    function theName(name) { return /^the /i.test(name) ? name : 'The ' + name; }

    // the wide seals run to twelve glyphs: 10-12 wear shapes so a cell
    // never has to hold two digits (keyboard: 1-9, then S, T, C);
    // \uFE0E pins them to text presentation so they never turn into emoji
    function glyph(v) {
        if (v <= 9) return String(v);
        return v === 10 ? '\u25A0\uFE0E' : (v === 11 ? '\u25B2\uFE0E' : '\u25CF\uFE0E');
    }

    // shape glyphs draw small next to digits at the same font size
    function valSpan(cls, v) {
        return el('span', cls + (v > 9 ? ' sk-shape' : ''), glyph(v));
    }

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
        t.appendChild(el('div', 'sk-tag', 'A Sudoku roguelike in twelve seals'));
        const rules = el('div', 'sk-rules');
        rules.innerHTML =
            '<p>You are the Glyphsage. Twelve floors of Sudoku seals stand between you and the bottom of the Number Crypt.</p>' +
            '<p><b>Inscribe true glyphs</b> to wound each floor&#39;s Warden. Break the seal to descend.</p>' +
            '<p><b>The turn glass is always falling.</b> Inscribe any glyph, true or false, to turn it over. Let it run out and a heart pays the toll. Pause whenever you must; the board sleeps under a veil.</p>' +
            '<p><b>Mistakes cost hearts.</b> Lose them all and the crypt keeps you. Choose a relic after every floor. Die, and the delve begins anew.</p>' +
            '<p><b>A peddler waits after Seals ' + SHOP_AFTER_FLOORS.slice(0, -1).join(', ') + ' and ' + SHOP_AFTER_FLOORS[SHOP_AFTER_FLOORS.length - 1] + '.</b> Essence buys mending, wards and reveals, but only for the delve that minted it.</p>';
        t.appendChild(rules);
        if (S.chronicle.delves > 0) t.appendChild(chroniclePanel());
        const btn = el('button', 'sk-btn sk-btn-big', 'Begin the descent');
        btn.type = 'button';
        btn.addEventListener('click', startRun);
        t.appendChild(btn);
        wrap.appendChild(t);
    }

    function mementoActive(id) {
        return S.chronicle.memento === id && !!S.chronicle.unlocked[id];
    }

    function chroniclePanel() {
        const c = S.chronicle;
        const box = el('div', 'sk-chronicle');
        box.appendChild(el('div', 'sk-chronicle-title', '📖 The Chronicle'));
        const recs = el('div', 'sk-chronicle-recs');
        const lines = [
            c.delves + (c.delves === 1 ? ' delve' : ' delves') + ' · ' + c.wins + (c.wins === 1 ? ' win' : ' wins'),
            'Deepest seal: ' + c.deepestSeal + ' of ' + FLOORS.length,
            'Best essence: ✦ ' + c.bestEssence,
        ];
        if (c.flawlessWins > 0) lines.push('Flawless wins: ' + c.flawlessWins);
        if (c.bestWinMs) {
            const m = Math.floor(c.bestWinMs / 60000), s = Math.floor((c.bestWinMs % 60000) / 1000);
            lines.push('Fastest win: ' + m + ':' + String(s).padStart(2, '0'));
        }
        lines.forEach((line) => recs.appendChild(el('div', 'sk-chronicle-rec', line)));
        box.appendChild(recs);
        const mrow = el('div', 'sk-mementos');
        MEMENTOS.forEach((m) => {
            const un = !!c.unlocked[m.id];
            const b = el('button', 'sk-memento-btn' + (un ? '' : ' is-locked') + (c.memento === m.id && un ? ' is-sel' : ''));
            b.type = 'button';
            b.appendChild(el('div', 'sk-memento-head', m.emoji + ' ' + m.name));
            b.appendChild(el('div', 'sk-memento-text', un ? m.text : 'Locked. ' + m.how));
            if (un) {
                b.addEventListener('click', () => {
                    S.chronicle.memento = S.chronicle.memento === m.id ? null : m.id;
                    saveChronicle(S.chronicle);
                    showTitle();
                });
            }
            mrow.appendChild(b);
        });
        box.appendChild(mrow);
        return box;
    }

    function startRun() {
        S.seed = Math.floor(Math.random() * 900000) + 100000;
        S.rand = mulberry32(S.seed);
        S.floorIdx = 0; S.hearts = 3; S.maxHearts = 3; S.essence = 0;
        S.relics = []; S.sigilCharges = 0; S.mistakes = 0; S.glyphsPlaced = 0;
        S.bonusHints = 0;
        S.relicStacks = {}; S.peekUntil = 0; S.seq = [];
        S.bonusTurnMs = 0; S.lastPlaced = 0; S.lastWordGain = 0; S.linePeek = {};
        S.flashCharges = mementoActive('candleglow') ? 1 : 0;
        S.appealLeft = 0; S.anchorSpent = false; S.torches = 0; S.diag = false;
        S.runToken = (S.runToken || 0) + 1;
        S.chronicle.delves++;
        saveChronicle(S.chronicle);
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
        S.anchorSpent = false;
        S.appealLeft = hasRelic('appeal') ? 1 : 0;
        // The Twin Serpents: some 9x9 floors bind both diagonals as well
        S.diag = (n === 9 && S.rand() < 0.4);
        const gen = generatePuzzle(n, def.clues, S.rand, S.diag);
        S.solution = gen.solution;
        S.givens = gen.puzzle.map((row) => row.slice());
        S.user = Array.from({ length: n }, () => Array(n).fill(0));
        S.fogged = Array.from({ length: n }, () => Array(n).fill(false));
        S.hintsLeft = (hasRelic('sight') ? 1 : 0) + S.bonusHints;
        S.bonusHints = 0;
        S.seq = [];
        S.linePeek = {};
        S.edict = null;
        S.fogPeekUntil = 0;
        if (hasRelic('candle')) S.flashCharges++;
        // fog: hide about a third of givens (a lit Torch burns it off first)
        if (def.mod === 'fog') {
            if (S.torches > 0) {
                S.torches--;
                later(() => toast('The Torch of Revealing burns the mist away before it can settle.', 2600), 600);
            } else {
                for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
                    if (S.givens[r][c] && S.rand() < 0.25) S.fogged[r][c] = true;
                }
                // The mist is a memory challenge, never a wall: it shows what
                // it hides for a breath when you arrive (like the Candleflash),
                // and it thins as you inscribe, so every hidden given is always
                // reachable by play alone.
                let anyFog = false;
                for (let r = 0; r < n && !anyFog; r++) for (let c = 0; c < n; c++) if (S.fogged[r][c]) { anyFog = true; break; }
                if (anyFog) {
                    S.fogPeekUntil = Date.now() + 3000;
                    later(() => { if (S.screen === 'game') paintCells(); }, 3000);
                    later(() => toast('The mist swirls and shows what it hides, for a breath. Remember it. It thins as you inscribe.', 2800), 400);
                }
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
            while (revealed < 2 && empt.length) {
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
        if (S.diag) {
            later(() => toast('The Twin Serpents coil through this floor: both diagonals must hold every glyph once.', 4200), 800);
        }
    }

    // ---------- turn clock ----------
    function turnLimit() {
        // 30s reads right up to 6x6; the nine-wide seals take real scanning,
        // and the twelve-wide vaults take more again
        const base = S.n >= 12 ? 55000 : (S.n >= 9 ? 42000 : 30000);
        return base + (hasRelic('sundial') ? 8000 : 0) - (hasRelic('dareflame') ? 10000 : 0) + S.bonusTurnMs;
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
        const [br, bc] = boxDims(S.n);
        const perRow = S.n / bc;
        return Math.floor(r / br) === Math.floor(e.idx / perRow) && Math.floor(c / bc) === e.idx % perRow;
    }

    function zoneCell(kind, idx, i) {
        if (kind === 'row') return [idx, i];
        if (kind === 'col') return [i, idx];
        const [br, bc] = boxDims(S.n);
        const perRow = S.n / bc;
        return [Math.floor(idx / perRow) * br + Math.floor(i / bc), (idx % perRow) * bc + (i % bc)];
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
        const [bbr, bbc] = boxDims(S.n);
        const r0 = Math.floor(r / bbr) * bbr, c0 = Math.floor(c / bbc) * bbc;
        for (let rr = r0; rr < r0 + bbr; rr++) for (let cc = c0; cc < c0 + bbc; cc++) {
            used.add(vis(rr, cc));
        }
        if (S.diag) {
            if (r === c) { for (let i = 0; i < S.n; i++) used.add(vis(i, i)); }
            if (r + c === S.n - 1) { for (let i = 0; i < S.n; i++) used.add(vis(i, S.n - 1 - i)); }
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
            const [bbr, bbc] = boxDims(S.n);
            const r0 = Math.floor(r / bbr) * bbr, c0 = Math.floor(c / bbc) * bbc;
            for (let rr = r0; rr < r0 + bbr; rr++) for (let cc = c0; cc < c0 + bbc; cc++) {
                if (rr !== r || cc !== c) boxCells.push([rr, cc]);
            }
            units.push(rowCells, colCells, boxCells);
            if (S.diag) {
                if (r === c) {
                    const d = [];
                    for (let i = 0; i < S.n; i++) if (i !== r) d.push([i, i]);
                    units.push(d);
                }
                if (r + c === S.n - 1) {
                    const d = [];
                    for (let i = 0; i < S.n; i++) if (i !== r) d.push([i, S.n - 1 - i]);
                    units.push(d);
                }
            }
            for (const unit of units) {
                let fitsElsewhere = false;
                for (const cell of unit) {
                    const ur = cell[0], uc = cell[1];
                    if (S.fogged[ur][uc]) { fitsElsewhere = true; break; } // unread given could hold v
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
        paintAppeal();
    }

    function paintAppeal() {
        if (!appealEl) return;
        const show = S.edict && FLOORS[S.floorIdx].edict && hasRelic('appeal') && S.appealLeft > 0 && !S.over;
        appealEl.style.display = show ? 'inline-block' : 'none';
        if (show) appealEl.textContent = '⚖️ Appeal the edict (' + S.appealLeft + ')';
    }

    // Edict Appeal: refuse the Warden's line once per floor and hear a new one
    function appealEdict() {
        if (S.appealLeft <= 0 || !S.edict || S.over || S.paused) return;
        S.appealLeft--;
        const prev = S.edict;
        issueEdict(prev);
        if (S.edict && S.edict.kind === prev.kind && S.edict.idx === prev.idx) {
            toast('You appeal, but the Warden names the same line again. His patience is not yours.', 2200);
        } else {
            toast('You appeal. The Warden grumbles and names another line.', 2000);
        }
        paintAppeal();
    }

    function issueEdict(refused) {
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
        // an appeal never hands back the refused line while another is fair
        if (refused && zones.length > 1) {
            const rest = zones.filter((z) => !(z.kind === refused.kind && z.idx === refused.idx));
            if (rest.length) { zones.length = 0; rest.forEach((z) => zones.push(z)); }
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

    // the Phoenix Plume: rise once with one heart instead of dying.
    // Each plume held is one rising; the stack counter is the truth, since
    // S.relics holds an id only once no matter how many were taken.
    function cheatDeath() {
        const left = S.relicStacks.phoenix || 0;
        if (left <= 0) return false;
        S.relicStacks.phoenix = left - 1;
        if (S.relicStacks.phoenix === 0) {
            const i = S.relics.indexOf('phoenix');
            if (i >= 0) S.relics.splice(i, 1);
        }
        S.hearts = 1;
        toast('The Phoenix Plume ignites! You rise again with one heart.', 2600);
        paintHud();
        return true;
    }

    function turnTimeout() {
        if (S.over || S.screen !== 'game') return;
        const def = FLOORS[S.floorIdx];
        if (hasRelic('anchor') && !S.anchorSpent) {
            S.anchorSpent = true;
        } else {
            S.combo = 0;
        }
        S.seq = [];
        S.mistakes++;
        if (S.sigilCharges > 0) {
            S.sigilCharges--;
            toast('The sands run out, but the Warding Sigil shatters in your place.', 2400);
        } else {
            S.hearts--;
            toast('The sands run out! ' + theName(def.warden.name) + ' takes a heart. -1 ♥', 2400);
        }
        if (gridEl) {
            gridEl.classList.add('sk-shake');
            later(() => { if (gridEl) gridEl.classList.remove('sk-shake'); }, 500);
        }
        paintHud();
        if (S.hearts <= 0) {
            if (!cheatDeath()) { S.over = true; stopClock(); endLater(); return; }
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
    let gridEl, hudEl, padEl, coachEl, toastEl, hpBarEl, comboEl, clockFillEl, clockLabelEl, veilEl, edictEl, appealEl, serpentEl;

    function renderGame() {
        S.screen = 'game';
        clear();
        const def = FLOORS[S.floorIdx];
        const top = el('div', 'sk-top');
        const fl = el('div', 'sk-floor');
        fl.appendChild(el('div', 'sk-floor-num', 'Seal ' + (S.floorIdx + 1) + ' of ' + FLOORS.length));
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
        const [bbr, bbc] = boxDims(S.n);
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
        appealEl = el('button', 'sk-appeal', '');
        appealEl.type = 'button';
        appealEl.style.display = 'none';
        appealEl.addEventListener('click', appealEdict);
        gamePanel.appendChild(appealEl);
        serpentEl = el('div', 'sk-serpentlabel', '🐍 Twin Serpents: both diagonals must hold every glyph once');
        serpentEl.style.display = S.diag ? 'block' : 'none';
        gamePanel.appendChild(serpentEl);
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
            const b = el('button', 'sk-digit' + (v > 9 ? ' sk-shape' : ''), glyph(v));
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
                    if (S.fogged[r][c] && !peeking && nowMs >= S.fogPeekUntil) {
                        d.classList.add('sk-fog');
                        d.appendChild(el('span', 'sk-fogmark', '~'));
                    } else if (S.fogged[r][c]) {
                        d.classList.add('sk-given', 'sk-peek');
                        d.appendChild(valSpan('sk-val sk-peekval', g));
                    } else {
                        d.classList.add('sk-given');
                        d.appendChild(valSpan('sk-val', g));
                    }
                } else if (!u && peeking) {
                    d.classList.add('sk-peek');
                    d.appendChild(valSpan('sk-val sk-peekval', S.solution[r][c]));
                } else if (u) {
                    d.classList.add('sk-sealed');
                    d.appendChild(valSpan('sk-val', u));
                }
                if (S.thorned[r + ',' + c]) d.classList.add('sk-thorned');
                if (S.diag && (r === c || r + c === n - 1)) d.classList.add('sk-diag');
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
            const [br, bc] = boxDims(S.n);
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
            toast('The Edict holds. Your glyph belongs to ' + edictText(S.edict) + '.', 2600);
            const eEl = document.querySelector('.sk-edictlabel');
            if (eEl) { eEl.classList.remove('sk-edict-pulse'); void eEl.offsetWidth; eEl.classList.add('sk-edict-pulse'); }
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
            if (S.edict) gain = Math.round(gain * (hasRelic('scholar') ? 2 : 1.5));
            S.essence += gain;
            paintCells();
            floatDmg(r, c, dmg);
            // fog reveal around this cell; the mist also thins as you inscribe
            if (FLOORS[S.floorIdx].mod === 'fog') {
                revealFogAround(r, c);
                if (S.glyphsPlaced % 4 === 0) {
                    const hid = [];
                    for (let rr = 0; rr < S.n; rr++) for (let cc = 0; cc < S.n; cc++) if (S.fogged[rr][cc]) hid.push([rr, cc]);
                    if (hid.length) {
                        const rc = hid[Math.floor(S.rand() * hid.length)];
                        S.fogged[rc[0]][rc[1]] = false;
                        const dEl = cellEl(rc[0], rc[1]);
                        if (dEl) dEl.classList.add('sk-unfog');
                        paintCells();
                        toast('The mist thins.', 1200);
                    }
                }
            }
            paintHud();
            if (S.coachStep === 1) { S.coachStep = 2; coach(); }
            if (FLOORS[S.floorIdx].edict) issueEdict();
            if (isSolved()) { later(() => floorComplete(), 450); }
        } else {
            mistake(r, c);
        }
    }

    // Can this fogged floor be finished by forced moves only? Simulates naked
    // singles against the visible givens; each forced placement wakes the mist
    // beside it, exactly as play does. No hidden singles: under mist they are
    // guesswork dressed as logic.
    function revealFogAround(r, c) {
        const n = S.n;
        const dirs = hasRelic('mothwing')
            ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]
            : [[1, 0], [-1, 0], [0, 1], [0, -1]];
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
        if (hasRelic('anchor') && !S.anchorSpent) {
            S.anchorSpent = true;
            later(() => toast('The Anchor of Rhythm holds. Your combo survives.', 1800), 2300);
        } else {
            S.combo = 0;
        }
        S.seq = [];
        S.mistakes++;
        if (S.sigilCharges > 0) {
            S.sigilCharges--;
            toast('The Warding Sigil shatters. Your heart holds.', 2200);
        } else {
            S.hearts--;
            toast(theName(def.warden.name) + ' strikes! -1 ♥', 2200);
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
                toast('The curse burns your ' + glyph(val) + ' elsewhere.', 2200);
            }
        }
        later(() => { d.classList.remove('sk-wrong'); paintCells(); paintHud(); }, 600);
        paintHud();
        if (FLOORS[S.floorIdx].edict && !S.over) issueEdict();
        if (S.hearts <= 0) {
            if (!cheatDeath()) { S.over = true; stopClock(); endLater(); }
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
            toast('Twin Echo! The repeated ' + glyph(q[n - 1]) + ' mints ✦ ' + gain + '.', 1800);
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
        const dur = 2000 + 750 * Math.max(0, stacks - 1);
        S.peekUntil = Date.now() + dur;
        paintCells();
        // update the Flash button in place: rebuilding the pad mid-glimpse makes
        // a click on the old buttons vanish without a word
        const fb = document.querySelector('.sk-flash');
        if (fb) {
            if (S.flashCharges > 0) fb.textContent = '🕯️ Flash (' + S.flashCharges + ')';
            else fb.remove();
        }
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
        t.appendChild(el('div', 'sk-reward-title', theName(def.name) + ' breaks'));
        let sub = theName(def.warden.name) + ' dissolves into loose numerals. You mend a heart and take one relic.';
        if (S.lastWordGain) sub += ' The Last Word: the closing ' + glyph(S.lastWordGain) + ' adds +' + S.lastWordGain + 's to every turn.';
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
                if (SHOP_AFTER_FLOORS.indexOf(cleared) >= 0) {
                    showShop(cleared, SHOP_ITEMS, 'A peddler blocks the stair', 'He trades in candle-smoke and promises. Essence spends here, only on this delve.');
                } else if (cleared === SHOP2_AFTER_FLOOR && mementoActive('peddler2')) {
                    showShop(cleared, SHOP2_ITEMS, 'A second peddler steps from the dark', 'The Chronicle opens doors. His stock is stranger, and your late essence is still good here.');
                } else {
                    descendTo(cleared);
                }
            });
            row.appendChild(card);
        });
        t.appendChild(row);
        wrap.appendChild(t);
    }

    // a beat of cover while the next floor's puzzle is carved (serpent 9x9s can
    // take a moment), so the click never feels like a freeze
    function descendTo(cleared) {
        clear();
        const t = el('div', 'sk-reward');
        t.appendChild(el('div', 'sk-reward-bang', '🕯️'));
        t.appendChild(el('div', 'sk-reward-title', 'The crypt reshapes itself...'));
        wrap.appendChild(t);
        later(() => startFloor(cleared), 60);
    }

    // ---------- peddler shops (essence spends only on this delve) ----------
    function showShop(cleared, items, title, sub) {
        S.screen = 'shop';
        stopClock();
        clear();
        const stock = {};
        items.forEach((it) => { stock[it.id] = it.stock; });
        const t = el('div', 'sk-reward');
        t.appendChild(el('div', 'sk-reward-bang', '🪙'));
        t.appendChild(el('div', 'sk-reward-title', title));
        t.appendChild(el('p', 'sk-reward-sub', sub));
        const bal = el('div', 'sk-shop-bal', '✦ ' + S.essence);
        t.appendChild(bal);
        const row = el('div', 'sk-relics-row');
        t.appendChild(row);
        const cont = el('button', 'sk-btn sk-btn-big', 'Continue the descent');
        cont.type = 'button';
        cont.addEventListener('click', () => descendTo(cleared));

        function paintShop() {
            bal.textContent = '✦ ' + S.essence;
            row.innerHTML = '';
            items.forEach((it) => {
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
                        else if (it.id === 'torch') S.torches++;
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
        // rare relics (Warp/Weft) draw at a tenth of the normal weight and never repeat;
        // relics that do nothing twice leave the pool once owned, and the Edict Appeal
        // stays locked away until the Chronicle says otherwise
        const pool = RELICS.filter((rel) => {
            if (rel.locked && !S.chronicle.unlocked.appeal) return false;
            if (rel.rare && S.relics.indexOf(rel.id) >= 0) return false;
            if (S.relics.indexOf(rel.id) >= 0 && STACKABLE_RELICS.indexOf(rel.id) < 0) return false;
            return true;
        });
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
        if (S.screen === 'end') return;
        S.screen = 'end';
        S.over = true;
        stopClock();
        clear();
        const t = el('div', 'sk-end');
        const mins = Math.floor((Date.now() - S.runStart) / 60000);
        const secs = Math.floor(((Date.now() - S.runStart) % 60000) / 1000);
        const time = mins + ':' + String(secs).padStart(2, '0');
        // the Chronicle keeps what the delve earned
        const c = S.chronicle;
        const newUnlocks = [];
        if (!abandoned) {
            c.deepestSeal = Math.max(c.deepestSeal, S.floorIdx + 1);
        }
        c.bestEssence = Math.max(c.bestEssence, S.essence);
        if (won) {
            c.wins++;
            const ms = Date.now() - S.runStart;
            if (!c.bestWinMs || ms < c.bestWinMs) c.bestWinMs = ms;
            if (S.mistakes === 0) c.flawlessWins++;
            if (!c.unlocked.candleglow) {
                c.unlocked.candleglow = true;
                newUnlocks.push('Candleglow: begin every delve with a Candleflash.');
            }
            if (S.mistakes === 0 && !c.unlocked.peddler2) {
                c.unlocked.peddler2 = true;
                newUnlocks.push('The Second Peddler: a new trader waits after Seal 6.');
            }
            if (c.wins >= 3 && !c.unlocked.appeal) {
                c.unlocked.appeal = true;
                newUnlocks.push('Edict Appeal joins the relic pool.');
            }
        }
        saveChronicle(c);
        t.appendChild(el('div', 'sk-end-emoji', won ? '👑' : '🕯️'));
        t.appendChild(el('div', 'sk-end-title', won ? 'The Twelfth Seal shatters' : (abandoned ? 'You climb back to the sun' : 'The crypt keeps you')));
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
        const recs = el('div', 'sk-endrecs');
        recs.appendChild(el('div', 'sk-endrec', '📖 Chronicle: ' + c.wins + (c.wins === 1 ? ' win' : ' wins') + ' in ' + c.delves + (c.delves === 1 ? ' delve' : ' delves') + ' · deepest seal ' + c.deepestSeal + ' · best essence ✦ ' + c.bestEssence));
        newUnlocks.forEach((u) => recs.appendChild(el('div', 'sk-endrec sk-unlock', '✨ The Chronicle grows: ' + u)));
        t.appendChild(recs);
        const btn = el('button', 'sk-btn sk-btn-big', 'Delve again');
        btn.type = 'button';
        btn.addEventListener('click', startRun);
        t.appendChild(btn);
        const back = el('button', 'sk-btn', 'Return to the title');
        back.type = 'button';
        back.addEventListener('click', showTitle);
        t.appendChild(back);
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
        } else if ((k === 's' || k === 'S') && S.n >= 10) { placeDigit(10); e.preventDefault(); }
        else if ((k === 't' || k === 'T') && S.n >= 11) { placeDigit(11); e.preventDefault(); }
        else if ((k === 'c' || k === 'C') && S.n >= 12) { placeDigit(12); e.preventDefault(); }
        else if (k === 'p' || k === 'P' || k === 'Escape') { pauseGame(); e.preventDefault(); }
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

    // test/debug handle, local builds only: the true grid must not be one
    // console line away on the deployed site
    if (typeof window !== 'undefined' && ['localhost', '127.0.0.1', ''].indexOf(location.hostname) >= 0) {
        window.__sk = S;
        window.__skdbg = { generatePuzzle, mulberry32 };
    }

    return function unmount() {
        document.removeEventListener('keydown', onKey);
        document.removeEventListener('visibilitychange', onVis);
        stopClock();
        timers.forEach(clearTimeout);
    };
            }
