/* Kodshim Quest — the Sefer HaKorbanos: an open logbook.
   Left page: the index of the current chapter. Right page: the entry. */
window.Sefer = (function () {
  const C = window.Content, SP = window.Sprites, A = window.Audio2;
  const G = () => window.Game;
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const TABS = ['ANIMALS', 'KORBANOS', 'SEALS', 'LESSONS', 'CASES'];
  const pad = n => String(n).padStart(2, '0');
  function cite(src) { return src.startsWith('MK ') ? 'Rambam, Maaseh HaKorbanos ' + src.slice(3) : src.startsWith('Issurei') ? 'Rambam, ' + src : src.startsWith('Shegagos') ? 'Rambam, Hilchos ' + src : (src.startsWith('Chullin') || src.startsWith('Shekalim') || src.startsWith('Zevachim')) ? 'Mishnah ' + src : src; }
  function quotes(srcs) { return srcs.map(s => { const q = C.SOURCES[s]; return q ? `<div class="quote"><span class="he">${q.he}</span><span class="cite">${cite(s)} &middot; ${G().esc(q.en)}</span></div>` : ''; }).join(''); }
  function sprite(name, size = 48, silhouette = false) {
    const c = document.createElement('canvas'); c.width = size; c.height = size; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const s = window.Art.get(name);
    const side = name.startsWith('seal:') ? Math.min(96, size) : size;
    g.imageSmoothingEnabled = !name.startsWith('seal:');
    g.imageSmoothingQuality = 'high';
    g.drawImage(s, (size - side) / 2, size - side - 2, side, side);
    if (silhouette) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#8a7a5a'; g.fillRect(0, 0, size, size); }
    return c;
  }

  // Parchment: generated once, used as a background image for pages and boards.
  let parchmentURL = null;
  function parchment() {
    if (parchmentURL) return parchmentURL;
    const w = 512, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.fillStyle = '#efe3c3'; g.fillRect(0, 0, w, h);
    const img = g.getImageData(0, 0, w, h), d = img.data;
    let seed = 7;
    const r = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >> 17; seed ^= seed << 5; seed >>>= 0; return (seed % 1000) / 1000; };
    for (let i = 0; i < d.length; i += 4) { const n = (r() - .5) * 22; d[i] += n; d[i + 1] += n * .9; d[i + 2] += n * .6; }
    g.putImageData(img, 0, 0);
    // soft stains
    for (let i = 0; i < 14; i++) {
      const x = r() * w, y = r() * h, rad = 40 + r() * 120;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, `rgba(120,80,30,${.05 + r() * .06})`); gr.addColorStop(1, 'rgba(120,80,30,0)');
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // fibres
    g.strokeStyle = 'rgba(90,60,20,.06)'; g.lineWidth = 1;
    for (let i = 0; i < 160; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 40, y + (r() - .5) * 6); g.stroke(); }
    return (parchmentURL = c.toDataURL());
  }

  const R = window.Rules;
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const groups = { sheep: 'Sheep', goat: 'Goats', cattle: 'Cattle', birds: 'Birds' };
  const speciesOf = a => R.isBird(a.species) ? 'birds' : a.species;
  const lessonGroups = { names_sheep: 'sheep', names_goats: 'goat', names_cattle: 'cattle', birds: 'birds' };
  const ageRows = {
    sheep: [['Birth through 1 year', 1], ['Year 2 · days 1–30', 361], ['Year 2 · day 31 through age 2', 391]],
    goat: [['Birth through 1 year', 1], ['After 1 year through age 2', 361]],
    cattle: [['Birth through 1 year', 1], ['After 1 year through age 3', 361]]
  };
  function chart(headers, rows) {
    return '<table class="reference"><thead><tr>' + headers.map(h => '<th>' + h + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map(row => '<tr>' + row.map((v, i) =>
        i ? '<td>' + v + '</td>' : '<th scope="row">' + v + '</th>').join('') + '</tr>').join('') + '</tbody></table>';
  }
  function locked(i, hint) {
    return { num: pad(i + 1), label: '<span class="nm">???</span>', cls: 'unknown',
      detail: () => ({ html: '<div class="head"><div class="pic unknown">?</div><div><h2>???</h2><div class="sub">' + hint + '</div></div></div>' }) };
  }
  function nameLink(key, selected) {
    if (!G().S.reg[key] && !G().S.seen[key]) return cap(C.ANIMALS[key].tr);
    return `<button data-animal="${key}" class="${key === selected ? 'focus' : ''}">${cap(C.ANIMALS[key].tr)}</button>`;
  }
  function identity(group, selected) {
    const taught = G().S.taught;
    const learned = taught[Object.keys(lessonGroups).find(id => lessonGroups[id] === group)];
    const link = k => learned || G().S.reg[k] ? nameLink(k, selected) : '???';
    if (group === 'birds' && !learned) {
      const dove = selected === 'tor';
      return chart(['Neck feathers', 'Fit to offer'], [
        ['Young · no gold', dove ? 'Too young' : 'Fit'],
        ['Gold just appearing', 'Unfit'], ['Grown · golden', dove ? 'Fit' : 'Too old']
      ]);
    }
    if (group === 'birds') return chart(['Neck feathers', 'Turtledove', 'Pigeon'], [
      ['Name', link('tor'), link('ben_yonah')],
      ['Young · no gold', 'Too young', 'Fit'],
      ['Gold just appearing', 'Unfit', 'Unfit'],
      ['Grown · golden', 'Fit', 'Too old']
    ]) + '<p>Either sex. Ordinary blemishes are allowed. A missing limb, dried wing or blinded eye disqualifies a bird.</p>';
    const rows = ageRows[group].map(([label, d]) => [label, ...['m','f'].map(sex =>
      link(R.nameOf({ species: group, sex, age: { y: 0, m: 0, d } })))]);
    const max = group === 'cattle' ? 3 : 2;
    return chart(['Age', 'Male', 'Female'], rows) +
      `<p class="limit">After ${max} full years · Zaken (too old to offer)</p>` +
      (learned && group === 'sheep' ? '<p>A pilgas cannot count as a keves or an ayil. At 1 year + 30 days he is still a pilgas. The next day he is an ayil.</p>' : '') +
      '<p>Count birthdays at the hour of birth. Each game year has 12 months of 30 days.</p>';
  }
  const early = [['Days 1–7','Too young to offer'], ['Days 8–29','Allowed. Usually wait until day 30.'], ['Day 30 onward','Preferred if otherwise eligible.']];
  const notes = {
    calendar: [['1st year (ben shanah)','Birth to the first birthday. We say “0 years old.” A 60-day-old animal is here.'],['2nd year','First birthday to the second. We say “1 year old.”'],['3rd year','Second birthday to the third. Cattle only.'],['Zaken','Past 2 years for sheep and goats, past 3 years for cattle'], ...early],
    ages: [...early, ['Exceptions','Bechor, Pesach and maaser may be offered from day 8 without waiting.'],['Birth hour','Age must be valid through zerikah.']],
    five_species: [['Herd','Cattle'],['Flock','Sheep and goats'],['Birds','Grown turtledoves and young pigeons']],
    mum: [['Mammals','A disqualifying blemish invalidates the animal at any age.'],['Examples','Blind eye, broken limb, split ear']],
    rank: [['Ordinary person','Female goat or ewe lamb'],['Nasi (king)','Male goat in its first year (se’ir izim)'],['Rich or poor','A standard chatas stays the same']],
    nazir: [['Finished, still tahor','Male first-year lamb as olah, first-year ewe lamb as chatas, ram as shelamim'],['Became tamei','Two young pigeons or two turtledoves (chatas and olah), and a male first-year lamb as asham']],
    metzora: [['Can afford all','Two male lambs, asham and olah, and a first-year ewe lamb as chatas'],['Cannot','One male lamb as asham, and two young pigeons or two turtledoves (chatas and olah)'],['Always','The asham is a lamb']],
    meilah: [['Repay','The value plus a fifth'],['Asham','A ram: ayil, past the pilgas days']],
    birth: [['Usual offering','First-year lamb as olah and a young pigeon or turtledove as chatas'],['Cannot afford lamb','Two young pigeons or two turtledoves, one olah and one chatas'],['Flour','No flour option']],
    means: [['Can afford a flock animal','Female goat or ewe lamb as chatas'],['Can afford birds only','Two young pigeons or two turtledoves, one chatas and one olah'],['Cannot afford birds','1/10 ephah of fine flour as chatas, without oil or frankincense']],
    four_kinds: C.KORBAN_ORDER.map(k => [C.KORBANOS[k].tr, C.KORBANOS[k].en]),
    olah_rules: [['Mammals','Male only'],['Birds','Either sex'],['Meat','Entirely burned'],['Hide','Given to kohanim']],
    chatat_rules: [['Ordinary person · standard chatas','First-year female sheep or goat'],['Nasi','Male goat in its first year'],['Kohen mashiach','Bull'],['Kohen gadol on Yom Kippur','Bull']],
    asham_rules: [['Most cases','Ayil · male sheep from day 31 of year 2 through age 2'],['Nazir or metzora','Keves · male sheep in year 1']],
    shelamim_rules: [['Species','Cattle, sheep and goats'],['Sex','Male or female'],['Place','Anywhere in Yerushalayim'],['Time','Two days and one night. Todah lasts one day and one night.']],
    kedushah: [['Kodshei kodashim','Olah, chatas, asham and the two Shavuos lambs'],['Kodashim kalim','Individual shelamim, bechor, maaser and Pesach'],['Bechor','Eaten by kohanim and their households'],['Pesach','Eaten by those registered for it, that night until midnight']],
    eimurin: [['Fat','On the innards and flanks'],['Organs','Both kidneys and their fat, plus the lobe of the liver'],['Sheep only','Alyah (fat tail)']],
    tzibur: [['Usual kinds','Olah and chatas'],['Shelamim','Only the two Shavuos lambs'],['Never','Asham or birds']],
    seals: Object.values(C.SEALS).slice(0,3).map(s => ['Level ' + s.level, s.en])
  };
  function lessonPage(id) {
    const L = C.LESSONS[id], group = lessonGroups[id];
    const title = group ? groups[group] + (group === 'birds' ? ' · Feathers and fitness' : ' · Names and ages') : L.title;
    let body = group ? identity(group) : chart(['Topic','Rule'], notes[id] || [[L.title,L.journal]]);
    if (['ages','calendar'].includes(id)) body += '<p>Born at noon? Each birthday counts at noon, down to the hour.</p>';
    if (['chatat_rules','shelamim_rules','four_kinds','kedushah','tzibur','seals','asham_rules'].includes(id)) body += '<p>' + L.journal + '</p>';
    if (group === 'goat') body += '<p>Sa’ir is also called tayish. The Torah sometimes uses goat names more broadly.</p>';
    if (group === 'cattle') body += '<p>A par is also called shor.</p>';
    return `<h2>${title}</h2><div class="sub">${L.who} · ${cite(L.src)}</div>` + body + quotes([L.src]);
  }

  async function open(tab = 0, sel = 0) {
    const Game = G(); const S = Game.S;
    // One stable slot per teachable lesson. Court stories belong to Cases.
    const cases = Game.tasks.court;
    const lessons = [...Object.keys(lessonGroups), ...Object.keys(C.LESSONS).filter(id =>
      !lessonGroups[id] && !cases.includes(id))];
    const wild = document.getElementById('battle')?.dataset.species;
    if (C.PASTURE_ONLY[wild]) {
      tab = 3; sel = lessons.indexOf('five_species');
    } else if (wild) {
      const group = R.isBird(wild) ? 'birds' : wild;
      tab = 3;
      sel = lessons.findIndex(id => lessonGroups[id] === group);
    } else if (Game.map?.id === 'court') {
      tab = 4;
      sel = Math.max(0, cases.findIndex(id => S.taught[id]));
    }
    const root = el('div'); root.id = 'sefer';
    document.getElementById('ui').appendChild(root);

    const regN = C.ANIMAL_ORDER.filter(k => !C.ANIMALS[k].bonus && S.reg[k]).length;
    const paper = `background-image: url(${parchment()}); background-size: 512px 512px;`;

    function entriesFor(t) {
      if (t === 0) return C.ANIMAL_ORDER.concat(Object.keys(C.PASTURE_ONLY)).map((k, i) => {
        if (C.PASTURE_ONLY[k]) {
          if (!S.seen[k] && !S.reg[k]) return locked(i, 'Look for this animal in the tall grass.');
          return { num: '✦', label: '<span class="nm">' + cap(k) + ' <small>Bonus</small></span>',
            cls: S.reg[k] ? 'recorded' : '', detail: () => {
              const pic = sprite(k, 128, !S.reg[k]); pic.className = 'pic';
              const head = `<div class="head"><div class="plate"><span class="picwrap"></span></div><h2>${cap(k)}</h2></div>`;
              const more = S.reg[k] ? chart(['Kosher species', 'Fit for the mizbeach'], [['Yes','No']]) +
                '<p>' + C.PASTURE_ONLY[k] + '</p>' + quotes(['MK 1:1']) : '<p>Judge it correctly to unlock this page.</p>';
              return { pic, html: head + more };
            } };
        }
        const a = C.ANIMALS[k], reg = S.reg[k], group = speciesOf(a);
        if (!reg && !S.seen[k]) return locked(i, 'Explore the tall grass to meet this animal.');
        const who = cap(C.SPECIES[a.species].en) + ' · ' + (a.sex ? (a.sex === 'm' ? 'Male' : 'Female') : 'Either sex');
        return { num: reg ? '✓' : a.bonus ? '✦' : pad(i + 1),
          label: `<span class="nm">${cap(a.tr)} <small>${who}</small></span><span class="he">${a.he}</span>`,
          cls: reg ? 'recorded' : '', detail: () => {
            const pic = sprite(a.sprite, 128, !reg); pic.className = 'pic';
            const head = `<div class="head"><div class="plate"><span class="picwrap"></span></div><div><h2>${cap(a.tr)} <span class="he">${a.he}</span></h2><div class="sub">${who} · ${a.en}</div></div></div>`;
            const unlock = group === 'goat' || group === 'birds' ? 'Judge its fitness correctly' : 'Name it correctly';
            const more = reg ? a.facts.map(f => '<div class="fact">' + f + '</div>').join('') +
              (a.uses || []).map(u => '<div class="fact">' + u + '</div>').join('') + quotes(a.src) :
              `<p class="unlock">${unlock} in the grass to unlock its portrait and notes.</p>`;
            const comparison = reg ? identity(group, k) + (a.sex ? chart(['Offering age','Rule'], early) : '') : '';
            return { html: head + comparison + more, pic };
          } };
      });
      if (t === 1) return C.KORBAN_ORDER.map((k, i) => {
        const kb = C.KORBANOS[k], learned = !kb.unlock || S.taught[kb.unlock];
        const teacher = C.LESSONS[kb.unlock];
        if (!learned) return locked(i, S.seals.includes('egel') ? 'Speak to ' + teacher.who + ' in the market.' : 'Earn the Egel seal and learn from the teachers in the city.');
        const title = `<div class="head"><div><h2>${cap(kb.tr)} <span class="he">${kb.he}</span></h2><div class="sub">${kb.en}</div></div></div>`;
        return { num: learned ? '✓' : pad(i+1), cls: learned ? 'recorded' : '',
          label: `<span class="nm">${cap(kb.tr)}</span><span class="he">${kb.he}</span>`,
          detail: () => {
            const rows = {
              olah: [['Mammals','Male cattle, sheep or goats'],['Birds','Grown turtledove or young pigeon, either sex']],
              chatat: notes.chatat_rules, asham: notes.asham_rules, shelamim: notes.shelamim_rules,
              pesach: [['Species','Sheep or goat'],['Sex','Male'],['Age','First year only']],
              bechor: [['Which animal','First male to open the womb'],['From','Day 8']],
              maaser: [['Which animal','Every tenth animal of the herd or flock'],['From','Day 8']]
            }[k];
            return { html: title + chart(['Offering','Rule'], [['Sanctity',kb.kedushah === 'kk' ?
              'Kodshei kodashim' : 'Kodashim kalim'], ...rows]) +
              kb.facts.map(f => '<div class="fact">' + f + '</div>').join('') + quotes(kb.src) };
          } };
      });
      if (t === 2) return Object.entries(C.SEALS).map(([k, s], i) => {
        const have = S.seals.includes(k);
        return { num: have ? '✓' : pad(i + 1), label: `<span class="nm">${s.en}</span><span class="he">${s.he}</span>`, cls: have ? 'recorded' : '',
          detail: () => {
            const pic = sprite('seal:' + k, 128, !have); pic.className = 'pic';
            const area = ['pasture','city','court'][i];
            const heading = `<div class="head"><div class="plate"><span class="picwrap"></span></div><div><h2>${s.en}</h2><div class="sub">Level ${s.level} · ${have ? 'Earned' : area ? 'Not yet earned' : 'Coming soon'}</div></div></div>`;
            if (!area) return {html: heading + s.desc, pic};
            const rows = Game.tasks[area].map(id => [C.LESSONS[id].who, S.taught[id] ? C.LESSONS[id].title : '???', S.taught[id] ? '✓' : '—']);
            if (area === 'pasture') rows.push(['Tall grass','Register 8 names',Game.regCount()+'/8']);
            if (area === 'court') rows.push(['Pilgrims','Help 3 choose every offering correctly',Math.min(3, S.helped)+'/3']);
            rows.push([window.Maps[area].npcs.find(n => n.role === 'gatekeeper'+s.level).name, 'Pass the test',have ? '✓' : '—']);
            return { html: heading + chart(['Who','Goal','Done'],rows) + '<p>' + s.desc + '</p>' + quotes(['Shekalim 5:3']), pic };
          } };
      });
      const ids = t === 4 ? cases : lessons;
      return ids.map((id, i) => {
        if (!S.taught[id]) {
          const hint = t === 4 && !S.seals.includes('zachar')
            ? 'Earn the Zachar seal to enter the Court of the Pilgrims.'
            : 'Learn from ' + C.LESSONS[id].who + ' to fill this page.';
          return locked(i, hint);
        }
        const group = lessonGroups[id];
        const title = group ? groups[group] + ' · ' + (group === 'birds' ? 'Feathers and fitness' : 'Names and ages') : C.LESSONS[id].title;
        return { num: '✓', label: '<span class="nm">' + title + '</span>',
          cls: '', detail: () => ({ html: lessonPage(id) }) };
      });
    }

    function render() {
      const entries = entriesFor(tab);
      sel = Math.min(sel, entries.length - 1);
      root.innerHTML = `<div class="book"><div class="page left" style="${paper}"><h1>${TABS[tab]} · Index</h1><div class="list"></div><div class="no">Sefer HaKorbanos · ${regN}/14 names</div></div><div class="page right" style="${paper}"><h1>${['Animal guide', 'Korban guide', 'Seal progress', 'Lesson notes', 'Level 3 · Who brings what?'][tab]}</h1><div class="detail"></div><div class="no">${S.seals.length} seal${S.seals.length === 1 ? '' : 's'}</div></div><div class="tabs">${TABS.map((t, i) => `<div class="tab${i === tab ? ' on' : ''}">${t}</div>`).join('')}</div></div><div class="foot"><span>◀ ▶ chapters</span><span>▲ ▼ browse</span><span>X close</span></div>`;
      [...root.querySelectorAll('.tab')].forEach((t, i) => t.addEventListener('click', () => { tab = i; sel = 0; render(); }));
      const close = el('button', 'book-close', '×');
      close.setAttribute('aria-label', 'Close Sefer');
      close.onclick = () => Game.press('b');
      root.appendChild(close);
      const list = root.querySelector('.list'), detail = root.querySelector('.detail');
      entries.forEach((it, i) => { const d = el('div', 'item ' + it.cls + (i === sel ? ' sel' : ''), `<span class="num">${it.num}</span>${it.label}`); d.addEventListener('click', () => { sel = i; render(); }); list.appendChild(d); });
      const cur = entries[sel].detail();
      detail.innerHTML = cur.html;
      detail.querySelectorAll('[data-animal]').forEach(link => link.onclick = () => {
        tab = 0; sel = C.ANIMAL_ORDER.indexOf(link.dataset.animal); render();
      });
      if (cur.pic) detail.querySelector('.picwrap').replaceWith(cur.pic);
      if (tab >= 3) {
        const count = entries.filter(e => e.cls !== 'unknown').length;
        root.querySelector('.page.left .no').textContent = count + '/' + entries.length + (tab === 4 ? ' cases learned' : ' lessons learned');
      }
      const selEl = list.children[sel]; if (selEl) selEl.scrollIntoView({ block: 'nearest' });
    }
    render();
    const keepSelectionVisible = () => root.querySelector('.list .sel')?.scrollIntoView({ block: 'nearest' });
    window.addEventListener('resize', keepSelectionVisible);
    await new Promise(resolve => {
      const pop = Game.pushHandler(act => {
        const n = entriesFor(tab).length;
        if (act === 'pageDown' || act === 'pageUp') {
          const page = root.querySelector('.detail');
          page.scrollBy(0, page.clientHeight * .8 * (act === 'pageDown' ? 1 : -1));
        }
        else if (act === 'left') { tab = (tab + TABS.length - 1) % TABS.length; sel = 0; render(); A.sfx('blip'); }
        else if (act === 'right') { tab = (tab + 1) % TABS.length; sel = 0; render(); A.sfx('blip'); }
        else if (act === 'up') { sel = (sel + n - 1) % n; render(); A.sfx('blip'); }
        else if (act === 'down') { sel = (sel + 1) % n; render(); A.sfx('blip'); }
        else if (act === 'b' || act === 'start') { pop(); A.sfx('cancel'); resolve(); }
      }, true);
    });
    window.removeEventListener('resize', keepSelectionVisible);
    root.remove();
  }
  return { open, parchment };
})();
