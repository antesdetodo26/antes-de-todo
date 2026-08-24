(function(){
"use strict";

/* ---------- Edita aquí tus titulares de última hora (solo se usan en index.html) ---------- */
var titularesCintillo = [
  "ÚLTIMA HORA | Bienvenidos a ANTES DE TODO, información con criterio",
  "Las noticias que marcan la jornada, primero en tu pantalla",
  "Bolivia y el mundo en un solo lugar"
];
var pistaCintillo = document.getElementById('textoCintillo');
if(pistaCintillo && titularesCintillo.length){
  pistaCintillo.innerHTML = titularesCintillo.map(function(t){return '<span>'+t+'</span>';}).join('');
}

/* ---------- Menú móvil ---------- */
var menuBtn = document.getElementById('menuBtn');
var nav = document.getElementById('menuPrincipal');
var fondoNav = document.getElementById('fondoNav');

if(menuBtn && nav && fondoNav){
  function cerrarMenu(){
    nav.classList.remove('activo');
    fondoNav.classList.remove('activo');
    menuBtn.setAttribute('aria-expanded','false');
  }
  function abrirMenu(){
    nav.classList.add('activo');
    fondoNav.classList.add('activo');
    menuBtn.setAttribute('aria-expanded','true');
  }
  menuBtn.addEventListener('click', function(){
    nav.classList.contains('activo') ? cerrarMenu() : abrirMenu();
  });
  fondoNav.addEventListener('click', cerrarMenu);
  nav.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', cerrarMenu); });
}

/* ---------- Modo claro / oscuro (persistente entre páginas) ---------- */
var darkBtn = document.getElementById('darkBtn');
var iconoModo = document.getElementById('iconoModo');
var iconoSol = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
var iconoLuna = '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>';

function aplicarModo(claro){
  document.body.classList.toggle('claro', claro);
  if(iconoModo) iconoModo.innerHTML = claro ? iconoSol : iconoLuna;
  if(darkBtn) darkBtn.setAttribute('aria-label', claro ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro');
}
try{
  var modoGuardado = localStorage.getItem('antesDeTodoModo');
  if(modoGuardado === 'claro') aplicarModo(true);
}catch(e){ /* almacenamiento no disponible */ }

if(darkBtn){
  darkBtn.addEventListener('click', function(){
    var claro = !document.body.classList.contains('claro');
    aplicarModo(claro);
    try{ localStorage.setItem('antesDeTodoModo', claro ? 'claro' : 'oscuro'); }catch(e){}
  });
}

/* ---------- Música de fondo (recuerda si estaba sonando al cambiar de página) ---------- */
var musicBtn = document.getElementById('musicBtn');
var audio = document.getElementById('musica');
var sonando = false;
var CLAVE_MUSICA = 'antesDeTodoMusicaSonando';
var CLAVE_TIEMPO = 'antesDeTodoMusicaTiempo';

function actualizarBotonMusica(activa){
  sonando = activa;
  if(!musicBtn) return;
  musicBtn.setAttribute('aria-label', activa ? 'Pausar música' : 'Reproducir música');
  musicBtn.style.color = activa ? 'var(--naranja-vivo)' : '';
}

if(musicBtn && audio){
  /* Si en la página anterior la música estaba sonando, retoma desde donde iba */
  try{
    if(localStorage.getItem(CLAVE_MUSICA) === '1'){
      var tiempoGuardado = parseFloat(localStorage.getItem(CLAVE_TIEMPO) || '0');
      audio.addEventListener('loadedmetadata', function(){
        if(tiempoGuardado > 0 && tiempoGuardado < audio.duration) audio.currentTime = tiempoGuardado;
      }, {once:true});
      audio.play().then(function(){ actualizarBotonMusica(true); }).catch(function(){
        /* el navegador bloqueó la reproducción automática hasta que la persona interactúe */
        actualizarBotonMusica(false);
      });
    }
  }catch(e){ /* almacenamiento no disponible */ }

  musicBtn.addEventListener('click', function(){
    if(!sonando){
      audio.play().then(function(){
        actualizarBotonMusica(true);
        try{ localStorage.setItem(CLAVE_MUSICA, '1'); }catch(e){}
      }).catch(function(){ /* el navegador bloqueó la reproducción automática */ });
    } else {
      audio.pause();
      actualizarBotonMusica(false);
      try{ localStorage.setItem(CLAVE_MUSICA, '0'); }catch(e){}
    }
  });

  /* Guarda la posición actual cada pocos segundos y justo antes de salir de la página */
  audio.addEventListener('timeupdate', function(){
    if(!sonando) return;
    try{ localStorage.setItem(CLAVE_TIEMPO, String(audio.currentTime)); }catch(e){}
  });
  window.addEventListener('pagehide', function(){
    try{
      localStorage.setItem(CLAVE_MUSICA, sonando ? '1' : '0');
      localStorage.setItem(CLAVE_TIEMPO, String(audio.currentTime));
    }catch(e){}
  });
}

/* ---------- Aviso de "agrega el enlace" en videos vacíos ---------- */
function revisarEmbed(iframeId, vacioId){
  var iframe = document.getElementById(iframeId);
  var vacio = document.getElementById(vacioId);
  if(!iframe || !vacio) return;
  if(iframe.getAttribute('src') && iframe.getAttribute('src').trim() !== ''){
    vacio.style.display = 'none';
  }
}
revisarEmbed('videoYoutube','videoYoutubeVacio');
revisarEmbed('envivoIframe','envivoVacio');

/* ---------- Formulario del foro ---------- */
var form = document.getElementById('formForo');
var mensaje = document.getElementById('mensaje-foro');
if(form && mensaje){
  form.addEventListener('submit', function(e){
    e.preventDefault();
    mensaje.textContent = '¡Gracias! Tu sugerencia fue registrada.';
    form.reset();
  });
}

/* ---------- Galería con visor a pantalla completa ---------- */
var figuras = Array.prototype.slice.call(document.querySelectorAll('#galeriaGrid img'));
var visor = document.getElementById('visor');
var visorImg = document.getElementById('visorImg');
var indiceActual = 0;

if(figuras.length && visor && visorImg){
  function abrirVisor(i){
    indiceActual = i;
    visorImg.src = figuras[i].src;
    visorImg.alt = figuras[i].alt;
    visor.classList.add('activo');
  }
  function cerrarVisor(){ visor.classList.remove('activo'); }
  function moverVisor(delta){
    indiceActual = (indiceActual + delta + figuras.length) % figuras.length;
    visorImg.src = figuras[indiceActual].src;
    visorImg.alt = figuras[indiceActual].alt;
  }
  figuras.forEach(function(img, i){
    img.parentElement.addEventListener('click', function(){ abrirVisor(i); });
  });
  var btnCerrar = document.getElementById('visorCerrar');
  var btnPrev = document.getElementById('visorPrev');
  var btnNext = document.getElementById('visorNext');
  if(btnCerrar) btnCerrar.addEventListener('click', cerrarVisor);
  if(btnPrev) btnPrev.addEventListener('click', function(){ moverVisor(-1); });
  if(btnNext) btnNext.addEventListener('click', function(){ moverVisor(1); });
  visor.addEventListener('click', function(e){ if(e.target === visor) cerrarVisor(); });
  document.addEventListener('keydown', function(e){
    if(!visor.classList.contains('activo')) return;
    if(e.key === 'Escape') cerrarVisor();
    if(e.key === 'ArrowLeft') moverVisor(-1);
    if(e.key === 'ArrowRight') moverVisor(1);
  });
}

/* ---------- Encabezado compacto al hacer scroll ---------- */
var cabecera = document.getElementById('cabecera');
var volverArriba = document.getElementById('volverArriba');
window.addEventListener('scroll', function(){
  var y = window.scrollY;
  if(cabecera) cabecera.classList.toggle('compacto', y > 60);
  if(volverArriba) volverArriba.classList.toggle('visible', y > 500);
}, {passive:true});
if(volverArriba){
  volverArriba.addEventListener('click', function(){
    window.scrollTo({top:0, behavior:'smooth'});
  });
}

/* ---------- Resalta el enlace activo del menú ---------- */
if(nav){
  var enlacesNav = Array.prototype.slice.call(nav.querySelectorAll('a'));

  /* En páginas de sección/categoría: marca el enlace cuyo href coincide con la página actual */
  var rutaActual = location.pathname.split('/').pop() || 'index.html';
  var coincideRuta = enlacesNav.some(function(a){
    var href = a.getAttribute('href') || '';
    return href.indexOf('#') === -1 && href.split('/').pop() === rutaActual && rutaActual !== 'index.html';
  });
  if(coincideRuta){
    enlacesNav.forEach(function(a){
      var href = a.getAttribute('href') || '';
      a.classList.toggle('enlace-activo', href.split('/').pop() === rutaActual);
    });
  } else {
    /* En index.html: resalta la sección visible mediante scroll-spy */
    var secciones = enlacesNav.map(function(a){
      var href = a.getAttribute('href') || '';
      if(href.indexOf('#') === -1) return null;
      var id = href.split('#')[1];
      return id ? document.getElementById(id) : null;
    }).filter(Boolean);

    if(secciones.length){
      var observadorNav = new IntersectionObserver(function(entradas){
        entradas.forEach(function(entrada){
          if(entrada.isIntersecting){
            var id = '#' + entrada.target.id;
            enlacesNav.forEach(function(a){
              var href = a.getAttribute('href') || '';
              a.classList.toggle('enlace-activo', href === id || href === ('index.html' + id));
            });
          }
        });
      }, {rootMargin:'-45% 0px -50% 0px', threshold:0});
      secciones.forEach(function(s){ observadorNav.observe(s); });
    }
  }
}

/* ---------- Animación de aparición al hacer scroll ---------- */
var elementosRevelar = document.querySelectorAll('.revelar');
if(elementosRevelar.length){
  var observadorRevelar = new IntersectionObserver(function(entradas){
    entradas.forEach(function(entrada){
      if(entrada.isIntersecting){
        entrada.target.classList.add('visible');
        observadorRevelar.unobserve(entrada.target);
      }
    });
  }, {threshold:0.12});
  elementosRevelar.forEach(function(el){ observadorRevelar.observe(el); });
}

})();
