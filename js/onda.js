/* Onda 2.93 · página de la app. Sin dependencias. Las animaciones solo corren mientras se ven. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raiz = document.documentElement;
  const oscuro = () => raiz.dataset.tema === 'oscuro' || (raiz.dataset.tema !== 'claro' && matchMedia('(prefers-color-scheme: dark)').matches);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* =====================================================================
   * Apertura: la de la app (OndaIntro). El icono da un pequeño latido, una luz lo cruza, sube y «O N D A»
   * se cierra debajo; la primera vez aparece también «Tu música. Tu lugar.». Un toque la salta.
   * ===================================================================== */
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const easeInOut = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const LOGO = 112;
  let iconoApertura = { c: ['#00C6FF', '#1F3BFF'], f: '#fff' };

  function rectRedondo(c, x, y, w, h, r) {
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function dibujarIcono(c, cx, cy, size, sheen) {
    const left = cx - size / 2, top = cy - size / 2, r = size * 30 / 108;
    c.save();
    c.beginPath(); if (c.roundRect) c.roundRect(left, top, size, size, r); else rectRedondo(c, left, top, size, size, r); c.clip();
    // Las capas del icono adaptable se ven en sus 72 dp del medio: se dibujan media vez más grandes alrededor de la baldosa.
    const bleed = size / 4, big = size * 1.5, ox = left - bleed, oy = top - bleed;
    const g = c.createLinearGradient(ox, oy, ox + big, oy + big);
    iconoApertura.c.forEach((col, i, a) => g.addColorStop(i / (a.length - 1), col));
    c.fillStyle = g; c.fillRect(ox, oy, big, big);
    const u = big / 108;
    c.strokeStyle = iconoApertura.f; c.lineWidth = 7.6 * u; c.lineCap = 'round';
    c.beginPath(); c.moveTo(ox + 55 * u, oy + 32 * u); c.lineTo(ox + 55 * u, oy + 66 * u); c.stroke();
    c.beginPath(); c.moveTo(ox + 55 * u, oy + 32 * u); c.bezierCurveTo(ox + 63.5 * u, oy + 32 * u, ox + 72.5 * u, oy + 40.5 * u, ox + 72.5 * u, oy + 50.5 * u); c.stroke();
    c.beginPath(); c.arc(ox + 45.3 * u, oy + 65.6 * u, 9.9 * u, 0, Math.PI * 2); c.stroke();
    if (sheen > 0 && sheen < 1) {
      const x = left + size * (-40 + 190 * easeInOut(sheen)) / 108, band = size * 26 / 108;
      const s = c.createLinearGradient(x - band, top, x + band, top + size);
      s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(.5, 'rgba(255,255,255,.30)'); s.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = s; c.fillRect(left, top, size, size);
    }
    c.restore();
  }
  function texto(c, s, cx, y, spacing, alpha, color) {
    c.globalAlpha = alpha; c.fillStyle = color; c.textBaseline = 'top';
    const widths = [...s].map((ch) => c.measureText(ch).width);
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (widths.length - 1);
    let x = cx - total / 2;
    [...s].forEach((ch, i) => { c.fillText(ch, x, y); x += widths[i] + spacing; });
    c.globalAlpha = 1;
  }

  function apertura(listo) {
    const capa = $('#apertura'), lienzo = $('#aperturaLienzo');
    let primera = true;
    try { primera = !localStorage.getItem('onda-apertura'); localStorage.setItem('onda-apertura', '1'); } catch (e) { /* sin almacenamiento */ }
    if (quieto || !lienzo.getContext) { capa.classList.add('fuera'); listo(); return; }
    document.body.classList.add('con-apertura');
    const c = lienzo.getContext('2d');
    const total = primera ? 2300 : 1700, exitStart = total - 420;
    let w = 0, h = 0;
    const medir = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      w = innerWidth; h = innerHeight; lienzo.width = Math.round(w * dpr); lienzo.height = Math.round(h * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    medir(); addEventListener('resize', medir);
    const dark = oscuro();
    const fondo = dark ? '#000000' : '#FAFAFA', tinta = dark ? '#FFFFFF' : '#111114', brillo = dark ? [91, 63, 208] : [185, 180, 200];

    function cuadro(t) {
      c.fillStyle = fondo; c.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2;
      const light = clamp(t / 420), radio = Math.max(w, 360) * .75;
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, radio);
      g.addColorStop(0, `rgba(${brillo},${(dark ? .30 : .35) * light})`); g.addColorStop(1, `rgba(${brillo},0)`);
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      const exit = easeInOut(clamp((t - exitStart) / 420));
      const lift = easeInOut(clamp((t - 420) / 480)) * 26;
      const beat = 1 + .05 * Math.sin(Math.PI * clamp((t - 60) / 520));
      // El sistema muestra el icono 1,45 veces más grande: la apertura empieza en ese tamaño y se asienta en el suyo.
      const handOff = 1 + .45 * (1 - easeInOut(clamp(t / 520)));
      const logo = LOGO * beat * handOff * (1 + .14 * exit);
      dibujarIcono(c, cx, cy - lift, logo, clamp((t - 240) / 700));
      const word = clamp((t - 560) / 420);
      if (word > 0) {
        c.font = '500 17px Inter, -apple-system, "Segoe UI", Roboto, sans-serif';
        texto(c, 'ONDA', cx, cy - lift + logo / 2 + 24, 16 - 9 * easeOut(word), word * (1 - exit), tinta);
      }
      if (primera) {
        const tag = clamp((t - 980) / 420);
        if (tag > 0) {
          c.font = '400 14px Inter, -apple-system, "Segoe UI", Roboto, sans-serif';
          texto(c, 'Tu música. Tu lugar.', cx, cy - lift + logo / 2 + 58 + (1 - easeOut(tag)) * 8, .3, tag * .62 * (1 - exit), tinta);
        }
      }
      if (exit > 0) { c.globalAlpha = exit; c.fillStyle = fondo; c.fillRect(0, 0, w, h); c.globalAlpha = 1; }
    }

    // Para revisarla cuadro a cuadro: index.html?apertura=900 la deja quieta en ese instante.
    const fija = new URLSearchParams(location.search).get('apertura');
    if (fija !== null) { setTimeout(() => cuadro(Number(fija)), 400); return; }
    let inicio = 0, saltar = false, entregada = false;
    cuadro(0);
    function entregar() {
      if (entregada) return; entregada = true;
      removeEventListener('resize', medir);
      document.body.classList.add('descubre');
      listo();
      capa.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).onfinish = () => {
        capa.classList.add('fuera'); document.body.classList.remove('con-apertura');
      };
    }
    function paso(ahora) {
      if (!inicio) inicio = ahora;
      let t = ahora - inicio;
      if (saltar) { inicio = ahora - Math.max(t, exitStart); t = Math.max(t, exitStart); saltar = false; }
      cuadro(Math.min(t, total));
      if (t >= total) entregar(); else requestAnimationFrame(paso);
    }
    capa.addEventListener('click', () => { saltar = true; });
    addEventListener('keydown', function tecla() { saltar = true; removeEventListener('keydown', tecla); });
    // Como en la app: el logo queda quieto mientras la página se prepara (como mucho 1 s), y la animación empieza después.
    const fuentes = document.fonts ? document.fonts.ready : Promise.resolve();
    const imagen = new Promise((r) => { const i = $('.telefono-3d img'); if (!i || i.complete) r(); else { i.onload = r; i.onerror = r; } });
    Promise.race([Promise.all([fuentes, imagen]), new Promise((r) => setTimeout(r, 1000))]).then(() => requestAnimationFrame(paso));
  }

  /* ===================== Tema (Claro · Oscuro · Automático) ===================== */
  const temaBoton = $('#temaBoton');
  const vistasTema = $$('[data-tema-vista]');
  function pintarTema() {
    const t = raiz.dataset.tema || 'auto';
    $('use', temaBoton).setAttribute('href', t === 'claro' ? '#i-sol' : t === 'oscuro' ? '#i-luna' : '#i-auto');
    temaBoton.setAttribute('aria-label', 'Tema: ' + (t === 'claro' ? 'claro' : t === 'oscuro' ? 'oscuro' : 'automático'));
    vistasTema.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.temaVista === t)));
    pintarColorApp();
  }
  function ponerTema(t) {
    if (t === 'auto') delete raiz.dataset.tema; else raiz.dataset.tema = t;
    try { if (t === 'auto') localStorage.removeItem('onda-tema'); else localStorage.setItem('onda-tema', t); } catch (e) { /* sin almacenamiento */ }
    pintarTema();
  }
  temaBoton.addEventListener('click', () => {
    const orden = ['auto', 'claro', 'oscuro'];
    ponerTema(orden[(orden.indexOf(raiz.dataset.tema || 'auto') + 1) % 3]);
  });
  vistasTema.forEach((b) => b.addEventListener('click', () => ponerTema(b.dataset.temaVista)));
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', pintarTema);

  /* ===================== Menú de puntos ===================== */
  const menuBoton = $('#menuBoton'), menu = $('#menu');
  const cerrarMenu = () => { menu.hidden = true; menuBoton.setAttribute('aria-expanded', 'false'); };
  menuBoton.addEventListener('click', (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; menuBoton.setAttribute('aria-expanded', String(!menu.hidden)); });
  document.addEventListener('click', (e) => { if (!menu.hidden && !menu.contains(e.target)) cerrarMenu(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarMenu(); });
  $$('a', menu).forEach((a) => a.addEventListener('click', cerrarMenu));

  /* ===================== Degradado de la portada que cambia «con cada canción» ===================== */
  const paletas = [['#00C6FF', '#AF52DE'], ['#FF2D55', '#AF52DE'], ['#30D158', '#64D2FF'], ['#FF9F0A', '#FF375F'], ['#5E5CE6', '#64D2FF'], ['#BF5AF2', '#FF6482']];
  const capas = $$('.portada-luz .capa');
  let paleta = 0, capaVista = 0, colorPortada = paletas[0][0];
  function pintarPortada() {
    const [a, b] = paletas[paleta % paletas.length];
    colorPortada = a;
    capas[capaVista].style.background = `radial-gradient(55% 50% at 94% -4%, ${a}66, transparent 70%), radial-gradient(40% 38% at 66% 4%, ${b}44, transparent 72%)`;
    capas.forEach((c, i) => c.classList.toggle('vista', i === capaVista));
    if (colorElegido === 'portada') pintarColorApp();
  }

  /* ===================== Puntero: el teléfono se inclina, el cristal se ilumina ===================== */
  const portada = $('#inicio'), tel = $('#telefono3d');
  let pendiente = false, px = 0, py = 0;
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5;
    const c = e.target.closest && e.target.closest('.cristal');
    if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--bx', `${e.clientX - r.left}px`); c.style.setProperty('--by', `${e.clientY - r.top}px`); }
    if (pendiente) return; pendiente = true;
    requestAnimationFrame(() => {
      pendiente = false;
      raiz.style.setProperty('--lx', (px * 30).toFixed(1) + '%');
      if (!quieto && scrollY < portada.offsetHeight) {
        tel.style.setProperty('--ry', `${(-10 + px * 18).toFixed(2)}deg`);
        tel.style.setProperty('--rx', `${(5 - py * 10).toFixed(2)}deg`);
      }
    });
  }, { passive: true });

  /* ===================== Aparición al desplazarse ===================== */
  const revelar = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vista'); revelar.unobserve(e.target); } }),
    { rootMargin: '0px 0px -8% 0px', threshold: .1 });
  const observarRevela = (raizEl = document) => $$('.revela:not(.vista)', raizEl).forEach((el) => revelar.observe(el));
  // Las animaciones decorativas solo corren mientras se ven (como en la app).
  const enPantalla = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('en-pantalla', e.isIntersecting)));
  $$('.escenario, .caja-nueva, .estilos, .zona-inferior').forEach((el) => { el.classList.add('pausable'); enPantalla.observe(el); });

  /* ===================== Anotaciones de la portada: una línea con codo une cada punto con su tarjeta ===================== */
  const escena = $('#escena'), svgLineas = $('#lineas');
  const pares = $$('.anotacion', escena).map((card) => ({ card, punto: $(`[data-punto="${card.dataset.para}"]`, escena), izq: card.classList.contains('izq') }));
  svgLineas.innerHTML = pares.map(() => '<path/><circle r="2.5"/>').join('');
  const trazos = $$('path', svgLineas), finales = $$('circle', svgLineas);
  let verEscena = true, idLineas = 0;
  function codo(svgEl, base, punto, card, izq, i, paths, ends) {
    const p = punto.getBoundingClientRect(), c = card.getBoundingClientRect();
    const x1 = p.left + p.width / 2 - base.left, y1 = p.top + p.height / 2 - base.top;
    const x2 = (izq ? c.right : c.left) - base.left, y2 = c.top + c.height / 2 - base.top;
    const xc = x2 + (izq ? 26 : -26);
    paths[i].setAttribute('d', `M${x1.toFixed(1)} ${y1.toFixed(1)} L${xc.toFixed(1)} ${y2.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}`);
    ends[i].setAttribute('cx', x2.toFixed(1)); ends[i].setAttribute('cy', y2.toFixed(1));
  }
  function dibujar() {
    idLineas = 0;
    if (!verEscena || document.hidden || innerWidth < 1024) return;
    const base = escena.getBoundingClientRect();
    pares.forEach(({ card, punto, izq }, i) => codo(svgLineas, base, punto, card, izq, i, trazos, finales));
    if (!quieto) idLineas = requestAnimationFrame(dibujar);
  }
  const pedirLineas = () => { if (!idLineas) idLineas = requestAnimationFrame(dibujar); };
  new IntersectionObserver(([e]) => { verEscena = e.isIntersecting; pedirLineas(); }).observe(escena);
  addEventListener('resize', pedirLineas); document.addEventListener('visibilitychange', pedirLineas);
  if ('ResizeObserver' in window) new ResizeObserver(pedirLineas).observe(escena);

  /* ===================== Ondas por los bordes ===================== */
  function ondas() {
    const alto = innerHeight, periodo = 220;
    $$('.ondas-borde').forEach((svg, lado) => {
      const ancho = svg.clientWidth || 100, g = $('g', svg);
      let html = '';
      for (let i = 0; i < 5; i++) {
        const x0 = ancho * (.12 + i * .17), amp = 5 + i * 3.2, fase = i * 40 + lado * 70;
        let d = '';
        for (let y = -periodo; y <= alto + periodo; y += 8) {
          const x = x0 + amp * Math.sin(((y + fase) / periodo) * Math.PI * 2);
          d += (d ? ' L' : 'M') + x.toFixed(1) + ' ' + y;
        }
        const op = (.34 - i * .05).toFixed(2), color = i % 2 ? '--onda-2' : '--onda-1';
        html += `<path d="${d}" style="stroke:rgba(var(${color}),${op});--p:${periodo}px;animation-duration:${9 + i * 3}s"/>`;
      }
      g.innerHTML = html;
    });
  }
  ondas(); addEventListener('resize', ondas);

  /* ===================== Ecualizador de la frase ===================== */
  $$('.ecualizador').forEach((eq) => {
    const n = 28; let html = '';
    for (let i = 0; i < n; i++) {
      const centro = 1 - Math.abs(i - (n - 1) / 2) / (n / 2);
      const max = Math.min(100, Math.round(45 + centro * 50 + Math.random() * 10)), min = Math.round(10 + Math.random() * 18);
      html += `<i style="--d:${(0.7 + Math.random() * 0.8).toFixed(2)}s;--r:-${(Math.random() * 1.5).toFixed(2)}s;--max:${max}%;--min:${min}%"></i>`;
    }
    eq.innerHTML = html;
  });

  /* ===================== Escenas: control segmentado, escenario y Nivel de Liquid Glass ===================== */
  const seg = $('#segEscenas'), botonesSeg = $$('button', seg), escenario = $('#escenario'), nota = $('#escenaNota');
  const rango = $('#vidrioRango'), valorVidrio = $('#vidrioValor'), bloqueVidrio = $('#bloqueVidrio');
  const notas = {
    cristal: 'Cristal translúcido y colores de tu portada.',
    ambiente: 'Luces con los colores de la portada que laten con la música.',
    minimal: 'Fondo limpio y superficies opacas, sin desenfoque: se lee mejor y gasta menos.'
  };
  function elegirEscena(i) {
    botonesSeg.forEach((b, j) => b.setAttribute('aria-selected', String(i === j)));
    seg.style.setProperty('--pos', i);
    const nombre = botonesSeg[i].dataset.escena;
    escenario.dataset.escena = nombre;
    nota.style.opacity = 0;
    setTimeout(() => { nota.textContent = notas[nombre]; nota.style.opacity = 1; }, 160);
    bloqueVidrio.classList.toggle('apagado', nombre === 'minimal');
  }
  botonesSeg.forEach((b, i) => b.addEventListener('click', () => elegirEscena(i)));
  seg.addEventListener('keydown', (e) => {
    const i = botonesSeg.findIndex((b) => b.getAttribute('aria-selected') === 'true');
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = (i + (e.key === 'ArrowRight' ? 1 : 2)) % 3; elegirEscena(n); botonesSeg[n].focus(); }
  });
  // Arrastrar la pastilla del control: se vuelve cristal y sigue al dedo, como en la app.
  let segArrastre = null;
  seg.addEventListener('pointerdown', (e) => { segArrastre = { x: e.clientX, movido: false, id: e.pointerId }; });
  seg.addEventListener('pointermove', (e) => {
    if (!segArrastre || e.pointerId !== segArrastre.id) return;
    if (!segArrastre.movido && Math.abs(e.clientX - segArrastre.x) < 8) return;
    if (!segArrastre.movido) { segArrastre.movido = true; seg.setPointerCapture(e.pointerId); seg.classList.add('arrastrando'); }
    const r = seg.getBoundingClientRect(), tercio = (r.width - 10) / 3;
    seg.style.setProperty('--pos', Math.min(2, Math.max(0, (e.clientX - r.left - 5 - tercio / 2) / tercio)).toFixed(3));
  });
  const segSoltar = (e) => {
    if (!segArrastre) return;
    const movido = segArrastre.movido; segArrastre = null; seg.classList.remove('arrastrando');
    if (!movido) return;
    const r = seg.getBoundingClientRect();
    elegirEscena(Math.min(2, Math.max(0, Math.floor((e.clientX - r.left - 5) / ((r.width - 10) / 3)))));
    seg.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); }, { once: true, capture: true });
  };
  seg.addEventListener('pointerup', segSoltar);
  seg.addEventListener('pointercancel', () => { segArrastre = null; seg.classList.remove('arrastrando'); elegirEscena(botonesSeg.findIndex((b) => b.getAttribute('aria-selected') === 'true')); });
  function pintarVidrio() {
    escenario.style.setProperty('--vidrio', (rango.value / 100).toFixed(2));
    rango.style.setProperty('--lleno', rango.value + '%');
    valorVidrio.textContent = rango.value + ' %';
  }
  rango.addEventListener('input', pintarVidrio); pintarVidrio();

  /* ===================== Replay: las cifras cuentan al aparecer ===================== */
  const contar = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; contar.unobserve(e.target);
    const fin = Number(e.target.dataset.contar), t0 = performance.now(), dur = quieto ? 1 : 1600;
    const paso = (t) => { const k = easeOut(clamp((t - t0) / dur)); e.target.textContent = Math.round(fin * k).toLocaleString('es'); if (k < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  }), { threshold: .6 });
  $$('[data-contar]').forEach((el) => contar.observe(el));

  /* ===================== Ruleta: 24 portadas sobre una rueda ===================== */
  const coloresRuleta = [['#FF2D55', '#AF52DE'], ['#30D158', '#64D2FF'], ['#FF9F0A', '#FF375F'], ['#5E5CE6', '#64D2FF'], ['#BF5AF2', '#FF6482'], ['#0A84FF', '#30D158'], ['#FFD60A', '#FF9F0A'], ['#1C1C1E', '#5E5CE6']];
  $('.ruleta-rueda').innerHTML = Array.from({ length: 24 }, (_, n) => { const [a, b] = coloresRuleta[(n * 5) % coloresRuleta.length]; return `<i style="--n:${n};--g:linear-gradient(135deg,${a},${b})"></i>`; }).join('');

  /* ===================== Letra que se pinta mientras suena ===================== */
  const letraViva = $('#letraViva'), cajaLetras = letraViva.closest('.caja-nueva');
  const lineasLetra = ['Te voy a esperar con la luz que no se apaga', 'Guardé tu nombre en una canción', 'Camino descalzo por la orilla'];
  let lineaLetra = 0, t0Letra = 0;
  function pintarLetra(t) {
    if (!cajaLetras.classList.contains('en-pantalla') || document.hidden) { t0Letra = 0; requestAnimationFrame(pintarLetra); return; }
    if (!t0Letra) t0Letra = t;
    const k = clamp((t - t0Letra) / 3600);
    letraViva.style.setProperty('--avance', (k * 104).toFixed(1) + '%');
    if (t - t0Letra > 4600) { t0Letra = t; lineaLetra = (lineaLetra + 1) % lineasLetra.length; letraViva.textContent = lineasLetra[lineaLetra]; }
    requestAnimationFrame(pintarLetra);
  }
  if (quieto) letraViva.style.setProperty('--avance', '100%'); else requestAnimationFrame(pintarLetra);

  /* =====================================================================
   * Iconos de la app (AppIcons.kt): la nota de Onda sobre el degradado de cada uno.
   * ===================================================================== */
  const ICONOS = [
    { id: 'oceano', n: 'Océano', g: 'Predeterminado', c: ['#00C6FF', '#1F3BFF'], f: '#fff' },
    { id: 'noche', n: 'Noche', g: 'Colores', c: ['#23213A', '#050509'], f: '#D9C2FF' },
    { id: 'aurora', n: 'Aurora', g: 'Colores', c: ['#FF6A3D', '#8E2DE2'], f: '#fff' },
    { id: 'menta', n: 'Menta', g: 'Colores', c: ['#2FD38A', '#008C9E'], f: '#fff' },
    { id: 'claro', n: 'Claro', g: 'Colores', c: ['#FFFFFF', '#EDE6FF'], f: '#6A1BFF' },
    { id: 'atardecer', n: 'Atardecer', g: 'Colores', c: ['#FFC371', '#FF5F6D'], f: '#fff' },
    { id: 'galaxia', n: 'Galaxia', g: 'Colores', c: ['#1A1446', '#4B2C91', '#0B0820'], f: '#D9C2FF' },
    { id: 'rubi', n: 'Rubí', g: 'Colores', c: ['#FF416C', '#8E0E00'], f: '#fff' },
    { id: 'oro', n: 'Oro', g: 'Colores', c: ['#F9E39B', '#C8962E'], f: '#3B2A05' },
    { id: 'neon', n: 'Neón', g: 'Colores', c: ['#B6FF3B', '#00B39B'], f: '#06302A' },
    { id: 'rosa', n: 'Rosa', g: 'Colores', c: ['#FFD1E8', '#FF5FA2'], f: '#fff' },
    { id: 'clasico', n: 'Clásico', g: 'Especiales', c: ['#B04BF7', '#35078E'], f: '#fff' },
    { id: 'sanvalentin', n: 'San Valentín', g: 'Especiales', c: ['#FF6B9A', '#C2185B'], f: '#fff', temporada: true },
    { id: 'halloween', n: 'Halloween', g: 'Especiales', c: ['#3A2253', '#0E0A14'], f: '#FF8A1F', temporada: true },
    { id: 'navidad', n: 'Navidad', g: 'Especiales', c: ['#1FA35B', '#0A4D26'], f: '#fff', temporada: true },
    { id: 'anonuevo', n: 'Fin de año', g: 'Especiales', c: ['#1B2A6B', '#0A0E26'], f: '#FFD979', temporada: true },
    { id: 'premium_color', n: 'Color', g: 'Premium', c: ['#FFFFFF', '#F0F0F5'], f: '#B347E6' },
    { id: 'premium_rojo', n: 'Rojo', g: 'Premium', c: ['#FF6574', '#F0213C'], f: '#fff' },
    { id: 'premium_mono', n: 'Mono', g: 'Premium', c: ['#FFFFFF', '#F0F0F5'], f: '#111114' },
    { id: 'premium_cristal', n: 'Cristal', g: 'Premium', c: ['#F7FAFF', '#E3EAF4'], f: '#111114', borde: true },
  ];
  // El icono de temporada que Onda se pone sola (Apariencia → Icono de la app).
  function deTemporada(d = new Date()) {
    const m = d.getMonth() + 1, dia = d.getDate();
    if ((m === 12 && dia >= 27) || (m === 1 && dia <= 6)) return 'anonuevo';
    if (m === 12) return 'navidad';
    if (m === 2) return 'sanvalentin';
    if (m === 10 && dia >= 20) return 'halloween';
    return null;
  }
  let uid = 0;
  function svgIcono(ic, conXmlns = false) {
    const id = `gi${uid++}`;
    const stops = ic.c.map((col, i, a) => `<stop offset="${i / (a.length - 1)}" stop-color="${col}"/>`).join('');
    const borde = ic.borde ? `<rect x="19.2" y="19.2" width="69.6" height="69.6" rx="19" fill="none" stroke="url(#${id}b)" stroke-width="2.4"/>` : '';
    const iris = ic.borde ? `<linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7FD4FF"/><stop offset=".5" stop-color="#E5B8FF"/><stop offset="1" stop-color="#FFD39B"/></linearGradient>` : '';
    return `<svg ${conXmlns ? 'xmlns="http://www.w3.org/2000/svg" ' : ''}viewBox="18 18 72 72" aria-hidden="true"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="108" y2="108">${stops}</linearGradient>${iris}</defs>` +
      `<rect x="18" y="18" width="72" height="72" rx="20" fill="url(#${id})"/>${borde}<g fill="none" stroke="${ic.f}" stroke-width="7.6" stroke-linecap="round"><path d="M55 32V66M55 32C63.5 32 72.5 40.5 72.5 50.5"/><circle cx="45.3" cy="65.6" r="9.9"/></g></svg>`;
  }
  const galeria = $('#galeriaIconos'), rejilla = $('#rejillaApps');
  const ahoraTemporada = deTemporada();
  const titulosGrupo = { Predeterminado: 'Predeterminado', Colores: 'Colores', Especiales: 'Especiales <small>· los de temporada se ponen solos</small>', Premium: 'Premium' };
  galeria.innerHTML = Object.keys(titulosGrupo).map((g) => `<div class="grupo-iconos"><p>${titulosGrupo[g]}</p><div class="fila-iconos" role="radiogroup" aria-label="${g}">` +
    ICONOS.filter((ic) => ic.g === g).map((ic) => `<button type="button" class="boton-icono" role="radio" aria-checked="false" data-icono="${ic.id}" aria-label="${esc(ic.n)}${ic.id === ahoraTemporada ? ', el de esta temporada' : ''}">${svgIcono(ic)}<span>${esc(ic.n)}</span>${ic.id === ahoraTemporada ? '<b class="hoy">HOY</b>' : ''}</button>`).join('') +
    '</div></div>').join('');
  // La pantalla de inicio del teléfono: unas apps de cristal y Onda en su sitio.
  rejilla.innerHTML = Array.from({ length: 12 }, (_, i) => (i === 5 ? '<span class="app-onda" id="appOnda"></span>' : '<span class="app-falsa"></span>')).join('');
  const appOnda = $('#appOnda'), favicon = $('#favicon');
  function elegirIcono(id, animar = true) {
    const ic = ICONOS.find((x) => x.id === id) || ICONOS[0];
    $$('.boton-icono', galeria).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.icono === ic.id)));
    appOnda.innerHTML = svgIcono(ic) + '<span>Onda</span>';
    if (animar && !quieto) { appOnda.classList.remove('cambia-icono'); void appOnda.offsetWidth; appOnda.classList.add('cambia-icono'); }
    $('#iconoNombre').textContent = ic.n;
    $('#iconoGrupo').textContent = ic.temporada ? 'Especiales · de temporada' : ic.g;
    // Como en la app, el icono elegido es también el de la apertura… y aquí, el de la pestaña y el de la página.
    iconoApertura = ic;
    const url = 'data:image/svg+xml,' + encodeURIComponent(svgIcono(ic, true));
    favicon.href = url;
    ['#marcaIcono', '#descargaIcono', '#miniIcono'].forEach((s) => { const img = $(s); if (img) img.src = ic.id === 'oceano' ? 'img/onda.svg' : url; });
    $$('.pie-marca img').forEach((img) => { img.src = ic.id === 'oceano' ? 'img/onda.svg' : url; });
  }
  galeria.addEventListener('click', (e) => { const b = e.target.closest('[data-icono]'); if (b) elegirIcono(b.dataset.icono); });
  elegirIcono('oceano', false);

  /* ===================== Tipografías (Apariencia → Tipografía) ===================== */
  const TIPOS = [
    ['ios', 'iOS 27', 'Inter, sans-serif', 'La letra de iOS 27 en toda la app: títulos, listas, botones, menús y el reproductor.'],
    ['oneui', 'One UI 9.5', '"SamsungOne", "Samsung Sans", system-ui, sans-serif', 'La letra de One UI que trae tu Samsung, en toda la app.'],
    ['sistema', 'Del teléfono', 'system-ui, Roboto, "Segoe UI", sans-serif', 'La letra que usa tu teléfono, también la que elijas en sus ajustes.'],
    ['redondeada', 'Redondeada', 'Nunito, sans-serif', 'Nunito: redonda y amable. Se aplica a toda la app: títulos, listas, botones, menús y el reproductor.'],
    ['condensada', 'Condensada', '"Roboto Condensed", sans-serif', 'Estrecha y firme, para que quepa más en cada línea. Se aplica a toda la app.'],
    ['geometrica', 'Geométrica', 'Outfit, sans-serif', 'Círculos y líneas rectas, limpia y actual. Se aplica a toda la app.'],
    ['editorial', 'Editorial', '"Playfair Display", serif', 'Una serif de revista para títulos y textos. Se aplica a toda la app.'],
    ['moderna', 'Moderna', 'Figtree, sans-serif', 'Figtree: moderna y muy legible, con letras abiertas. Se aplica a toda la app.'],
    ['suave', 'Suave', 'Quicksand, sans-serif', 'Quicksand: redondeada y ligera, para una Onda más tranquila. Se aplica a toda la app.'],
  ];
  const chipsTipos = $('#chipsTipos'), muestraTipo = $('#tipoMuestra'), notaTipo = $('#tipoNota');
  chipsTipos.innerHTML = TIPOS.map(([id, n], i) => `<button type="button" class="chip" role="radio" aria-checked="${i === 0}" data-tipo="${id}">${esc(n)}</button>`).join('');
  let fuentesPedidas = false;
  function pedirFuentes() {
    if (fuentesPedidas) return; fuentesPedidas = true;
    // Solo las letras de la muestra, para que pese muy poco.
    const letras = encodeURIComponent([...new Set('Tu música. Tu lugar.Escuchadas hace poco')].join(''));
    const l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Nunito:wght@800&family=Roboto+Condensed:wght@700&family=Outfit:wght@600&family=Playfair+Display:wght@700&family=Figtree:wght@700&family=Quicksand:wght@700&display=swap&text=' + letras;
    document.head.appendChild(l);
  }
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { pedirFuentes(); o.disconnect(); } }, { rootMargin: '600px' }).observe(chipsTipos);
  chipsTipos.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tipo]'); if (!b) return;
    const t = TIPOS.find((x) => x[0] === b.dataset.tipo);
    $$('.chip', chipsTipos).forEach((c) => c.setAttribute('aria-checked', String(c === b)));
    muestraTipo.classList.add('cambiando');
    setTimeout(() => { muestraTipo.style.fontFamily = t[2]; notaTipo.textContent = t[3]; muestraTipo.classList.remove('cambiando'); }, 180);
  });

  /* ===================== Color de la app ===================== */
  const FIJOS = ['#7C5CFF', '#3D7BFF', '#00A6A6', '#2FB36B', '#FFB020', '#FF6A3D', '#FF3D6E', '#B04BD6'];
  const colorVista = $('#colorVista'), opcionesColor = $('#opcionesColor'), muestras = $('#muestras');
  let colorElegido = 'predeterminado', colorFijo = FIJOS[0];
  muestras.innerHTML = FIJOS.map((c, i) => `<button type="button" class="muestra" role="radio" aria-checked="${i === 0}" aria-label="Color ${i + 1}" data-fijo="${c}" style="background:${c};color:${c}"></button>`).join('');
  function pintarColorApp() {
    let c = oscuro() ? '#0A84FF' : '#007AFF';
    if (colorElegido === 'portada') c = colorPortada;
    else if (colorElegido === 'fondo') c = '#2FB36B';
    else if (colorElegido === 'fijo') c = colorFijo;
    colorVista.style.setProperty('--c', c);
    muestras.classList.toggle('oculto', colorElegido !== 'fijo');
  }
  opcionesColor.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', opcionesColor).forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    colorElegido = { Predeterminado: 'predeterminado', Portada: 'portada', Fondo: 'fondo', Fijo: 'fijo' }[b.textContent.trim()];
    pintarColorApp();
  });
  muestras.addEventListener('click', (e) => {
    const b = e.target.closest('[data-fijo]'); if (!b) return;
    $$('.muestra', muestras).forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    colorFijo = b.dataset.fijo; pintarColorApp();
  });
  pintarTema();
  pintarPortada();
  if (!quieto) setInterval(() => { if (document.hidden) return; paleta++; capaVista = 1 - capaVista; pintarPortada(); }, 7000);

  /* =====================================================================
   * Todas las novedades: buscar, filtrar por tema y ver más.
   * ===================================================================== */
  const NOV = window.NOVEDADES || { cats: [], items: [] };
  const COLOR_CAT = { personal: 'naranja', diseno: 'indigo', inicio: 'amarillo', ahora: 'rosa', sonido: 'morado', tu: 'rojo', descubrir: 'turquesa', fiesta: 'verde', fluidez: 'verde', mas: 'gris' };
  const ICONO_CAT = { personal: '#i-pincel', diseno: '#i-capas', inicio: '#i-casa', ahora: '#i-play', sonido: '#i-ondas', tu: '#i-corazon', descubrir: '#i-lupa', fiesta: '#i-nota', fluidez: '#i-rayo', mas: '#i-hora' };
  const lista = $('#novedadesLista'), filtros = $('#filtros'), buscar = $('#buscarNovedad'), resumen = $('#novedadesResumen'), verTodas = $('#verTodas');
  $('#totalNovedades').textContent = NOV.items.length;
  verTodas.innerHTML = `Ver las ${NOV.items.length} novedades<svg><use href="#i-flecha"/></svg>`;
  const cuenta = (cat) => NOV.items.filter((it) => it[0] === cat).length;
  filtros.innerHTML = `<button type="button" class="chip" role="tab" aria-selected="true" data-cat="todas">Todas<small>${NOV.items.length}</small></button>` +
    NOV.cats.map(([id, n]) => `<button type="button" class="chip" role="tab" aria-selected="false" data-cat="${id}">${esc(n)}<small>${cuenta(id)}</small></button>`).join('');
  let catActiva = 'todas', todas = false, abiertos = new Set();
  const POR_GRUPO = 3;
  const normal = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function resaltar(t, q) {
    if (!q) return esc(t);
    const n = normal(t), i = n.indexOf(q);
    if (i < 0) return esc(t);
    return esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length));
  }
  function fila(it, q, k) {
    const [cat, t, d, nuevo] = it;
    return `<li style="--k:${k}"><span class="icono-cuadro ${COLOR_CAT[cat] || 'azul'}"><svg><use href="${ICONO_CAT[cat] || '#i-nota'}"/></svg></span>` +
      `<span class="fila-texto"><b>${resaltar(t, q)}${nuevo ? '<span class="nuevo-marca">NUEVO</span>' : ''}</b><small>${resaltar(d, q)}</small></span></li>`;
  }
  function pintarNovedades() {
    const q = normal(buscar.value.trim());
    const items = NOV.items.filter((it) => (catActiva === 'todas' || it[0] === catActiva) && (!q || normal(it[1] + ' ' + it[2]).includes(q)));
    const completo = todas || q || catActiva !== 'todas';
    let html = '';
    NOV.cats.forEach(([id, nombre]) => {
      const delGrupo = items.filter((it) => it[0] === id);
      if (!delGrupo.length) return;
      const abierto = completo || abiertos.has(id);
      const vistos = abierto ? delGrupo : delGrupo.slice(0, POR_GRUPO);
      html += `<div class="bloque-novedad${abierto ? '' : ' resumida'}"><p class="grupo-titulo">${esc(nombre)}<span>${delGrupo.length}</span></p><ul class="lista-ios">${vistos.map((it, k) => fila(it, q, k)).join('')}` +
        (vistos.length < delGrupo.length ? `<li class="sin-fila"><button type="button" class="ver-mas-grupo" data-abrir="${id}">Ver ${delGrupo.length - vistos.length} más</button></li>` : '') + '</ul></div>';
    });
    lista.innerHTML = html || '<p class="sin-resultados">No hay novedades con esas palabras.</p>';
    resumen.textContent = q ? `${items.length} ${items.length === 1 ? 'novedad' : 'novedades'} con «${buscar.value.trim()}»` : catActiva === 'todas' ? '' : `${items.length} novedades en ${NOV.cats.find((c) => c[0] === catActiva)[1]}`;
    verTodas.parentElement.hidden = completo;
  }
  filtros.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    catActiva = b.dataset.cat;
    $$('.chip', filtros).forEach((c) => c.setAttribute('aria-selected', String(c === b)));
    b.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
    pintarNovedades();
  });
  let esperaBusqueda = 0;
  buscar.addEventListener('input', () => { clearTimeout(esperaBusqueda); esperaBusqueda = setTimeout(pintarNovedades, 120); });
  lista.addEventListener('click', (e) => {
    const b = e.target.closest('[data-abrir]'); if (!b) return;
    abiertos.add(b.dataset.abrir); pintarNovedades();
  });
  verTodas.addEventListener('click', () => { todas = true; pintarNovedades(); });
  pintarNovedades();

  /* ===================== 02 · Producto ===================== */
  const FUNCIONES = [
    ['azul', '#i-biblio', 'Tu biblioteca', 'Toda la música del teléfono, por playlists, artistas, álbumes y carpetas.'],
    ['indigo', '#i-nota', 'Letras palabra por palabra', 'Sincronizadas, a pantalla completa y traducidas.'],
    ['rosa', '#i-play', 'Karaoke con puntuación', 'Quita la voz con IA en el teléfono, canta a dúo y mira tu nota.'],
    ['gris', '#i-cuadros', 'Widgets y pilas', 'En Inicio y en tu pantalla de inicio, apilados como quieras.'],
    ['naranja', '#i-chispa', 'Modo fiesta', 'Otros teléfonos suenan contigo y piden canciones.'],
    ['morado', '#i-ondas', 'Ecualizador profesional', '10 bandas, 16 estilos y un perfil para cada audífono.'],
    ['verde', '#i-rayo', 'AutoMix', 'Transiciones como un DJ, al ritmo de cada canción.'],
    ['turquesa', '#i-lupa', '¿Qué suena?', 'Reconoce lo que suena: primero en tu música, sin internet.'],
    ['amarillo', '#i-hora', 'Despertador y hora de dormir', 'Despierta con tu música y duérmete con un fundido suave.'],
    ['rojo', '#i-corazon', 'Tu espacio y logros', 'Momentos, sesiones, calendario y 15 medallas.'],
    ['azul', '#i-telefono', 'Android Auto', 'Tu música, tus playlists y tus me gusta en el coche.'],
    ['verde', '#i-bajar', 'Copias de seguridad', 'Un archivo con tus playlists y ajustes para cambiar de teléfono.'],
  ];
  $('#funciones').innerHTML = FUNCIONES.map(([c, i, t, d], k) =>
    `<article class="funcion cristal revela" style="--i:${k % 4}"><span class="icono-cuadro ${c}"><svg><use href="${i}"/></svg></span><h3>${t}</h3><p>${d}</p></article>`).join('');
  observarRevela();

  /* =====================================================================
   * 03 · Diseño: carrusel de pantallas. La del centro se ve recta y grande; las de los lados giran y se apagan.
   * Tocar la del centro abre su ventana; tocar otra la trae al centro.
   * ===================================================================== */
  const carrusel = $('#carrusel'), pistaC = $('#carruselPista'), elementos = $$('.carrusel-item', pistaC), puntosC = $('#carruselPuntos');
  const N = elementos.length, C = Math.min(5, N), VELOCIDAD = .2, modalC = $('#modal'), botonPausa = $('#carruselPausa');
  // Sin fin: unas copias a cada lado; al terminar de moverse, salta sin que se note a la pantalla original.
  const copia = (el) => { const c = el.cloneNode(true); c.classList.add('copia'); c.setAttribute('aria-hidden', 'true'); $('.carrusel-boton', c).tabIndex = -1; return c; };
  elementos.slice(N - C).forEach((el) => pistaC.insertBefore(copia(el), elementos[0]));
  elementos.slice(0, C).forEach((el) => pistaC.appendChild(copia(el)));
  const todos = $$('.carrusel-item', pistaC), real = (k) => (((k - C) % N) + N) % N;
  puntosC.innerHTML = elementos.map((el) => `<button type="button" role="tab" aria-selected="false" aria-label="${esc(el.dataset.titulo)}"></button>`).join('');
  const puntosCarrusel = $$('button', puntosC);
  let centro = -1, actual = -1, idC = 0, tiron = null, tocandoC = false;
  let enMarcha = false, idMov = 0, tPrev = 0, posicion = 0, enVistaC = false, encima = false, dentroC = false, pausadoC = quieto;
  const dPrev = [], aPrev = [];
  function pintarCarrusel() {
    idC = 0;
    const r = pistaC.getBoundingClientRect(), mitad = r.left + r.width / 2, cajas = todos.map((el) => el.getBoundingClientRect());
    let mejor = 0, dmin = Infinity;
    cajas.forEach((b, i) => {
      const d = (b.left + b.width / 2 - mitad) / (b.width || 1);
      const dd = Math.max(-2, Math.min(2, d)).toFixed(3), aa = Math.min(1, Math.abs(d)).toFixed(3);
      if (dd !== dPrev[i]) { todos[i].style.setProperty('--d', dd); dPrev[i] = dd; }
      if (aa !== aPrev[i]) { todos[i].style.setProperty('--a', aa); aPrev[i] = aa; }
      if (Math.abs(d) < dmin) { dmin = Math.abs(d); mejor = i; }
    });
    if (mejor === centro) return;
    centro = mejor;
    todos.forEach((el, i) => el.classList.toggle('centro', i === centro));
    const k = real(centro);
    if (k !== actual) { actual = k; puntosCarrusel.forEach((p, i) => p.setAttribute('aria-selected', String(i === k))); }
  }
  const pedirCarrusel = () => { if (!idC) idC = requestAnimationFrame(pintarCarrusel); };
  function irA(i, suave = true) {
    const el = todos[Math.max(0, Math.min(todos.length - 1, i))];
    pistaC.scrollTo({ left: el.offsetLeft - (pistaC.clientWidth - el.offsetWidth) / 2, behavior: suave && !quieto ? 'smooth' : 'auto' });
  }
  // Si quedó en una copia, pasa a la original de la misma pantalla (se ven idénticas).
  function asentar() {
    clearTimeout(asentar.t);
    if (tiron || tocandoC || enMarcha) return;
    pintarCarrusel();
    if (centro >= C && centro < C + N) return;
    const salto = todos[C + real(centro)].offsetLeft - todos[centro].offsetLeft;
    pistaC.classList.add('saltando');
    pistaC.scrollLeft += salto;
    pintarCarrusel();
    requestAnimationFrame(() => requestAnimationFrame(() => pistaC.classList.remove('saltando')));
  }
  pistaC.addEventListener('scroll', () => { pedirCarrusel(); clearTimeout(asentar.t); asentar.t = setTimeout(asentar, 180); }, { passive: true });
  if ('onscrollend' in pistaC) pistaC.addEventListener('scrollend', asentar);
  addEventListener('resize', pedirCarrusel);

  // Se desliza sin parar (una pantalla cada 5 s, en movimiento continuo); se detiene con el ratón encima, al tocarlo,
  // al usarlo con teclado, con la ventana abierta o cuando no se ve. Al detenerse, la pantalla más cercana queda en el centro.
  function correAuto() { return enVistaC && !encima && !dentroC && !tocandoC && !tiron && modalC.hidden && !document.hidden && !pausadoC; }
  const posDe = (k) => todos[k].offsetLeft - (pistaC.clientWidth - todos[k].offsetWidth) / 2;
  function mover(t) {
    idMov = 0;
    if (!enMarcha) return;
    const dt = tPrev ? Math.min(64, t - tPrev) : 0; tPrev = t;
    const inicio = posDe(C), fin = posDe(C + N);
    posicion += (posDe(C + 1) - inicio) * VELOCIDAD * dt / 1000;
    // Al llegar a las copias del final, vuelve a las originales: se ven idénticas, así que no se nota.
    if (posicion >= fin) {
      posicion -= fin - inicio;
      pistaC.classList.add('saltando');
      requestAnimationFrame(() => requestAnimationFrame(() => pistaC.classList.remove('saltando')));
    }
    pistaC.scrollLeft = posicion;
    idMov = requestAnimationFrame(mover);
  }
  function programarAuto() {
    const corre = correAuto();
    carrusel.classList.toggle('en-pausa', !corre);
    if (corre === enMarcha) return;
    enMarcha = corre;
    if (corre) {
      clearTimeout(asentar.t);
      pistaC.classList.add('auto-mueve');
      posicion = pistaC.scrollLeft; tPrev = 0;
      if (!idMov) idMov = requestAnimationFrame(mover);
    } else {
      cancelAnimationFrame(idMov); idMov = 0;
      pistaC.classList.remove('auto-mueve');
      if (!tiron && !tocandoC) { pintarCarrusel(); irA(centro); }
    }
  }
  function ponerPausa(p) {
    pausadoC = p;
    botonPausa.setAttribute('aria-pressed', String(p));
    botonPausa.setAttribute('aria-label', p ? 'Reanudar el movimiento' : 'Pausar el movimiento');
    programarAuto();
  }
  botonPausa.addEventListener('click', () => ponerPausa(!pausadoC));
  ponerPausa(pausadoC);
  carrusel.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { encima = true; programarAuto(); } });
  carrusel.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { encima = false; programarAuto(); } });
  carrusel.addEventListener('focusin', (e) => { dentroC = e.target.matches(':focus-visible'); programarAuto(); });
  carrusel.addEventListener('focusout', (e) => { if (!carrusel.contains(e.relatedTarget)) { dentroC = false; programarAuto(); } });
  pistaC.addEventListener('touchstart', () => { tocandoC = true; programarAuto(); }, { passive: true });
  const finToque = () => { tocandoC = false; programarAuto(); clearTimeout(asentar.t); asentar.t = setTimeout(asentar, 180); };
  pistaC.addEventListener('touchend', finToque, { passive: true });
  pistaC.addEventListener('touchcancel', finToque, { passive: true });
  document.addEventListener('visibilitychange', programarAuto);
  new IntersectionObserver(([e]) => { enVistaC = e.isIntersecting; programarAuto(); }, { threshold: .35 }).observe(carrusel);

  // Ir a una pantalla por su número: a la copia más cercana, para no cruzar todo el carrusel.
  const cercana = (i) => [C + i - N, C + i, C + i + N].filter((k) => k >= 0 && k < todos.length).reduce((m, k) => (Math.abs(k - centro) < Math.abs(m - centro) ? k : m));
  $$('[data-paso]', carrusel).forEach((b) => b.addEventListener('click', () => irA(centro + Number(b.dataset.paso))));
  puntosCarrusel.forEach((p, i) => p.addEventListener('click', () => irA(cercana(i))));
  pistaC.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); irA(centro + (e.key === 'ArrowRight' ? 1 : -1)); }
  });
  // Con ratón también se arrastra; al soltar, la pantalla más cercana queda en el centro.
  pistaC.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    tiron = { x: e.clientX, left: pistaC.scrollLeft, movido: false, id: e.pointerId };
    programarAuto();
  });
  pistaC.addEventListener('pointermove', (e) => {
    if (!tiron || e.pointerId !== tiron.id) return;
    const dx = e.clientX - tiron.x;
    if (!tiron.movido && Math.abs(dx) > 6) { tiron.movido = true; pistaC.setPointerCapture(e.pointerId); pistaC.classList.add('arrastrando'); }
    if (tiron.movido) pistaC.scrollLeft = tiron.left - dx;
  });
  const soltarTiron = () => {
    if (!tiron) return;
    const movido = tiron.movido; tiron = null;
    programarAuto();
    if (!movido) return;
    pistaC.classList.remove('arrastrando');
    pintarCarrusel(); irA(centro);
    pistaC.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); }, { once: true, capture: true });
  };
  pistaC.addEventListener('pointerup', soltarTiron);
  pistaC.addEventListener('pointercancel', soltarTiron);
  todos.forEach((el, k) => { const boton = $('.carrusel-boton', el); boton.addEventListener('click', () => { if (k === centro) abrirModal(real(k), boton); else irA(k); }); });
  // La primera vez que se ve, empieza en Inicio.
  let colocado = false;
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { colocado = true; irA(C, false); pintarCarrusel(); o.disconnect(); } }).observe(carrusel);
  pintarCarrusel();

  /* Ventana de cada pantalla. Puntos: [x %, y %, lado ('i' izquierda, 'd' derecha), título, descripción], medidos sobre las capturas. */
  const PANTALLAS = {
    'inicio': { info: ['Replay y tu estación arriba; la ruleta musical y lo que escuchaste hace poco, en tarjetas grandes.', 'Organiza Inicio a tu gusto: mueve, añade, apila o cambia el tamaño de cada widget.', 'Arriba, el degradado de la portada que suena.'],
      puntos: [[89, 3.5, 'd', 'Configuración', 'Todo a tu manera'], [26, 24, 'i', 'Replay', 'Tu año en historias'], [75, 24, 'd', 'Tu estación', '100 canciones para ti'], [20, 57, 'i', 'Ruleta musical', 'Gira y elige por ti'], [35, 72, 'i', 'Escuchadas hace poco', 'En tarjetas grandes'], [40, 85, 'd', 'Minirreproductor', 'Cristal sobre tu música'], [35, 93, 'i', 'Barra de cristal', 'Se pliega al bajar']] },
    'ahora-suena': { info: ['Desliza la portada para cambiar de canción, sin saltos.', 'Toca Lossless o Hi-Res para ver el recorrido de la señal.', 'Desliza hacia abajo para cerrar, como una hoja.'],
      puntos: [[50, 25, 'd', 'Portada', 'Desliza para cambiar'], [50, 48, 'i', 'Portada | Video', 'El video de la canción'], [93, 56.5, 'd', 'Me gusta', 'A tus favoritas'], [12, 64.5, 'i', 'Progreso', 'Con la forma de la canción'], [50, 75, 'd', 'Controles', 'Botones de cristal'], [36, 84, 'i', 'Salida, karaoke y más', 'Y el temporizador'], [30, 93, 'd', 'Letra', 'Palabra por palabra']] },
    'replay': { info: ['Elige el año o «De todos los tiempos», y cualquier mes.', 'El reel de highlights cuenta tu año en historias para compartir.', 'Se calcula en tu teléfono, al momento.'],
      puntos: [[93, 10, 'd', 'Año', 'O de todos los tiempos'], [45, 16, 'i', 'Meses', 'Tu Replay mensual'], [50, 35, 'd', 'Reel de highlights', 'Tu año en historias'], [50, 58, 'i', 'Minutos', 'Con su gráfica'], [40, 66, 'i', 'Top artistas', 'En tarjetas grandes']] },
    'novedades': { info: ['Lo último que añadiste a tu biblioteca.', 'La tarjeta de arriba se encoge al desplazarte.', 'Reproduce o mezcla con un toque.'],
      puntos: [[50, 22, 'd', 'Tarjeta tipo Wallet', 'Se encoge al bajar'], [50, 45, 'i', 'Reproducir y mezclar', 'Botones de cristal'], [40, 59, 'd', 'Recién importada', 'Lo último que llegó'], [40, 74, 'i', 'Recién añadidas', 'Por fecha']] },
    'favoritos': { info: ['Tus me gusta, con cuántas veces los escuchaste.', 'Doble toque en la portada de Ahora suena para añadir una.', 'Listas agrupadas con separadores finos.'],
      puntos: [[50, 22, 'd', 'Tus me gusta', 'En una tarjeta'], [93, 35, 'd', 'Reproducir', 'Todo de una vez'], [50, 45, 'i', 'Botones', 'Reproducir o mezclar'], [40, 60, 'i', 'Escuchadas', 'Cuántas veces']] },
    'biblioteca': { info: ['Toda la música del teléfono, sin cuentas ni nube.', 'Playlists en tarjetas apiladas tipo Wallet.', 'Desliza a la derecha para me gusta y a la izquierda para escuchar después.'],
      puntos: [[82, 3.5, 'd', 'Aleatorio y «⋯»', 'Crear o importar'], [40, 15, 'i', 'Buscar', 'En tu biblioteca'], [50, 22.5, 'd', 'Secciones', 'Control de cristal'], [75, 29, 'd', 'Orden y vista', 'Lista o cuadrícula'], [25, 36.5, 'i', 'Tus me gusta', 'Tu playlist favorita'], [25, 55, 'i', 'Sonando ahora', 'Resaltada'], [88, 56, 'd', 'Menú «⋯»', 'Una gota de cristal']] },
    'buscar': { info: ['El cursor ya está en el buscador al abrirlo.', 'Busca por voz con el botón azul.', 'Explora tu música por estados de ánimo.'],
      puntos: [[90, 3.5, 'd', 'Voz', 'Busca hablando'], [40, 15, 'i', 'Buscador', 'Artistas, canciones, álbumes'], [30, 27, 'i', 'Recientes', 'Tus búsquedas'], [50, 42, 'd', 'Estados de ánimo', 'Tu música por moods']] },
    'apariencia': { info: ['Tres partes: Tema y color, Fondo y cristal, y Más opciones.', 'Cada tema y cada color se ven en una mini pantalla.', 'Icono, Ahora suena y la barra se abren en hojas propias.'],
      puntos: [[16, 10.5, 'i', 'Apariencia', 'Renovada'], [50, 38, 'i', 'Temas', 'Con vista previa'], [80, 57.5, 'd', 'Automático', 'Sigue al teléfono'], [50, 75, 'd', 'Color de la app', 'Predeterminado, Portada, Fondo o Fijo']] },
    'escenas': { info: ['Nueve tipografías para toda la app.', 'Escenas Cristal, Ambiente y Minimal.', 'El Nivel de Liquid Glass cambia mientras deslizas.'],
      puntos: [[25, 21, 'i', 'Tipografías', 'Nueve para elegir'], [50, 73, 'd', 'Escena visual', 'Cristal, Ambiente, Minimal'], [40, 90, 'i', 'Liquid Glass', 'De esmerilado a transparente']] },
  };
  const modal = $('#modal'), escenaM = $('#modalEscena'), pantallaM = $('#modalPantalla'), imgM = $('#modalImg'), lineasM = $('#modalLineas');
  let indiceM = 0, origenM = null;
  function abrirModal(i, desde) {
    indiceM = (i + elementos.length) % elementos.length;
    const el = elementos[indiceM], id = el.dataset.id, datos = PANTALLAS[id] || { info: [], puntos: [] };
    if (desde) origenM = desde;
    $('#modalNum').textContent = `${String(indiceM + 1).padStart(2, '0')} / ${String(elementos.length).padStart(2, '0')}`;
    $('#modalTitulo').textContent = el.dataset.titulo;
    $('#modalTexto').textContent = el.dataset.texto;
    $('#modalInfo').innerHTML = datos.info.map((t) => `<li>${esc(t)}</li>`).join('');
    $('#modalPuntos').innerHTML = datos.puntos.map((p) => `<li><b>${esc(p[3])}</b><span>${esc(p[4])}</span></li>`).join('');
    imgM.src = `img/pantallas/${id}.jpg`; imgM.alt = el.dataset.titulo;
    $$('.punto-anotado', pantallaM).forEach((n) => n.remove());
    $$('.anotacion', escenaM).forEach((n) => n.remove());
    datos.puntos.forEach((p, k) => {
      const punto = document.createElement('span');
      punto.className = 'punto-anotado'; punto.dataset.k = k; punto.dataset.n = k + 1; punto.style.left = p[0] + '%'; punto.style.top = p[1] + '%';
      pantallaM.appendChild(punto);
      const tarjeta = document.createElement('div');
      tarjeta.className = `anotacion cristal ${p[2] === 'i' ? 'izq' : 'der'}`; tarjeta.dataset.k = k;
      tarjeta.innerHTML = `<b>${esc(p[3])}</b><small>${esc(p[4])}</small>`;
      escenaM.appendChild(tarjeta);
    });
    lineasM.innerHTML = datos.puntos.map(() => '<path/><circle r="2.5"/>').join('');
    if (modal.hidden) {
      modal.hidden = false; document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => modal.classList.add('abierto'));
      programarAuto();
      $('.modal-cerrar', modal).focus({ preventScroll: true });
    }
    const listo = () => requestAnimationFrame(() => requestAnimationFrame(trazarModal));
    if (imgM.complete) listo(); else imgM.onload = listo;
  }
  function lineasModal() {
    const base = escenaM.getBoundingClientRect(), paths = $$('path', lineasM), ends = $$('circle', lineasM);
    $$('.anotacion', escenaM).forEach((t, n) => codo(lineasM, base, $(`.punto-anotado[data-k="${t.dataset.k}"]`, pantallaM), t, t.classList.contains('izq'), n, paths, ends));
  }
  function trazarModal() {
    if (modal.hidden || innerWidth < 1024) return;
    const base = escenaM.getBoundingClientRect(), alto = base.height;
    // Cada tarjeta a la altura de su punto, sin montarse (por lado, de arriba abajo).
    ['izq', 'der'].forEach((lado) => {
      const lista2 = $$(`.anotacion.${lado}`, escenaM).map((t) => ({ t, y: $(`.punto-anotado[data-k="${t.dataset.k}"]`, pantallaM).getBoundingClientRect().top - base.top + 5 })).sort((a, b) => a.y - b.y);
      let fin = -Infinity;
      lista2.forEach((o) => { const h = o.t.offsetHeight; o.top = Math.max(o.y - h / 2, fin + 12); fin = o.top + h; });
      const exceso = fin - alto; if (exceso > 0) lista2.forEach((o) => { o.top = Math.max(0, o.top - exceso); });
      lista2.forEach((o) => { o.t.style.top = o.top + 'px'; });
    });
    lineasModal();
    clearTimeout(trazarModal.t); trazarModal.t = setTimeout(() => { if (!modal.hidden) lineasModal(); }, 380);
  }
  function cerrarModal() {
    if (modal.hidden) return;
    modal.classList.remove('abierto'); document.body.style.overflow = '';
    setTimeout(() => { modal.hidden = true; programarAuto(); }, 360);
    if (origenM) origenM.focus({ preventScroll: true });
  }
  modal.addEventListener('click', (e) => {
    if (e.target.closest('[data-cerrar]')) cerrarModal();
    const nav = e.target.closest('[data-nav]'); if (nav) abrirModal(indiceM + Number(nav.dataset.nav));
  });
  document.addEventListener('keydown', (e) => {
    if (modal.hidden) {
      return;
    }
    if (e.key === 'Escape') cerrarModal();
    if (e.key === 'ArrowRight') abrirModal(indiceM + 1);
    if (e.key === 'ArrowLeft') abrirModal(indiceM - 1);
  });
  addEventListener('resize', () => { if (!modal.hidden) trazarModal(); });

  /* ===================== Navegación: la sección actual se marca; el minirreproductor aparece al bajar ===================== */
  const enlacesNav = $$('.nav-cristal a'), mini = $('#miniFlotante'), descargar = $('#descargar');
  const secciones = enlacesNav.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
  let esperandoScroll = false;
  function alDesplazar() {
    esperandoScroll = false;
    const linea = innerHeight * .4;
    let actual = null;
    secciones.forEach((s) => { if (s.getBoundingClientRect().top <= linea) actual = s.id; });
    if ($('#privacidad').getBoundingClientRect().top <= linea) actual = null;
    enlacesNav.forEach((a) => a.classList.toggle('activo', a.getAttribute('href') === '#' + actual));
    const d = descargar.getBoundingClientRect();
    mini.classList.toggle('visible', scrollY > portada.offsetHeight * .7 && d.top > innerHeight * .85 && document.body.classList.contains('lista'));
  }
  addEventListener('scroll', () => { if (!esperandoScroll) { esperandoScroll = true; requestAnimationFrame(alDesplazar); } }, { passive: true });

  $('#anio').textContent = new Date().getFullYear();

  /* ===================== Empieza ===================== */
  apertura(() => {
    document.body.classList.add('lista');
    requestAnimationFrame(() => { pedirLineas(); alDesplazar(); });
  });
  if (document.fonts) document.fonts.ready.then(pedirLineas);
  addEventListener('load', () => { pedirLineas(); if (colocado) irA(C + actual, false); pintarCarrusel(); });
})();
