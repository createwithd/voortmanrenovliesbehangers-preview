/* Voortman Renovlies Behangers: prijsberekening op /offerte/, één vraag per scherm.
   Kopie van de wizard van Voortman Stukadoors (28-12-2026), alleen renovlies en glasvlies.
   Nieuw: koos de klant géén sauswerk, dan staat onder de richtprijs wat sauzen erbij kost (ook voor een plafond dat alleen gestuct wordt). */
(() => {
  const f = document.querySelector('form[data-wiz2]');
  if (!f) return;
  const $ = (s, el = f) => el.querySelector(s);
  const $$ = (s, el = f) => [...el.querySelectorAll(s)];
  const euro = (n) => new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  const m2t = (n) => n.toLocaleString('nl-NL', { maximumFractionDigits: 2 });
  const getal = (v) => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) && n > 0 ? Math.min(n, 5000) : 0; };
  const waarde = (naam) => f.querySelector(`input[name="${naam}"]:checked`)?.value || '';

  /* prijzen excl. btw (zelfde als renovlies/glasvlies op voortmanstukadoors.nl) */
  const MIN = 100, SPOED = 2, MINIMUM = 750, TOESLAG = 5;
  const P = { wand: 16, saus: 10, plStuc: 25, plStucSaus: 40, plSaus: 17 };
  const NAAM = 'Renovlies en glasvlies';
  const WAND = { Renovlies: 'renovlies', Glasvlies: 'glasvlies' };
  const q = new URLSearchParams(location.search);

  const nodig = () => ({ w: true, p: (waarde('plafond') || 'Nee') !== 'Nee' });
  const m2 = () => { const n = nodig(); return { w: n.w ? getal(f.elements.m2_wanden.value) : 0, p: n.p ? getal(f.elements.m2_plafonds.value) : 0 }; };
  const klein = () => { const m = m2(); return m.w + m.p < MIN; };
  const ruimtes = () => $$('[data-s=ruimte] input:checked').map((c) => c.value);

  const volgorde = () => {
    const v = ['intro', 'wand', 'renosaus', 'plafond', 'm2'];
    if (klein()) v.push('ruimte');
    v.push('start', 'gegevens');
    return v;
  };

  let nu = volgorde()[0];
  const fout = $('[data-fout]');
  const toon = (key) => {
    nu = key; fout.hidden = true;
    const v = volgorde(), i = v.indexOf(key);
    $$('.wz-scherm').forEach((s) => (s.hidden = s.dataset.s !== key));
    $$('audio').forEach((a) => { if (!a.paused) a.pause(); });
    if (key === 'm2') { const n = nodig(); $('[data-wveld]').hidden = !n.w; $('[data-plafondveld]').hidden = !n.p; }
    if (key === 'start') { const n = new Date(); f.elements.wanneer.min = new Date(n.getTime() - n.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
    const uit = key === 'uitkomst';
    document.querySelector('[data-wz-balk]').style.width = uit ? '100%' : `${Math.round(((i + 1) / (v.length + 1)) * 100)}%`;
    document.querySelector('[data-wz-stap]').textContent = uit || key === 'intro' ? '' : `Vraag ${i} van ${v.length - 1}`;
    document.querySelector('[data-wz-terug]').hidden = uit;
    window.scrollTo({ top: 0 });
    const eerste = $(`[data-s="${key}"] input:not([type=radio]):not([type=checkbox])`);
    if (eerste && matchMedia('(min-width: 821px)').matches) eerste.focus({ preventScroll: true });
  };

  const markeer = (el) => { if (!el) return; el.classList.add('fout-veld'); el.focus?.({ preventScroll: true }); el.addEventListener('input', () => el.classList.remove('fout-veld'), { once: true }); };
  const geldig = () => {
    $$('.fout-veld').forEach((x) => x.classList.remove('fout-veld'));
    const s = $(`[data-s="${nu}"]`), radio = s.querySelector('input[type=radio]');
    if (radio && !s.querySelector('input[type=radio]:checked')) return 'Maak een keuze.';
    if (nu === 'm2') {
      const n = nodig(), m = m2();
      if (n.w && !m.w) { markeer(f.elements.m2_wanden); return 'Vul in hoeveel m² wanden het ongeveer is.'; }
      if (n.p && !m.p) { markeer(f.elements.m2_plafonds); return 'Vul in hoeveel m² plafond het ongeveer is.'; }
    }
    if (nu === 'ruimte' && !ruimtes().length) return 'Kies om welke ruimte(s) het gaat.';
    if (nu === 'start' && !f.elements.wanneer.value) { markeer(f.elements.wanneer); return 'Vul in wanneer je ongeveer wilt beginnen.'; }
    if (nu === 'gegevens') for (const el of $$('[data-s=gegevens] input[required]')) if (!el.checkValidity()) { markeer(el); return el.type === 'email' ? 'Vul een geldig e-mailadres in.' : 'Vul je naam, plaats, telefoon en e-mail in.'; }
    if (nu === 'gegevens' && window.gegevensFout) { const gf = window.gegevensFout(f.elements.naam?.value, f.elements.telefoon?.value, f.elements.email?.value); if (gf) { markeer(gf.includes('naam') ? f.elements.naam : gf.includes('telefoon') ? f.elements.telefoon : f.elements.email); return gf; } }
    return '';
  };
  const verder = () => {
    const m = geldig(); if (m) { fout.textContent = m; fout.hidden = false; return; }
    const v = volgorde(), i = v.indexOf(nu);
    if (nu === 'gegevens') return versturen();
    toon(v[i + 1]);
  };
  f.addEventListener('submit', (e) => { e.preventDefault(); verder(); });
  // één keuze = meteen door naar de volgende vraag
  $$('.wz-scherm input[type=radio]').forEach((r) => r.addEventListener('click', () => { if (r.closest('.wz-scherm').dataset.s === nu) setTimeout(verder, 220); }));
  document.querySelector('[data-wz-terug]').addEventListener('click', () => {
    const v = volgorde(), i = v.indexOf(nu);
    if (i > 0) toon(v[i - 1]); else if (history.length > 1) history.back(); else location.href = document.querySelector('.wz-kop .logo').href;
  });

  /* berekening. k.saus / k.plafond: andere keuze doorrekenen (voor het optionele sauswerk) */
  const bereken = (k = {}) => {
    const saus = k.saus ?? waarde('renosaus') === 'Ja, sauzen';
    const pk = k.plafond ?? waarde('plafond');
    const isKlein = klein(), toe = isKlein ? TOESLAG : 0, rz = isKlein ? ruimtes() : [];
    const { w, p } = m2();
    const v = f.elements.wanneer.value, d = v ? new Date(v + 'T12:00') : null, n = new Date();
    const spoed = !!d && d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth();
    const regels = [], r_ = (tx, b) => regels.push([tx, b]), m2r = (tx, m, pr) => { if (m) r_(`${tx} · ${m2t(m)}\u00a0m² ×\u00a0${euro(pr)}`, m * pr); };
    m2r('Wanden ' + (WAND[waarde('wand')] || 'renovlies of glasvlies'), w, P.wand + toe);
    if (saus) m2r('Wanden sauzen', w, P.saus);
    if (pk === 'Stucen') m2r('Plafond stucen', p, P.plStuc + toe);
    if (pk === 'Stucen en sauzen') m2r('Plafond stucen en sauzen', p, P.plStucSaus + toe);
    if (pk === 'Alleen sauzen') m2r('Plafond sauzen', p, P.plSaus + toe);
    if (spoed && w + p) m2r('Spoedtoeslag', w + p, SPOED);
    const werk = regels.reduce((s, x) => s + x[1], 0), aanvul = Math.max(0, MINIMUM - werk);
    if (aanvul) r_('Aanvulling tot minimumprijs per klus (€ 750)', aanvul);
    const excl = werk + aanvul, pct = f.elements.nieuwbouw.checked ? 21 : 9;
    return { regels, excl, pct, incl: excl * (1 + pct / 100), spoed, saus, rz, isKlein, w, p, datum: d };
  };

  /* optioneel sauswerk: alleen wat de klant nog niet koos (wanden niet sauzen, of plafond alleen stucen) */
  const optie = (r) => {
    const pk = waarde('plafond'), wanden = !r.saus && r.w > 0, plafond = pk === 'Stucen' && r.p > 0;
    if (!wanden && !plafond) return null;
    const met = bereken({ saus: true, plafond: plafond ? 'Stucen en sauzen' : pk });
    const extra = Math.round((met.incl - r.incl) * 100) / 100;
    if (extra <= 0) return null;
    const btw = 1 + r.pct / 100, items = [];
    if (wanden) items.push({ kop: 'Wanden laten sauzen', m: r.w, pr: P.saus });
    if (plafond) items.push({ kop: 'Plafond ook laten sauzen', m: r.p, pr: P.plStucSaus - P.plStuc });
    items.forEach((x) => (x.incl = Math.round(x.m * x.pr * btw * 100) / 100));
    // door de minimumprijs per klus kan sauzen goedkoper uitvallen dan m² × tarief: dan alleen de meerprijs tonen
    const precies = Math.abs(items.reduce((s, x) => s + x.incl, 0) - extra) < 0.015;
    return { items, extra, tot: met.incl, precies };
  };

  const regel = (links, rechts, klein_) => {
    const d = document.createElement('div'); d.className = 'regel';
    const a = document.createElement('span'); a.textContent = links;
    const c = document.createElement('span'); c.textContent = rechts;
    if (klein_) { const s = document.createElement('small'); s.textContent = klein_; c.append(s); }
    d.append(a, c); return d;
  };

  let laatste = null;
  const versturen = async () => {
    const r = bereken(), o = optie(r);
    const data = Object.fromEntries(new FormData(f));
    Object.assign(data, {
      aanvraag: 'VR-' + Date.now().toString(36).slice(-6).toUpperCase(), pagina: NAAM,
      dienst: NAAM + ': ' + waarde('wand'), soort: /^Ja/.test(waarde('renosaus')) ? 'Ja' : 'Nee', plafond: waarde('plafond'),
      ruimte: r.rz.join(', '), route: r.isKlein ? 'Kleine klus (' + (r.rz.join(', ') || '-') + ')' : 'Prijsindicatie op afstand',
      berekening: r.regels.map((x) => x[0] + ' = ' + euro(x[1])).join(' | '), indicatie: euro(r.incl) + ' incl. btw',
      optioneel: o ? (o.precies ? o.items.map((x) => `${x.kop} · ${m2t(x.m)} m² × ${euro(x.pr)} = + ${euro(x.incl)} incl. btw`) : ['Sauswerk erbij = + ' + euro(o.extra) + ' incl. btw']).concat('Totaal mét sauswerk = ' + euro(o.tot) + ' incl. btw').join(' | ') : '',
      spoed: r.spoed ? 'ja, +€ 2 per m²' : 'nee', akkoord: true, site: location.hostname,
      bron: [q.get('utm_source'), q.get('utm_campaign'), q.get('gclid') && 'gclid', document.referrer].filter(Boolean).join(' | '),
    });
    const knop = $('[data-s=gegevens] button[type=submit]'); knop.disabled = true;
    let ok = false;
    let serverFout = '';
    try { const res = await fetch('/voortmanrenovliesbehangers-preview/lead.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); ok = res.ok; if (res.status === 422) serverFout = (await res.json()).fout || ''; } catch {}
    if (serverFout) { knop.disabled = false; fout.textContent = serverFout; fout.hidden = false; return; }
    knop.disabled = false;
    const preview = !/voortmanrenovliesbehangers\.nl$/.test(location.hostname);
    if (!ok && !preview) { fout.textContent = 'Versturen lukt nu niet. Probeer het over een paar minuten nog eens, of stuur ons een WhatsApp.'; fout.hidden = false; return; }
    $('[data-u=naam]').textContent = (data.naam || '').split(' ')[0];
    const rg = $('[data-u=regels]'); rg.textContent = '';
    r.regels.forEach(([tx, b]) => rg.append(regel(tx, euro(b))));
    $('[data-u=btw]').textContent = `Btw ${r.pct}%`; $('[data-u=btwb]').textContent = euro(r.incl - r.excl);
    $('[data-u=incl]').textContent = euro(r.incl);
    // optioneel sauswerk onder de richtprijs
    const ob = $('[data-u=optie]'), or_ = $('[data-u=optieregels]'), on = $('[data-u=optienoot]');
    or_.textContent = ''; ob.hidden = !o; on.hidden = true;
    if (o) {
      $('[data-u=optiekop]').textContent = o.items.length === 1 ? 'Optioneel: ' + o.items[0].kop.toLowerCase() : 'Optioneel: sauswerk erbij';
      if (o.precies) o.items.forEach((x) => or_.append(regel((o.items.length > 1 ? x.kop + ' · ' : '') + `${m2t(x.m)}\u00a0m² ×\u00a0${euro(x.pr)}`, '+ ' + euro(x.incl), 'incl. btw')));
      else { or_.append(regel(o.items.length === 1 ? 'Meerprijs' : 'Wanden en plafond laten sauzen', '+ ' + euro(o.extra), 'incl. btw')); on.textContent = 'Lager dan normaal: een deel van het sauzen valt binnen de minimumprijs per klus.'; on.hidden = false; }
      $('[data-u=optietot]').textContent = euro(o.tot);
    }
    $('[data-u=wanneer]').textContent = r.datum ? 'rond ' + r.datum.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }) : 'in overleg';
    $('[data-u=spoednoot]').hidden = !(r.spoed && r.w + r.p);
    window.meet?.('generate_lead', { route: data.route, soort: 'reno', aanvraag: data.aanvraag });
    laatste = data;
    toon('uitkomst');
  };
  $('[data-afspraak]').addEventListener('click', async (e) => {
    const b = e.currentTarget; b.disabled = true;
    const d = Object.assign({}, laatste, { aanvraag: (laatste?.aanvraag || '') + '-A', omschrijving: 'WIL LOCATIEBEZOEK + INMETING. ' + (laatste?.omschrijving || '') });
    try { await fetch('/voortmanrenovliesbehangers-preview/lead.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); } catch {}
    window.meet?.('afspraak_gevraagd', { aanvraag: d.aanvraag });
    $('[data-afspraak-tekst]').innerHTML = '<b>Top, je aanvraag is binnen.</b> We mailen je binnen 1 werkdag om een moment te plannen voor het locatiebezoek en de inmeting.';
    b.hidden = true;
  });

  toon(nu);
})();
