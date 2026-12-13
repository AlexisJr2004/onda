/* Onda · página de la app. Sin dependencias. La apertura es la de la app (Intro.kt), cuadro a cuadro. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raiz = document.documentElement;
  const oscuro = () => raiz.dataset.tema === 'oscuro' || (raiz.dataset.tema !== 'claro' && matchMedia('(prefers-color-scheme: dark)').matches);

  /* =====================================================================
   * Apertura: el icono da un pequeño latido, una luz lo cruza, sube y «O N D A» se cierra debajo;
   * la primera vez aparece también «Tu música. Tu lugar.». Todo se funde con el fondo y se abre la página.
   * Los mismos tiempos y curvas que OndaIntro (1,7 s; 2,3 s la primera vez). Un toque la salta.
   * ===================================================================== */
  const clamp = x => Math.min(1, Math.max(0, x));
  const easeOut = x => 1 - Math.pow(1 - x, 3);
  const easeInOut = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const LOGO = 112;

  function dibujarIcono(c, cx, cy, size, sheen) {
    const left = cx - size / 2, top = cy - size / 2, r = size * 30 / 108;
    c.save();
    c.beginPath(); c.roundRect ? c.roundRect(left, top, size, size, r) : rectRedondo(c, left, top, size, size, r); c.clip();
    // Las capas del icono adaptable se ven en sus 72 dp del medio: se dibujan media vez más grandes alrededor de la baldosa.
    const bleed = size / 4, big = size * 1.5, ox = left - bleed, oy = top - bleed;
    const g = c.createLinearGradient(ox, oy, ox + big, oy + big);
    g.addColorStop(0, '#00C6FF'); g.addColorStop(1, '#1F3BFF');
    c.fillStyle = g; c.fillRect(ox, oy, big, big);
    const u = big / 108;
    c.strokeStyle = '#fff'; c.lineWidth = 7.6 * u; c.lineCap = 'round';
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
  function rectRedondo(c, x, y, w, h, r) {
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function texto(c, s, cx, y, spacing, alpha, color) {
    c.globalAlpha = alpha; c.fillStyle = color; c.textBaseline = 'top';
    const widths = [...s].map(ch => c.measureText(ch).width);
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (widths.length - 1);
    let x = cx - total / 2;
    [...s].forEach((ch, i) => { c.fillText(ch, x, y); x += widths[i] + spacing; });
    c.globalAlpha = 1;
  }

  function apertura(listo) {
    const capa = $('#apertura'), lienzo = $('#aperturaLienzo');
    let primera = true;
    try { primera = !localStorage.getItem('onda-apertura'); localStorage.setItem('onda-apertura', '1'); } catch (e) {}
    if (sinMovimiento || !lienzo.getContext) { capa.classList.add('fuera'); listo(); return; }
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
      // Una luz suave detrás del logo (el único color en pantalla además del logo).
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
      // «O N D A» se cierra bajo el logo.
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
      // El logo, su luz y las palabras se funden con el fondo antes de descubrir la página.
      if (exit > 0) { c.globalAlpha = exit; c.fillStyle = fondo; c.fillRect(0, 0, w, h); c.globalAlpha = 1; }
    }

    // Para revisarla cuadro a cuadro: index.html?apertura=900 la deja quieta en ese instante.
    const quieta = new URLSearchParams(location.search).get('apertura');
    if (quieta !== null) { setTimeout(() => cuadro(Number(quieta)), 400); return; }
    let inicio = 0, saltar = false, entregada = false;
    cuadro(0);
    function entregar() {
      if (entregada) return; entregada = true;
      removeEventListener('resize', medir);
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
    const imagen = new Promise(r => { const i = $('.telefono-inclinado img'); if (!i || i.complete) r(); else { i.onload = r; i.onerror = r; } });
    Promise.race([Promise.all([fuentes, imagen]), new Promise(r => setTimeout(r, 1000))]).then(() => requestAnimationFrame(paso));
  }

  /* ===================== Tema (Claro · Oscuro · Automático) ===================== */
  const temaBoton = $('#temaBoton');
  function pintarTema() {
    const t = raiz.dataset.tema || 'auto';
    temaBoton.querySelector('use').setAttribute('href', t === 'claro' ? '#i-sol' : t === 'oscuro' ? '#i-luna' : '#i-auto');
    temaBoton.setAttribute('aria-label', 'Tema: ' + (t === 'claro' ? 'claro' : t === 'oscuro' ? 'oscuro' : 'automático'));
  }
  temaBoton.addEventListener('click', () => {
    const orden = ['auto', 'claro', 'oscuro'];
    const sig = orden[(orden.indexOf(raiz.dataset.tema || 'auto') + 1) % 3];
    if (sig === 'auto') delete raiz.dataset.tema; else raiz.dataset.tema = sig;
    try { sig === 'auto' ? localStorage.removeItem('onda-tema') : localStorage.setItem('onda-tema', sig); } catch (e) {}
    pintarTema(); colocarPastilla(false);
  });
  pintarTema();

  /* ===================== Degradado de la portada que cambia «con cada canción» ===================== */
  const paletas = [['#FF2D55', '#AF52DE'], ['#30D158', '#64D2FF'], ['#FF9F0A', '#FF375F'], ['#5E5CE6', '#64D2FF'], ['#BF5AF2', '#FF6482'], ['#0A84FF', '#30D158']];
  const capas = $$('.portada-luz .capa');
  let paleta = 0, capaVista = 0;
  function pintarPortada() {
    const [a, b] = paletas[paleta % paletas.length];
    const capa = capas[capaVista];
    capa.style.background = `radial-gradient(60% 55% at 96% -4%, ${a}99, transparent 70%), radial-gradient(42% 40% at 68% 6%, ${b}66, transparent 72%)`;
    capas.forEach((c, i) => c.classList.toggle('vista', i === capaVista));
  }
  pintarPortada();
  if (!sinMovimiento) setInterval(() => { if (document.hidden || scrollY > innerHeight) return; paleta++; capaVista = 1 - capaVista; pintarPortada(); }, 7000);

  /* ===================== Teléfono que se inclina y luz del cristal que sigue al puntero ===================== */
  const escena = $('#escena'), telefono = $('#telefono');
  let pendiente = false, px = 0, py = 0;
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5;
    if (pendiente) return; pendiente = true;
    requestAnimationFrame(() => {
      pendiente = false;
      raiz.style.setProperty('--lx', (px * 30).toFixed(1) + '%');
      if (scrollY < innerHeight) {
        telefono.style.setProperty('--ry', (-8 + px * 16).toFixed(2) + 'deg');
        telefono.style.setProperty('--rx', (4 - py * 10).toFixed(2) + 'deg');
        escena.style.setProperty('--mx', (px * 2).toFixed(3)); escena.style.setProperty('--my', (py * 2).toFixed(3));
      }
    });
  }, { passive: true });

  /* ===================== Aparición al desplazarse ===================== */
  const revelar = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vista'); revelar.unobserve(e.target); } }),
    { rootMargin: '0px 0px -8% 0px', threshold: .12 });
  $$('.revela').forEach(el => revelar.observe(el));
  // Las animaciones decorativas solo corren mientras se ven (como en la app).
  const enPantalla = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('en-pantalla', e.isIntersecting)));
  $$('.escenario, .privacidad').forEach(el => enPantalla.observe(el));

  /* ===================== Barra de navegación flotante ===================== */
  const dock = $('#dock'), barra = $('#barra'), pastilla = $('.barra-pastilla'), enlaces = $$('#barra a'), circulo = $('.dock-circulo'), mini = $('#mini');
  const arriba = $('.arriba');
  const secciones = ['inicio', 'escenas', 'funciones', 'pantallas', 'privacidad', 'descargar'].map(id => document.getElementById(id));
  let activa = 'inicio';
  function colocarPastilla(animar = true) {
    const a = enlaces.find(x => x.classList.contains('activo')) || enlaces[0];
    if (!animar) pastilla.style.transition = 'none';
    pastilla.style.width = a.offsetWidth + 'px';
    pastilla.style.transform = `translateX(${a.offsetLeft}px)`;
    if (!animar) { pastilla.offsetWidth; pastilla.style.transition = ''; }
  }
  function marcar(id) {
    if (id === activa) return; activa = id;
    const enBarra = id === 'descargar' ? null : id;
    if (enBarra) enlaces.forEach(a => a.classList.toggle('activo', a.dataset.seccion === enBarra));
    circulo.classList.toggle('activo', id === 'descargar');
    colocarPastilla();
  }
  // Pliega o despliega con el mismo movimiento de la app: cada pieza viaja de donde estaba a su nuevo sitio.
  let plegada = false;
  function plegar(v) {
    if (v === plegada) return; plegada = v;
    const piezas = [mini, barra, circulo];
    const antes = piezas.map(p => p.getBoundingClientRect());
    dock.classList.toggle('plegado', v);
    if (sinMovimiento) { colocarPastilla(false); return; }
    piezas.forEach((p, i) => {
      const r = p.getBoundingClientRect(), a = antes[i];
      if (!a.width || !r.width) return;
      p.animate([{ transform: `translate(${a.left - r.left}px, ${a.top - r.top}px)`, width: a.width + 'px' }, { transform: 'none', width: r.width + 'px' }],
        { duration: 560, easing: 'cubic-bezier(.2,.9,.1,1)' });
    });
    colocarPastilla(false);
  }
  let ultimoY = scrollY, esperando = false;
  function alDesplazar() {
    esperando = false;
    const y = scrollY, dy = y - ultimoY; ultimoY = y;
    arriba.classList.toggle('desplazada', y > 40);
    const linea = innerHeight * .42;
    let actual = 'inicio';
    for (const s of secciones) if (s.getBoundingClientRect().top <= linea) actual = s.id;
    if (innerHeight + y >= document.documentElement.scrollHeight - 4) actual = 'descargar';
    marcar(actual);
    const conMini = y > innerHeight * .55 && actual !== 'descargar';
    dock.classList.toggle('con-mini', conMini);
    // Como en la app, solo se pliega cuando hay minirreproductor que poner a su lado.
    if (y < 120 || !conMini) plegar(false);
    else if (dy > 8) plegar(true);
    else if (dy < -8) plegar(false);
  }
  addEventListener('scroll', () => { if (!esperando) { esperando = true; requestAnimationFrame(alDesplazar); } }, { passive: true });
  addEventListener('resize', () => colocarPastilla(false));

  // Arrastrar sobre la barra: la pastilla se vuelve cristal y sigue al dedo; al soltar, va a la sección de debajo.
  let arrastre = null;
  barra.addEventListener('pointerdown', e => {
    if (plegada) return;
    arrastre = { x: e.clientX, movido: false, id: e.pointerId };
  });
  barra.addEventListener('pointermove', e => {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    if (!arrastre.movido && Math.abs(e.clientX - arrastre.x) < 8) return;
    if (!arrastre.movido) { arrastre.movido = true; barra.setPointerCapture(e.pointerId); barra.classList.add('arrastrando'); }
    const r = barra.getBoundingClientRect(), ancho = pastilla.offsetWidth;
    const x = Math.min(r.width - ancho - 5, Math.max(5, e.clientX - r.left - ancho / 2));
    pastilla.style.transform = `translateX(${x}px)`;
  });
  const soltar = e => {
    if (!arrastre) return;
    const movido = arrastre.movido; arrastre = null;
    barra.classList.remove('arrastrando');
    if (!movido) return;
    const destino = enlaces.reduce((m, a) => { const r = a.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - e.clientX); return d < m.d ? { a, d } : m; }, { a: null, d: 1e9 }).a;
    if (destino) { enlaces.forEach(a => a.classList.toggle('activo', a === destino)); colocarPastilla(); document.getElementById(destino.dataset.seccion).scrollIntoView({ behavior: sinMovimiento ? 'auto' : 'smooth' }); }
    barra.addEventListener('click', ev => ev.preventDefault(), { once: true, capture: true });
  };
  barra.addEventListener('pointerup', soltar);
  barra.addEventListener('pointercancel', () => { arrastre = null; barra.classList.remove('arrastrando'); colocarPastilla(); });
  // Tocar la barra plegada la despliega.
  barra.addEventListener('click', e => { if (plegada) { e.preventDefault(); plegar(false); } });

  /* ===================== Escenas: control segmentado, escenario y Nivel de Liquid Glass ===================== */
  const seg = $('#segEscenas'), botonesSeg = $$('button', seg), escenario = $('#escenario'), nota = $('#escenaNota');
  const rango = $('#vidrioRango'), valor = $('#vidrioValor'), bloqueVidrio = $('#bloqueVidrio');
  const notas = {
    cristal: 'Cristal translúcido y colores de tu portada.',
    ambiente: 'Luces con los colores de la portada que reaccionan al nivel del audio.',
    minimal: 'Fondo limpio y superficies opacas, sin desenfoque: los textos se leen mejor y la app gasta menos.'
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
  seg.addEventListener('keydown', e => {
    const i = botonesSeg.findIndex(b => b.getAttribute('aria-selected') === 'true');
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = (i + (e.key === 'ArrowRight' ? 1 : 2)) % 3; elegirEscena(n); botonesSeg[n].focus(); }
  });
  // Arrastrar la pastilla del control (se vuelve cristal, como en la app).
  let segArrastre = null;
  seg.addEventListener('pointerdown', e => { segArrastre = { x: e.clientX, movido: false, id: e.pointerId }; });
  seg.addEventListener('pointermove', e => {
    if (!segArrastre || e.pointerId !== segArrastre.id) return;
    if (!segArrastre.movido && Math.abs(e.clientX - segArrastre.x) < 8) return;
    if (!segArrastre.movido) { segArrastre.movido = true; seg.setPointerCapture(e.pointerId); seg.classList.add('arrastrando'); }
    const r = seg.getBoundingClientRect(), tercio = (r.width - 10) / 3;
    seg.style.setProperty('--pos', Math.min(2, Math.max(0, (e.clientX - r.left - 5 - tercio / 2) / tercio)).toFixed(3));
  });
  const segSoltar = e => {
    if (!segArrastre) return;
    const movido = segArrastre.movido; segArrastre = null; seg.classList.remove('arrastrando');
    if (!movido) return;
    const r = seg.getBoundingClientRect();
    elegirEscena(Math.min(2, Math.max(0, Math.floor((e.clientX - r.left - 5) / ((r.width - 10) / 3)))));
    seg.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); }, { once: true, capture: true });
  };
  seg.addEventListener('pointerup', segSoltar);
  seg.addEventListener('pointercancel', () => { segArrastre = null; seg.classList.remove('arrastrando'); });
  function pintarVidrio() {
    const v = rango.value / 100;
    escenario.style.setProperty('--vidrio', v.toFixed(2));
    rango.style.setProperty('--lleno', rango.value + '%');
    valor.textContent = rango.value + ' %';
  }
  rango.addEventListener('input', pintarVidrio); pintarVidrio();

  /* ===================== Pantallas: carrusel y hoja ===================== */
  const carrusel = $('#carrusel'), pantallas = $$('.pantalla', carrusel);
  $$('[data-carrusel]').forEach(b => b.addEventListener('click', () => {
    const paso = pantallas[0].getBoundingClientRect().width + parseFloat(getComputedStyle(carrusel).columnGap || 24);
    carrusel.scrollBy({ left: Number(b.dataset.carrusel) * paso * 2, behavior: sinMovimiento ? 'auto' : 'smooth' });
  }));
  const hoja = $('#hoja'), hojaFondo = $('#hojaFondo'), hojaImg = $('#hojaImg'), hojaTitulo = $('#hojaTitulo'), hojaTexto = $('#hojaTexto'), hojaNum = $('#hojaNum');
  let actual = 0, ultimoFoco = null;
  function llenarHoja(i) {
    actual = (i + pantallas.length) % pantallas.length;
    const p = pantallas[actual], img = $('img', p);
    hojaImg.src = img.src; hojaImg.alt = img.alt;
    hojaTitulo.textContent = $('figcaption', p).textContent;
    hojaTexto.textContent = p.dataset.texto;
    hojaNum.textContent = String(actual + 1).padStart(2, '0') + ' / ' + String(pantallas.length).padStart(2, '0');
  }
  function abrirHoja(i) {
    ultimoFoco = document.activeElement;
    llenarHoja(i);
    hoja.hidden = false; hojaFondo.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => { hoja.classList.add('abierta'); hojaFondo.classList.add('abierta'); }));
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('#hojaCerrar').focus({ preventScroll: true }), 60);
  }
  function cerrarHoja() {
    if (hoja.hidden) return;
    hoja.style.transform = '';
    hoja.classList.remove('abierta', 'arrastrando'); hojaFondo.classList.remove('abierta');
    document.body.style.overflow = '';
    setTimeout(() => { if (!hoja.classList.contains('abierta')) { hoja.hidden = true; hojaFondo.hidden = true; } }, 520);
    if (ultimoFoco) ultimoFoco.focus({ preventScroll: true });
  }
  function cambiarHoja(d) {
    hoja.classList.add('cambiando');
    setTimeout(() => { llenarHoja(actual + d); hoja.classList.remove('cambiando'); }, 200);
  }
  pantallas.forEach((p, i) => $('.pantalla-boton', p).addEventListener('click', () => abrirHoja(i)));
  $('#hojaCerrar').addEventListener('click', cerrarHoja);
  hojaFondo.addEventListener('click', cerrarHoja);
  $$('[data-hoja]').forEach(b => b.addEventListener('click', () => cambiarHoja(Number(b.dataset.hoja))));
  addEventListener('keydown', e => {
    if (hoja.hidden) return;
    if (e.key === 'Escape') cerrarHoja();
    else if (e.key === 'ArrowRight') cambiarHoja(1);
    else if (e.key === 'ArrowLeft') cambiarHoja(-1);
    else if (e.key === 'Tab') {
      const f = $$('button, [href]', hoja).filter(x => !x.disabled && x.offsetParent);
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  // Deslizar la hoja hacia abajo la cierra (pasado un cuarto, o con un gesto rápido), como Ahora suena.
  let tirar = null;
  hoja.addEventListener('pointerdown', e => {
    if (e.target.closest('button') || hoja.scrollTop > 0 || e.pointerType === 'mouse' && !e.target.closest('.hoja-asa')) return;
    tirar = { y: e.clientY, t: performance.now(), id: e.pointerId, d: 0 };
  });
  hoja.addEventListener('pointermove', e => {
    if (!tirar || e.pointerId !== tirar.id) return;
    tirar.d = Math.max(0, e.clientY - tirar.y);
    if (tirar.d > 4) { hoja.classList.add('arrastrando'); hoja.setPointerCapture(e.pointerId); hoja.style.transform = `translate(-50%, ${tirar.d}px)`; }
  });
  const soltarHoja = () => {
    if (!tirar) return;
    const { d, t } = tirar; tirar = null;
    hoja.classList.remove('arrastrando');
    const rapido = d / Math.max(1, performance.now() - t) > .6;
    if (d > hoja.offsetHeight / 4 || (rapido && d > 40)) cerrarHoja(); else hoja.style.transform = '';
  };
  hoja.addEventListener('pointerup', soltarHoja); hoja.addEventListener('pointercancel', soltarHoja);

  /* ===================== Huella SHA-256 ===================== */
  $('#copiarHuella').addEventListener('click', async e => {
    const b = e.currentTarget, use = $('use', b);
    try { await navigator.clipboard.writeText($('#huella').textContent.trim()); } catch (err) {
      const r = document.createRange(); r.selectNodeContents($('#huella')); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    }
    use.setAttribute('href', '#i-ok'); b.style.color = 'var(--azul)';
    setTimeout(() => { use.setAttribute('href', '#i-copiar'); b.style.color = ''; }, 1600);
  });

  $('#anio').textContent = new Date().getFullYear();

  /* ===================== Empieza ===================== */
  apertura(() => {
    document.body.classList.add('lista');
    requestAnimationFrame(() => { colocarPastilla(false); alDesplazar(); });
  });
})();
