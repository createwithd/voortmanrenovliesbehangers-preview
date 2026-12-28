/* Voortman Renovlies Behangers (kopie van Voortman Stukadoors v3, 28-12-2026) */
(() => {
  /* controle op nepgegevens (zelfde regels staan in functions/lead.js) */
  window.gegevensFout = (naam, tel, mail) => {
    let t = String(tel || '').replace(/[\s\-().\/]/g, '');
    t = t.replace(/^\+31|^0031/, '0');
    const nlNr = /^0\d{9}$/.test(t), buiten = /^(\+|00)(32|49)\d{8,11}$/.test(t);
    const kern = t.replace(/^0[1-9]/, '');
    if (!(nlNr || buiten) || /^(\d)\1+$/.test(kern) || /^(12345678|23456789|87654321|01234567|98765432)$/.test(kern) || /^0(123456789|987654321)$/.test(t)) return 'Vul een geldig telefoonnummer in, bijvoorbeeld 06 41 28 75 90.';
    const m = String(mail || '').trim().toLowerCase(), at = m.lastIndexOf('@'), lok = m.slice(0, at), dom = m.slice(at + 1);
    if (at < 1 || !/^[^@\s]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(m)) return 'Vul een geldig e-mailadres in.';
    if (/^(test|testen|asdf|qwerty|abc|xxx|fake|nep|geen|noreply|no-reply)$/.test(lok)) return 'Vul je eigen e-mailadres in.';
    if (/(^|\.)(example\.(com|nl|org|net)|test\.(com|nl)|mailinator\.com|yopmail\.(com|fr|net)|guerrillamail\.(com|net|org|info)|sharklasers\.com|10minutemail\.(com|net)|temp-mail\.org|tempmail\.(com|net|dev)|trashmail\.(com|de|net)|maildrop\.cc|getnada\.com|dispostable\.com|mailnesia\.com|throwawaymail\.com|fakeinbox\.com|emailondeck\.com|mohmal\.com|spam4\.me|grr\.la|tempr\.email|minuteinbox\.com)$/.test(dom)) return 'Gebruik je eigen e-mailadres, geen tijdelijk adres.';
    const tik = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.nl': 'gmail.com', 'gmail.co': 'gmail.com', 'gmal.com': 'gmail.com', 'hotmial.com': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'hotmal.com': 'hotmail.com', 'hotmial.nl': 'hotmail.nl', 'homail.com': 'hotmail.com', 'outlok.com': 'outlook.com', 'outloo.com': 'outlook.com' };
    if (tik[dom]) return 'Bedoel je ' + lok + '@' + tik[dom] + '? Controleer je e-mailadres.';
    return '';
  };
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* meten (alleen na toestemming) */
  let aan = typeof window.gtag === 'function'; // live: tags staan in de head
  const start = (id) => { if (aan || !id) return; aan = true; window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); }; gtag('js', new Date()); gtag('config', id); const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id; document.head.append(s); };
  // Google Ads-conversies: bij livegang eigen account + labels van Voortman Renovlies Behangers invullen (niet die van Stukadoors)
  const ADS = ''; // bv. 'AW-123456789'
  const CONV = {}; // { reno: '...', contact: '...', afspraak: '...' }
  // Meta-pixel (alleen live, staat in de head): Lead = prijsberekening, Contact = contactformulier, Schedule = inmeting gevraagd
  const meta = (e, p) => {
    if (typeof window.fbq !== 'function') return;
    const id = p.aanvraag ? { eventID: String(p.aanvraag) } : undefined;
    if (e === 'generate_lead') fbq('track', p.route === 'contact' ? 'Contact' : 'Lead', { content_category: p.route === 'contact' ? 'contact' : 'renovlies' }, id);
    if (e === 'afspraak_gevraagd') fbq('track', 'Schedule', {}, id);
  };
  window.meet = (e, p = {}) => {
    meta(e, p);
    if (!aan || !window.gtag) return;
    const { soort, aanvraag, ...rest } = p;
    gtag('event', e, rest);
    const k = e === 'afspraak_gevraagd' ? 'afspraak' : e === 'generate_lead' ? (p.route === 'contact' ? 'contact' : 'reno') : null;
    if (k && ADS && CONV[k]) gtag('event', 'conversion', { send_to: ADS + '/' + CONV[k], value: 1.0, currency: 'EUR', ...(aanvraag ? { transaction_id: aanvraag } : {}) });
  };
  const cb = $('[data-cookiebalk]');
  if (cb) {
    let k = null; try { k = localStorage.getItem('meten-toestemming'); } catch {}
    if (k === 'ja') start(cb.dataset.ga); else if (k !== 'nee') cb.hidden = false;
    cb.addEventListener('click', (e) => { const b = e.target.closest('[data-cb]'); if (!b) return; try { localStorage.setItem('meten-toestemming', b.dataset.cb); } catch {} cb.hidden = true; if (b.dataset.cb === 'ja') start(cb.dataset.ga); });
    $$('[data-cookie-instellingen]').forEach((b) => b.addEventListener('click', () => (cb.hidden = false)));
  }
  document.addEventListener('click', (e) => { const t = e.target.closest('[data-cta]'); t && window.meet('cta_klik', { cta: t.dataset.cta }); });

  /* menu */
  const mk = $('[data-menu-toggle]'), mm = $('#mobiel-menu');
  mk?.addEventListener('click', () => { const open = mk.getAttribute('aria-expanded') === 'true'; mk.setAttribute('aria-expanded', String(!open)); mm.hidden = open; });

  /* contactformulier */
  $$('[data-contactform]').forEach((f) => {
    const fout = $('.cf-fout', f);
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); fout.hidden = true;
      for (const el of $$('input[required]', f)) if (!el.checkValidity()) { el.focus(); fout.textContent = el.type === 'email' ? 'Vul een geldig e-mailadres in.' : 'Vul je naam, telefoon en e-mail in.'; fout.hidden = false; return; }
      { const gf = window.gegevensFout(f.elements.naam?.value, f.elements.telefoon?.value, f.elements.email?.value); if (gf) { fout.textContent = gf; fout.hidden = false; return; } }
      const data = Object.fromEntries(new FormData(f));
      Object.assign(data, { aanvraag: 'RC-' + Date.now().toString(36).slice(-6).toUpperCase(), route: 'Bericht via contactpagina', dienst: 'Contactformulier', pagina: 'Contact', akkoord: true, site: location.hostname, bron: document.referrer });
      const knop = $('button[type=submit]', f); knop.disabled = true;
      let ok = false;
      let serverFout = '';
      try { const res = await fetch('/voortmanrenovliesbehangers-preview/lead.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); ok = res.ok; if (res.status === 422) serverFout = (await res.json()).fout || ''; } catch {}
      if (serverFout) { knop.disabled = false; fout.textContent = serverFout; fout.hidden = false; return; }
      knop.disabled = false;
      const preview = !/voortmanrenovliesbehangers\.nl$/.test(location.hostname);
      if (!ok && !preview) { fout.textContent = 'Versturen lukt niet. Bel ons op 0570 448 922, dan helpen we je direct.'; fout.hidden = false; return; }
      window.meet('generate_lead', { route: 'contact' });
      [...f.children].forEach((c) => { if (!c.classList.contains('cf-bedankt')) c.hidden = true; });
      $('.cf-bedankt', f).hidden = false;
    });
  });

  /* diensten-uitklapmenu */
  $$('[data-sub]').forEach((k) => {
    const li = k.closest('.heeft-sub');
    k.addEventListener('click', () => { const open = k.getAttribute('aria-expanded') === 'true'; k.setAttribute('aria-expanded', String(!open)); li.classList.toggle('open', !open); });
    document.addEventListener('click', (e) => { if (!li.contains(e.target)) { k.setAttribute('aria-expanded', 'false'); li.classList.remove('open'); } });
    // Escape op de hele pagina: Safari geeft een knop geen focus bij klikken, dus niet alleen binnen het menu luisteren
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && li.classList.contains('open')) { const binnen = li.contains(document.activeElement); k.setAttribute('aria-expanded', 'false'); li.classList.remove('open'); if (binnen) k.focus(); } });
    li.addEventListener('focusout', (e) => { if (!li.contains(e.relatedTarget)) { k.setAttribute('aria-expanded', 'false'); li.classList.remove('open'); } }); // met Tab uit het menu = dicht
  });

  /* galerij met redenen in de foto */
  $$('[data-galerij]').forEach((g) => {
    const figs = $$('figure', g), duimen = $$('[data-duim]', g.parentElement);
    let i = 0;
    const ga = (n) => { i = (n + figs.length) % figs.length; figs.forEach((f, j) => f.classList.toggle('aan', j === i)); duimen.forEach((d, j) => { d.classList.toggle('aan', j === i); d.setAttribute('aria-current', j === i); }); };
    const auto = () => {}; // niet automatisch doorschuiven: bezoeker klikt zelf
    duimen.forEach((d, j) => d.addEventListener('click', () => { ga(j); auto(); }));
    $('[data-vorige]', g)?.addEventListener('click', () => { ga(i - 1); auto(); });
    $('[data-volgende]', g)?.addEventListener('click', () => { ga(i + 1); auto(); });
    let x0 = null; g.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
    g.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { ga(i + (dx < 0 ? 1 : -1)); auto(); } x0 = null; });
    auto();
  });

  /* horizontale banen */
  $$('[data-baan-knoppen]').forEach((k) => {
    const baan = document.getElementById(k.dataset.baanKnoppen);
    $$('button', k).forEach((b) => b.addEventListener('click', () => baan.scrollBy({ left: (b.dataset.r === '1' ? 1 : -1) * baan.clientWidth * 0.8, behavior: 'smooth' })));
  });

  /* uitleg-audio */
  $$('[data-speler]').forEach((sp) => {
    const au = $('audio', sp), staven = $$('.golf i', sp), tijd = $('[data-tijd]', sp);
    const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    $('[data-speel]', sp).addEventListener('click', () => { if (au.paused) { au.play(); window.meet('uitleg_afspelen', {}); } else au.pause(); });
    au.addEventListener('play', () => sp.classList.add('speelt'));
    au.addEventListener('pause', () => sp.classList.remove('speelt'));
    au.addEventListener('timeupdate', () => {
      const d = au.duration || 40, n = Math.round((au.currentTime / d) * staven.length);
      staven.forEach((s, i) => s.classList.toggle('af', i < n));
      tijd.textContent = mmss(Math.max(0, d - au.currentTime));
    });
    au.addEventListener('ended', () => { staven.forEach((s) => s.classList.remove('af')); tijd.textContent = mmss(au.duration); });
    $('.golf', sp).addEventListener('click', (e) => {
      const r = e.currentTarget.getBoundingClientRect(), d = au.duration;
      if (!d) { au.play(); return; }
      au.currentTime = ((e.clientX - r.left) / r.width) * d; if (au.paused) au.play();
    });
  });

  /* foto's vergroten */
  const fv = $('[data-fotovenster]');
  if (fv) {
    // fotovenster: altijd de originele grote foto, niet de kleine srcset-versie
    const groot = (img) => { const src = img.getAttribute('src') || img.currentSrc; $('img', fv).src = src.replace(/-s\.webp/, '.webp'); $('img', fv).alt = img.alt; const cap = img.closest('figure')?.querySelector('figcaption'); $('p', fv).textContent = img.closest('.resultaat') && cap ? cap.textContent : ''; fv.showModal(); };
    document.addEventListener('click', (e) => { const img = e.target.closest('.resultaat img, .galerij-hoofd figure > img'); if (img) groot(img); });
    $('[data-sluit]', fv).addEventListener('click', () => fv.close());
    fv.addEventListener('click', (e) => { if (e.target === fv) fv.close(); });
  }

  /* video's in venster */
  const vm = $('[data-videomodal]');
  if (vm) {
    const frame = $('.vm-frame', vm);
    $$('[data-video]').forEach((b) => b.addEventListener('click', () => {
      frame.innerHTML = `<video src="${b.dataset.video}" controls autoplay playsinline loop></video>`;
      vm.showModal(); window.meet('video_open', {});
    }));
    $('[data-sluit]', vm).addEventListener('click', () => vm.close());
    vm.addEventListener('click', (e) => { if (e.target === vm) vm.close(); });
    vm.addEventListener('close', () => { frame.innerHTML = ''; });
  }

  /* kaartvideo's spelen stil af zodra ze in beeld zijn */
  const io = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target; if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); }), { rootMargin: '100px' });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) $$('.video video').forEach((v) => io.observe(v));

  /* mobiele plakbalk na de hero */
  const pb = $('.plakbalk'), hero = $('.hero, .hero-home');
  const wizEl = $('#aanvraag'); const pbKnop = pb && $('a[data-cta=plakbalk]', pb);
  // balk alleen tonen na de hero, en niet terwijl de prijswizard op de pagina in beeld is (anders ligt hij over het formulier)
  let heroIn = true, wizIn = false;
  const pbZet = () => pb.classList.toggle('zichtbaar', !heroIn && !wizIn);
  if (pb && hero) new IntersectionObserver(([e]) => { heroIn = e.isIntersecting; pbZet(); }, { rootMargin: '-120px 0px 0px 0px' }).observe(hero);
  if (pb && wizEl) new IntersectionObserver(([e]) => { wizIn = e.isIntersecting; pbZet(); }, { rootMargin: '0px 0px -80px 0px' }).observe(wizEl);

})();
