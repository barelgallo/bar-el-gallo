(() => {
  const panel = document.querySelector('#eventos');
  if (!panel) return;
  // Fechas de diciembre en Candeleda. "hasta" solo controla la publicidad.
  const eventos = [
    {
      activo: true, nombre: 'Tardeo de Nochebuena',
      horario: '24 de diciembre · 16:00 – 20:00 h',
      detalle: 'Cervezas, vinos y copas · Pinchos y tapas especiales',
      desde: '2026-12-18T00:00:00+01:00', hasta: '2026-12-24T20:00:00+01:00',
      cartel: 'Tardeo_Nochebuena_QR.jpg'
    },
    {
      activo: true, nombre: 'El Gallo After Dark',
      horario: 'Noche del 24 al 25 · A partir de las 00:00 h',
      detalle: 'Christmas Edition · Deep House y Melodic Trance',
      desde: '2026-12-18T00:00:00+01:00', hasta: '2026-12-25T00:00:00+01:00',
      cartel: 'After_Dark_Navidad_QR.jpg', video: 'El_Gallo_After_Dark_Web.mp4'
    }
  ];
  const ruta = 'assets/images/';
  const carta = document.body.classList.contains('carta-page');
  const movimiento = matchMedia('(prefers-reduced-motion: reduce)');
  const aviso = document.querySelector('#horario-especial');
  const modal = document.createElement('dialog');
  modal.className = 'eg-modal';
  modal.setAttribute('aria-label','Cartel del evento');
  modal.innerHTML = '<form method="dialog"><button>Cerrar ×</button></form><img alt="">';
  document.body.append(modal);
  modal.onclick = e => { if(e.target === modal) modal.close(); };
  let anterior = '', reloj;
  function pintar() {
    const ahora = Date.now();
    const lista = eventos.filter(e => e.activo && ahora >= Date.parse(e.desde) && ahora < Date.parse(e.hasta));
    const clave = JSON.stringify(lista);
    if (clave === anterior) return;
    anterior = clave;
    clearInterval(reloj);
    if (aviso) aviso.hidden = !lista.includes(eventos[0]);
    panel.hidden = !lista.length;
    panel.replaceChildren();
    if (!lista.length) return;
    panel.innerHTML = '<h2>Próximos eventos</h2><div class="eg-lista"></div>';
    const grupo = panel.querySelector('.eg-lista');
    const fichas = lista.map(e => {
      const ficha = document.createElement('button');
      ficha.type = 'button';
      ficha.setAttribute('aria-haspopup','dialog');
      ficha.innerHTML = '<img alt="" loading="lazy"><span><strong></strong><span></span><small></small><b>Ver cartel ↗</b></span>';
      const foto = ficha.querySelector('img');
      foto.src = ruta + e.cartel;
      ficha.querySelector('strong').textContent = e.nombre;
      ficha.querySelector('span span').textContent = e.horario;
      ficha.querySelector('small').textContent = e.detalle;
      ficha.onclick = () => {
        const img = modal.querySelector('img');
        img.alt = [e.nombre,e.horario,e.detalle,'Calle Ejército Español, 22, Candeleda'].join('. ');
        img.src = foto.src;
        modal.showModal();
      };
      grupo.append(ficha);
      return ficha;
    });
    let turno = 0, pausa = movimiento.matches;
    if (carta && fichas.length > 1) {
      fichas.slice(1).forEach(f => f.hidden = true);
      const controles = document.createElement('div');
      controles.className = 'eg-controles';
      controles.innerHTML = '<button type="button">Otro evento →</button><button type="button"></button>';
      panel.append(controles);
      const [otro, detener] = controles.children;
      const cambiar = () => {
        fichas[turno].hidden = true;
        turno = (turno + 1) % fichas.length;
        fichas[turno].hidden = false;
      };
      otro.onclick = cambiar;
      const texto = () => detener.textContent = pausa ? 'Reanudar' : 'Pausar';
      texto();
      detener.onclick = () => { pausa = !pausa; texto(); };
      reloj = setInterval(() => {
        if (!pausa && !modal.open && !document.hidden && !panel.matches(':focus-within,:hover')) cambiar();
      },8000);
    }
       // ===== INICIO · VIDEO AFTER DARK =====

    const clip = lista.find(e => e.video);

    if (!carta && clip && !movimiento.matches && !navigator.connection?.saveData) {

      const v = document.createElement('video');

      v.autoplay = true;
      v.loop = true;
      v.muted = true;
      v.defaultMuted = true;
      v.playsInline = true;
      v.controls = true;
      v.preload = 'auto';

      v.setAttribute('autoplay', '');
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      v.setAttribute('webkit-playsinline', '');
      v.setAttribute('loop', '');

      v.setAttribute('aria-label', clip.nombre);

      v.src = ruta + clip.video;

      panel.querySelector('h2').after(v);

      v.onerror = () => v.remove();

      const iniciarVideo = () => {
        v.play().catch(() => {
          v.controls = true;
        });
      };

      v.addEventListener('canplay', iniciarVideo, {
        once: true
      });

      const mirar = new IntersectionObserver(([entry], obs) => {
        if (entry.isIntersecting) {
          iniciarVideo();
          obs.disconnect();
        }
      });

      mirar.observe(v);

    }

    // ===== FIN · VIDEO AFTER DARK =====
  }
  pintar();
  setInterval(pintar,15000);
  document.addEventListener('visibilitychange',pintar);
})();
