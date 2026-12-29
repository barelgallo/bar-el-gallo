(() => {
  const panel = document.querySelector('#eventos');
  if (!panel || document.body.classList.contains('carta-page')) return;

  // ===== VUELOS · las fechas de retirada solo controlan la publicidad =====
  const vuelos = [
    { activo: true, id: 'EG2026', nombre: 'La última escala de 2026',
      fecha: '31 de diciembre · 16:00 – 20:00 h', detalle: 'Tardeo de Nochevieja',
      hasta: '2026-12-31T20:00:00+01:00' },
    { activo: true, id: 'EG2027', nombre: 'Noche Retro',
      fecha: '1 de enero · A partir de las 00:00 h', detalle: 'Años 80, 90 y 2000',
      hasta: '2027-01-01T06:00:00+01:00' }
  ];
  const ruta = 'assets/images/';
  const banner = document.querySelector('#eg-navidad');
  const titulo = banner?.querySelector('strong');
  const boton = banner?.querySelector('.eg-navidad-boton');
  const inicial = banner?.innerHTML;
  const etiqueta = banner?.getAttribute('aria-label');
  const dialogo = document.createElement('dialog');
  dialogo.className = 'eg-modal';
  dialogo.setAttribute('aria-label','Cartel del evento');
  dialogo.innerHTML = '<form method="dialog"><button>Cerrar ×</button></form><img alt="">';
  document.body.append(dialogo);
  dialogo.onclick = e => { if (e.target === dialogo) dialogo.close(); };

  // ===== VÍDEO CON AVISO DE EMBARQUE INTEGRADO =====
  let observador;
  function video() {
    const caja = panel.querySelector('.eg-pantalla');
    const v = caja.querySelector('video');
    const sonido = caja.querySelector('button');
    let visible = false, primerIntento = true, reanudar = false;
    v.playsInline = true;
    v.controls = true;
    v.preload = 'metadata';
    v.onerror = () => { observador?.disconnect(); caja.remove(); };
    v.src = ruta + 'EG2027.mp4';
    v.onvolumechange = () => sonido.hidden = !v.muted;
    sonido.onclick = () => {
      v.currentTime = 0;
      v.muted = false;
      v.play().catch(() => sonido.hidden = false);
    };
    v.onended = () => {
      v.muted = true;
      if (visible && !document.hidden) v.play().catch(()=>{});
    };
    const manual = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
    if (!('IntersectionObserver' in window)) return;
    observador = new IntersectionObserver(async ([e]) => {
      visible = e.intersectionRatio >= 0.35;
      if (!visible) {
        if (!v.paused) { reanudar = true; v.pause(); }
        return;
      }
      if (manual || (!primerIntento && !reanudar)) return;
      primerIntento = reanudar = false;
      try { await v.play(); }
      catch (error) {
        if (error.name !== 'NotAllowedError' || !visible) return;
        v.muted = true;
        sonido.hidden = false;
        v.play().catch(()=>{});
      }
    }, {threshold:[0,0.35]});
    observador.observe(v);
  }

  // ===== TARJETAS Y RETIRADA AUTOMÁTICA =====
  let anterior = null;
  function pintar() {
    const ahora = Date.now();
    const lista = vuelos.filter(e => e.activo && ahora >= Date.parse('2026-12-29T00:00:00+01:00') && ahora < Date.parse(e.hasta));
    const clave = lista.map(e=>e.id).join();
    if (anterior === clave) return;
    anterior = clave;
    observador?.disconnect();
    panel.querySelector('video')?.pause();
    dialogo.close();
    panel.replaceChildren();
    panel.hidden = !lista.length;
    if (!lista.length) {
      if (banner) {
        banner.innerHTML = inicial;
        banner.href = '#eg-fiestas';
        banner.setAttribute('aria-label',etiqueta);
        banner.classList.remove('eg-vuelo');
      }
      return;
    }
    if (banner && titulo && boton) {
      banner.classList.add('eg-vuelo');
      banner.href = '#eventos';
      banner.setAttribute('aria-label','Ver eventos de Nochevieja y Año Nuevo');
      titulo.textContent = '✈  Las uvas en casa. El despegue en El Gallo.';
      boton.textContent = lista.length === 2 ? 'Ver los dos vuelos ↓' : 'Ver Noche Retro ↓';
    }
    panel.innerHTML = `<h2>Próximas salidas</h2><p class="eg-cuenta" role="timer"></p>
      <div class="eg-pantalla"><video aria-label="Aviso de embarque del vuelo EG 2027"></video>
      <button type="button" hidden>Escuchar desde el inicio</button></div>
      <div class="eg-lista"></div>`;
    cuenta();
    if (lista.includes(vuelos[1])) video();
    else panel.querySelector('.eg-pantalla').remove();
    for (const e of lista) {
      const ficha = document.createElement('button');
      ficha.type = 'button';
      ficha.className = e.id;
      ficha.setAttribute('aria-haspopup','dialog');
      ficha.innerHTML = `<img alt="" src="${ruta}${e.id}.jpg"><span>
        <small>VUELO EG ${e.id.slice(2)} · PUERTA 22</small>
        <strong>${e.nombre}</strong>${e.detalle}<em>${e.fecha}</em><b>Ver cartel ↗</b></span>`;
      ficha.onclick = () => {
        const img = dialogo.querySelector('img');
        img.alt = [e.nombre,e.detalle,e.fecha,'Puerta 22'].join('. ');
        img.src = ficha.querySelector('img').src;
        dialogo.showModal();
      };
      panel.querySelector('.eg-lista').append(ficha);
    }
  }
  // ===== CUENTA ATRÁS · HORA PENINSULAR =====
  function cuenta() {
    const salida = panel.querySelector('.eg-cuenta');
    if (!salida) return;
    const falta = Math.ceil((Date.parse('2027-01-01T00:00:00+01:00')-Date.now())/1000);
    const dos = n => String(n).padStart(2,'0');
    salida.textContent = falta > 0
      ? 'Despegue en ' + Math.floor(falta/86400) + ' d · ' + dos(Math.floor(falta/3600)%24) + ':' + dos(Math.floor(falta/60)%60) + ':' + dos(falta%60)
      : '¡Feliz 2027! · Bienvenidos a bordo';
  }
  pintar();
  cuenta();
  setInterval(cuenta,1000);
  setInterval(pintar,15000);
  document.addEventListener('visibilitychange',pintar);
})();
