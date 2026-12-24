/* Kodshim Quest — the rules engine.
   Generates animals and korban scenarios and grades the player's answers
   from the halachos in content.js. A game year is 12 months of 30 days, so
   "1 year 20 days" is exactly day 20 of the second year. */
window.Rules = (function () {
  const C = window.Content;
  const YEAR = 360;
  const rnd = n => Math.floor(Math.random() * n);
  const pick = arr => arr[rnd(arr.length)];
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };

  const isBird = sp => sp === 'turtledove' || sp === 'pigeon';
  const total = age => age.y * YEAR + age.m * 30 + age.d;
  const R_total = a => (a.age ? total(a.age) : 0);
  const maxAge = sp => sp === 'cattle' ? 3 * YEAR : 2 * YEAR;

  function ageText(age) {
    const parts = [];
    if (age.y) parts.push(age.y + (age.y === 1 ? ' year' : ' years'));
    if (age.m) parts.push(age.m + (age.m === 1 ? ' month' : ' months'));
    if (age.d || parts.length === 0) parts.push(age.d + (age.d === 1 ? ' day' : ' days'));
    return parts.join(' ');
  }

  // ---- naming ----
  function nameOf(a) {
    if (C.PASTURE_ONLY[a.species]) return a.species;
    if (a.species === 'turtledove') return 'tor';
    if (a.species === 'pigeon') return 'ben_yonah';
    const t = total(a.age), m = a.sex === 'm';
    if (a.species === 'cattle') return t <= YEAR ? (m ? 'egel' : 'eglah') : (m ? 'par' : 'parah');
    if (a.species === 'goat') return t <= YEAR ? (m ? 'gedi' : 'gediyah') : (m ? 'sair' : 'ez');
    // sheep
    if (t <= YEAR) return m ? 'keves' : 'kivsah';
    if (m && t <= YEAR + 30) return 'pilgas';
    return m ? 'ayil' : 'rachel';
  }

  // ---- fitness ----
  // returns { key, ok, label, why, src }
  const FIT = {
    species: { ok: false, label: 'No, it is kosher to eat but not to sacrifice', why: 'Only five species may be offered.', src: 'MK 1:1' },
    fit:       { ok: true,  label: 'Yes, it can be offered', why: 'Right kind of animal, right age, no blemish.', src: 'MK 1:11' },
    bedieved:  { ok: true,  label: 'Yes, but ideally one waits until it is 30 days old', why: 'From its eighth day an animal may be offered, but the proper practice is to wait until day 30 (except for a bechor, a pesach or a maaser).', src: 'MK 1:12' },
    young:     { ok: false, label: 'No, it is too young', why: '"From the eighth day on it is acceptable." Before that it cannot be offered at all.', src: 'Vayikra 22:27' },
    zaken:     { ok: false, label: 'No, it is too old (zaken)', why: 'Cattle may be offered until they turn three, sheep and goats until they turn two. Older than that, the animal is zaken and is not offered.', src: 'MK 1:11' },
    mum:       { ok: false, label: 'No, it has a blemish (mum)', why: '"Anything that has a blemish you shall not offer." A visible defect rules the animal out at any age.', src: 'Vayikra 22:20' },
    pilgas:    { ok: false, label: 'Not as a keves or an ayil: it is a pilgas', why: 'In the first thirty days of its second year a male sheep is a pilgas. It cannot be brought where the Torah asks for a keves, nor where it asks for an ayil.', src: 'MK 1:14' },
    bird_fit:  { ok: true,  label: 'Yes, it can be offered', why: 'A turtledove is offered grown, a pigeon young. For birds it makes no difference whether it is male or female.', src: 'Chullin 1:5' },
    tor_young: { ok: false, label: 'No, a turtledove must be grown', why: 'Turtledoves are offered only when grown; young ones are not.', src: 'Chullin 1:5' },
    yonah_old: { ok: false, label: 'No, a pigeon must be young', why: 'Pigeons are offered only while young; grown ones are not.', src: 'Chullin 1:5' },
    tzihuv:    { ok: false, label: 'No, when the neck just starts turning golden, neither bird is fit', why: 'At the very start of the yellowing, a turtledove is not yet grown and a pigeon is no longer young, so neither can be offered.', src: 'Chullin 1:5' },
    bird_mum:  { ok: true,  label: 'Yes, a blemish does not disqualify a bird', why: 'The rule about blemishes applies to animals, not to birds. Only a missing limb, a dried wing or a blinded eye rules a bird out.', src: 'Issurei Mizbeach 3:1' },
    bird_limb: { ok: false, label: 'No, a bird missing a limb cannot be offered', why: 'Ordinary blemishes do not disqualify a bird, but a missing limb, a dried wing or a blinded eye does.', src: 'Issurei Mizbeach 3:1' },
    // tempting wrong reasons for birds (never the answer)
    bird_zaken: { ok: false, label: 'No, it is too old', why: '', src: '' },
    bird_mumno: { ok: false, label: 'No, it has a blemish', why: '', src: '' },
    bird_tor_young_x: { ok: false, label: 'No, a turtledove must be young', why: '', src: '' },
    bird_yonah_old_x: { ok: false, label: 'No, a pigeon must be old', why: '', src: '' },
  };
  const YES = new Set(['fit', 'bedieved', 'bird_fit', 'bird_mum']);
  function fitness(a) {
    if (C.PASTURE_ONLY[a.species]) return 'species';
    if (isBird(a.species)) {
      if (a.limb) return 'bird_limb';
      if (a.stage === 'tzihuv') return 'tzihuv';
      if (a.species === 'turtledove' && a.stage === 'young') return 'tor_young';
      if (a.species === 'pigeon' && a.stage === 'grown') return 'yonah_old';
      return a.mum ? 'bird_mum' : 'bird_fit';
    }
    const t = total(a.age);
    if (t < 8) return 'young';
    if (t > maxAge(a.species)) return 'zaken';
    if (a.mum) return 'mum';
    if (nameOf(a) === 'pilgas') return 'pilgas';
    if (t < 30) return 'bedieved';
    return 'fit';
  }

  // ---- generation ----
  const MUMS = ['blind in one eye', 'a broken leg', 'a split ear', 'a torn eyelid', 'a broken horn to the root', 'a wart with hair on it'];
  // Only an animal that has horns can break one.
  const mumsFor = (species, sex, age) => MUMS.filter(m => !/horn/.test(m) ||
    (total(age) > YEAR && !(species === 'sheep' && sex === 'f')));
  function pastureAnimal() {
    return randomAnimal(rnd(5) === 0 ? { species: pick(Object.keys(C.PASTURE_ONLY)) } : {});
  }
  function randomAnimal(opts = {}) {
    // Grown, and of the sex the portrait shows (antlers, a hen, a green-headed drake).
    if (C.PASTURE_ONLY[opts.species]) return { species: opts.species, sex: { chicken: 'f', duck: 'm', deer: 'm' }[opts.species] || pick(['m', 'f']), age: { y: 1, m: rnd(12), d: rnd(30) } };
    const species = opts.species || pick(['sheep', 'sheep', 'goat', 'goat', 'cattle', 'cattle', 'turtledove', 'pigeon']);
    if (isBird(species)) {
      const r = Math.random();
      const stage = r < .4 ? 'young' : r < .8 ? 'grown' : 'tzihuv';
      const sex = pick(['m', 'f']);
      const r2 = Math.random();
      const mum = r2 < .12 ? pick(['a blemish on the wing', 'a scar on the beak']) : null;
      const limb = !mum && r2 > .9 ? 'missing a leg' : null;
      return { species, sex, stage, mum, limb };
    }
    const sex = pick(['m', 'f']);
    const r = Math.random();
    let age, kind;
    if (r < .10) { kind = 'newborn'; age = { y: 0, m: 0, d: 1 + rnd(7) }; }
    else if (r < .20) { kind = 'week'; age = { y: 0, m: 0, d: 8 + rnd(22) }; }
    else if (r < .50) { kind = 'young'; age = { y: 0, m: 1 + rnd(11), d: rnd(30) }; }
    else if (r < .62 && species === 'sheep' && sex === 'm') { kind = 'pilgas'; age = { y: 1, m: 0, d: 1 + rnd(30) }; }
    else if (r < .90) {
      kind = 'adult';
      if (species === 'cattle') age = { y: 1 + rnd(2), m: rnd(12), d: rnd(30) };
      else age = { y: 1, m: 1 + rnd(11), d: rnd(30) };
      if (species === 'sheep' && sex === 'm' && age.m === 1 && age.d === 0) age.d = 1 + rnd(29);
    }
    else { kind = 'zaken'; age = species === 'cattle' ? { y: 3, m: 1 + rnd(11), d: rnd(30) } : { y: 2, m: 1 + rnd(11), d: rnd(30) }; }
    const mum = (kind === 'young' || kind === 'adult') && Math.random() < .14 ? pick(mumsFor(species, sex, age)) : null;
    return { species, sex, age, mum };
  }

  function describe(a) {
    const tags = [];
    tags.push({ cls: 'sp', text: (C.SPECIES[a.species]?.en || a.species).toUpperCase() });
    if (!isBird(a.species)) tags.push({ cls: a.sex === 'm' ? 'm' : 'f', text: a.sex === 'm' ? '♂ male' : '♀ female' });
    else tags.push({ cls: a.sex === 'm' ? 'm' : 'f', text: a.sex === 'm' ? '♂' : '♀' });
    if (!isBird(a.species)) tags.push({ cls: 'age', text: ageText(a.age) });
    else tags.push({ cls: 'age', text: a.stage === 'young' ? 'young plumage' : a.stage === 'grown' ? 'grown: golden neck' : 'neck just starting to yellow' });
    if (a.mum) tags.push({ cls: 'warn', text: a.mum });
    if (a.limb) tags.push({ cls: 'warn', text: a.limb });
    return tags;
  }

  // ---- questions about an animal ----
  const NAME_POOL = {
    cattle: ['egel', 'eglah', 'par', 'parah'],
    sheep: ['keves', 'kivsah', 'ayil', 'rachel', 'pilgas'],
    goat: ['gedi', 'gediyah', 'sair', 'ez'],
  };
  function label(key) { const a = C.ANIMALS[key]; return a.tr + ' ' + a.he; }
  function nameQuestion(a) {
    const ans = nameOf(a);
    const pool = NAME_POOL[a.species].filter(k => k !== ans);
    const others = Object.keys(NAME_POOL).filter(s => s !== a.species).flatMap(s => NAME_POOL[s]);
    let opts = shuffle(pool).slice(0, 3);
    while (opts.length < 3) opts.push(pick(others));
    opts = shuffle([ans, ...opts]);
    const why = ans === 'pilgas'
      ? 'A male sheep in the first thirty days of its second year is a pilgas: no longer a keves, not yet an ayil.'
      : C.ANIMALS[ans].facts[0];
    const named = ans === 'pilgas' ? 'pilgas פִּלְגָּס' : `${C.ANIMALS[ans].tr} ${C.ANIMALS[ans].he}`;
    return { kind: 'name', prompt: 'What is this animal called?', opts: opts.map(k => ({ key: k, label: label(k) })), answer: ans, why: `${named}: ${C.ANIMALS[ans].en}. ${why}`, src: C.ANIMALS[ans].src[0], lesson: 'names_' + ({ goat: 'goats' }[a.species] || a.species) };
  }
  function fitQuestion(a) {
    const ans = fitness(a);
    if (ans === 'species') {
      const opts = shuffle(['zaken', 'fit', 'young', 'species']).map(key =>
        ({ key, label: key === 'fit' ? 'Yes' : FIT[key].label }));
      return { kind: 'fit', prompt: 'Can this animal be a korban?', opts, answer: ans,
        why: C.PASTURE_ONLY[a.species], src: FIT[ans].src, lesson: 'five_species' };
    }
    const bird = isBird(a.species);
    // exactly one affirmative option per question; the rest are "No" reasons
    const noPool = bird
      ? ['tor_young', 'yonah_old', 'tzihuv', 'bird_limb', 'bird_zaken', 'bird_mumno', 'bird_tor_young_x', 'bird_yonah_old_x']
      : ['young', 'zaken', 'mum', ...(a.species === 'sheep' && a.sex === 'm' ? ['pilgas'] : [])];
    // Never offer a second reason that is also true of this animal.
    const alsoTrue = new Set();
    if (a.species === 'pigeon' && a.stage === 'grown') alsoTrue.add('yonah_old').add('bird_zaken');
    if (a.species === 'turtledove' && a.stage === 'young') alsoTrue.add('tor_young');
    if (a.stage === 'tzihuv') ['tzihuv', 'bird_zaken', 'tor_young', 'yonah_old'].forEach(k => alsoTrue.add(k));
    if (a.limb) alsoTrue.add('bird_mumno');
    const nos = shuffle(noPool.filter(k => k !== ans && !alsoTrue.has(k)));
    let opts;
    if (YES.has(ans)) opts = [ans, ...nos.slice(0, 3)];
    else {
      // one "Yes": the tempting one when a blemish is in play, otherwise the plain one
      const yes = bird ? (a.mum ? 'bird_mum' : 'bird_fit') : (R_total(a) >= 8 && R_total(a) < 30 ? 'bedieved' : 'fit');
      opts = [ans, yes, ...nos.slice(0, 2)];
    }
    opts = shuffle(opts);
    return { kind: 'fit', prompt: 'Can this animal be offered on the mizbeach (altar)?', opts: opts.map(k => ({ key: k, label: FIT[k].label })), answer: ans, why: FIT[ans].why, src: FIT[ans].src,
      lesson: bird ? 'birds' : ans === 'mum' ? 'mum' : ans === 'pilgas' ? 'names_sheep' : 'calendar' };
  }

  // ---- Level 2: korban scenarios ----
  const KORBAN_SET = ['olah', 'chatat', 'asham', 'shelamim'];
  const KNAME = { olah: 'an OLAH (burnt-offering)', chatat: 'a standard CHATAS (sin-offering)', asham: 'an ASHAM (guilt-offering)', shelamim: 'a SHELAMIM (peace-offering)' };
  function canBe(key, korban) {
    const a = C.ANIMALS[key]; const bird = isBird(a.species);
    switch (korban) {
      case 'olah': return bird ? null : (a.sex === 'm' ? null : 'olah_female');
      case 'chatat': if (bird) return 'chatat_bird'; if (a.species === 'cattle') return 'chatat_cattle'; if (a.sex !== 'f') return 'chatat_male'; return a.age === 'young' ? null : 'chatat_age';
      case 'asham': if (a.species !== 'sheep') return 'asham_species'; return a.sex === 'm' ? null : 'asham_female';
      case 'shelamim': return bird ? 'shelamim_bird' : null;
    }
  }
  const REASON = {
    olah_female: { label: 'No, an olah from the herd or flock must be male', why: 'An animal olah comes only from males. Only a bird olah may be either sex.', src: 'MK 1:8' },
    chatat_bird: { label: 'No, a standard chatas is never a bird', why: 'An ordinary person\'s standard chatas is a female goat or a female lamb in its first year. Birds are used only in special cases, such as after childbirth.', src: 'Vayikra 4:28' },
    chatat_cattle: { label: 'No, a standard chatas is never from cattle', why: 'Every individual\'s chatas is a female sheep or goat; the only cattle chataos are the bulls of the kohen mashiach, the community and the kohen gadol on Yom Kippur.', src: 'MK 1:15' },
    chatat_male: { label: 'No, a standard chatas must be female', why: 'Every individual\'s chatas is female. Only the nasi (a male goat), the kohen mashiach and the kohen gadol on Yom Kippur (bulls) bring males.', src: 'MK 1:15' },
    chatat_age: { label: 'No, a standard chatas must be in its first year', why: 'The Torah asks for "a she-goat in her first year", and a keves means a sheep in its first year. A grown ewe or she-goat cannot be an ordinary person\'s standard chatas.', src: 'Bamidbar 15:27' },
    asham_species: { label: 'No, an asham is brought only from sheep', why: 'The asham comes only from male sheep: never a goat, a bull or a bird.', src: 'MK 1:10' },
    asham_female: { label: 'No, an asham must be a male sheep', why: 'The asham comes only from male sheep.', src: 'MK 1:10' },
    shelamim_bird: { label: 'No, birds are never brought as shelamim', why: 'Shelamim come from cattle, sheep or goats; "no bird is brought as shelamim."', src: 'MK 1:11' },
    yes: { label: 'Yes, that is allowed', why: '', src: '' },
    // Rules that do not exist. Offered only as wrong choices for the korban in question.
    olah_x_bird: { label: 'No, an olah is never a bird', why: '', src: '' },
    olah_x_age: { label: 'No, an olah must be in its first year', why: '', src: '' },
    olah_x_cattle: { label: 'No, an olah comes only from cattle', why: '', src: '' },
    chatat_x_male: { label: 'No, a standard chatas must be male', why: '', src: '' },
    chatat_x_grown: { label: 'No, a standard chatas must be past its first year', why: '', src: '' },
    chatat_x_sheep: { label: 'No, a standard chatas is never a sheep or goat', why: '', src: '' },
    asham_x_female: { label: 'No, an asham must be a female', why: '', src: '' },
    asham_x_young: { label: 'No, an asham is never a young animal', why: '', src: '' },
    asham_x_cattle: { label: 'No, an asham is brought only from cattle', why: '', src: '' },
    shelamim_x_male: { label: 'No, shelamim must be male', why: '', src: '' },
    shelamim_x_age: { label: 'No, shelamim must be in their first year', why: '', src: '' },
    shelamim_x_sheep: { label: 'No, shelamim come only from sheep', why: '', src: '' },
  };
  // Every real reason that rules this animal out, so that no true one is marked wrong.
  function trueReasons(key, korban) {
    const a = C.ANIMALS[key], bird = isBird(a.species), out = new Set([canBe(key, korban)]);
    if (korban === 'chatat') {
      if (a.species === 'cattle') out.add('chatat_cattle');
      if (!bird && a.sex === 'm') out.add('chatat_male');
      if (!bird && a.age !== 'young') out.add('chatat_age');
    }
    if (korban === 'asham') { if (a.species !== 'sheep') out.add('asham_species'); if (a.sex !== 'm') out.add('asham_female'); }
    return out;
  }
  const L2_ANIMALS = C.ANIMAL_ORDER.filter(k => k !== 'pilgas');
  const art = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
  const plain = a => a.en.replace(/ \(([^)]*)\)/, ', $1');   // no brackets inside brackets
  const KLESSON = { olah: 'olah_rules', chatat: 'chatat_rules', asham: 'asham_rules', shelamim: 'shelamim_rules' };
  function canBeQuestion() {
    const key = pick(L2_ANIMALS), korban = pick(KORBAN_SET);
    const a = C.ANIMALS[key];
    const reason = canBe(key, korban);
    const ans = reason || 'yes';
    const truths = trueReasons(key, korban);
    const distract = Object.keys(REASON).filter(k => k.startsWith(korban) && !truths.has(k));
    const opts = shuffle([ans, ...(ans === 'yes' ? [] : ['yes']), ...shuffle(distract).slice(0, ans === 'yes' ? 3 : 2)]);
    const why = ans === 'yes' ? `${art(a.tr).replace(/^a/, 'A')} ${a.he} (${plain(a)}) may be brought as ${KNAME[korban]}.` : REASON[ans].why;
    const src = ans === 'yes' ? C.KORBANOS[korban].src[0] : REASON[ans].src;
    return { kind: 'canbe', animal: key, korban, prompt: `A pilgrim brings ${art(a.tr.toUpperCase())} ${a.he} (${plain(a)}) as ${KNAME[korban]}. Is that allowed?`, opts: opts.map(k => ({ key: k, label: REASON[k].label })), answer: ans, why, src, lesson: KLESSON[korban] };
  }
  function whichQuestion() {
    for (let tries = 0; tries < 20; tries++) {
      const key = pick(L2_ANIMALS); const a = C.ANIMALS[key];
      const valid = KORBAN_SET.filter(k => !canBe(key, k));
      const labels = { olah: 'Olah (burnt-offering)', chatat: 'Standard chatas (sin-offering)', asham: 'Asham (guilt-offering)', shelamim: 'Shelamim (peace-offering)' };
      if (valid.length === 1) {
        return { kind: 'which', animal: key, prompt: `${art(a.tr.toUpperCase()).replace(/^a/, 'A')} ${a.he} (${plain(a)}). Which ONE of these korbanos can it be?`, opts: shuffle(KORBAN_SET).map(k => ({ key: k, label: labels[k] })), answer: valid[0], why: C.KORBANOS[valid[0]].facts[0], src: C.KORBANOS[valid[0]].src[0], lesson: KLESSON[valid[0]] };
      }
      if (valid.length === 3) {
        const bad = KORBAN_SET.find(k => canBe(key, k));
        return { kind: 'which', animal: key, prompt: `${art(a.tr.toUpperCase()).replace(/^a/, 'A')} ${a.he} (${plain(a)}). Which ONE of these korbanos can it NOT be?`, opts: shuffle(KORBAN_SET).map(k => ({ key: k, label: labels[k] })), answer: bad, why: REASON[canBe(key, bad)].why, src: REASON[canBe(key, bad)].src, lesson: KLESSON[bad] };
      }
    }
    return canBeQuestion();
  }
  const KED = [
    { n: 'An olah', k: 'kk' }, { n: 'A chatas', k: 'kk' }, { n: 'An asham', k: 'kk' }, { n: 'The two Shavuos lambs', k: 'kk' },
    { n: 'An individual\'s shelamim', k: 'kalim' }, { n: 'A todah', k: 'kalim' }, { n: 'A bechor', k: 'kalim' }, { n: 'Maaser beheimah', k: 'kalim' }, { n: 'The korban pesach', k: 'kalim' },
  ];
  const EATERS = {
    none: { label: 'No one: it is entirely burned on the altar', why: ['The olah goes up entirely; only its hide goes to the kohanim.', 'MK 6:1'] },
    kohanim: { label: 'Male kohanim (priests), inside the Temple courtyard', why: ['Kodshei kodashim are eaten by male kohanim in the Azarah.', 'MK 10:3'] },
    city: { label: 'Anyone who is ritually pure, anywhere in Yerushalayim', why: ['Shelamim and maaser beheimah are eaten anywhere in the city by anyone tahor.', 'MK 10:5'] },
    kohanim_city: { label: 'Kohanim (priests) and their households, anywhere in Yerushalayim', why: ['A bechor is given to a kohen. Kohanim and their households eat it anywhere in the city.', 'Zevachim 5:8'] },
    registered: { label: 'Only those registered for it, in Yerushalayim, until midnight', why: ['The pesach is eaten roasted, that night until midnight, and only by those who registered for it.', 'Zevachim 5:8'] },
  };
  function kedushahQuestion() {
    const it = pick(KED);
    const form = rnd(3);
    if (form === 0) return { kind: 'ked', prompt: `${it.n}: is it kodshei kodashim (most holy) or kodashim kalim (lesser holiness)?`, opts: [{ key: 'kk', label: 'Kodshei kodashim (most holy)' }, { key: 'kalim', label: 'Kodashim kalim (lesser holiness)' }], answer: it.k, why: it.k === 'kk' ? 'Olos, chataos, ashamos and the two Shavuos lambs are kodshei kodashim.' : 'An individual\'s shelamim (todah included), the bechor, the maaser and the pesach are kodashim kalim.', src: 'MK 1:17', lesson: 'kedushah' };
    if (form === 1) return { kind: 'ked', prompt: `${it.n}. Where is it slaughtered?`, opts: shuffle([{ key: 'north', label: 'Only on the north side of the mizbeach (altar)' }, { key: 'any', label: 'Anywhere in the Azarah (Temple courtyard)' }, { key: 'city', label: 'Anywhere in Yerushalayim' }, { key: 'heichal', label: 'Inside the Heichal (the Sanctuary building)' }]), answer: it.k === 'kk' ? 'north' : 'any', why: it.k === 'kk' ? 'Kodshei kodashim are slaughtered only north of the mizbeach.' : 'Kodashim kalim are slaughtered anywhere in the Azarah.', src: 'MK 5:2', lesson: 'kedushah' };
    const eat = { 'An olah': 'none', 'A bechor': 'kohanim_city', 'The korban pesach': 'registered' }[it.n] || (it.k === 'kk' ? 'kohanim' : 'city');
    const [why, src] = EATERS[eat].why;
    const others = shuffle(Object.keys(EATERS).filter(k => k !== eat)).slice(0, 3);
    return { kind: 'ked', prompt: `${it.n}. Who eats it, and where?`, opts: shuffle([eat, ...others]).map(key => ({ key, label: EATERS[key].label })), answer: eat, why, src, lesson: 'kedushah' };
  }
  function l2Question() {
    const r = Math.random();
    if (r < .4) return canBeQuestion();
    if (r < .65) return whichQuestion();
    return kedushahQuestion();
  }

  // ---- Level 3: choose the offering for a pilgrim ----
  // Each step names a role and what it needs. NEEDS lists a fitting item and near misses.
  const WOMEN = ['Dena', 'Tamar', 'Yocheved', 'Adina', 'Shifra'], MEN = ['Boaz', 'Asher', 'Gad', 'Hillel', 'Naftali'];
  const CASES = [
    { lesson: 'rank', story: '{who} cooked on Shabbos by mistake and owes a standard chatas.', steps: [['chatas', 'flockF']] },
    { lesson: 'rank', story: '{who} ate forbidden fat by mistake and owes a standard chatas. Money is tight.', steps: [['chatas', 'flockF']] },
    { lesson: 'rank', who: ['The king'], story: '{who} cooked on Shabbos by mistake and owes the standard chatas of a nasi.', steps: [['chatas', 'maleGoat']] },
    { lesson: 'means', story: '{who} forgot an oath and broke it, and can afford a sheep or goat.', steps: [['chatas', 'flockF']] },
    { lesson: 'means', story: '{who} forgot an oath and broke it, and can afford birds but no sheep or goat.', steps: [['chatas and olah', 'pair']] },
    { lesson: 'means', story: '{who} forgot an oath and broke it, and cannot afford even birds.', steps: [['chatas', 'flour']] },
    { lesson: 'birth', who: WOMEN, story: '{who} gave birth, and her days of purification are over. She can afford a lamb.', steps: [['olah', 'lambM'], ['chatas', 'bird']] },
    { lesson: 'birth', who: WOMEN, story: '{who} gave birth, and her days of purification are over. She cannot afford a lamb.', steps: [['chatas and olah', 'pair']] },
    { lesson: 'nazir', who: MEN, story: '{who} finished his term as a nazir and stayed tahor.', steps: [['olah', 'lambM'], ['chatas', 'lambF'], ['shelamim', 'ram']] },
    { lesson: 'nazir', who: MEN, story: '{who} is a nazir who became tamei from a dead body.', steps: [['chatas and olah', 'pair'], ['asham', 'lambM']] },
    { lesson: 'metzora', who: MEN, story: '{who} was a metzora and has healed. He can afford the full offerings.', steps: [['asham', 'lambM'], ['olah', 'lambM'], ['chatas', 'lambF']] },
    { lesson: 'metzora', who: MEN, story: '{who} was a metzora and has healed. He cannot afford the full offerings.', steps: [['asham', 'lambM'], ['chatas and olah', 'pair']] },
    { lesson: 'meilah', story: '{who} used something belonging to the Mikdash by mistake.', steps: [['asham', 'ram']] },
  ];
  const AGE = {
    young: () => ({ y: 0, m: 2 + rnd(9), d: 1 + rnd(28) }), grown: () => ({ y: 1, m: 2 + rnd(9), d: 1 + rnd(28) }),
    pilgas: () => ({ y: 1, m: 0, d: 5 + rnd(20) }), old: () => ({ y: 2, m: 2 + rnd(9), d: 1 + rnd(28) }),
  };
  const beast = (species, sex, age) => () => ({ species, sex, age: AGE[age]() });
  const hurt = make => () => { const a = make(); return { ...a, mum: pick(mumsFor(a.species, a.sex, a.age)) }; };
  const fowl = (species, stage, pair) => () => ({ species, stage, pair });
  const flour = oil => () => ({ flour: true, oil });
  const NEEDS = {
    flockF: { why: 'This chatas is a female goat or ewe lamb in her first year.',
      right: [beast('goat', 'f', 'young'), beast('sheep', 'f', 'young')],
      wrong: [beast('goat', 'm', 'young'), beast('sheep', 'm', 'young'), beast('goat', 'f', 'grown'), beast('sheep', 'f', 'grown'), beast('cattle', 'f', 'young'), hurt(beast('goat', 'f', 'young')), hurt(beast('sheep', 'f', 'young')), fowl('pigeon', 'young', true)] },
    maleGoat: { why: 'The nasi brings a se\'ir izim, a male goat in its first year.',
      right: [beast('goat', 'm', 'young')],
      wrong: [beast('goat', 'f', 'young'), beast('goat', 'm', 'grown'), beast('sheep', 'm', 'young'), beast('cattle', 'm', 'grown'), hurt(beast('goat', 'm', 'young'))] },
    lambM: { why: 'This offering is a male lamb in its first year, a keves.',
      right: [beast('sheep', 'm', 'young')],
      wrong: [beast('sheep', 'f', 'young'), beast('sheep', 'm', 'grown'), beast('sheep', 'm', 'pilgas'), beast('goat', 'm', 'young'), hurt(beast('sheep', 'm', 'young'))] },
    lambF: { why: 'This offering is a ewe lamb in her first year, a kivsah.',
      right: [beast('sheep', 'f', 'young')],
      wrong: [beast('sheep', 'm', 'young'), beast('sheep', 'f', 'grown'), beast('goat', 'f', 'young'), beast('sheep', 'm', 'grown'), hurt(beast('sheep', 'f', 'young'))] },
    ram: { why: 'This offering is a ram, an ayil: a male sheep in his second year, past the pilgas days.',
      right: [beast('sheep', 'm', 'grown')],
      wrong: [beast('sheep', 'm', 'young'), beast('sheep', 'm', 'pilgas'), beast('sheep', 'm', 'old'), beast('sheep', 'f', 'grown'), beast('goat', 'm', 'grown'), hurt(beast('sheep', 'm', 'grown'))] },
    bird: { why: 'This chatas is one bird: a young pigeon or a grown turtledove.',
      right: [fowl('pigeon', 'young'), fowl('turtledove', 'grown')],
      wrong: [fowl('pigeon', 'grown'), fowl('turtledove', 'young'), fowl('pigeon', 'tzihuv'), beast('sheep', 'f', 'young'), flour(false)] },
    pair: { why: 'Two young pigeons or two grown turtledoves serve here, one as a chatas and one as an olah.',
      right: [fowl('pigeon', 'young', true), fowl('turtledove', 'grown', true)],
      wrong: [fowl('pigeon', 'grown', true), fowl('turtledove', 'young', true), fowl('pigeon', 'young'), fowl('turtledove', 'grown'), flour(false)] },
    flour: { why: 'When even birds cost too much, this chatas is a tenth of an ephah of fine flour, with no oil or frankincense.',
      right: [flour(false)],
      wrong: [flour(true), fowl('pigeon', 'young', true), fowl('pigeon', 'young'), beast('goat', 'f', 'young')] },
  };
  function itemLabel(a) {
    if (a.flour) return a.oil ? 'Fine flour with oil' : 'Fine flour, plain';
    if (isBird(a.species)) {
      const name = a.species === 'pigeon' ? 'pigeon' : 'turtledove';
      return (a.pair ? 'Two ' : 'One ') + (a.stage === 'tzihuv' ? '' : a.stage + ' ') + name + (a.pair ? 's' : '') + (a.stage === 'tzihuv' ? ', neck just yellowing' : '');
    }
    const name = a.species === 'cattle' ? { egel: 'Male calf', eglah: 'Female calf', par: 'Bull', parah: 'Cow' }[nameOf(a)] : (a.sex === 'm' ? 'Male ' : 'Female ') + a.species;
    return name + ', ' + ageText(a.age) + (a.mum ? ', ' + a.mum : '');
  }
  // Why an item does not answer a need, or null if it does.
  function misfit(need, a) {
    if (need === 'flour') return !a.flour ? 'That costs more than this person has.' : a.oil ? 'This flour chatas takes no oil.' : null;
    if (a.flour) return 'Flour does not serve here.';
    const bird = isBird(a.species);
    if (need === 'bird' || need === 'pair') {
      if (!bird) return need === 'pair' ? 'That costs more than this person has.' : 'This chatas is a bird.';
      if (a.stage === 'tzihuv') return 'When the neck just starts to yellow, neither kind of bird is fit.';
      if (a.species === 'pigeon' && a.stage !== 'young') return 'Pigeons must be young.';
      if (a.species === 'turtledove' && a.stage !== 'grown') return 'Turtledoves must be grown.';
      if (need === 'pair' && !a.pair) return 'Two birds are needed, one for each offering.';
      if (need === 'bird' && a.pair) return 'Only one bird is needed.';
      return null;
    }
    if (bird) return 'Birds do not serve for this offering.';
    if (a.mum) return `It has a blemish: ${a.mum}.`;
    if (need === 'flockF' ? !['sheep', 'goat'].includes(a.species) : a.species !== (need === 'maleGoat' ? 'goat' : 'sheep'))
      return need === 'flockF' ? 'It must be a sheep or a goat.' : need === 'maleGoat' ? 'It must be a goat.' : 'It must be a sheep.';
    const female = need === 'flockF' || need === 'lambF';
    if ((a.sex === 'f') !== female) return female ? 'It must be a female.' : 'It must be a male.';
    const t = total(a.age);
    if (need === 'ram') return t <= YEAR ? 'He is still a lamb, not yet a ram.' : nameOf(a) === 'pilgas' ? 'He is a pilgas: no longer a lamb, not yet a ram.' : t > maxAge('sheep') ? 'He is too old.' : null;
    return nameOf(a) === 'pilgas' ? 'He is a pilgas: no longer a lamb, not yet a ram.' : t > YEAR ? 'It is past its first year.' : null;
  }
  function pickQuestion(c, who, [role, need]) {
    const N = NEEDS[need];
    const items = [pick(N.right)()];
    for (const make of shuffle(N.wrong)) {
      if (items.length === 4) break;
      const a = make();
      if (!items.some(b => itemLabel(b) === itemLabel(a))) items.push(a);
    }
    const opts = items.map((item, i) => ({ key: String(i), label: itemLabel(item), item, whyNot: misfit(need, item) }));
    return { kind: 'pick', prompt: `${c.story.replace('{who}', who)} Choose the ${role}.`, opts: shuffle(opts), answer: '0', why: N.why, src: C.LESSONS[c.lesson].src, lesson: c.lesson };
  }
  // One pilgrim's whole order, drawn from the stories in `lessons`.
  function pilgrimCase(lessons) {
    const c = pick(CASES.filter(x => lessons.includes(x.lesson))), who = pick(c.who || [...WOMEN, ...MEN]);
    return { who, questions: c.steps.map(step => pickQuestion(c, who, step)) };
  }
  // The court test: one choice from every story.
  const caseSet = lessons => shuffle(lessons.map(id => pick(pilgrimCase([id]).questions)));

  // curated question → uniform shape
  function curated(q) {
    const opts = q.opts.map((label, i) => ({ key: String(i), label }));
    return { kind: 'curated', id: q.id, prompt: q.q, opts: shuffle(opts), answer: String(q.a), why: q.why, src: q.src, lesson: q.lesson };
  }
  // Ask only about lessons in `taught`. Questions missed last time come up first.
  function curatedSet(level, n, taught, missed = {}) {
    const pool = shuffle(C.QUESTIONS.filter(q => q.lvl === level && q.gate !== false && (!taught || taught[q.lesson])));
    return shuffle(pool.sort((a, b) => !!missed[b.id] - !!missed[a.id]).slice(0, n)).map(curated);
  }
  function byId(id) { return curated(C.QUESTIONS.find(q => q.id === id)); }

  return { WOMEN, CASES, NEEDS, EATERS, itemLabel, misfit, pilgrimCase, caseSet, pastureAnimal, REASON, KNAME, KED, MUMS, NAME_POOL, YEAR, total, ageText, nameOf, fitness, FIT, randomAnimal, describe, nameQuestion, fitQuestion, canBe, canBeQuestion, whichQuestion, kedushahQuestion, l2Question, curated, curatedSet, byId, shuffle, pick, isBird };
})();
