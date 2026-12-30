/* Kodshim Quest — the engine: loop, overworld, dialogue, scripts, save. */
window.Game = (function () {
  const T = 16;
  let VW = 36, VH = 22, W = VW * T, H = VH * T, SCALE = 2;
  const C = window.Content, R = window.Rules, SP = window.Sprites, TL = window.Tiles.made, A = window.Audio2;
  const canvas = document.getElementById('world');
  const g = canvas.getContext('2d');
  const glowC = document.getElementById('glow'), blurC = document.getElementById('blur'), lightC = document.getElementById('light');
  const glowG = glowC.getContext('2d'), blurG = blurC.getContext('2d'), lightG = lightC.getContext('2d');
  const gameEl = document.getElementById('game');
  g.imageSmoothingEnabled = false;
  let motes = [], camTarget = null;   // camTarget: a point the camera looks at during a script
  const ui = document.getElementById('ui');
  const fadeEl = document.getElementById('fade');
  const SAVE_KEY = 'kodshim.quest.v1';

  // ------------------------------------------------------------ state
  const fresh = () => ({ map: 'home', x: 5, y: 6, dir: 'up', hp: 6, maxHp: 6, points: 0, answered: 0, flags: { guided: true }, called: '', seen: {}, reg: {}, seals: [], journal: [], beaten: {}, taught: {}, music: true, musicLevel: 'medium', steps: 0, wins: 0, losses: 0, encounters: 0, helped: 0, missed: {}, moved: {} });
  let S = fresh();
  let map = null, npcs = [], anims = [], player = null, cam = { x: 0, y: 0 }, tick = 0;
  let mode = 'title';          // title | world | script
  let busy = false;            // a script is running
  let particles = [], emotes = [], clouds = [];
  const keys = {};
  const handlers = [];         // input handler stack (topmost gets presses)
  const modal = [];            // the menu layer: while anything is here, it gets every press
  let lastEncounterStep = -10;

  // ------------------------------------------------------------ tiles
  const TILE = {
    '.': { tex: 'grass' }, ',': { tex: 'flowers' }, '"': { tex: 'tall', encounter: true }, 'x': { tex: 'grass_dark' },
    'T': { tex: 'grass', obj: 'tree', solid: true, tall: true }, 't': { tex: 'grass', obj: 'olive', solid: true },
    'Y': { tex: 'grass', obj: 'cypress', solid: true, tall: true }, 'b': { tex: 'grass', obj: 'bush', solid: true },
    'r': { tex: 'grass', obj: 'rock', solid: true }, '=': { tex: 'dirt' }, '*': { tex: 'sand' }, '~': { tex: 'water', solid: true },
    '-': { tex: 'grass', obj: 'fence_h', solid: true }, '|': { tex: 'grass', obj: 'fence_v', solid: true }, '_': { tex: 'dirt' },
    'w': { tex: 'wall_top', solid: true }, 'W': { tex: 'wall', solid: true },
    'R': { tex: 'roof', solid: true }, 'H': { tex: 'plaster', solid: true }, 'n': { tex: 'window', solid: true }, 'D': { tex: 'door' },
    's': { ground: true, obj: 'sign', solid: true, sign: true }, 'S': { tex: 'pave' }, 'P': { tex: 'pave_dark' },
    'G': { tex: 'wall', solid: true, gate: true },
    'h': { ground: true, obj: 'hay', solid: true }, 'o': { ground: true, obj: 'pot', solid: true }, 'l': { ground: true, obj: 'well', solid: true },
    '%': { ground: true, obj: 'stall_top', solid: true }, '&': { ground: true, obj: 'stall', solid: true },
    'C': { tex: 'pave', obj: 'crowd', encounter: true },
    'F': { tex: 'floor_wood' }, 'f': { tex: 'floor_stone' }, 'u': { tex: 'rug' },
    'k': { ground: true, obj: 'shelf', solid: true }, 'm': { ground: true, obj: 'table', solid: true }, 'e': { ground: true, obj: 'bed', solid: true },
    'B': { ground: true, obj: 'board', solid: true, board: true }, '#': { tex: 'void', solid: true },
  };
  const GROUND = { court: 'pave', pasture: 'grass', city: 'pave', home: 'floor_wood', home2: 'floor_wood', pen_house: 'floor_stone', midrash: 'floor_stone' };
  const hash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;
  function tileAt(x, y) { if (!map || x < 0 || y < 0 || x >= map.w || y >= map.h) return '#'; return map.rows[y][x]; }
  function tileInfo(x, y) { return TILE[tileAt(x, y)] || TILE['.']; }
  function gateAt(x, y) { // is (x,y) inside a gate block? returns anchor or null
    for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) if (tileAt(x - dx, y - dy) === 'G') return { ax: x - dx, ay: y - dy, dx, dy };
    return null;
  }
  function isSolid(x, y, who) {
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return true;
    const gt = gateAt(x, y);
    if (gt) return !(gt.dx === 1 && gt.dy === 2);
    const ch = tileAt(x, y);
    // the row under a gate anchor's neighbours ('.' placeholders inside walls) are covered by the gate block above
    if (tileInfo(x, y).solid) return true;
    if (who !== player && player && player.tx === x && player.ty === y) return true;
    for (const n of npcs) if (n !== who && n.tx === x && n.ty === y) return true;
    for (const a of anims) if (a !== who && a.tx === x && a.ty === y) return true;
    return false;
  }

  // ------------------------------------------------------------ map loading
  function loadMap(id, x, y, dir) {
    sighting = null; peekDelay = 110;
    map = window.Maps[id];
    S.map = id; S.x = x; S.y = y; S.dir = dir || 'down';
    player = { tx: x, ty: y, px: x * T, py: y * T, dir: S.dir, moving: false, prog: 0, frame: 0, kind: 'player' };
    npcs = map.npcs.filter(n => !(S.moved[n.id] === 'gone')).map(n => {
      const pos = S.moved[n.id] || {};
      return Object.assign({}, n, { tx: pos.x ?? n.x, ty: pos.y ?? n.y, px: (pos.x ?? n.x) * T, py: (pos.y ?? n.y) * T, dir: pos.dir || n.dir || 'down', moving: false, prog: 0, frame: 0, timer: Math.random() * 90, home: { x: n.x, y: n.y } });
    });
    anims = (map.animals || []).map(a => Object.assign({}, a, { tx: a.x, ty: a.y, px: a.x * T, py: a.y * T, dir: 'left', moving: false, prog: 0, timer: Math.random() * 120, home: { x: a.x, y: a.y } }));
    // A teacher may have walked off their starting tile when the player saved.
    if (isSolid(x, y, player)) {
      const safe = Object.values(DIRS).map(d => [x+d.x, y+d.y]).find(([u,v]) =>
        !isSolid(u,v,player) && !map.warps?.[u + ',' + v]);
      if (safe) {
        S.x = player.tx = safe[0]; S.y = player.ty = safe[1];
        player.px = S.x * T; player.py = S.y * T;
      }
    }
    particles = []; emotes = [];
    clouds = map.outdoor ? [0, 1, 2].map(i => ({ x: Math.random() * map.w * T, y: Math.random() * map.h * T, r: 70 + Math.random() * 60, vx: .12 + Math.random() * .1, vy: .04 })) : [];
    snapCamera();
    A.play(map.music);
    updateHud();
  }

  // ------------------------------------------------------------ input
  const KEYMAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', KeyB: 'book', PageDown: 'pageDown', PageUp: 'pageUp', KeyZ: 'a', Space: 'a', Enter: 'a', NumpadEnter: 'a', KeyX: 'b', Backspace: 'b', Escape: 'start', Tab: 'start', ShiftLeft: 'run', ShiftRight: 'run' };
  window.addEventListener('keydown', e => {
    const act = KEYMAP[e.code]; if (!act || e.ctrlKey || e.altKey || e.metaKey) return;
    e.preventDefault();
    A.resume();
    if (!e.repeat) press(act);          // Z, Space and Enter share an action, so held keys must not block each other
    keys[act] = true;
  });
  window.addEventListener('keyup', e => { const act = KEYMAP[e.code]; if (act) keys[act] = false; });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  let menuOpen = false;
  async function openBook() {
    menuOpen = true;
    try { await window.Sefer.open(); }
    finally { menuOpen = false; }
  }
  const guide = document.getElementById('guide');
  const hint = guide.querySelector('span');
  for (const button of guide.querySelectorAll('button')) {
    button.onclick = () => { button.blur(); A.resume(); press(button.dataset.act); };
  }
  function press(act) {
    if (mode === 'world' && act !== 'run') destination = null;
    if (act === 'save') { if (mode !== 'title' && !fadeEl.classList.contains('on')) saveNow(); return; }
    if (act === 'book') {
      if (document.getElementById('startmenu')) { modal.at(-1)?.('book'); return; }
      if (mode === 'title' || !S.flags.sefer) return;
      if (!menuOpen) return openBook();
      if (!document.getElementById('sefer')) return;
      act = 'b';
    }
    // the main menu opens on any screen except the title; nothing underneath is interrupted
    if (act === 'start' && mode !== 'title' && !menuOpen && !fadeEl.classList.contains('on')) { openMenu(); return; }
    const stack = modal.length ? modal : handlers;
    const h = stack[stack.length - 1];
    if (h) h(act);
  }
  function pushHandler(fn, isModal = false) { const stack = isModal ? modal : handlers; stack.push(fn); return () => { const i = stack.lastIndexOf(fn); if (i >= 0) stack.splice(i, 1); }; }
  function waitPress(accept = ['a'], isModal = false) { return new Promise(res => { const pop = pushHandler(act => { if (accept.includes(act)) { pop(); res(act); } }, isModal); }); }
  // touch
  for (const b of document.querySelectorAll('#touch button')) {
    const dir = b.dataset.dir, btn = b.dataset.btn;
    const down = e => { e.preventDefault(); A.resume(); const act = dir || btn; if (!keys[act]) press(act); keys[act] = true; };
    const up = e => { e.preventDefault(); keys[dir || btn] = false; };
    b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
  }

  // ------------------------------------------------------------ scale
  function resize() {
    const touch = document.getElementById('touch');
    const th = getComputedStyle(touch).display !== 'none' ? touch.offsetHeight + 8 : 0;
    const iw = window.innerWidth, ih = window.innerHeight - th - guide.offsetHeight;
    SCALE = iw >= 1900 && ih >= 1000 ? 3 : iw >= 820 ? 2 : 1;
    VW = Math.max(16, Math.min(38, Math.floor(iw / (T * SCALE)))); VH = Math.max(12, Math.min(24, Math.floor(ih / (T * SCALE))));
    W = VW * T; H = VH * T;
    for (const c of [canvas, glowC, blurC]) { c.width = W; c.height = H; }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    lightC.width = W * SCALE * dpr; lightC.height = H * SCALE * dpr;
    g.imageSmoothingEnabled = false; glowG.imageSmoothingEnabled = false; blurG.imageSmoothingEnabled = false;
    gameEl.style.width = (W * SCALE) + 'px'; gameEl.style.height = (H * SCALE) + 'px';
    document.documentElement.style.setProperty('--s', SCALE);
    // UI scale: full size at about 1150×700 and up, shrinking (not below 0.6) in small windows
    const ui = Math.max(0.6, Math.min(1, Math.min((W * SCALE) / 1150, (H * SCALE) / 700)));
    document.documentElement.style.setProperty('--ui', ui.toFixed(3));
    document.documentElement.style.setProperty('--fb', Math.round(18 * ui) + 'px');
    motes = Array.from({ length: 28 }, () => ({ x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 2.5, p: Math.random() * 6.28, v: .00008 + Math.random() * .00012 }));
    if (player) snapCamera();
  }
  window.addEventListener('resize', resize); resize();

  // ------------------------------------------------------------ UI helpers
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function markup(s) { return esc(s).replace(/\{he:([^}]*)\}/g, '<span class="he">$1</span>'); }
  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
  function fadeOut(ms = 250) { fadeEl.classList.remove('flash'); fadeEl.classList.add('on'); return sleep(ms); }
  function fadeIn(ms = 250) { fadeEl.classList.remove('on'); return sleep(ms); }
  async function flash(times = 2) { for (let i = 0; i < times; i++) { fadeEl.classList.add('flash'); fadeEl.classList.add('on'); await sleep(70); fadeEl.classList.remove('on'); await sleep(70); } fadeEl.classList.remove('flash'); }

  let dlg = null;
  function pages(text) {
    // Prefer complete sentences. Split long lists at a clause, never inside Hebrew markup.
    const limit = W * SCALE < 600 ? 105 : 135;
    const out = [];
    for (const sentence of text.trim().split(/(?<=[.!?]["']?)\s+/)) {
      let line = sentence;
      while (line.length > limit) {
        const cuts = [...line.matchAll(/\{he:[^}]+\}|\s+/g)]
          .filter(m => m.index <= limit && m[0][0] !== '{');
        const cut = cuts.reverse().find(m => m.index >= limit * .5 && /[,;:]/.test(line[m.index-1])) || cuts[0];
        if (!cut) break;
        out.push(line.slice(0, cut.index));
        line = line.slice(cut.index).trimStart();
      }
      const last = out.length - 1;
      if (last >= 0 && out[last].length + line.length < limit) out[last] += ' ' + line;
      else out.push(line);
    }
    return out;
  }
  ui.addEventListener('click', e => {
    if (menuOpen || document.getElementById('choice')) return;
    if (e.target.closest('#dlg, #battle .box .text, #board.lesson')) {
      if (ui.querySelector('#battle .opts:not(.hidden)') && window.Battle.run.current) return;
      press('a');
    }
  });
  async function say(text, opts = {}) {
    if (!dlg) { dlg = el('div', 'panel'); dlg.id = 'dlg'; dlg.innerHTML = '<div class="name"></div><div class="text"></div><div class="arrow" style="display:none"></div>'; ui.appendChild(dlg); }
    const nameEl = dlg.querySelector('.name'), textEl = dlg.querySelector('.text'), arrow = dlg.querySelector('.arrow');
    // Near the bottom of a map the box would hide the speakers, so it moves to the top.
    dlg.classList.toggle('top', !camTarget && !!player && !document.getElementById('board') && player.py - cam.y > H * .62);
    nameEl.style.display = opts.name ? '' : 'none'; nameEl.textContent = opts.name || '';
    for (const page of pages(text)) {
      const html = markup(page);
      // typewriter: reveal progressively by character count of the plain text, while keeping markup intact
      const plain = page; let i = 0, done = false;
      textEl.innerHTML = ''; arrow.style.display = 'none';
      const popSkip = pushHandler(act => { if (act === 'a' || act === 'b') done = true; });
      while (i < plain.length && !done) {
        i += keys.a ? 4 : 2;
        textEl.innerHTML = markup(plain.slice(0, i));
        await sleep(16);
      }
      popSkip();
      textEl.innerHTML = html; arrow.style.display = '';
      if (opts.noWait) { arrow.style.display = 'none'; break; }
      await waitPress(['a', 'b']);
      arrow.style.display = 'none';
      A.sfx('blip');
    }
    if (!opts.keep) closeDlg();
  }
  function closeDlg() { if (dlg) { dlg.remove(); dlg = null; } }
  async function choice(options, opts = {}) {
    const box = el('div', 'panel'); box.id = 'choice';
    const menu = el('div', 'menu'); box.appendChild(menu);
    options.forEach((o, i) => menu.appendChild(el('div', 'item' + (i === 0 ? ' sel' : ''), markup(o))));
    ui.appendChild(box);
    let sel = 0;
    const items = [...menu.children];
    const render = () => items.forEach((it, i) => it.classList.toggle('sel', i === sel));
    items.forEach((it, i) => it.addEventListener('click', () => { sel = i; render(); press('a'); }));
    const res = await new Promise(resolve => {
      const pop = pushHandler(act => {
        if (act === 'up') { sel = (sel + options.length - 1) % options.length; render(); A.sfx('blip'); }
        else if (act === 'down') { sel = (sel + 1) % options.length; render(); A.sfx('blip'); }
        else if (act === 'a') { pop(); A.sfx('confirm'); resolve(sel); }
        else if ((act === 'b' || act === 'start') && opts.cancel !== false) { pop(); A.sfx('cancel'); resolve(opts.cancelIndex ?? options.length - 1); }
      });
    });
    box.remove();
    return res;
  }
  let toastTimer = null;
  function toast(msg) {
    let t = document.getElementById('toast'); if (t) t.remove();
    t = el('div', 'panel', markup(msg)); t.id = 'toast'; ui.appendChild(t);
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 2200);
  }
  async function board(html) {
    const b = el('div', 'panel', html); b.id = 'board'; b.style.backgroundImage = `url(${window.Sefer.parchment()})`; b.style.backgroundSize = '512px 512px'; ui.appendChild(b);
    await say('Click here or press Enter / Z to close the board.');
    b.remove();
  }

  // ------------------------------------------------------------ HUD
  let hud = null;
  function updateHud() {
    if (!hud) { hud = el('div'); hud.id = 'hud'; ui.appendChild(hud); }
    hud.style.display = mode === 'title' ? 'none' : '';
    let h = '<div class="hearts">';
    for (let i = 0; i < S.maxHp; i++) h += `<img class="heart" src="${(i < S.hp ? SP.get('heart') : SP.get('heart_empty')).toDataURL()}">`;
    h += '</div>';
    for (const s of S.seals) h += `<img class="seal" src="${SP.get('seal:' + s).toDataURL()}" title="${C.SEALS[s].en}">`;
    h += `<span class="area">${map ? esc(map.name) : ''}</span>`;
    hud.innerHTML = h;
    document.getElementById('score').textContent = '★ ' + S.points + (S.points === 1 ? ' pt' : ' pts');
    document.getElementById('score').title = S.points + ' correct out of ' + S.answered + ' answers';
    guide.hidden = mode === 'title';
    guide.querySelector('[data-act=book]').hidden = !S.flags.sefer;   // Elazar hands it over after the first scroll
  }

  const tasks = {
    pasture: ['five_species', 'calendar', 'names_sheep', 'names_goats', 'names_cattle', 'birds', 'mum'],
    city: ['four_kinds', 'olah_rules', 'chatat_rules', 'eimurin', 'asham_rules', 'shelamim_rules', 'kedushah', 'tzibur'],
    court: ['birth', 'rank', 'means', 'nazir', 'metzora', 'meilah'],
  };
  const HELP_GOAL = 3;   // pilgrims to serve correctly before the court test
  function unread(n) {
    return (n.lessons || [n.lesson || (n.role === 'calendar' && 'calendar')]).some(id => id && !S.taught[id]);
  }
  function direction(x, y) {
    const dx = x - player.tx, dy = y - player.ty;
    return (dy < 0 ? '↑' : dy > 0 ? '↓' : '') + (dx < 0 ? '←' : dx > 0 ? '→' : '');
  }
  function teacherOf(id) {
    return npcs.find(n => n.lesson === id || n.lessons?.includes(id) || n.role === id) ||
      (map.id === 'pasture' && id === 'five_species' ? { tx: 4, ty: 33, name: 'Elazar’s house' } : null);
  }
  function objective() {
    if (document.getElementById('sefer')) return '← → Chapters · ↑ ↓ Entries · Scroll or PgDn · X closes';
    if (document.getElementById('help')) return 'Scroll to read · X returns to menu';
    if (menuOpen) return '↑ ↓ Choose · Enter / Z select · X back';
    if (ui.querySelector('#choice, #battle .opts:not(.hidden)') && (!ui.querySelector('#battle') || window.Battle.run.current))
      return 'Click an option or use arrows and Enter / Z';
    if (busy) return handlers.length > 1 ? 'Click or press Enter / Z to continue' : '\u00a0';
    if (destination) return 'Click to change course  ·  X to stop';
    const f = facing(), ch = tileAt(f.x, f.y);
    const n = nearby();
    if (sighting && sighting.x === f.x && sighting.y === f.y) return 'Click or Enter / Z  ·  Look closer';
    const action = n ? 'Talk to ' + (n.name || n.trainer?.name || 'pilgrim') :
      ch === 'B' ? 'Study the boards' : ch === 's' ? 'Read sign' :
      ch === 'k' || (ch === 'm' && map.id === 'home') ? 'Read scrolls' : '';
    if (map.id === 'home' && S.taught.five_species && (ch === 'm' || ch === 'k')) return '↓ Click the door to leave · Click scrolls to review';
    if (n && n.lessons && unread(n)) return 'New · ' + C.LESSONS[n.lessons.find(id => !S.taught[id])].title + ' · Click or Enter';
    if (n && unread(n)) return 'New lesson from ' + n.name + ' · Click or Enter';
    if (n && !n.role?.startsWith('gatekeeper') && (n.lesson || n.lessons || n.role === 'calendar')) return 'Review with ' + n.name + ' · Click or Enter';
    if (action) return 'Click or Enter / Z  ·  ' + action + (map.id === 'home' && S.taught.five_species ? '  ·  ↓ Exit' : '');
    if (!goal && tasks[map.id]) return 'Three seals earned! Explore, or practice with Avner';
    if (!goal) return '↓ Leave through the door  ·  Arrows / WASD to walk';
    return direction(goal.x, goal.y) + ' ' + goal.text;
  }

  // ------------------------------------------------------------ the next step
  // The hint line names the goal. Before Rivka's lesson there is one gold arrow;
  // after it, everyone with a lesson to teach has one.
  // Who calls out when a grass animal stumps a player who has not had their lesson.
  const CALLS = {
    names_sheep: { place: 'in the sheep pen', first: 'Hey! It sounds like you could learn a thing or two about sheep. Come meet me in the sheep pen!', again: 'Another tricky sheep? Come see me in the sheep pen!' },
    names_goats: { place: 'in the goat pen', first: 'Hey there! It sounds like you could learn a thing or two about goats. Come meet me in the goat pen!', again: 'Those goats again! Come see me in the goat pen.' },
    names_cattle: { place: 'in the cattle pen', first: 'Ho there! It sounds like you could learn a thing or two about cattle. Come meet me in the cattle pen!', again: 'The cattle got you again? Come see me in the cattle pen.' },
    birds: { place: 'at the bird stall', first: 'Yoo-hoo! It sounds like you could learn a thing or two about birds. Come meet me at my stall, near the big gate!', again: 'Another bird mix-up? Come see me at my stall!' },
    mum: { place: 'at the big gate', first: 'Trainee! That animal had a blemish. Come see me at the big gate, and I’ll teach you to spot them.', again: 'You missed another blemish. Come see me at the big gate!' },
  };
  function pastureStep() {
    if (!S.taught.five_species) return { lesson: 'five_species' };
    if (!S.flags.firstAnimal) return { find: 'first' };
    if (!S.taught.calendar) return { lesson: 'calendar' };
    const left = tasks.pasture.filter(id => !S.taught[id]);
    if (left.length) return left.includes(S.called) ? { lesson: S.called, called: true } : { left };
    return regCount() < 8 ? { find: 'any' } : { test: true };
  }
  function pastureText(step) {
    if (step.find === 'first') return { text: 'Something is moving in the tall grass. Go and see!', say: 'Something is moving in the tall grass. Go and see!' };
    if (step.find) return { text: 'Find new animals in the tall grass · ' + regCount() + '/8 names', say: 'You have ' + regCount() + ' names in your Sefer. Find eight, and Shimon will test you.' };
    if (step.test) return { text: 'You’re ready! Take Shimon’s test at the big gate', say: 'You’re ready! Go and take Shimon’s test at the big gate.' };
    if (step.lesson === 'five_species') return { text: 'Read the scroll in Elazar’s house', say: 'Read the scroll on my table first.' };
    if (step.lesson === 'calendar') return { text: 'Talk to Rivka the record-keeper', say: 'Go and see Rivka. She’s between the sheep pen and the tall grass.' };
    const done = tasks.pasture.filter(id => S.taught[id]).length + '/' + tasks.pasture.length + ' lessons';
    if (step.called) { const to = C.LESSONS[step.lesson].who + ' ' + CALLS[step.lesson].place; return { text: 'Go and see ' + to + ' · ' + done, say: 'Go and see ' + to + '.' }; }
    return { text: 'Follow a gold arrow, or explore the tall grass · ' + done, say: 'Look for the gold arrows. Those people have something to teach you!' };
  }
  const nearest = list => list.reduce((a, b) => Math.hypot(b.tx - player.tx, b.ty - player.ty) < Math.hypot(a.tx - player.tx, a.ty - player.ty) ? b : a);
  function findGoal() {
    const at = (x, y, text, say) => ({ x, y, text, say: say || text });
    if (map.id === 'home') {
      if (!S.flags.intro) return null;
      return S.taught.five_species ? at(5, 8, 'Go outside', 'The door is right there.') : at(4.5, 4, 'Read the scroll on the table');
    }
    if (map.id === 'pasture') {
      if (S.seals.includes('egel')) return at(19, 3, 'Go through the gate to Yerushalayim');
      const step = pastureStep(), t = pastureText(step);
      if (step.find) {
        if (sighting) return at(sighting.x, sighting.y, t.text, t.say);
        if (tileAt(player.tx, player.ty) === '"') return { text: t.text, say: t.say, x: player.tx, y: player.ty, here: true };
        let best = null, near = 1e9;
        map.rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === '"') { const d = Math.abs(x - player.tx) + Math.abs(y - player.ty); if (d < near) { near = d; best = [x, y]; } } });
        return at(...best, t.text, t.say);
      }
      const who = step.test ? npcs.find(n => n.role === 'gatekeeper1') : step.left ? nearest(step.left.map(teacherOf)) : teacherOf(step.lesson);
      return { ...t, x: who.tx, y: who.ty, who, called: step.called };
    }
    if (!tasks[map.id]) return null;
    if (map.id === 'city' && S.seals.includes('gedi')) return null;
    if (map.id === 'city' && S.seals.includes('zachar')) return at(19, 3, 'Go through the north gate to meet the pilgrims');
    if (map.id === 'court' && S.seals.includes('gedi')) return null;
    const ids = tasks[map.id], left = ids.filter(id => !S.taught[id]);
    const to = (who, text, say) => ({ x: who.tx, y: who.ty, who, text, say });
    if (left.length) return to(nearest(left.map(teacherOf)), 'Talk to anyone with a gold arrow · ' + (ids.length - left.length) + '/' + ids.length + ' lessons', 'Look for the gold arrows. Those people have something to teach you!');
    if (map.id === 'court' && S.helped < HELP_GOAL) {
      return to(nearest(npcs.filter(n => n.role === 'customer')), 'Help the pilgrims choose their korbanos · ' + S.helped + '/' + HELP_GOAL, 'Now help three pilgrims choose their korbanos.');
    }
    const keeper = npcs.find(n => n.role?.startsWith('gatekeeper'));
    return to(keeper, 'You’re ready! Take ' + keeper.name + '’s test', 'You’re ready! Go and take ' + keeper.name + '’s test.');
  }
  // Everyone who gets a gold arrow.
  let pointing = null;                       // someone a speaker is pointing out
  function marked() {
    if (pointing) return [pointing];
    if (busy || !goal) return busy ? [] : npcs.filter(n => tasks[map.id] && unread(n));
    if (map.id === 'pasture' && !S.taught.calendar) return goal.here ? [] : [goal.who || { tx: goal.x, ty: goal.y }];
    const list = npcs.filter(unread);
    if (map.id === 'pasture' && !S.taught.ages) list.push({ tx: 34, ty: 33 });      // Avigdor, inside the cowherd's hut
    if (map.id === 'court' && !list.length && S.helped < HELP_GOAL) list.push(...npcs.filter(n => n.role === 'customer'));
    if (!goal.here && !list.includes(goal.who)) list.push(goal.who || { tx: goal.x, ty: goal.y });
    return list;
  }
  let goal = null, goalText = '';
  function updateGoal() {
    goal = map && player && mode !== 'title' ? findGoal() : null;
    if (busy || !goal || goal.text === goalText) return;
    goalText = goal.text;
    hint.classList.remove('new'); void hint.offsetWidth; hint.classList.add('new');
  }

  // ------------------------------------------------------------ progress helpers
  function recordAnswer(correct) {
    S.answered++;
    if (correct) S.points++;
    updateHud();
    save();
  }
  function damage(n = 1) { S.hp = Math.max(0, S.hp - n); updateHud(); }
  function healOne() { S.hp = Math.min(S.maxHp, S.hp + 1); updateHud(); }
  function heal() { S.hp = S.maxHp; updateHud(); }
  function markSeen(key) { if (!S.seen[key]) { S.seen[key] = true; } }
  function register(key) { markSeen(key); if (!S.reg[key]) { S.reg[key] = Date.now(); save(); return true; } return false; }
  function regCount() { return C.ANIMAL_ORDER.filter(k => !C.ANIMALS[k].bonus && S.reg[k]).length; }
  // Keep the original key for slot one, including saves from earlier versions.
  let slot = 1, saveWarning = false;
  const HOME = { map: 'home', x: 5, y: 6, dir: 'up' };
  function saveNow() {
    if (save()) { A.sfx('save'); toast('Saved in slot ' + slot + (busy ? ' · Resume on the map' : '')); }
    else toast('Save failed. Keep this page open.');
  }
  const slotKey = n => n === 1 ? SAVE_KEY : SAVE_KEY + '.' + n;
  function save() {
    // The spot to return to when the hearts run out: never the middle of a test.
    if (S.hp > 0 && !document.getElementById('battle')) S.spot = { map: S.map, x: S.x, y: S.y, dir: S.dir };
    if (!slot) return false;
    try {
      const snapshot = { ...S, savedAt: Date.now() };
      if (!S.hp) Object.assign(snapshot, S.spot || HOME, { hp: S.maxHp });
      localStorage.setItem(slotKey(slot), JSON.stringify(snapshot));
      saveWarning = false;
      return true;
    } catch {
      if (!saveWarning) toast('Saving unavailable. Keep this page open.');
      saveWarning = true;
      return false;
    }
  }
  function readSlot(n) {
    try {
      const d = JSON.parse(localStorage.getItem(slotKey(n)));
      if (!d) return null;
      if (!window.Maps[d.map] || !Array.isArray(d.seals)) return { unavailable: true };
      const saved = Object.assign(fresh(), d);
      // Saves from before the guided opening have already done these steps.
      if (!saved.flags.guided) Object.assign(saved.flags, { guided: true }, saved.flags.intro && { sefer: true, metYair: true, firstAnimal: true, city: true, court: true });
      return saved;
    } catch { return { unavailable: true }; }
  }

  // ------------------------------------------------------------ scripts
  async function runScript(fn) {
    if (busy) return; destination = null; busy = true; mode = 'script';
    try { await fn(); } catch (e) { console.error(e); closeDlg(); }
    busy = false; mode = 'world'; updateHud();
  }
  // A lesson comes in short parts, each with one quick check.
  async function teach(id, who) {
    const L = C.LESSONS[id], name = who || L.who;
    const visual = ['calendar', 'five_species', 'four_kinds'].includes(id) ? lessonBoard(id) : null;
    const reveal = step => {
      if (visual) visual.dataset.at = step;
      for (const cell of visual?.querySelectorAll('[data-step]') || []) {
        cell.setAttribute('aria-hidden', Number(cell.dataset.step) > step);
        cell.classList.toggle('revealed', Number(cell.dataset.step) <= step);
        cell.classList.toggle('current', Number(cell.dataset.step) === step);
      }
    };
    let step = 0;
    try {
      for (const part of L.parts) {
        for (const line of part.lines) { reveal(step++); await say(line, { name, keep: true }); }
        if (part.check) await quickCheck(part.check, name);
      }
    } finally {
      visual?.remove();
      closeDlg();
    }
    const first = !S.taught[id];
    if (first) {
      S.taught[id] = true; S.journal.push(id); if (S.called === id) S.called = '';
      toast('Sefer · ' + (tasks.court.includes(id) ? 'Cases' : 'Lessons') + ' · ' + L.title);
      A.sfx('save');
    }
    save();
    return first;
  }
  async function quickCheck(check, name) {
    while (true) {
      const opts = R.shuffle([check.yes, ...check.no]);
      await say(check.q, { name, keep: true, noWait: true });
      if (opts[await choice(opts, { cancel: false })] === check.yes) { A.sfx('correct'); toast('✓ That’s right!'); return; }
      A.sfx('wrong');
      await say('Not quite. ' + check.why, { name, keep: true });
    }
  }
  // Finish a lesson, then point to what comes next.
  async function lessonFrom(n, id) {
    if (!await teach(id, n.name)) return;
    updateGoal();
    if (id === 'calendar') await say('Now go and meet the others! Everyone with a gold arrow has something to teach you.', { name: n.name });
    else if (n.lessons && unread(n)) await say('Come talk to me again. There’s more to learn!', { name: n.name });
    else if (goal && (['four_kinds', 'birth'].includes(id) || !tasks[map.id].some(t => !S.taught[t]))) await say(goal.say, { name: n.name });
  }
  async function warp(to) {
    A.sfx('door');
    await fadeOut();
    loadMap(to.map, to.x, to.y, to.dir);
    if (window.Maps[to.map].heal && S.hp < S.maxHp) { heal(); A.sfx('heal'); toast('You rest a moment. Your hearts are restored.'); }
    save();
    await fadeIn();
    await arrive();
  }
  // ---- someone to show the player around each new place
  const look = async (x, y) => { camTarget = { x: x * T + 8, y: y * T + 8 }; await sleep(1100); };
  // The first step from (x0,y0) toward (x,y): beside it, or onto it with `onto`.
  function stepToward(ent, x, y, onto = false) {
    const queue = [{ x: ent.tx, y: ent.ty }], visited = new Set([ent.ty * map.w + ent.tx]);
    for (let i = 0; i < queue.length; i++) {
      const at = queue[i];
      for (const dir in DIRS) {
        const nx = at.x + DIRS[dir].x, ny = at.y + DIRS[dir].y, key = ny * map.w + nx;
        if (nx === x && ny === y && !onto) return at.first || 'here:' + dir;
        if (visited.has(key) || isSolid(nx, ny, ent) || map.warps?.[nx + ',' + ny]) continue;
        if (nx === x && ny === y) return at.first || dir;
        visited.add(key); queue.push({ x: nx, y: ny, first: at.first || dir });
      }
    }
    return null;
  }
  async function comeOver(n) {
    A.sfx('exclaim'); emotes.push({ ent: n, text: '!', t: 45 });
    await sleep(600);
    while (n.moving || player.moving) await sleep(16);
    n.pace = 2.5;
    for (let guard = 0; guard < 80; guard++) {
      const dir = stepToward(n, player.tx, player.ty);
      if (!dir) break;
      if (dir.startsWith('here:')) { n.dir = dir.slice(5); break; }
      if (!tryMove(n, dir)) break;
      while (n.moving) await sleep(16);
    }
    n.pace = 1; n.goHome = true;
    player.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[n.dir];
  }
  async function arrive() {
    if (map.id === 'pasture' && !S.flags.metYair) return meetYair();
    if (map.id === 'city' && !S.flags.city && !S.taught.four_kinds) {
      const n = npcs.find(n => n.id === 'nechunya'), name = n.name;
      await comeOver(n);
      await say('Welcome to Yerushalayim! I’m Nechunya.', { name, keep: true });
      await say('You know your animals. Now let’s see what each one is for.', { name });
      S.flags.city = true; save();
      return lessonFrom(n, 'four_kinds');
    }
    if (map.id === 'court' && !S.flags.court && !S.taught.birth) {
      const n = npcs.find(n => n.id === 'court_birth'), name = n.name;
      await comeOver(n);
      await say('Oh, a trainee! People here need help choosing the right korban.', { name, keep: true });
      await say('First, listen to our stories. I’ll go first!', { name });
      S.flags.court = true; save();
      return lessonFrom(n, 'birth');
    }
  }
  async function meetYair() {
    const n = npcs.find(n => n.id === 'yair'), name = 'Yair';
    await comeOver(n);
    await say('Hey, you’re the new trainee! I’m Yair. I’m a trainee too.', { name, keep: true });
    try {
      await look(19, 5);
      await say('See that gate? Yerushalayim is on the other side.', { name, keep: true });
      await say('Shimon guards it. To get in, you have to know your animals.', { name, keep: true });
      await look(19, 17);
      await say('Now see the tall grass in the middle of the field? Be careful in there!', { name, keep: true });
      await say('Wild animals hide in it. Walk through, and one may jump out and test you!', { name, keep: true });
      sighting = { x: 17, y: 28, animal: R.randomAnimal({ species: 'deer' }), kind: 'deer', age: 0 };
      await look(17, 28);
      spawnRustle(17 * T + 8, 28 * T + 12); A.sfx('rustle');
      for (let i = 0; i < 40; i++) { sighting.age++; await sleep(16); }
      await say('Look! There’s one now.', { name, keep: true });
    } finally { camTarget = null; }
    await say('Go and see what it is! Follow the gold arrow.', { name });
    S.flags.metYair = true; save();
  }
  async function afterFirstAnimal() {
    const n = npcs.find(n => n.id === 'yair'), name = 'Yair';
    S.flags.firstAnimal = true; save();
    await comeOver(n);
    await say('A deer! It’s kosher to eat, but it’s not one of the five.', { name, keep: true });
    await say('To learn about the others, you need teachers.', { name, keep: true });
    try {
      pointing = npcs.find(n => n.id === 'rivka');
      await look(pointing.tx, pointing.ty);
      await say('That’s Rivka. The gold arrow means she has something to teach you.', { name, keep: true });
    } finally { camTarget = null; pointing = null; }
    await say('One more tip. If you’re stuck on a question, open your Sefer!', { name });
  }
  // Out of hearts: go back to the last save or rest at Elazar's. Nothing learned is lost.
  async function faint() {
    await say('You’re out of hearts!', { keep: true, noWait: true });
    const rest = await choice(['Continue from last save', 'Rest at Elazar’s house'], { cancel: false });
    closeDlg();
    await fadeOut();
    const spot = !rest && S.spot || HOME;
    loadMap(spot.map, spot.x, spot.y, spot.dir);
    heal(); S.losses++; save();
    await fadeIn();
    A.sfx('heal');
    if (rest) await say('Sit and rest. Mistakes are how you learn!', { name: 'Elazar HaKohen' });
    else toast('Back at your last save, with full hearts.');
  }

  // ---- lesson boards (Beis Midrash)
  const BOARDS = {
    // Two views of one timeline from birth: whole years, then a closer look at the first 60 days.
    calendar: `<h3>Rivka’s calendar</h3>
      <div class="years">
        <div class="walk"><div class="walker"><i data-sprite="lamb"></i><em>Just born</em><em>60 days old · still its 1st year</em><em>First birthday!</em></div></div>
        <b></b>
        <u data-step="1">Born</u><u data-step="3">1st birthday</u><u data-step="5">2nd birthday</u><u data-step="6">3rd birthday</u>
        <b>We say</b>
        <span data-step="1" class="say">0 years old</span><span data-step="3" class="say">1 year old</span><span data-step="5" class="say">2 years old</span><span data-step="6" class="say">3 years old</span>
        <b>Torah counts</b>
        <span data-step="1" class="count">1st year</span><span data-step="3" class="count">2nd year</span><span data-step="5" class="count">3rd year</span><span data-step="6" class="count">4th year</span>
        <b class="gap">Sheep, goats</b>
        <span data-step="4" class="gap">Young</span><span data-step="4" class="gap">Adult</span><span data-step="6" class="gap stop two">Zaken · too old</span>
        <b>Cattle</b>
        <span data-step="4">Young</span><span data-step="4">Adult</span><span data-step="5">Adult</span><span data-step="6" class="stop">Zaken</span>
      </div>
      <div class="days">
        <div class="walk"><div class="walker"><i data-sprite="lamb"></i></div></div>
        <u data-step="7">Born</u><u data-step="9">Day 8</u><u data-step="10">Day 30</u><u data-step="7" class="end">Day 60</u>
        <span data-step="8" class="stop">Too young</span><span data-step="9" class="wait">Allowed</span><span data-step="10">Even better</span>
        <span data-step="7" class="count whole">All of this is in the 1st year</span>
      </div>`,
    four_kinds: `<h3>The four kinds</h3><div class="offerings">
      <div data-step="1"><b>Olah</b><span class="he">עוֹלָה</span>Burnt offering</div>
      <div data-step="2"><b>Chatas</b><span class="he">חַטָּאת</span>Sin offering</div>
      <div data-step="3"><b>Asham</b><span class="he">אָשָׁם</span>Guilt offering</div>
      <div data-step="4"><b>Shelamim</b><span class="he">שְׁלָמִים</span>Peace offering</div>
      <div data-step="5">Individual offerings · Pesach, Bechor, Maaser</div>
    </div>`,
    five_species: `<h3>The five species</h3><div class="flock">
      <div data-step="1" data-sprite="cow">Cattle</div>
      <div data-step="1" data-sprite="ram">Sheep</div>
      <div data-step="1" data-sprite="buck">Goats</div>
      <div data-step="2" data-sprite="turtledove">Turtledove</div>
      <div data-step="2" data-sprite="pigeon">Young pigeon</div>
    </div>`,
    names: `<h3>Names and ages (Maaseh HaKorbanos 1:11, 1:14)</h3><table><tr><th></th><th>Cattle</th><th>Sheep</th><th>Goats</th></tr>
      <tr><th>♂ first year</th><td>egel <span class="he">עֵגֶל</span></td><td>keves <span class="he">כֶּבֶשׂ</span></td><td>gedi / se'ir izim <span class="he">גְּדִי</span></td></tr>
      <tr><th>♀ first year</th><td>eglah <span class="he">עֶגְלָה</span></td><td>kivsah <span class="he">כִּבְשָׂה</span></td><td>gediyah / se'irah <span class="he">גְּדִיָּה</span></td></tr>
      <tr><th>♂ grown</th><td>par (shor) <span class="he">פַּר</span></td><td>ayil <span class="he">אַיִל</span> from day 31 of yr 2<br><b>days 1–30 of yr 2: pilgas</b></td><td>sa'ir / tayish <span class="he">שָׂעִיר</span>, all of yr 2</td></tr>
      <tr><th>♀ grown</th><td>parah <span class="he">פָּרָה</span></td><td>rachel <span class="he">רָחֵל</span></td><td>ez <span class="he">עֵז</span></td></tr>
      <tr><th>Too old (zaken)</th><td>after 3 full years</td><td>after 2 full years</td><td>after 2 full years</td></tr></table>
      <p>Valid from day 8; lechatchilah from day 30 (not bechor, pesach, maaser). Hours count, through zerikah. Any mum: pasul.<br>Turtledove: fit only grown. Pigeon: fit only young. Start of tzihuv: both unfit. Birds: sex and ordinary blemishes do not matter; a missing limb, dried wing or blinded eye does.</p>`,
    kinds: `<h3>The four kinds (Maaseh HaKorbanos 1:8–1:11, 1:15)</h3><table><tr><th></th><th>Olah <span class="he">עוֹלָה</span></th><th>Chatas <span class="he">חַטָּאת</span></th><th>Asham <span class="he">אָשָׁם</span></th><th>Shelamim <span class="he">שְׁלָמִים</span></th></tr>
      <tr><th>Cattle</th><td class="y">♂ only</td><td class="n">not for an individual*</td><td class="n">no</td><td class="y">♂ or ♀</td></tr>
      <tr><th>Sheep</th><td class="y">♂ only</td><td class="y">♀ first year (kivsah)</td><td class="y">♂ only (ayil; keves for nazir, metzora)</td><td class="y">♂ or ♀</td></tr>
      <tr><th>Goats</th><td class="y">♂ only</td><td class="y">♀ first year (se'irah)</td><td class="n">no</td><td class="y">♂ or ♀</td></tr>
      <tr><th>Birds</th><td class="y">♂ or ♀</td><td class="y">in the cases the Torah names</td><td class="n">no</td><td class="n">no</td></tr></table>
      <p>*An individual's standard chatas is a female in its first year ("ez bas shenasah", Bamidbar 15:27) and not cattle, except the nasi (first-year male goat), the kohen mashiach (bull) and the kohen gadol on Yom Kippur (bull).</p>`,
    kedushah: `<h3>Kodshei kodashim and kodashim kalim (1:17, 5:2, 10:3–10:7)</h3><table><tr><th></th><th>Kodshei kodashim</th><th>Kodashim kalim</th></tr>
      <tr><th>Which</th><td>olah, chatas, asham, the two Shavuos lambs</td><td>an individual's shelamim (and todah), bechor, maaser, pesach</td></tr>
      <tr><th>Shechitah</th><td>north of the mizbeach only</td><td>anywhere in the Azarah</td></tr>
      <tr><th>Eaten by</th><td>male kohanim (olah: no one; hide to kohanim)</td><td>shelamim, maaser: anyone tahor (kohanim get chazeh and shok of shelamim)<br>bechor: kohanim and their households<br>pesach: only those registered for it</td></tr>
      <tr><th>Where</th><td>in the Azarah</td><td>anywhere in Yerushalayim</td></tr>
      <tr><th>How long</th><td>that day and the night after</td><td>two days and a night (todah: a day and a night; pesach: that night until midnight)</td></tr></table>
      <p>Eimurin (burned on the mizbeach from chatas, asham, shelamim): the fat on the innards, the two kidneys with their fat and the flank fat, the lobe of the liver; from a sheep also the alyah.</p>`,
  };

  // ---- NPC interaction
  function lessonBoard(id) {
    const sheet = el('div', 'panel lesson', BOARDS[id]);
    sheet.id = 'board';
    sheet.style.backgroundImage = `url(${window.Sefer.parchment()})`;
    for (const slot of sheet.querySelectorAll('[data-sprite]')) {
      const image = new Image();
      image.src = window.Art.get(slot.dataset.sprite).toDataURL();
      image.alt = '';
      slot.prepend(image);
    }
    ui.appendChild(sheet);
    return sheet;
  }

  async function talkTo(n) {
    const name = n.name;
    // face the player
    n.dir = player.dir === 'up' ? 'down' : player.dir === 'down' ? 'up' : player.dir === 'left' ? 'right' : 'left';
    if (n.role === 'mentor') return mentor(n);
    if (n.role === 'gatekeeper1') return gatekeeper1(n);
    if (n.role === 'gatekeeper2') return gatekeeper2(n);
    if (n.role === 'gatekeeper3') return gatekeeper3(n);
    if (n.role === 'customer') return helpPilgrim();
    if (n.role === 'calendar') return lessonFrom(n, 'calendar');
    if (n.id === 'yair') { updateGoal(); return say(goal.say, { name: 'Yair' }); }
    if (n.role === 'board') {
      await say('Welcome to the Beis Midrash! Which board would you like to see?', { name });
      const i = await choice(['Names and ages', 'The four kinds', 'Holiness, place, time', 'Nothing now']);
      if (i === 0) await board(BOARDS.names); else if (i === 1) await board(BOARDS.kinds); else if (i === 2) await board(BOARDS.kedushah);
      return;
    }
    if (n.trainer) {
      if (S.beaten[n.id]) return say(n.trainer.after, { name: n.trainer.name });
      const unheard = trainerNeeds(n);
      if (unheard.length) return say(`I have some questions for you, but first learn from ${teachers(unheard)}. Then come back to me.`, { name: n.trainer.name });
      return trainerBattle(n);
    }
    if (n.lesson) return lessonFrom(n, n.lesson);
    if (n.lessons) {
      const titles = n.lessons.map(id => (S.taught[id] ? 'Review · ' : 'New · ') + C.LESSONS[id].title);
      await say('Shalom, trainee. What shall I teach you?', { name });
      const i = await choice([...titles, 'Nothing now']);
      if (i < titles.length) await lessonFrom(n, n.lessons[i]);
      return;
    }
    if (n.say) { for (const line of n.say) await say(line, { name, keep: true }); closeDlg(); }
  }

  const teachers = ids => [...new Set(ids.map(id => C.LESSONS[id].who))].join(', ');
  // A pilgrim challenges only once the lessons behind the questions have been heard.
  const trainerNeeds = n => [...new Set(n.trainer.questions.map(id => R.byId(id).lesson))].filter(id => !S.taught[id]);
  // After a test, name the lessons behind the misses.
  async function reviewTip(res, name) {
    const ids = [...new Set(res.missed)];
    if (!ids.length) return;
    await say('Look these up in your Sefer: ' + ids.map(id => C.LESSONS[id].title + ' (' + C.LESSONS[id].who + ')').join('; ') + '.', { name });
  }
  async function helpPilgrim() {
    const heard = tasks.court.filter(id => S.taught[id]);
    if (!heard.length) return say('I need help choosing my offering. Hear the stories of the people with gold arrows first, then come and find me.', { name: 'Pilgrim' });
    const order = R.pilgrimCase(heard);
    const res = await window.Battle.run({ type: 'case', arena: 'city', name: order.who.toUpperCase(), kind: order.who === 'The king' ? 'gadol' : R.WOMEN.includes(order.who) ? 'woman2' : 'pilgrim2', questions: order.questions, level: 3,
      intro: 'The stall has four choices. Read each one, then pick the one that fits.' });
    if (res.correct === res.total) {
      S.helped++; save();
      await say(S.helped === HELP_GOAL ? 'Exactly right! That makes three. If you have heard every story, Kohen Avner is ready for you.' : 'Exactly right! Thank you, trainee.', { name: 'Pilgrim' });
    } else { save(); await say('Now I know which one to bring. Thank you! Ask another pilgrim and try again.', { name: 'Pilgrim' }); }
  }

  async function mentor(n) {
    const name = 'Elazar HaKohen';
    if (!S.flags.intro) {
      await say('Shalom! You must be my new trainee.', { name, keep: true });
      await say('You want to reach the Beis Hamikdash. You’ll have to learn your way there!', { name, keep: true });
      await say('The main work there is bringing korbanos, sacrifices.', { name, keep: true });
      await say('We’ll start with the animal korbanos. So you need to know your animals.', { name, keep: true });
      await say('But I’m not going to sit here and tell you everything. You have to go and explore!', { name, keep: true });
      await say('Start with the scroll on my table.', { name });
      S.flags.intro = true; save(); updateHud();
      return;
    }
    if (S.hp < S.maxHp) { heal(); A.sfx('heal'); await say('Sit and rest. There, your hearts are full again.', { name, keep: true }); }
    if (!S.taught.five_species) return say('The scroll is right here on my table. Have a look!', { name });
    if (!S.flags.sefer) return giveSefer();
    if (!S.seals.includes('egel')) return say(pastureText(pastureStep()).say, { name });
    if (!S.seals.includes('zachar')) return say('You have the Egel seal! Keep learning from the teachers in Yerushalayim.', { name });
    await say(S.seals.includes('gedi') ? 'Three seals! You can always go back to Avner to practice.' : 'Two seals! Go through the north gate of the city to meet the pilgrims.', { name });
  }
  async function giveSefer() {
    const name = 'Elazar HaKohen';
    await say('Five kinds. Good! Now go and meet them.', { name, keep: true });
    await say('Take this Sefer. Everything you learn will go inside it.', { name });
    S.flags.sefer = true; save(); updateHud(); A.sfx('fanfare');
    await say('✦ You received your SEFER!');
    await say('The door is right there. Go explore!', { name });
  }

  async function gatekeeper1(n) {
    const name = n.name;
    if (S.seals.includes('egel')) return say('The gate is open to you, trainee. Keep the seal close.', { name });
    if (!S.taught.mum) {
      await say('Halt! No animal passes this gate until I check it. Here’s what I look for.', { name });
      await teach('mum', name);
    }
    const need = tasks.pasture.filter(id => !S.taught[id]);
    const rc = regCount();
    if (need.length || rc < 8) {
      if (need.length) await say(`Before I test you, learn from ${teachers(need)}.`, { name, keep: true });
      if (rc < 8) await say(`Your Sefer has ${rc} names. Find eight in the tall grass, then come back.`, { name, keep: true });
      closeDlg();
      return;
    }
    await say('Eight names, and you’ve heard all the teachers. Let’s see if you can inspect like I do!', { name, keep: true });
    if (!S.taught.ages) await say('Avigdor, in the cowherd’s hut, can teach you more about ages. But you don’t have to go.', { name, keep: true });
    await say('Five questions, then three animals to inspect.', { name, keep: true });
    await say('Three mistakes end the test and cost a heart. Ready?', { name, keep: true, noWait: true });
    const go = await choice(['I’m ready', 'Not yet']);
    closeDlg();
    if (go) return;
    const qs = R.curatedSet(1, 5, S.taught, S.missed);
    const res = await window.Battle.run({ type: 'gate', arena: 'gate', name: 'MEVAKER SHIMON', kind: 'gadol', questions: qs, animals: 3, level: 1, intro: 'Mevaker Shimon wants to see your inspection!' });
    if (res.won) {
      S.seals.push('egel'); S.wins++; S.moved[n.id] = { x: 17, y: 4, dir: 'right' }; n.tx = 17; n.px = 17 * T; n.dir = 'right';
      A.sfx('fanfare'); updateHud();
      await say('Well inspected! You have the eye. Take this.', { name, keep: true });
      await say('✦ You received the EGEL SEAL {he:עֵגֶל}!', { keep: true });
      closeDlg();
      await teach('seals', name);
      await say('The gate is open. Go on, Yerushalayim is waiting!', { name });
      heal(); save();
    } else {
      await say('Not yet. Practice a little more and come back.', { name });
      await reviewTip(res, name);
      if (S.hp <= 0) await faint(); else save();
    }
  }
  async function gatekeeper2(n) {
    const name = n.name;
    if (S.seals.includes('zachar')) return say('The Zachar seal! Well earned. Step through the arch just north of me to meet the pilgrims.', { name });
    const need = tasks.city.filter(id => !S.taught[id]);
    if (need.length) {
      await say('This is the gate of the Azarah. To pass, you need to know the four kinds of korban.', { name, keep: true });
      await say('Look for the gold arrows. Those people can teach you!', { name });
      return;
    }
    await say('Eight questions. Three mistakes end the test and cost one heart. We go back over anything you miss.', { name });
    const qs = R.curatedSet(2, 6, S.taught, S.missed);
    const res = await window.Battle.run({ type: 'gate', arena: 'gate', name: 'KOHEN GAMLIEL', kind: 'gadol', questions: qs, generated: 2, level: 2, intro: 'Kohen Gamliel tests you at the gate of the Azarah!' });
    if (res.won) {
      S.seals.push('zachar'); S.wins++; A.sfx('fanfare'); updateHud();
      await say('Olah, chatas, asham, shelamim: you know them. Take the second seal.', { name, keep: true });
      await say('✦ You received the ZACHAR SEAL {he:זָכָר}!', { keep: true });
      await say('Now go through the arch behind me. The pilgrims need your help!', { name });
      heal(); save();
    } else {
      await say('Go to the Beis Midrash, read the boards, and return.', { name });
      await reviewTip(res, name);
      if (S.hp <= 0) await faint(); else save();
    }
  }
  async function gatekeeper3({ name }) {
    const missing = tasks.court.filter(id => !S.taught[id]);
    if (missing.length) return say('Hear these stories first: ' + teachers(missing) + '.', { name });
    const repeat = S.seals.includes('gedi');
    if (!repeat && S.helped < HELP_GOAL) return say(`Now put the stories to use. Help ${HELP_GOAL} pilgrims in this court without a mistake, then come to me. So far: ${S.helped}.`, { name });
    await say('Nine cases: six offerings to choose and three questions. Three mistakes end the test and cost one heart. We go back over anything you miss.', { name });
    const result = await window.Battle.run({ type: 'gate', arena: 'gate', name: 'KOHEN AVNER', kind: 'gadol',
      questions: [...R.caseSet(tasks.court), ...R.curatedSet(3, 3, S.taught, S.missed)], level: 3, intro: 'Kohen Avner unfolds the list of offerings.' });
    if (result.won) {
      if (!repeat) S.seals.push('gedi');
      S.wins++; heal(); save(); A.sfx('fanfare');
      await say(repeat ? 'Well judged, trainee!' : 'You earned the GEDI SEAL {he:גדי}! All three seals are yours. You can practice here or return to the city through the south door.', { name });
    } else {
      await say('Come back when you’re ready to try again.', { name });
      await reviewTip(result, name);
      if (!S.hp) await faint(); else save();
    }
  }
  async function trainerBattle(n) {
    const tr = n.trainer;
    await say(tr.intro, { name: tr.name });
    const qs = tr.questions.map(id => R.byId(id));
    const res = await window.Battle.run({ type: 'trainer', arena: map.id === 'city' ? 'city' : 'pasture', name: tr.name.toUpperCase(), kind: n.kind, questions: qs, maxStrikes: 2, level: map.encounters === 'l2' ? 2 : 1, intro: `${tr.name} challenges you!` });
    if (res.won) { S.beaten[n.id] = true; S.wins++; await say(tr.lose, { name: tr.name }); save(); }
    else { n.cooldown = 480; await say('Come back when you have learned more. Go on, I will give you time.', { name: tr.name }); await reviewTip(res, tr.name); if (S.hp <= 0) await faint(); else save(); }
  }
  // One visible animal at a time. A selected animal waits for the player.
  let sighting = null, peekDelay = 110;
  const peekDuration = 300;
  function updateGrass() {
    if (map.id !== 'pasture') return;
    const finding = !!goal && !S.seals.includes('egel') && pastureStep().find === 'first';
    // The very first animal waits to be found.
    if (sighting && finding && Math.abs(sighting.x - player.tx) + Math.abs(sighting.y - player.ty) < 26) { sighting.age = Math.min(sighting.age + 1, peekDuration - 30); return; }
    if (sighting) {
      if (destination?.sighting === sighting) sighting.age = Math.min(sighting.age, peekDuration - 30);
      else if (++sighting.age >= peekDuration) {
        sighting = null;
        peekDelay = 240 + Math.floor(Math.random() * 360);
      }
      return;
    }
    if (finding) peekDelay = Math.min(peekDelay, 45);
    if (--peekDelay > 0) return;
    const spots = [];
    for (let y = Math.ceil(cam.y / T) + 1; y < (cam.y + H) / T - 1; y++) {
      for (let x = Math.ceil(cam.x / T); x < (cam.x + W) / T - 1; x++) {
        if (tileAt(x, y) !== '"' || isSolid(x, y, player)) continue;
        const distance = Math.abs(player.tx - x) + Math.abs(player.ty - y);
        if (distance >= 2 && distance <= 20) spots.push({ x, y, distance });
      }
    }
    if (!spots.length) { peekDelay = 45; return; }
    if (finding) spots.sort((a, b) => a.distance - b.distance).splice(25);
    const { x, y } = R.pick(spots);
    const animal = grassAnimal();
    const kind = R.isBird(animal.species) ? 'bird' : animal.species;
    sighting = { x, y, animal, kind, age: 0 };
    spawnRustle(x*T + 8, y*T + 12);
  }

  // Until Rivka's lesson, only animals that can never be korbanos. After it, anything.
  function grassAnimal() {
    const { find } = S.seals.includes('egel') ? {} : pastureStep();
    if (find === 'first') return R.randomAnimal({ species: 'deer' });
    if (!S.taught.calendar || Math.random() < .2) return R.randomAnimal({ species: R.pick(Object.keys(C.PASTURE_ONLY)) });
    let a;
    // While names are still missing, lean toward animals not yet in the Sefer.
    for (let tries = find === 'any' && Math.random() < .7 ? 12 : 1; tries > 0; tries--) {
      a = R.randomAnimal();
      if (!S.reg[R.nameOf(a)]) break;
    }
    return a;
  }
  // The lesson that would have helped with a missed grass animal, if not heard yet.
  function lessonFor(a, kinds) {
    if (!kinds.length || C.PASTURE_ONLY[a.species]) return null;
    const names = R.isBird(a.species) ? 'birds' : { sheep: 'names_sheep', goat: 'names_goats', cattle: 'names_cattle' }[a.species];
    const id = R.fitness(a) === 'mum' && !kinds.includes('name') ? 'mum' : names;
    return [id, names].find(id => !S.taught[id]) || null;
  }
  // Back on the map, the right teacher calls the player over.
  async function callOver(id) {
    const n = teacherOf(id), seen = 'call_' + id;
    S.called = id;
    if (S.flags[seen]) return say(CALLS[id].again, { name: n.name });
    S.flags[seen] = true;
    pointing = n;
    try {
      await look(n.tx, n.ty);
      await say(CALLS[id].first, { name: n.name });
    } finally { camTarget = null; pointing = null; }
  }

  function drawSighting(ox, oy) {
    const { x, y, kind, age } = sighting;
    const dx = x*T - ox, dy = y*T - oy;
    const rise = Math.min(1, age / 20, (peekDuration - age) / 20);
    const lift = Math.round(((kind === 'bird' ? 12 : 10) + Math.sin(age / 14)) * rise);
    const sprite = C.PASTURE_ONLY[kind] ? window.Art.peek(kind, player.tx > x)
      : SP.get('small:' + kind + (player.tx > x ? ':r' : ':l'));
    // Crop at the grass line, with a few foreground blades across the chest.
    g.save();
    g.beginPath(); g.rect(dx, dy - 6, T, T); g.clip();
    g.drawImage(sprite, dx, dy + 10 - lift);
    g.restore();
    g.fillStyle = '#488042';
    for (const i of [2, 6, 11, 14]) g.fillRect(dx + i, dy + 8 + i % 3, 1, 3);
  }

  async function wildEncounter(seen) {
    sighting = null; peekDelay = 240;
    S.encounters++; lastEncounterStep = S.steps;
    A.sfx('encounter');
    await flash(2);
    if (map.encounters === 'l1') {
      const animal = seen || grassAnimal();
      const res = await window.Battle.run({ type: 'wild', arena: 'pasture', animal, level: 1 });
      if (!S.flags.firstAnimal) return afterFirstAnimal();
      const id = lessonFor(animal, res.kinds);
      if (id) await callOver(id);
    } else {
      const res = await window.Battle.run({ type: 'wild2', arena: 'city', level: 2 });
    }
    if (S.hp <= 0) await faint(); else save();
  }

  // The five species are learned from the scrolls in Elazar's house (any shelf works).
  async function readScrolls() {
    if (!S.taught.five_species) {
      await teach('five_species', 'Scroll');
      if (map.id === 'home' && !S.flags.sefer) await giveSefer();
      return;
    }
    if (map.id !== 'home') return say('Scrolls of Vayikra and the Mishnah, well thumbed.');
    await say('The scroll on the five species. Read it again?', { keep: true, noWait: true });
    const i = await choice(['Read it again', 'Not now']);
    closeDlg();
    if (i === 0) await teach('five_species', 'Scroll');
  }

  // ------------------------------------------------------------ interaction
  // A click follows the same tile-by-tile movement as the keyboard. Recheck
  // the shortest route at each step because teachers and animals can wander.
  let destination = null;
  canvas.addEventListener('click', e => {
    if (mode !== 'world' || busy || menuOpen || !player) return;
    A.resume();
    const rect = canvas.getBoundingClientRect();
    const px = (e.clientX - rect.left) * W / rect.width + Math.round(cam.x);
    const py = (e.clientY - rect.top) * H / rect.height + Math.round(cam.y);
    let x = Math.floor(px / T), y = Math.floor(py / T);
    if (sighting && x === sighting.x && py >= sighting.y*T - 5 && py < (sighting.y+1)*T) {
      destination = { x, y: sighting.y, sighting };
      return;
    }
    const person = npcs.find(n => px >= n.px && px < n.px + T &&
      py >= n.py - (unread(n) ? 24 : 4) && py < n.py + T - 4);
    const target = person || anims.find(a => px >= a.px && px < a.px + T && py >= a.py && py < a.py + T);
    if (target) { x = target.tx; y = target.ty; }
    const gate = gateAt(x, y);
    if (gate && !target) { x = gate.ax + 1; y = gate.ay + 2; }
    const talk = !!target || !!map.signs?.[x + ',' + y] || 'Bkmel&%h'.includes(tileAt(x, y));
    destination = talk || !isSolid(x, y, player) ? { x, y, target, talk } : null;
  });

  function followClick() {
    const { target, talk } = destination;
    const x = target?.tx ?? destination.x, y = target?.ty ?? destination.y;
    const queue = [{ x: player.tx, y: player.ty }];
    const visited = new Set([player.ty * map.w + player.tx]);
    for (let i = 0; i < queue.length; i++) {
      const at = queue[i];
      if (!talk && at.x === x && at.y === y) {
        if (at.first) tryMove(player, at.first);
        else destination = null;
        return;
      }
      for (const dir in DIRS) {
        const nx = at.x + DIRS[dir].x, ny = at.y + DIRS[dir].y;
        if (talk && nx === x && ny === y) {
          if (at.first) tryMove(player, at.first);
          else {
            destination = null;
            player.dir = dir;
            interact();
          }
          return;
        }
        const key = ny * map.w + nx;
        if (visited.has(key) || isSolid(nx, ny, player)) continue;
        // Don't accidentally walk through a doorway on the way to another tile.
        if (map.warps?.[nx + ',' + ny] && (nx !== x || ny !== y)) continue;
        visited.add(key);
        queue.push({ x: nx, y: ny, first: at.first || dir });
      }
    }
    destination = null;
    toast('No clear path. Try another spot.');
  }

  function facing() { const d = DIRS[player.dir]; return { x: player.tx + d.x, y: player.ty + d.y }; }
  const DIRS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
  let wantTalk = -99;
  // The person Enter would reach: the one faced, or else anyone right beside the player.
  function nearby() {
    const f = facing();
    const n = npcs.find(n => n.tx === f.x && n.ty === f.y);
    if (n || map.signs?.[f.x + ',' + f.y] || 'Bkmel&%h'.includes(tileAt(f.x, f.y))) return n;
    return npcs.find(n => Math.abs(n.tx - player.tx) + Math.abs(n.ty - player.ty) === 1);
  }
  function interact() {
    const n = nearby();
    if (n) player.dir = n.tx < player.tx ? 'left' : n.tx > player.tx ? 'right' : n.ty < player.ty ? 'up' : 'down';
    const f = facing();
    if (sighting && sighting.x === f.x && sighting.y === f.y) return tryMove(player, player.dir);
    if (n) return runScript(() => talkTo(n));
    const an = anims.find(a => a.tx === f.x && a.ty === f.y);
    if (an) return runScript(() => say(an.kind === 'bird' ? 'The bird tilts its head at you.' : an.kind === 'sheep' ? 'Baa. It chews, unbothered. (Name the ones in the tall grass; these belong to the shepherds.)' : an.kind === 'goat' ? 'Meh-eh-eh. It tries to eat your sleeve.' : 'Moo. It is enormous up close.'));
    const key = `${f.x},${f.y}`;
    if (map.signs && map.signs[key]) return runScript(() => say(map.signs[key]));
    const ch = tileAt(f.x, f.y);
    if (ch === 'B') return runScript(async () => { const i = await choice(['Names and ages', 'The four kinds', 'Holiness, place, time', 'Close']); if (i === 0) await board(BOARDS.names); else if (i === 1) await board(BOARDS.kinds); else if (i === 2) await board(BOARDS.kedushah); });
    if (ch === 'k' || (ch === 'm' && map.id === 'home')) return runScript(readScrolls);
    if (ch === 'e') return runScript(() => say('A bed. You could rest here. (Your hearts are restored whenever you enter a house.)'));
    if (ch === 'm') return runScript(() => say('A table with a map of the Azarah scratched on it. "North" is marked with an arrow.'));
    if (ch === 'l') return runScript(() => say('A well. The water is cold and sweet.'));
    if (ch === '&' || ch === '%') return runScript(() => say(map.id === 'city' ? 'A stall selling animals for korbanos. "Fit for olah!" the merchant calls. "Check it yourself," says the sign.' : 'Chanah\'s bird stall: turtledoves in one cage, young pigeons in another. "Look at the neck feathers," reads the sign.'));
    if (ch === 'h') return runScript(() => say('Hay. Something is chewing on the other side of it.'));
  }

  // ------------------------------------------------------------ movement
  function tryMove(ent, dir) {
    ent.dir = dir;
    const d = DIRS[dir], nx = ent.tx + d.x, ny = ent.ty + d.y;
    if (isSolid(nx, ny, ent)) return false;
    ent.moving = true; ent.prog = 0; ent.from = { x: ent.tx, y: ent.ty }; ent.tx = nx; ent.ty = ny;
    return true;
  }
  function stepEntity(ent, speed) {
    if (!ent.moving) return false;
    ent.prog += speed;
    const d = DIRS[ent.dir];
    if (ent.prog >= T) { ent.prog = T; ent.moving = false; ent.px = ent.tx * T; ent.py = ent.ty * T; ent.frame = (ent.frame + 1) % 2; return true; }
    ent.px = ent.from.x * T + d.x * ent.prog; ent.py = ent.from.y * T + d.y * ent.prog;
    return false;
  }
  function onPlayerArrived() {
    S.steps++; S.x = player.tx; S.y = player.ty; S.dir = player.dir;
    const ch = tileAt(player.tx, player.ty);
    const key = `${player.tx},${player.ty}`;
    if (ch === '"' || ch === 'C') { A.sfx('rustle'); spawnRustle(player.px + 8, player.py + 14); }
    else if (ch === '=' || ch === '*') spawnDust(player.px + 8, player.py + 15);
    // warps
    let wp = map.warps?.[key];
    if (wp?.map === 'home2') S.houseDoor = { x: player.tx, y: player.ty + 1 };
    if (wp && map.id === 'home2' && S.houseDoor) wp = { ...wp, ...S.houseDoor };
    if (wp) {
      if (map.id === 'home' && !S.flags.sefer) {
        runScript(async () => { await say(S.taught.five_species ? 'Wait! I have something for you.' : 'Not so fast! Read the scroll on my table first.', { name: 'Elazar HaKohen' }); tryMove(player, 'up'); if (S.taught.five_species) await giveSefer(); });
        return;
      }
      if (wp.requires && !S.seals.includes(wp.requires.replace('seal_', ''))) {
        runScript(async () => { await say(wp.locked); const back = { up: 'down', down: 'up', left: 'right', right: 'left' }[player.dir]; tryMove(player, back); });
        return;
      }
      if (wp.done) { runScript(async () => { await say(wp.done); const back = { up: 'down', down: 'up', left: 'right', right: 'left' }[player.dir]; tryMove(player, back); }); return; }
      runScript(() => warp(wp));
      return;
    }
    if (sighting && player.tx === sighting.x && player.ty === sighting.y) {
      const seen = sighting.animal;
      runScript(() => wildEncounter(seen));
      return;
    }
    // trainers' line of sight
    for (const n of npcs) {
      if (!n.trainer || S.beaten[n.id] || n.cooldown > 0) continue;
      if (inSight(n) && !trainerNeeds(n).length) { runScript(() => trainerApproach(n)); return; }
    }
    // encounters
    if (!destination?.sighting && TILE[ch] && TILE[ch].encounter && map.encounters && S.steps - lastEncounterStep > 3 && Math.random() < 0.16) {
      runScript(wildEncounter);
    }
  }
  function inSight(n) {
    const d = DIRS[n.dir]; const sight = n.trainer.sight || 4;
    for (let i = 1; i <= sight; i++) {
      const x = n.tx + d.x * i, y = n.ty + d.y * i;
      if (player.tx === x && player.ty === y) return true;
      if (tileInfo(x, y).solid) return false;
    }
    return false;
  }
  async function trainerApproach(n) {
    A.sfx('exclaim');
    emotes.push({ ent: n, text: '!', t: 50 });
    await sleep(700);
    // walk toward the player until adjacent
    const d = DIRS[n.dir];
    for (let guard = 0; guard < 10; guard++) {
      const nx = n.tx + d.x, ny = n.ty + d.y;
      if (nx === player.tx && ny === player.ty) break;
      if (!tryMove(n, n.dir)) break;
      while (n.moving) await sleep(16);
    }
    player.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[n.dir];
    await trainerBattle(n);
  }

  // ------------------------------------------------------------ particles
  function spawnDust(x, y) { for (let i = 0; i < 3; i++) particles.push({ x: x + (Math.random() - .5) * 6, y, vx: (Math.random() - .5) * .4, vy: -.2 - Math.random() * .3, t: 18, col: 'rgba(200,170,120,.8)' }); }
  function spawnRustle(x, y) { for (let i = 0; i < 5; i++) particles.push({ x: x + (Math.random() - .5) * 10, y: y - Math.random() * 6, vx: (Math.random() - .5) * .8, vy: -.4 - Math.random() * .5, t: 22, col: 'rgba(120,200,90,.9)' }); }

  // Herders and animals stay off a pen's gate and the tile inside it, so the way in is never blocked.
  const byGate = (x, y) => tileAt(x, y) === '_' || tileAt(x, y + 1) === '_';

  // ------------------------------------------------------------ update
  function update() {
    tick++;
    if (player && tick % 4 === 0) {
      updateGoal();
      const label = objective();
      if (hint.textContent !== label) hint.textContent = label;
      const bookButton = guide.querySelector('[data-act=book]');
      const bookLabel = ui.querySelector('#sefer') ? 'Close · B' : 'Sefer · B';
      if (bookButton.textContent !== bookLabel) bookButton.textContent = bookLabel;
      const menuButton = guide.querySelector('[data-act=start]');
      const menuLabel = menuOpen ? 'Back · Esc' : 'Menu · Esc';
      if (menuButton.textContent !== menuLabel) menuButton.textContent = menuLabel;
    }
    if (!map || !player || menuOpen) return;
    if (mode === 'world' && !busy && !modal.length && !menuOpen) {
      updateGrass();
      if (!player.moving && tick - wantTalk < 20) { wantTalk = -99; interact(); }
      if (!busy && !player.moving) {
        const dir = keys.up ? 'up' : keys.down ? 'down' : keys.left ? 'left' : keys.right ? 'right' : null;
        if (dir) { destination = null; tryMove(player, dir); }
        else if (destination) followClick();
      }
    }
    if (player) {
      const speed = (keys.run || keys.b) ? 3 : 2;
      if (stepEntity(player, speed)) onPlayerArrived();
    }
    // npcs
    for (const n of npcs) {
      if (n.cooldown > 0 && !busy) n.cooldown--;
      if (n.moving) { stepEntity(n, n.pace || 1); continue; }
      if (n.goHome && !busy) {
        const dir = n.tx === n.home.x && n.ty === n.home.y ? null : stepToward(n, n.home.x, n.home.y, true);
        if (!dir || !tryMove(n, dir)) n.goHome = false;
        continue;
      }
      if (!n.wander || busy || Math.abs(n.tx - player.tx) + Math.abs(n.ty - player.ty) <= 2) continue;
      if (--n.timer > 0) continue;
      n.timer = 60 + Math.random() * 120;
      const dirs = ['up', 'down', 'left', 'right'];
      const dir = dirs[Math.floor(Math.random() * 4)];
      const d = DIRS[dir], nx = n.tx + d.x, ny = n.ty + d.y;
      if (Math.abs(nx - n.home.x) <= n.wander && Math.abs(ny - n.home.y) <= n.wander && !TILE[tileAt(nx, ny)].encounter && tileAt(nx, ny) !== 'D' && !byGate(nx, ny)) tryMove(n, dir); else n.dir = dir;
    }
    for (const a of anims) {
      if (a.moving) { stepEntity(a, .6); continue; }
      if (busy || !a.r) continue;
      if (--a.timer > 0) continue;
      a.timer = 90 + Math.random() * 200;
      const dirs = ['up', 'down', 'left', 'right'];
      const dir = dirs[Math.floor(Math.random() * 4)];
      const d = DIRS[dir], nx = a.tx + d.x, ny = a.ty + d.y;
      if (Math.abs(nx - a.home.x) <= a.r && Math.abs(ny - a.home.y) <= a.r && !isSolid(nx, ny, a) && !TILE[tileAt(nx, ny)].encounter && !byGate(nx, ny)) { tryMove(a, dir); if (dir === 'left' || dir === 'right') a.face = dir; }
    }
    // camera
    const cx = (camTarget?.x ?? player.px + 8) - W / 2, cy = (camTarget?.y ?? player.py + 8) - H / 2;
    const ease = camTarget ? .07 : .18;
    cam.x += (cx - cam.x) * ease; cam.y += (cy - cam.y) * ease;
    clampCamera();
    // particles
    particles = particles.filter(p => --p.t > 0); for (const p of particles) { p.x += p.vx; p.y += p.vy; }
    emotes = emotes.filter(e => --e.t > 0);
    for (const c of clouds) { c.x += c.vx; c.y += c.vy; if (c.x - c.r > map.w * T) c.x = -c.r; if (c.y - c.r > map.h * T) c.y = -c.r; }
  }
  function clampCamera() {
    const mw = map.w * T, mh = map.h * T;
    cam.x = Math.max(0, Math.min(mw - W, cam.x)); cam.y = Math.max(0, Math.min(mh - H, cam.y));
    if (mw < W) cam.x = (mw - W) / 2; if (mh < H) cam.y = (mh - H) / 2;
  }
  function snapCamera() { cam.x = player.px + 8 - W / 2; cam.y = player.py + 8 - H / 2; clampCamera(); }

  // ------------------------------------------------------------ render
  function texFor(ch, x, y) {
    const info = TILE[ch] || TILE['.'];
    let tex = info.ground ? GROUND[map.id] || 'grass' : info.tex;
    if (tex === 'void') return null;
    const t = TL[tex];
    if (Array.isArray(t)) {
      const h = hash(x, y);
      const v = t[h % t.length];
      if (Array.isArray(v)) return v[Math.floor(tick / 28 + (h % 3)) % v.length];
      if (tex === 'water') return t[Math.floor(tick / 16) % t.length];
      return v;
    }
    return t;
  }
  const softCache = {};
  function softShadow(w, h, a = .4) {
    const key = w + 'x' + h + 'x' + a;
    if (softCache[key]) return softCache[key];
    const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
    const cg = c.getContext('2d');
    const gr = cg.createRadialGradient(w, h, 0, w, h, w);
    gr.addColorStop(0, `rgba(10,8,20,${a})`); gr.addColorStop(.55, `rgba(10,8,20,${a * .45})`); gr.addColorStop(1, 'rgba(10,8,20,0)');
    cg.fillStyle = gr; cg.save(); cg.translate(w, h); cg.scale(1, h / w); cg.beginPath(); cg.arc(0, 0, w, 0, Math.PI * 2); cg.fill(); cg.restore();
    return (softCache[key] = c);
  }
  function drawShadow(x, y, w = 14, h = 6, a = .45) {
    const c = softShadow(w, h, a);
    g.drawImage(c, Math.round(x - w), Math.round(y - h));
  }
  let aoStrip = null, aoSide = null;
  function aoStrips() {
    if (aoStrip) return;
    aoStrip = document.createElement('canvas'); aoStrip.width = T; aoStrip.height = 10;
    let cg = aoStrip.getContext('2d'); let gr = cg.createLinearGradient(0, 0, 0, 10);
    gr.addColorStop(0, 'rgba(10,8,20,.42)'); gr.addColorStop(1, 'rgba(10,8,20,0)'); cg.fillStyle = gr; cg.fillRect(0, 0, T, 10);
    aoSide = document.createElement('canvas'); aoSide.width = 6; aoSide.height = T;
    cg = aoSide.getContext('2d'); gr = cg.createLinearGradient(0, 0, 6, 0);
    gr.addColorStop(0, 'rgba(10,8,20,.28)'); gr.addColorStop(1, 'rgba(10,8,20,0)'); cg.fillStyle = gr; cg.fillRect(0, 0, 6, T);
  }
  const WALLISH = new Set(['W', 'w', 'R', 'H', 'n', 'k', 'e', 'm', 'B', '%', '&']);
  function ambientOcclusion(x0, y0, x1, y1, ox, oy) {
    aoStrips();
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const ch = tileAt(x, y);
      const below = tileAt(x, y + 1);
      const gt = gateAt(x, y);
      const wall = WALLISH.has(ch) || (gt && !(gt.dx === 1 && gt.dy === 2));
      if (wall && !WALLISH.has(below) && !gateAt(x, y + 1) && below !== '#') g.drawImage(aoStrip, x * T - ox, (y + 1) * T - oy);
      if (wall) { const right = tileAt(x + 1, y); if (!WALLISH.has(right) && !gateAt(x + 1, y) && right !== '#') g.drawImage(aoSide, (x + 1) * T - ox, y * T - oy); }
      const info = TILE[ch];
      if (info && info.obj && info.obj !== 'crowd' && !WALLISH.has(ch)) {
        const big = info.tall || info.obj === 'tree' || info.obj === 'olive';
        drawShadow(x * T + 8 - ox, y * T + 14 - oy, big ? 14 : 10, big ? 6 : 4, big ? .5 : .35);
      }
      if (ch === '~') { // water: soft shimmer line
        if (((x * 7 + y * 13 + (tick >> 4)) % 9) === 0) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x * T + 3 - ox, y * T + ((tick >> 2) + x * 5) % 16 - oy, 7, 1); }
      }
    }
  }
  function personSprite(ent) {
    const view = ent.dir === 'left' || ent.dir === 'right' ? 'side' : ent.dir;
    const frame = ent.moving ? (Math.floor(ent.prog / 8) % 2 === 0 ? 'step' : 'stand') : 'stand';
    const mirror = ent.dir === 'right';
    let c = SP.person(ent.kind, view, frame, mirror);
    if (frame === 'step' && (view === 'down' || view === 'up') && ent.frame % 2 === 1) c = SP.person(ent.kind, view, frame, !mirror);
    return c;
  }
  function render() {
    g.fillStyle = '#0b0c12'; g.fillRect(0, 0, W, H);
    if (!map) return;
    const ox = Math.round(cam.x), oy = Math.round(cam.y);
    const x0 = Math.max(0, Math.floor(ox / T)), y0 = Math.max(0, Math.floor(oy / T));
    const x1 = Math.min(map.w - 1, Math.ceil((ox + W) / T)), y1 = Math.min(map.h - 1, Math.ceil((oy + H) / T));
    // base
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const ch = tileAt(x, y);
      const tex = texFor(ch, x, y);
      if (tex) g.drawImage(tex, x * T - ox, y * T - oy);
    }
    ambientOcclusion(x0, y0, x1, y1, ox, oy);
    if (sighting) drawSighting(ox, oy);
    // drawables
    const items = [];
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0; x <= x1; x++) {
      const ch = tileAt(x, y); const info = TILE[ch];
      if (!info) continue;
      if (info.obj) {
        let img = TL[info.obj];
        if (info.obj === 'crowd') { const h = hash(x, y); img = TL.crowd[h % TL.crowd.length][Math.floor(tick / 24 + (h % 2)) % 2]; }
        else if (Array.isArray(img)) img = img[Math.floor(tick / 30) % img.length];
        items.push({ y: y * T + (info.tall ? 8 : 0), draw: () => g.drawImage(img, x * T - ox, y * T + T - img.height - oy) });
      }
      if (ch === 'G') { const img = TL.gate; items.push({ y: (y + 2) * T + 1, draw: () => g.drawImage(img, x * T - ox, y * T - oy) }); }
    }
    for (const a of anims) {
      const sm = SP.get('small:' + a.kind + ':' + (a.face === 'right' ? 'r' : 'l'));
      items.push({ y: a.py + 16, draw: () => { drawShadow(a.px - ox + 8, a.py - oy + 15, 11, 5, .4); g.drawImage(sm, a.px - ox, a.py - oy + (a.moving && Math.floor(a.prog / 4) % 2 ? -1 : 0)); } });
    }
    for (const n of npcs) items.push({ y: n.py + 16, draw: () => { drawShadow(n.px - ox + 8, n.py - oy + 15, 12, 5, .45); g.drawImage(personSprite(n), n.px - ox, n.py - oy - 4); } });
    items.push({ y: player.py + 16, draw: () => { drawShadow(player.px - ox + 8, player.py - oy + 15, 12, 5, .45); g.drawImage(personSprite(player), player.px - ox, player.py - oy - 4); } });
    items.sort((a, b) => a.y - b.y);
    for (const it of items) it.draw();
    if (destination) {
      const { target, x, y } = destination;
      const dx = (target?.tx ?? x) * T - ox, dy = (target?.ty ?? y) * T - oy;
      for (const d of [1, 0]) {
        g.fillStyle = d ? '#442b24' : '#ffdf67';
        for (const i of [0, 1]) for (const j of [0, 1]) {
          g.fillRect(dx + i * 11, dy + j * 14 + d, 5, 2);
          g.fillRect(dx + i * 14, dy + j * 11 + d, 2, 5);
        }
      }
    }
    // particles
    for (const p of particles) { g.fillStyle = p.col; g.fillRect(Math.round(p.x - ox), Math.round(p.y - oy), 1, 1); }
    // emotes
    for (const e of emotes) {
      const x = e.ent.px - ox + 8, y = e.ent.py - oy - 10;
      g.fillStyle = '#fff'; g.fillRect(x - 5, y - 8, 10, 10); g.fillStyle = '#2b2230'; g.fillRect(x - 5, y - 8, 10, 1); g.fillRect(x - 5, y + 1, 10, 1); g.fillRect(x - 5, y - 8, 1, 10); g.fillRect(x + 4, y - 8, 1, 10);
      g.fillStyle = '#d94848'; g.fillRect(x - 1, y - 6, 2, 5); g.fillRect(x - 1, y, 2, 1);
    }
    if (!menuOpen) drawArrows(ox, oy);
    // ambient
    if (map.outdoor) {
      for (const c of clouds) {
        const gr = g.createRadialGradient(c.x - ox, c.y - oy, 0, c.x - ox, c.y - oy, c.r);
        gr.addColorStop(0, 'rgba(20,30,60,.16)'); gr.addColorStop(1, 'rgba(20,30,60,0)');
        g.fillStyle = gr; g.fillRect(c.x - c.r - ox, c.y - c.r - oy, c.r * 2, c.r * 2);
      }
      const warm = g.createLinearGradient(0, 0, 0, H);
      warm.addColorStop(0, 'rgba(255,200,120,.08)'); warm.addColorStop(1, 'rgba(60,40,90,.10)');
      g.fillStyle = warm; g.fillRect(0, 0, W, H);
    }
    // bloom + tilt-shift copies
    glowG.clearRect(0, 0, W, H); glowG.drawImage(canvas, 0, 0);
    blurG.drawImage(canvas, 0, 0);
    renderLight();
  }
  // A gold arrow over everyone marked, and one at the edge of the view when the goal is out of sight.
  const ARROW = ['...kkkkk...', '...kgggk...', '...kgggk...', 'kkkkgggkkkk', '.kgggggggk.', '..kgggggk..', '...kgggk...', '....kgk....', '.....k.....'];
  function drawArrows(ox, oy) {
    const pad = 24, bob = Math.round(Math.sin(tick / 12) * 2);
    const shape = () => ARROW.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') { g.fillStyle = c === 'k' ? '#2a1c10' : '#ffd23f'; g.fillRect(x * 2 - 11, y * 2 - 14, 2, 2); } }));
    const spot = m => ({ x: (m.px ?? m.tx * T) + 8 - ox, y: (m.py ?? m.ty * T) - oy });
    const visible = p => p.x > 4 && p.x < W - 4 && p.y > 10 && p.y < H - 4;
    const list = marked();
    let any = false;
    for (const m of list) {
      const p = spot(m);
      if (!visible(p)) continue;
      any = true;
      g.save(); g.translate(Math.round(p.x), Math.round(p.y - (m.px == null ? 12 : 18) + bob)); shape(); g.restore();
    }
    if (busy || !goal || goal.here || (any && !goal.called)) return;
    const { x: tx, y: ty } = spot({ tx: goal.x, ty: goal.y });
    if (visible({ x: tx, y: ty })) return;
    const x = Math.max(pad, Math.min(W - pad, tx)), y = Math.max(pad + 14, Math.min(H - pad, ty));
    g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(Math.round((Math.atan2(ty - y, tx - x) - Math.PI / 2) / (Math.PI / 4)) * Math.PI / 4); g.translate(0, bob);
    shape(); g.restore();
  }
  function renderLight() {
    const lw = lightC.width, lh = lightC.height;
    lightG.clearRect(0, 0, lw, lh);
    if (map.outdoor) {
      // sun
      const sun = lightG.createRadialGradient(lw * .82, -lh * .1, 0, lw * .82, -lh * .1, lw * .7);
      sun.addColorStop(0, 'rgba(255,236,190,.26)'); sun.addColorStop(.5, 'rgba(255,220,160,.07)'); sun.addColorStop(1, 'rgba(255,220,160,0)');
      lightG.fillStyle = sun; lightG.fillRect(0, 0, lw, lh);
      // motes
      lightG.fillStyle = 'rgba(255,245,210,.55)';
      for (const m of motes) {
        m.x += Math.sin(tick * .01 + m.p) * .00025 + m.v * .4; m.y -= m.v; if (m.y < -.05) { m.y = 1.05; m.x = Math.random(); } if (m.x > 1.05) m.x = -.05;
        const a = .18 + .22 * (0.5 + 0.5 * Math.sin(tick * .03 + m.p));
        lightG.globalAlpha = a; lightG.beginPath(); lightG.arc(m.x * lw, m.y * lh, m.r * (lw / 1100), 0, Math.PI * 2); lightG.fill();
      }
      lightG.globalAlpha = 1;
    } else {
      const cg = lightG.createRadialGradient(lw / 2, lh * .45, 0, lw / 2, lh * .45, lw * .45);
      cg.addColorStop(0, 'rgba(255,214,150,.16)'); cg.addColorStop(1, 'rgba(255,214,150,0)');
      lightG.fillStyle = cg; lightG.fillRect(0, 0, lw, lh);
    }
    const vg = lightG.createRadialGradient(lw / 2, lh / 2, lh * .35, lw / 2, lh / 2, lw * .75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, map.outdoor ? 'rgba(5,5,15,.42)' : 'rgba(5,5,15,.7)');
    lightG.fillStyle = vg; lightG.fillRect(0, 0, lw, lh);
  }

  // Fixed-step simulation at 60 Hz in wall-clock time, rendered once per frame,
  // so movement, timers and cooldowns run at the same speed on any machine.
  const STEP = 1000 / 60; let last = 0, acc = 0;
  function loop(ts) {
    if (!last) last = ts;
    acc += Math.min(250, ts - last); last = ts;
    let n = 0;
    while (acc >= STEP && n < 6) { update(); acc -= STEP; n++; }
    if (n === 6) acc = 0;
    render();
    requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------ start menu
  async function openMenu() {
    menuOpen = true;
    try { await startMenu(); } catch (e) { console.error(e); }
    menuOpen = false;
  }
  // Shared mouse, touch and keyboard behavior for title and pause menus.
  function menuPick(menu, rows, cancel, modalMenu = false) {
    menu.replaceChildren();
    const items = rows.map(([title, desc]) => {
      const item = el('div', 'item', esc(title) + (desc ? '<small>' + esc(desc) + '</small>' : ''));
      menu.appendChild(item);
      return item;
    });
    let sel = 0;
    const render = () => {
      items.forEach((it, i) => it.classList.toggle('sel', i === sel));
      items[sel].scrollIntoView({ block: 'nearest' });
    };
    render();
    return new Promise(resolve => {
      function choose(i) {
        pop();
        items.forEach(it => it.onclick = null);
        A.ensure(); A.sfx(i === cancel ? 'cancel' : 'confirm');
        resolve(i);
      }
      const pop = pushHandler(act => {
        if (act === 'up' || act === 'down') {
          sel = (sel + items.length + (act === 'up' ? -1 : 1)) % items.length;
          render(); A.sfx('blip');
        } else if (act === 'a') choose(sel);
        else if (act === 'book' && modalMenu) choose(0);
        else if ((act === 'b' || act === 'start') && cancel >= 0) choose(cancel);
      }, modalMenu);
      items.forEach((it, i) => it.onclick = () => choose(i));
    });
  }

  function progressLine() {
    if (!S.seals.includes('egel')) return 'Sheep Gate · ' + tasks.pasture.filter(id => S.taught[id]).length +
      '/' + tasks.pasture.length + ' lessons · ' + Math.min(8, regCount()) + '/8 names';
    if (!S.seals.includes('zachar')) return 'Azarah gate · ' + tasks.city.filter(id => S.taught[id]).length + '/' + tasks.city.length + ' lessons';
    if (!S.seals.includes('gedi')) return 'Pilgrims · ' + tasks.court.filter(id => S.taught[id]).length + '/' + tasks.court.length + ' stories · ' + Math.min(HELP_GOAL, S.helped) + '/' + HELP_GOAL + ' helped';
    return 'All three seals earned';
  }

  async function startMenu() {
    const box = el('div', 'panel'); box.id = 'startmenu';
    const stats = el('div', 'stats');
    const menu = el('div', 'menu');
    box.append(stats, menu);
    ui.appendChild(box);
    try {
      while (true) {
        const inTest = !!document.getElementById('battle');
        stats.innerHTML = 'Slot ' + slot + ' · ' + S.points + ' correct / ' + S.answered + ' answered<br>' + progressLine();
        const items = [
          ['SEFER · B', 'Animals, korbanos, seals, lessons and cases'],
          ['SAVE GAME', 'Save progress in slot ' + slot],
          ['MUSIC · ' + A.level.toUpperCase(), 'Click to change volume'],
          ['HOW TO PLAY', 'Controls, gold arrows, points and hearts'],
          ['SAVE & EXIT', 'Return to the title screen'],
          ['RESUME', 'Close menu · Esc or X'],
        ];
        const i = await menuPick(menu, items, 5, true);
        if (i === 0) { box.remove(); await window.Sefer.open(); return; }
        if (i === 1) {
          saveNow();
          return;
        }
        if (i === 2) {
          const order = ['off', 'low', 'medium', 'loud'];
          const next = order[(order.indexOf(A.level) + 1) % order.length];
          A.setLevel(next); S.musicLevel = next; S.music = next !== 'off'; save();
          if (next !== 'off' && map && !inTest) A.play(map.music);
          continue;
        }
        if (i === 3) {
          box.hidden = true;
          const action = await helpPanel();
          if (action === 'book') { box.remove(); await window.Sefer.open(); return; }
          box.hidden = false;
          continue;
        }
        if (i === 4) {
          if (busy) {
            stats.textContent = 'Resume on the map. Points and completed lessons are saved.';
            const exit = await menuPick(menu, [['KEEP PLAYING'], ['SAVE & EXIT', inTest ? 'Leave this encounter' : 'Leave this conversation']], 0, true);
            if (!exit) return;
          }
          if (!save()) { toast('Save failed. Your game is still open.'); return; }
          // Reload clears pending dialogue, animation and encounter handlers.
          window.location.reload();
        }
        return;
      }
    } finally { box.remove(); }
  }
  async function helpPanel() {
    const b = el('div', 'panel', `<h3>How to play</h3>
      <p><b>Walk and talk</b> · Click a destination or a person. Or walk with arrows / WASD, face someone and press Enter / Z. Hold X to run.</p>
      <p><b>Gold arrow</b> · This person has a lesson you haven’t heard, or is the next one to see. The arrow goes away when you’re done.</p>
      <p><b>Sefer · B for Book</b> · Register animals to fill their pages. Teachers unlock charts in Lessons. Level 3 stories go in Cases: hear them, then choose offerings for the pilgrims. Seals lists each goal and tracks your progress. Use the book during any question.</p>
      <p><b>Grass</b> · Name sheep and cattle correctly to register them. For birds and goats, judge whether they can be offered.</p>
      <p><b>Points</b> · Every correct answer earns one point, including practice and retries. Wrong answers never subtract points.</p>
      <p><b>Hearts</b> · Wild animals and city crowds are practice. In a gate test, three misses cost a heart and end the test. A pilgrim’s challenge allows only one miss. Whatever you miss comes back at the end. Pass with three correct to regain a heart. Rest in a house to refill all hearts. If they run out, continue from your last save or rest at Elazar’s. You keep everything you learned.</p>
      <p><b>Save</b> · Click Save below the map at any time. The game also saves by itself as you play.</p>
      <p><b>Save &amp; Exit</b> · Return to the title. Your save resumes on the map. An unfinished test or lesson starts over.</p>
      <button>Back to menu · X</button>`);
    b.id = 'help';
    ui.appendChild(b);
    b.querySelector('button').onclick = () => press('b');
    const action = await waitPress(['a', 'b', 'start', 'book'], true);
    b.remove();
    return action;
  }

  // world-mode handler
  pushHandler(act => {
    if (mode !== 'world' || busy) return;
    if (act !== 'a') return;
    if (player.moving) wantTalk = tick;      // pressed mid-step: act on it on arrival
    else interact();
  });

  // ------------------------------------------------------------ title
  async function title() {
    mode = 'title';
    const t = el('div'); t.id = 'title';
    const art = document.createElement('canvas'); art.width = W; art.height = 96; art.style.width = (W * SCALE) + 'px'; art.style.height = (96 * SCALE) + 'px';
    const ag = art.getContext('2d'); ag.imageSmoothingEnabled = false;
    // a little diorama: grass, a pen, animals, the player
    const cx = Math.floor(W / 2);
    for (let y = 0; y < 6; y++) for (let x = 0; x < VW; x++) ag.drawImage(y < 2 ? TL.grass[hash(x, y) % 4] : (y === 2 ? TL.tall[hash(x, y) % 3][0] : TL.grass[(x + y) % 4]), x * T, y * T);
    for (let x = 0; x < VW; x += 3) ag.drawImage(TL.tree, x * T + (x % 2) * 6, (x % 3) * 3 - 6);
    ag.drawImage(TL.olive, cx - 100, 58); ag.drawImage(TL.bush, cx + 120, 70);
    const sh = (x, y, w, h) => { const c = softShadow(w, h, .4); ag.drawImage(c, x - w, y - h); };
    const place = (name, x, y) => { sh(x + 8, y + 15, 10, 4); ag.drawImage(SP.get(name), x, y); };
    place('small:sheep:l', cx - 130, 56); place('small:sheep:r', cx - 104, 62); place('small:goat:l', cx + 100, 58); place('small:cattle:r', cx + 52, 50); place('small:bird:l', cx - 60, 40);
    sh(cx + 2, 71, 12, 5); ag.drawImage(SP.person('player', 'down', 'stand'), cx - 6, 52); sh(cx - 22, 67, 12, 5); ag.drawImage(SP.person('kohen', 'side', 'stand', true), cx - 30, 48);
    t.innerHTML = `<div class="logo"><span class="he">מַסַּע קָדָשִׁים</span>KODSHIM QUEST</div><div class="tag">Learn the animals, test your knowledge and earn three seals.</div>`;
    t.appendChild(art);
    const menu = el('div', 'menu');
    t.appendChild(menu);
    ui.appendChild(t); updateHud();
    const slots = [1, 2, 3].map(n => ({ n, data: readSlot(n) }));
    const saves = slots.filter(s => s.data && !s.data.unavailable)
      .sort((a, b) => (b.data.savedAt || 0) - (a.data.savedAt || 0));
    const empty = slots.find(s => !s.data);
    const describe = ({ n, data }) => ['LOAD · SLOT ' + n,
      window.Maps[data.map].name.split(':')[0] + ' · ' + data.seals.length + (data.seals.length === 1 ? ' seal' : ' seals') + ' · ' + data.points + ' pts'];
    let chosen, newGame = false;
    while (!chosen) {
      const rows = saves.map(describe);
      rows.push(['NEW GAME', empty ? 'Start in slot ' + empty.n : 'Choose a save to replace']);
      const i = await menuPick(menu, rows, -1);
      if (i < saves.length) { chosen = saves[i]; break; }
      if (empty) { chosen = empty; newGame = true; break; }
      if (!saves.length) { toast('Storage unavailable. Playing without saves.'); chosen = { n: 0 }; newGame = true; break; }
      const replace = await menuPick(menu, [['BACK'], ...saves.map(s => ['REPLACE SLOT ' + s.n, describe(s)[1]])], 0);
      if (replace && await menuPick(menu, [['KEEP SAVE'], ['ERASE SLOT ' + saves[replace-1].n, 'Start over in this slot']], 0)) {
        chosen = saves[replace-1]; newGame = true;
      }
    }
    slot = chosen.n;
    await fadeOut();
    t.remove();
    S = newGame ? fresh() : chosen.data;
    if (newGame) save();
    A.setLevel(S.musicLevel || (S.music === false ? 'off' : 'medium'));
    loadMap(S.map, S.x, S.y, S.dir);
    mode = 'world'; updateHud(); resize();
    await fadeIn();
    goalText = '';
    if (!S.flags.intro) {
      const n = npcs.find(n => n.role === 'mentor');
      if (n) runScript(() => mentor(n));
    } else runScript(arrive);
  }

  function boot() {
    if (SP.problems.length) console.warn('sprite problems', SP.problems);
    requestAnimationFrame(loop);
    title();
  }

  return {
    boot, tasks, get S() { return S; }, get map() { return map; }, say, choice, toast, board, sleep, fadeOut, fadeIn, flash, pushHandler, waitPress, press,
    recordAnswer, damage, healOne, heal, markSeen, register, regCount, save, updateHud, markup, esc, el, teach, T,
    debug: { encounter: () => runScript(wildEncounter), warpTo: (m, x, y, d) => runScript(() => warp({ map: m, x, y, dir: d })), get busy() { return busy; }, get goal() { return goal; } },
  };
})();
