/* =========================================================
   Resaca Gastropiuranos · comportamiento del sitio
   ========================================================= */
document.documentElement.classList.add('js');

/* ---------------------------------------------------------
   CONFIGURACIÓN (lo único que normalmente hay que tocar)
   endpoint: URL del Apps Script de Google Sheets que guarda
   los registros (ver LEEME-REGISTROS.md). Vacío = los datos
   se guardan solo en el navegador del visitante y el cliente
   los envía por WhatsApp al reclamar su cupón.
   --------------------------------------------------------- */
const CONFIG = {
  endpoint: '',
  whatsapp: '51956096615',
  descuento: 25,
  reabrirHoras: 24          // si cierran el registro sin llenarlo, vuelve a salir después de estas horas
};

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const smoothstep = (p, e0, e1) => { const t = clamp((p - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const wa = (num, text) => `https://wa.me/${num}?text=${encodeURIComponent(text)}`;

  /* ================= HERO CON SCROLL ================= */
  const hero = $('.hero');
  const stage = $('.stage');
  const sun = $('#sun');
  // data-in="0.27" llega con el scroll; data-in="L0.1" llega al cargar la página (con ese retraso)
  const plates = $$('.plate').map(el => {
    const v = el.dataset.in, load = v[0] === 'L';
    return { el, load, at: parseFloat(load ? v.slice(1) : v), a: -1 };
  });

  function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

  // División de titulares en palabras (una sola vez al cargar)
  $$('.split').forEach((el, n) => {
    const text = el.textContent.trim();
    const words = text.split(/\s+/);
    const em = el.dataset.em !== undefined ? parseInt(el.dataset.em, 10) : -1;
    const r = rng(17 + n * 31);
    el.textContent = '';
    const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = text;
    const vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
    words.forEach((w, i) => {
      const s = document.createElement('span');
      s.className = 'w' + (i === em ? ' em' : '');
      s.textContent = w;
      s.style.setProperty('--th', (i / words.length * 0.5 + r() * 0.05).toFixed(3));
      vis.appendChild(s);
      if (i < words.length - 1) vis.appendChild(document.createTextNode(' '));
    });
    el.append(sr, vis);
  });

  const bands = $$('.band').map(el => ({
    el, a: parseFloat(el.dataset.a), b: parseFloat(el.dataset.b),
    first: el.classList.contains('is-first'), last: el.classList.contains('is-last'),
    ramp: el.dataset.ramp ? parseFloat(el.dataset.ramp) : null, op: -1, k: -1, live: null
  }));

  let loadK = 0, loadT = 0; // rampa de carga de la banda 1 y de los primeros platos
  let target = 0, shown = 0, rafId = null, lastTick = 0, heroOnScreen = true, scrubOn = false, lastSy = -1;

  function heroProgress() {
    const range = hero.offsetHeight - innerHeight;
    if (range <= 0) return 0;
    return clamp(-hero.getBoundingClientRect().top / range, 0, 1);
  }

  function render(p) {
    // bandas de texto
    for (const bd of bands) {
      const f = Math.min(0.02, (bd.b - bd.a) / 3);
      const inO = bd.first ? 1 : smoothstep(p, bd.a, bd.a + f);
      const outO = bd.last ? 1 : 1 - smoothstep(p, bd.b - f, bd.b);
      let op = Math.round(inO * outO * 1000) / 1000;
      let k = clamp((p - bd.a) / (bd.ramp || Math.min(0.025, (bd.b - bd.a) * 0.35)), 0, 1);
      if (bd.first) k = Math.max(k, loadK);
      if (Math.abs(op - bd.op) > 0.002) { bd.op = op; bd.el.style.opacity = op; }
      if (Math.abs(k - bd.k) > 0.008 || (k === 1 && bd.k !== 1) || (k === 0 && bd.k !== 0)) { bd.k = k; bd.el.style.setProperty('--k', k.toFixed(3)); }
      const live = op > 0.5;
      if (live !== bd.live) { bd.live = live; bd.el.classList.toggle('live', live); }
    }
    // platos que llegan a la mesa
    for (const pl of plates) {
      const raw = pl.load ? (loadT - pl.at) / 0.5 : (p - pl.at) / 0.075;
      const a = Math.round(easeOut(clamp(raw, 0, 1)) * 1000) / 1000;
      if (Math.abs(a - pl.a) > 0.003 || (a === 1 && pl.a !== 1) || (a === 0 && pl.a !== 0)) { pl.a = a; pl.el.style.setProperty('--a', a); }
    }
    // el sol se va poniendo detrás de la mesa a medida que bajas
    const sy = Math.round(smoothstep(p, 0.02, 0.98) * 1000) / 1000;
    if (sy !== lastSy) { lastSy = sy; sun.style.setProperty('--sy', sy); }
  }

  function tick(now) {
    const dt = Math.min(100, now - (lastTick || now));
    lastTick = now;
    const k = 0.16;
    shown += (target - shown) * (1 - Math.pow(1 - k, dt / 16.667));
    if (Math.abs(target - shown) < 0.0005) { shown = target; rafId = null; lastTick = 0; }
    else rafId = requestAnimationFrame(tick);
    render(shown);
  }
  function onScroll() {
    target = heroProgress();
    if (rafId === null && heroOnScreen) rafId = requestAnimationFrame(tick);
  }
  new IntersectionObserver(es => { heroOnScreen = es[0].isIntersecting; if (heroOnScreen && scrubOn) onScroll(); }).observe(hero);

  // rampa de carga de la banda 1 (abre con el titular armado)
  function runLoadRamp() {
    const t0 = performance.now(), dur = 1500, durT = 2400;
    const step = now => {
      loadK = easeOut(clamp((now - t0) / dur, 0, 1));
      loadT = clamp((now - t0) / durT, 0, 1);
      render(shown);
      if (loadT < 1 && scrubOn) requestAnimationFrame(step); else { loadK = 1; loadT = 1; render(shown); }
    };
    requestAnimationFrame(step);
  }

  // Las cinco condiciones del hero fijo (idénticas a site.css)
  const GATES = [
    '(max-width: 720px)',
    '(orientation: portrait) and (max-width: 1024px)',
    '(orientation: portrait) and (pointer: coarse)',
    '(orientation: landscape) and (pointer: coarse) and (max-height: 560px)',
    '(prefers-reduced-motion: reduce)'
  ];
  const MQLS = GATES.map(q => matchMedia(q));
  let loadRan = false;
  function enableScrub() {
    if (scrubOn) return; scrubOn = true;
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll, { passive: true });
    bands.forEach(b => { b.op = -1; b.k = -1; b.live = null; });
    plates.forEach(p => { p.a = -1; });
    lastSy = -1;
    shown = target = heroProgress();
    render(shown);
    if (!loadRan) { loadRan = true; (document.fonts ? document.fonts.ready : Promise.resolve()).then(runLoadRamp); }
    else { loadK = 1; loadT = 1; render(shown); }
  }
  function disableScrub() {
    if (!scrubOn) return; scrubOn = false;
    removeEventListener('scroll', onScroll);
    removeEventListener('resize', onScroll);
    if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
  }
  function applyHeroMode() { if (MQLS.some(m => m.matches)) disableScrub(); else enableScrub(); }
  MQLS.forEach(m => m.addEventListener('change', applyHeroMode));
  applyHeroMode();

  /* ================= NAV ================= */
  const nav = $('#nav'), burger = $('.burger'), links = $('#nav-links');
  let navSolid = null;
  const navCheck = () => { const s = scrollY > 40; if (s !== navSolid) { navSolid = s; nav.classList.toggle('solid', s); } };
  addEventListener('scroll', navCheck, { passive: true }); navCheck();
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', open); links.classList.toggle('open', open);
  });
  links.addEventListener('click', e => { if (e.target.closest('a')) { burger.setAttribute('aria-expanded', 'false'); links.classList.remove('open'); } });

  /* ================= ENTRADAS ================= */
  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
      const i = sibs.indexOf(el);
      el.style.setProperty('--d', Math.min(i, 6) * 0.09 + 's');
      el.classList.add('in');
      setTimeout(() => el.classList.add('done'), 1000 + Math.min(i, 6) * 90);
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  $$('.reveal').forEach(el => io.observe(el));

  // pausa de bucles fuera de pantalla y en pestañas ocultas
  const loopIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('offscreen', !e.isIntersecting)));
  $$('.marquee,.navidad,.final,.bar,.stage-deco').forEach(el => loopIO.observe(el));
  document.addEventListener('visibilitychange', () => document.body.classList.toggle('paused', document.hidden));

  // línea de mantel que se dibuja con el scroll
  const mantel = $('.mantel-line'), mesaSec = $('#mesa');
  let lastDl = -1;
  function drawMantel() {
    if (reduceMQ.matches) return;
    const r = mesaSec.getBoundingClientRect();
    const dl = Math.round(clamp((innerHeight - r.top) / (innerHeight * 0.8), 0, 1) * 100) / 100;
    if (dl !== lastDl) { lastDl = dl; mantel.style.setProperty('--dl', dl); }
  }
  addEventListener('scroll', drawMantel, { passive: true }); drawMantel();

  // contadores
  const cIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; cIO.unobserve(el);
    const to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || '0', 10), suf = el.dataset.suf || '';
    const fmt = v => v.toFixed(dec) + suf;
    if (reduceMQ.matches) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 1400;
    const step = now => { const t = easeOut(clamp((now - t0) / dur, 0, 1)); el.textContent = fmt(to * t); if (t < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$('.count').forEach(el => cIO.observe(el));

  function pinToFinalStates() {
    mantel.style.setProperty('--dl', 1);
    $$('.count').forEach(el => { el.textContent = parseFloat(el.dataset.to).toFixed(parseInt(el.dataset.dec || '0', 10)) + (el.dataset.suf || ''); });
  }
  function unpinFinalStates() { lastDl = -1; drawMantel(); }
  reduceMQ.addEventListener('change', e => { if (e.matches) pinToFinalStates(); else { unpinFinalStates(); applyHeroMode(); } });
  if (reduceMQ.matches) pinToFinalStates();

  /* ================= ARMA TU MESA ================= */
  const SIZES = ['Fuente chica', 'Fuente mediana', 'Fuente grande'];
  const PEOPLE = ['1 o 2', '3 o 4', '5 o más'];
  const SCALE = [0.62, 0.82, 1];
  const PHOTOS = ['assets/img/conchas-negras.jpg', 'assets/img/arroz-mariscos.jpg', 'assets/img/majado-yuca.jpg'];
  const PICKS = [['Chicharrón de pescado', [25, 45, 63]], ['Arroz con mariscos', [26, 52, 78]], ['Conchas negras', [26, 52, 73]], ['Majado de yuca', [21, 42, 63]]];
  const seg = $$('.seg button'), visual = $('.mesa-visual'), photo = $('#mesa-photo');
  function setMesa(i, focus) {
    seg.forEach((b, n) => { b.setAttribute('aria-checked', n === i); b.tabIndex = n === i ? 0 : -1; });
    if (focus) seg[i].focus();
    $('#mesa-fuente').textContent = SIZES[i];
    $('#mesa-list').innerHTML = PICKS.map(([n, p]) => `<li class="swap"><span>${n}</span><span class="dots"></span><b>S/ ${p[i]}</b></li>`).join('');
    visual.dataset.size = i;
    visual.style.setProperty('--ps', SCALE[i]);
    $('#plate-grow').style.setProperty('--ps', SCALE[i]);
    if (photo.getAttribute('src') !== PHOTOS[i]) {
      photo.classList.add('fade');
      setTimeout(() => { photo.src = PHOTOS[i]; photo.classList.remove('fade'); }, 250);
    }
    const cta = $('#mesa-cta');
    cta.textContent = `Reservar mesa para ${PEOPLE[i]}`;
    cta.href = wa(CONFIG.whatsapp, `Hola Resaca, quiero reservar una mesa para ${PEOPLE[i]} personas.`);
  }
  seg.forEach((b, i) => {
    b.addEventListener('click', () => setMesa(i));
    b.addEventListener('keydown', e => {
      const cur = seg.findIndex(x => x.getAttribute('aria-checked') === 'true');
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); setMesa((cur + 1) % 3, true); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); setMesa((cur + 2) % 3, true); }
    });
  });
  setMesa(0);

  /* ================= CARTA ================= */
  const MENU = window.RESACA_MENU || [];
  const chipsEl = $('#carta-chips'), listEl = $('#carta-list'), qEl = $('#carta-q');
  let activeCat = 'todo';
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = n => 'S/ ' + (n % 1 ? n.toFixed(2) : n);
  const VL = ['Ch', 'Med', 'Gde'];

  chipsEl.innerHTML = [['todo', 'Todo'], ...MENU.map(c => [c.id, c.cat])]
    .map(([id, name]) => `<button class="chip" role="tab" type="button" data-cat="${id}" aria-selected="${id === 'todo'}">${esc(name)}</button>`).join('');

  function hl(name, q) {
    if (!q) return esc(name);
    const i = norm(name).indexOf(q);
    if (i < 0) return esc(name);
    return esc(name.slice(0, i)) + '<mark>' + esc(name.slice(i, i + q.length)) + '</mark>' + esc(name.slice(i + q.length));
  }
  function renderCarta() {
    const q = norm(qEl.value.trim());
    let html = '', total = 0;
    for (const c of MENU) {
      if (activeCat !== 'todo' && c.id !== activeCat) continue;
      const items = c.items.filter(([n, , d]) => !q || norm(n).includes(q) || (d && norm(d).includes(q)) || norm(c.cat).includes(q));
      if (!items.length) continue;
      total += items.length;
      html += `<section class="cat${c.bar ? ' bar' : ''}"><h3>${esc(c.cat)}<small>${items.length} ${items.length === 1 ? 'opción' : 'opciones'}</small></h3>` +
        items.map(([n, p, d]) => {
          let price;
          if (typeof p === 'object') price = `<span class="vs">${p.v.map((x, i) => x == null ? '' : `<span><em>${VL[i]}</em> ${x}</span>`).join('')}</span>`;
          else price = `<span class="p">${money(p)}</span>`;
          return `<div class="it"><span class="n">${hl(n, q)}</span>${price}${d ? `<span class="d">${esc(d)}</span>` : ''}</div>`;
        }).join('') + `</section>`;
    }
    listEl.innerHTML = total ? html : `<p class="empty">No encontramos "${esc(qEl.value)}". Prueba con otra palabra o escríbenos por WhatsApp.</p>`;
  }
  chipsEl.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    activeCat = b.dataset.cat;
    $$('.chip', chipsEl).forEach(x => x.setAttribute('aria-selected', x === b));
    renderCarta();
    const top = listEl.getBoundingClientRect().top;
    if (top < 140) scrollTo({ top: scrollY + top - 150, behavior: reduceMQ.matches ? 'auto' : 'smooth' });
  });
  let qT; qEl.addEventListener('input', () => { clearTimeout(qT); qT = setTimeout(() => {
    if (qEl.value && activeCat !== 'todo') { activeCat = 'todo'; $$('.chip', chipsEl).forEach(x => x.setAttribute('aria-selected', x.dataset.cat === 'todo')); }
    renderCarta();
  }, 120); });
  renderCarta();

  /* ================= REGISTRO 25% ================= */
  const modal = $('#registro'), card = $('.modal-card', modal), form = $('#reg-form');
  const stepForm = $('.step-form', modal), stepOk = $('.step-ok', modal);
  const floatBtn = $('.float-off');
  const KEY = 'resaca_registro', KEY_DISMISS = 'resaca_registro_cerrado', KEY_ALL = 'resaca_registros', KEY_PENDING = 'resaca_pendientes';
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  let lastFocus = null, closeT = null;

  function showOk(lead) {
    stepForm.hidden = true; stepOk.hidden = false;
    $('#ok-name').textContent = lead.nombre.split(' ')[0];
    $('#ok-code').textContent = lead.codigo;
    $('#ok-wa').href = wa(CONFIG.whatsapp, `Hola Resaca, soy ${lead.nombre}. Me registré en la web y mi código de ${CONFIG.descuento}% de descuento es ${lead.codigo}.`);
  }
  function openModal() {
    clearTimeout(closeT);
    lastFocus = document.activeElement;
    const lead = store.get(KEY);
    if (lead) showOk(lead); else { stepForm.hidden = false; stepOk.hidden = true; }
    modal.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    floatBtn.classList.remove('show');
    requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add('open')));
    setTimeout(() => { const f = lead ? $('#ok-title') : $('#r-nombre'); f && f.focus({ preventScroll: true }); }, 60);
  }
  function closeModal() {
    if (modal.hidden) return;
    modal.classList.remove('open');
    if (!store.get(KEY)) store.set(KEY_DISMISS, Date.now());
    closeT = setTimeout(() => {
      modal.hidden = true;
      document.documentElement.style.overflow = '';
      floatBtn.classList.add('show');
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }, reduceMQ.matches ? 0 : 420);
  }
  $$('[data-open-registro]').forEach(b => b.addEventListener('click', openModal));
  $$('[data-close]', modal).forEach(b => b.addEventListener('click', closeModal));
  document.addEventListener('keydown', e => {
    if (modal.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); }
    if (e.key === 'Tab') {
      const f = $$('button, a[href], input:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])', card).filter(x => x.offsetParent !== null && !x.disabled);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // Validación
  const fields = {
    nombre: { el: $('#r-nombre'), err: $('#e-nombre'), ok: v => v.trim().length >= 3 && /[a-záéíóúñ]/i.test(v), msg: 'Escribe tu nombre (mínimo 3 letras).' },
    correo: { el: $('#r-correo'), err: $('#e-correo'), ok: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()), msg: 'Revisa tu correo, parece incompleto.' },
    celular: { el: $('#r-cel'), err: $('#e-cel'), ok: v => /^9\d{8}$/.test(v.replace(/\D/g, '')), msg: 'Tu celular debe tener 9 dígitos y empezar con 9.' }
  };
  const okBox = $('#r-ok'), okErr = $('#e-ok');
  function check(name) {
    const f = fields[name]; const good = f.ok(f.el.value);
    f.err.textContent = good ? '' : f.msg;
    f.el.setAttribute('aria-invalid', !good);
    f.el.closest('.field').classList.toggle('bad', !good);
    return good;
  }
  Object.keys(fields).forEach(k => {
    fields[k].el.addEventListener('blur', () => { if (fields[k].el.value) check(k); });
    fields[k].el.addEventListener('input', () => { if (fields[k].el.closest('.field').classList.contains('bad')) check(k); });
  });
  fields.celular.el.addEventListener('input', e => {
    const d = e.target.value.replace(/\D/g, '').slice(0, 9);
    e.target.value = d.replace(/(\d{3})(\d{0,3})(\d{0,3})/, (m, a, b, c) => [a, b, c].filter(Boolean).join(' '));
  });
  okBox.addEventListener('change', () => { if (okBox.checked) okErr.textContent = ''; });

  function makeCode(nombre) {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = ''; const buf = new Uint32Array(4);
    (window.crypto || {}).getRandomValues ? crypto.getRandomValues(buf) : buf.forEach((_, i) => buf[i] = Math.random() * 1e9);
    buf.forEach(n => s += abc[n % abc.length]);
    return `RESACA${CONFIG.descuento}-${s}`;
  }
  async function sendLead(lead) {
    if (!CONFIG.endpoint) return false;
    try {
      const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 8000);
      await fetch(CONFIG.endpoint, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(lead), signal: ctrl.signal });
      clearTimeout(t); return true;
    } catch { return false; }
  }
  async function flushPending() {
    const pend = store.get(KEY_PENDING) || [];
    if (!pend.length || !CONFIG.endpoint) return;
    const left = [];
    for (const l of pend) if (!(await sendLead(l))) left.push(l);
    store.set(KEY_PENDING, left);
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const good = ['nombre', 'correo', 'celular'].map(check).every(Boolean);
    if (!okBox.checked) okErr.textContent = 'Necesitamos tu permiso para enviarte el código.';
    if (!good || !okBox.checked) { const bad = $('[aria-invalid="true"]', form) || okBox; bad.focus(); return; }
    const btn = $('#reg-btn'); btn.disabled = true; btn.textContent = 'Generando tu código...';
    const lead = {
      nombre: fields.nombre.el.value.trim().replace(/\s+/g, ' '),
      correo: fields.correo.el.value.trim().toLowerCase(),
      celular: '+51 ' + fields.celular.el.value.replace(/\D/g, ''),
      codigo: makeCode(fields.nombre.el.value),
      descuento: CONFIG.descuento + '%',
      fecha: new Date().toISOString(),
      origen: 'web'
    };
    if (form.empresa.value) { showOk(lead); return; }      // trampa anti-spam: no se guarda
    store.set(KEY, lead);
    const all = store.get(KEY_ALL) || []; all.push(lead); store.set(KEY_ALL, all);
    if (CONFIG.endpoint && !(await sendLead(lead))) { const p = store.get(KEY_PENDING) || []; p.push(lead); store.set(KEY_PENDING, p); }
    btn.disabled = false; btn.textContent = 'Quiero mi 25%';
    showOk(lead);
    $('#ok-title').focus({ preventScroll: true });
  });

  $('#ok-copy').addEventListener('click', async e => {
    const code = $('#ok-code').textContent;
    try { await navigator.clipboard.writeText(code); }
    catch { const r = document.createRange(); r.selectNodeContents($('#ok-code')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand('copy'); }
    e.target.textContent = 'Copiado';
    setTimeout(() => e.target.textContent = 'Copiar', 1800);
  });

  // Abrir el registro al entrar a la página
  const dismissed = store.get(KEY_DISMISS);
  const registered = store.get(KEY);
  const wait = dismissed && (Date.now() - dismissed) < CONFIG.reabrirHoras * 3600e3;
  if (!registered && !wait) setTimeout(openModal, 1100);
  else setTimeout(() => floatBtn.classList.add('show'), 1500);
  flushPending();

  $('#year').textContent = new Date().getFullYear();
})();
