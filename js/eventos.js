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
    const manual = matchMedia('(prefers-reduced-motion: reduce)').matches || !!navigator.connection?.saveData;
    let visible = !('IntersectionObserver' in window);
    let arrancado = false, reanudar = false, pausaPropia = false;
    v.defaultMuted = true;
    v.muted = true;
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    v.controls = true;
    v.autoplay = !manual;
    v.preload = manual ? 'metadata' : 'auto';
    sonido.hidden = false;
    function iniciar() {
      if (!visible || document.hidden || !v.isConnected || !v.paused ||
          (manual && !reanudar) || (arrancado && !reanudar)) return;
      v.play().catch(() => { sonido.hidden = false; });
    }
    function comprobar() {
      if (visible && !document.hidden) { iniciar(); return; }
      if (!v.paused && !v.ended) {
        reanudar = pausaPropia = true;
        v.pause();
      }
    }
    const verPagina = () => comprobar();
    document.addEventListener('visibilitychange', verPagina);
    const vista = visible ? null : new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      comprobar();
    }, {threshold:0});
    observador = { disconnect() {
      vista?.disconnect();
      document.removeEventListener('visibilitychange', verPagina);
    }};
    v.onplaying = () => {
      arrancado = true;
      reanudar = false;
      sonido.hidden = !v.muted;
      if (document.hidden || (vista && !visible)) comprobar();
    };
    v.onpause = () => {
      if (!pausaPropia && !v.ended && visible && !document.hidden) reanudar = false;
      pausaPropia = false;
    };
    v.onvolumechange = () => sonido.hidden = !v.muted && !v.paused;
    sonido.onclick = () => {
      v.currentTime = 0;
      v.muted = false;
      v.play().then(() => sonido.hidden = true).catch(() => {
        v.muted = true;
        sonido.hidden = false;
      });
    };
    v.onended = () => {
      v.muted = true;
      sonido.hidden = false;
      if (!manual) { reanudar = true; iniciar(); }
    };
    v.onerror = () => { vista?.disconnect(); caja.remove(); };
    v.addEventListener('canplay', iniciar, {once:true});
    v.src = ruta + 'EG2027.mp4';
    if (vista) vista.observe(v);
    else iniciar();
  }

  // ===== TARJETAS Y RETIRADA AUTOMÁTICA =====
  let anterior = null;
  let parar = () => {};
  function servicio(){
    const caja=document.createElement('section');
    caja.className='eg-noche';
    caja.setAttribute('aria-label','Oferta de Año Nuevo');
    caja.innerHTML=`<style>
    #eventos .eg-noche{position:relative;isolation:isolate;overflow:hidden;box-sizing:border-box;max-width:934px;margin:18px auto 0;border:1px solid #deb572;border-radius:16px;background:radial-gradient(ellipse at bottom,#25245c,transparent 65%),linear-gradient(#050c21,#0c1834);padding:24px 12px;color:#fff9ee;font:500 17px/1.45 system-ui;text-align:center}
    .eg-noche canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}
    .eg-noche div.eg-fecha{position:static;background:none;color:#bce6ff;font:700 13px system-ui;letter-spacing:.13em;display:block;padding:0;border:none}
    #eventos .eg-noche h3{margin:14px 0 0;color:#ffdb91;font:bold clamp(25px,4vw,40px)/1.1 Georgia;text-transform:none;letter-spacing:0}
    .eg-noche .eg-precio{font:900 clamp(70px,10vw,106px)/1.15 system-ui;letter-spacing:-.05em;color:#ffdc8a;display:block;margin-bottom:6px}
    .eg-noche .eg-marcas{display:inline-block;background:#081229e6;border-radius:12px;padding:8px 14px;max-width:100%;box-sizing:border-box}
    .eg-noche .eg-marcas b{display:block;color:#ffdc96;font:700 15px system-ui;letter-spacing:.12em;margin-bottom:4px}
    .eg-noche .eg-regalo{margin:16px auto 0;padding-top:14px;border-top:1px solid #dcb57988;max-width:560px;text-shadow:0 2px 6px #000}
    .eg-regalo strong{display:block;font:bold 24px/1.25 Georgia;color:#ffdc96;margin-bottom:5px}
    .eg-regalo small{display:block;color:#d4e5ff;font:14px/1.4 system-ui;margin-top:8px}
    @supports (-webkit-background-clip:text){.eg-noche .eg-precio{background:linear-gradient(110deg,#ffb847 25%,#ffdc86 43%,#fffde3 50%,#ffdc86 57%,#ffb847 75%) 100% 0/250% 100%;-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 1px 12px #ffae3340)}}
    @media(prefers-reduced-motion:no-preference){.eg-noche .eg-precio{animation:egBrillo 3.8s ease-in-out infinite}}
    @keyframes egBrillo{0%,20%{background-position:100% 0}70%,100%{background-position:0 0}}
    @media(max-width:600px){#eventos .eg-noche{font-size:15px;padding:22px 10px}.eg-noche div.eg-fecha{font-size:11px;letter-spacing:.06em}.eg-noche .eg-marcas{padding:7px}.eg-regalo strong{font-size:20px}}
    </style>
    <canvas aria-hidden="true"></canvas>
    <div class="eg-fecha">✈ EG 2027 &nbsp;·&nbsp; 1 ENE &nbsp;·&nbsp; NOCHE RETRO</div>
    <h3>Oferta de Año Nuevo</h3>
    <span class="eg-precio">2,00 €</span>
    <div class="eg-marcas"><b>TERCIOS SELECCIONADOS</b>Amstel 5.0 · Cruzcampo Especial · 18/70 Rubia</div>
    <div class="eg-regalo"><strong>Cortesía de la tripulación</strong>Pregunta en la barra por tu bebida de bienvenida.
    <small>Una por persona · Hasta agotar existencias<br>Solo mayores de 18 años · IVA incluido</small></div>`;
    panel.append(caja);
    const lienzo=caja.querySelector('canvas'), ctx=lienzo.getContext('2d');
    if(!ctx)return;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0,ultimo=-100,visible=true;
    const colores=['#ffbb43','#ff499e','#41bfff','#ffcd72','#bc78ff'];
    function dibuja(ms){
      if(!caja.isConnected)return;
      if(!reduce.matches && visible)frame=requestAnimationFrame(dibuja);
      if(ms-ultimo<32)return;
      ultimo=ms;
      const w=caja.clientWidth,h=caja.clientHeight,r=Math.min(devicePixelRatio||1,2);
      if(lienzo.width!==Math.round(w*r)||lienzo.height!==Math.round(h*r)){
        lienzo.width=Math.round(w*r);lienzo.height=Math.round(h*r);
      }
      ctx.setTransform(r,0,0,r,0,0);ctx.clearRect(0,0,w,h);
      ctx.globalCompositeOperation='lighter';
      const t=ms/1000;
      for(let j=0;j<90;j++){
        ctx.fillStyle='#ffde9a';ctx.globalAlpha=.38+.25*Math.sin(t*3+j);
        ctx.fillRect((j*137.55)%w,(j*83.37)%h,1.5,1.5);
      }
      const radio=Math.min(w*.206,140);
      for(let j=0;j<6;j++){
        const edad=(t+[.66,.35,3.8,2.95,2.1,1.4][j])%4.8;
        if(edad>1.92)continue;
        const x=w*(j%2?.87:.13),y=h*[.31,.29,.69,.66,.23,.36][j],color=colores[j%5];
        let u=edad-.25;
        ctx.strokeStyle=color;ctx.lineCap='round';
        if(u<0){
          ctx.globalAlpha=.85;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y-u*600);ctx.lineTo(x,y-u*600+22);ctx.stroke();continue;
        }
        let glow=ctx.createRadialGradient(x,y,0,x,y,radio);
        glow.addColorStop(0,color+'99');glow.addColorStop(1,color+'00');
        ctx.fillStyle=glow;ctx.globalAlpha=.7*Math.exp(-3*u);ctx.fillRect(x-radio,y-radio,2*radio,2*radio);
        for(let i=0;i<78;i++){
          let a=i*2.399+j,d=radio*(.5+.49*Math.sin(13*i+j)**2),dx=d*Math.cos(a),dy=d*Math.sin(a);
          let l=1-Math.exp(-2.8*u),p=1-Math.exp(-2.8*Math.max(0,u-.115));
          ctx.globalAlpha=Math.max(0,1-u/1.67)*(.75+.25*Math.cos(i+u*18));
          ctx.lineWidth=i%3?1.4:2.2;
          ctx.beginPath();ctx.moveTo(x+p*dx,y+p*dy+22*Math.max(0,u-.115)**2);ctx.lineTo(x+l*dx,y+l*dy+22*u*u);ctx.stroke();
          ctx.fillStyle='#fff4c9';ctx.fillRect(x+l*dx-1,y+l*dy+22*u*u-1,2,2);
        }
      }
    }
    function inicio(){cancelAnimationFrame(frame);ultimo=-100;if(visible)dibuja(reduce.matches?0:performance.now());}
    const obs='IntersectionObserver' in window?new IntersectionObserver(([e])=>{visible=e.isIntersecting;inicio();}):null;
    obs?.observe(caja);reduce.addEventListener?.('change',inicio);inicio();
    parar=()=>{cancelAnimationFrame(frame);obs?.disconnect();reduce.removeEventListener?.('change',inicio);};
  }
  function pintar() {
    const ahora = Date.now();
    const lista = vuelos.filter(e => e.activo && ahora >= Date.parse('2026-12-29T00:00:00+01:00') && ahora < Date.parse(e.hasta));
    const clave = lista.map(e=>e.id).join();
    if (anterior === clave) return;
    anterior = clave;
    parar();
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
      <style>
  .eg-pantalla .eg-embarque {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    background: linear-gradient(110deg, #dca642, #ffe5a0, #efb94e);
    color: #07182c;
    border: 1px solid #ffdc91;
    border-radius: 35px;
    padding: 14px 22px;
    margin: 18px auto 8px;
    font: 800 clamp(12px, 3.2vw, 16px)/1.3 system-ui;
    letter-spacing: 0.6px;
    cursor: pointer;
    animation: egPulso 2s ease-in-out infinite;
  }

  .eg-pantalla .eg-embarque[hidden] {
    display: none;
  }

  @keyframes egPulso {
    0%, 100% {
      box-shadow: 0 0 8px #ffcc7544;
    }
    50% {
      box-shadow: 0 0 25px #ffcc75aa;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .eg-pantalla .eg-embarque {
      animation: none;
    }
  }
</style>

<button type="button" class="eg-embarque" hidden>
  <svg width="23" height="23" viewBox="0 0 24 24"
       fill="none" stroke="currentColor"
       stroke-width="2" stroke-linecap="round"
       stroke-linejoin="round" aria-hidden="true">
    <path d="M11 5L6 9H2V15H6L11 19Z"/>
    <path d="M15.5 8.5a5 5 0 0 1 0 7"/>
    <path d="M19 5a10 10 0 0 1 0 14"/>
  </svg>
  ESCUCHAR AVISO DE EMBARQUE
</button></div>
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
    if(lista.includes(vuelos[1])) servicio();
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
