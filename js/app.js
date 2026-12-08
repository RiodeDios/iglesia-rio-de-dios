'use strict';

// SIDEBAR: el diálogo nativo gestiona Escape y el foco del teclado.
const botonMenu = document.querySelector('.menu-boton');
const navegacion = document.getElementById('navegacion');
const sidebar = document.getElementById('sidebar');
const cerrarSidebar = document.querySelector('.cerrar-sidebar');
const enlacesSidebar = document.querySelector('.sidebar-nav');
let seccionPendiente = null;
navegacion.classList.add('mejorado');
botonMenu.hidden = false;

// Reservar el alto real del encabezado para que no tape los títulos al navegar.
function actualizarEspacioCabecera() {
  const alto = document.querySelector('.cabecera').getBoundingClientRect().height;
  document.documentElement.style.setProperty('--alto-cabecera', alto + 'px');
}
actualizarEspacioCabecera();
window.addEventListener('resize', actualizarEspacioCabecera);
window.addEventListener('load', actualizarEspacioCabecera);

function cerrarMenu() {
  sidebar.close();
}

botonMenu.addEventListener('click', function () {
  seccionPendiente = null;
  sidebar.showModal();
  document.body.classList.toggle('sidebar-abierto', true);
  botonMenu.setAttribute('aria-expanded', 'true');
});
cerrarSidebar.addEventListener('click', cerrarMenu);
enlacesSidebar.addEventListener('click', (evento) => {
  const enlace = evento.target.closest('a');
  if (!enlace) return;
  const destino = document.getElementById(enlace.getAttribute('href').slice(1));
  if (!destino) return;

  // Primero cerrar y desbloquear el fondo; después realizar un solo desplazamiento.
  evento.preventDefault();
  seccionPendiente = destino;
  enlacesSidebar.querySelectorAll('a').forEach(function (opcion) {
    opcion.removeAttribute('aria-current');
  });
  enlace.setAttribute('aria-current', 'location');
  cerrarMenu();
});
sidebar.addEventListener('click', function (evento) {
  const limites = sidebar.getBoundingClientRect();
  const fuera = evento.clientX < limites.left || evento.clientX > limites.right || evento.clientY < limites.top || evento.clientY > limites.bottom;
  if (evento.target === sidebar && fuera) cerrarMenu();
});
sidebar.addEventListener('close', function () {
  document.body.classList.remove('sidebar-abierto');
  botonMenu.setAttribute('aria-expanded', 'false');
  if (seccionPendiente) {
    const destino = seccionPendiente;
    seccionPendiente = null;
    requestAnimationFrame(function () {
      actualizarEspacioCabecera();
      destino.setAttribute('tabindex', '-1');
      destino.focus({ preventScroll: true });
      history.pushState(null, '', '#' + destino.id);
      const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      destino.scrollIntoView({ behavior: reducirMovimiento ? 'instant' : 'smooth', block: 'start' });
    });
  } else {
    botonMenu.focus({ preventScroll: true });
  }
});

// GALERÍA: cada enlace sigue abriendo la imagen si no hay JavaScript.
const modal = document.getElementById('modal-galeria');
const imagenAmpliada = document.getElementById('foto-ampliada');
const descripcionFoto = document.getElementById('descripcion-foto');
const fotos = document.querySelectorAll('[data-galeria]');
let fotoOrigen;

fotos.forEach(function (foto) {
  foto.addEventListener('click', function (evento) {
    evento.preventDefault();
    fotoOrigen = foto;
    const imagen = foto.querySelector('img');
    imagenAmpliada.src = foto.getAttribute('href');
    imagenAmpliada.alt = imagen.alt;
    descripcionFoto.textContent = imagen.alt;
    modal.showModal();
    document.body.classList.add('modal-abierto');
  });
});
document.getElementById('ayuda-galeria').hidden = false;
document.getElementById('ayuda-escuela').hidden = false;

// Cada galería muestra seis fotos al inicio y permite descubrir otras seis.
// Sin JavaScript, todas las fotografías permanecen disponibles como enlaces.
function configurarGaleria(galeria) {
  const esCartel = galeria.id === 'galeria-fe';
  const tarjetas = galeria.querySelectorAll(esCartel ? '.tarjeta-fe' : '[data-galeria]');
  const boton = document.getElementById('mostrar-' + galeria.id);
  const estado = document.getElementById(galeria.id + '-estado');
  let visibles = 6;

  function actualizarFotos() {
    tarjetas.forEach(function (tarjeta, indice) {
      tarjeta.hidden = indice >= visibles;
    });
    const mostradas = Math.min(visibles, tarjetas.length);
    estado.textContent = mostradas + ' de ' + tarjetas.length + (esCartel ? ' temas' : ' fotografías');
    boton.hidden = visibles >= tarjetas.length;
  }

  boton.addEventListener('click', function () {
    const primeraNueva = tarjetas[visibles];
    visibles = visibles + 6;
    actualizarFotos();
    if (primeraNueva) {
      const destino = esCartel ? primeraNueva.querySelector('[data-galeria]') : primeraNueva;
      destino.focus({ preventScroll: true });
    }
  });
  actualizarFotos();
}
document.querySelectorAll('[data-galeria-ampliable]').forEach(configurarGaleria);
document.querySelector('.cerrar-modal').addEventListener('click', () => modal.close());
modal.addEventListener('click', function (evento) {
  const limites = modal.getBoundingClientRect();
  const fuera = evento.clientX < limites.left || evento.clientX > limites.right || evento.clientY < limites.top || evento.clientY > limites.bottom;
  if (evento.target === modal && fuera) modal.close();
});
modal.addEventListener('close', function () {
  document.body.classList.remove('modal-abierto');
  imagenAmpliada.removeAttribute('src');
  if (fotoOrigen) fotoOrigen.focus({ preventScroll: true });
});

// VERSÍCULOS: arreglo y función sencilla, con cambio voluntario por botón.
const versiculos = [
  { texto: '“Después me mostró un río limpio de agua de vida, resplandeciente como cristal, que salía del trono de Dios y del Cordero”.', referencia: 'Apocalipsis 22:1' },
  { texto: '“Jehová es mi pastor; nada me faltará”.', referencia: 'Salmos 23:1' },
  { texto: '“Jesús le dijo: Yo soy el camino, y la verdad, y la vida; nadie viene al Padre, sino por mí”.', referencia: 'Juan 14:6' }
];
let indiceVersiculo = 0;
const cambiarVersiculo = document.getElementById('cambiar-versiculo');
cambiarVersiculo.hidden = false;
function mostrarOtroVersiculo() {
  indiceVersiculo = indiceVersiculo + 1;
  if (indiceVersiculo >= versiculos.length) indiceVersiculo = 0;
  document.getElementById('texto-versiculo').textContent = versiculos[indiceVersiculo].texto;
  document.getElementById('referencia-versiculo').textContent = versiculos[indiceVersiculo].referencia;
}
cambiarVersiculo.addEventListener('click', mostrarOtroVersiculo);

// ORACIÓN: validar como en el ejercicio de formularios, sin almacenar datos.
const formulario = document.getElementById('formulario-oracion');
const nombre = document.getElementById('nombre');
const peticion = document.getElementById('peticion');
const errorNombre = document.getElementById('error-nombre');
const errorPeticion = document.getElementById('error-peticion');
const resultado = document.getElementById('resultado');
const vistaMensaje = document.getElementById('vista-mensaje');
const continuarWhatsApp = document.getElementById('continuar-whatsapp');
formulario.noValidate = true;
document.getElementById('preparar').disabled = false;

function limpiarPreparacion() {
  resultado.hidden = true;
  continuarWhatsApp.removeAttribute('href');
  vistaMensaje.textContent = '';
  errorNombre.textContent = '';
  errorPeticion.textContent = '';
  nombre.removeAttribute('aria-invalid');
  peticion.removeAttribute('aria-invalid');
}

formulario.addEventListener('submit', function (evento) {
  evento.preventDefault();
  limpiarPreparacion();
  const nombreTexto = nombre.value.trim();
  const peticionTexto = peticion.value.trim();

  if (nombreTexto.length > 80) {
    errorNombre.textContent = 'El nombre debe tener como máximo 80 caracteres.';
    nombre.setAttribute('aria-invalid', 'true');
    nombre.focus();
    return;
  }
  if (peticionTexto.length < 10 || peticionTexto.length > 1500) {
    errorPeticion.textContent = 'Escribe una petición de entre 10 y 1500 caracteres, sin contar espacios al inicio o al final.';
    peticion.setAttribute('aria-invalid', 'true');
    peticion.focus();
    return;
  }

  let mensaje = 'Hola, Iglesia Río de Dios.';
  if (nombreTexto !== '') mensaje = mensaje + ' Mi nombre es ' + nombreTexto + '.';
  mensaje = mensaje + '\nQuisiera compartir esta petición de oración:\n' + peticionTexto;

  // textContent muestra lo escrito como texto, sin interpretarlo como HTML.
  vistaMensaje.textContent = mensaje;
  continuarWhatsApp.href = 'https://wa.me/50499360390?text=' + encodeURIComponent(mensaje);
  resultado.hidden = false;
  continuarWhatsApp.focus();
});

formulario.addEventListener('input', limpiarPreparacion);
formulario.addEventListener('reset', limpiarPreparacion);

// BIBLIA: consultas de lectura a Bolls. El formulario de oración es independiente.
const versionesBiblia = {
  es: [
    { codigo: 'RV1960', nombre: 'Reina-Valera 1960' },
    { codigo: 'NTV', nombre: 'Nueva Traducción Viviente' },
    { codigo: 'LBLA', nombre: 'La Biblia de las Américas' }
  ],
  en: [
    { codigo: 'WEB', nombre: 'World English Bible' },
    { codigo: 'KJV', nombre: 'King James Version' },
    { codigo: 'NLT', nombre: 'New Living Translation' }
  ]
};
const formularioBiblia = document.getElementById('formulario-biblia');
const idiomaBiblia = document.getElementById('idioma-biblia');
const versionBiblia = document.getElementById('version-biblia');
const libroBiblia = document.getElementById('libro-biblia');
const capituloBiblia = document.getElementById('capitulo-biblia');
const cargarLibrosBiblia = document.getElementById('cargar-libros-biblia');
const consultarBiblia = document.getElementById('consultar-biblia');
const compararBiblia = document.getElementById('comparar-biblia');
const versionComparacion = document.getElementById('version-comparacion');
const estadoBiblia = document.getElementById('estado-biblia');
const lecturaBiblia = document.getElementById('lectura-biblia');
const lecturaComparacion = document.getElementById('lectura-comparacion');
// La lista de libros se conserva solo en memoria para no pedirla repetidamente.
const listasLibrosBiblia = {};
let librosActualesBiblia = [];
let bibliaOcupada = false;

function agregarOpcionBiblia(selector, valor, texto) {
  const opcion = document.createElement('option');
  opcion.value = String(valor);
  opcion.textContent = texto;
  selector.appendChild(opcion);
}

function actualizarControlesBiblia(ocupada) {
  bibliaOcupada = ocupada;
  document.getElementById('panel-biblia').setAttribute('aria-busy', String(ocupada));
  idiomaBiblia.disabled = ocupada;
  versionBiblia.disabled = ocupada;
  cargarLibrosBiblia.disabled = ocupada;
  compararBiblia.disabled = ocupada;
  versionComparacion.disabled = ocupada || !compararBiblia.checked;
  libroBiblia.disabled = ocupada || librosActualesBiblia.length === 0;
  capituloBiblia.disabled = ocupada || librosActualesBiblia.length === 0;
  consultarBiblia.disabled = ocupada || librosActualesBiblia.length === 0;
}

function limpiarLecturaBiblia() {
  lecturaBiblia.hidden = true;
  lecturaComparacion.hidden = true;
  lecturaBiblia.classList.remove('comparando');
  document.getElementById('versiculos-biblia').replaceChildren();
  document.getElementById('versiculos-comparacion').replaceChildren();
  document.getElementById('error-comparacion').textContent = '';
}

function reiniciarLibrosBiblia() {
  librosActualesBiblia = [];
  libroBiblia.replaceChildren();
  capituloBiblia.replaceChildren();
  agregarOpcionBiblia(libroBiblia, '', 'Primero carga los libros');
  agregarOpcionBiblia(capituloBiblia, '', 'Selecciona un libro');
  limpiarLecturaBiblia();
  estadoBiblia.textContent = 'Pulsa «Cargar libros» para consultar esta versión.';
  actualizarControlesBiblia(false);
}

function cambiarIdiomaBiblia() {
  versionBiblia.replaceChildren();
  versionComparacion.replaceChildren();
  const otroIdioma = idiomaBiblia.value === 'es' ? 'en' : 'es';
  versionesBiblia[idiomaBiblia.value].forEach(function (version) {
    agregarOpcionBiblia(versionBiblia, version.codigo, version.nombre);
  });
  versionesBiblia[otroIdioma].forEach(function (version) {
    agregarOpcionBiblia(versionComparacion, version.codigo, version.nombre);
  });
  document.getElementById('etiqueta-comparar').textContent = otroIdioma === 'en' ? 'Comparar también en inglés' : 'Comparar también en español';
  reiniciarLibrosBiblia();
}

// async/await espera la respuesta. finally siempre libera el temporizador.
async function pedirBolls(ruta) {
  const controlador = new AbortController();
  const tiempoLimite = setTimeout(() => controlador.abort(), 15000);
  try {
    const respuesta = await fetch('https://bolls.life/' + ruta, {
      method: 'GET', credentials: 'omit', referrerPolicy: 'no-referrer', signal: controlador.signal
    });
    if (!respuesta.ok) throw new Error('La API respondió con un error.');
    return await respuesta.json();
  } finally {
    clearTimeout(tiempoLimite);
  }
}

async function obtenerLibrosBiblia(version) {
  if (listasLibrosBiblia[version]) return listasLibrosBiblia[version];
  const libros = await pedirBolls('get-books/' + version + '/');
  if (!Array.isArray(libros) || libros.length === 0) throw new Error('No hay libros disponibles.');
  const validos = libros.every(function (libro) {
    return Number.isInteger(libro.bookid) && libro.bookid > 0 && typeof libro.name === 'string' && Number.isInteger(libro.chapters) && libro.chapters > 0;
  });
  if (!validos) throw new Error('La lista de libros no es válida.');
  listasLibrosBiblia[version] = libros;
  return libros;
}

function llenarCapitulosBiblia() {
  capituloBiblia.replaceChildren();
  const libro = librosActualesBiblia.find(item => item.bookid === Number(libroBiblia.value));
  if (!libro) return;
  for (let capitulo = 1; capitulo <= libro.chapters; capitulo++) {
    agregarOpcionBiblia(capituloBiblia, capitulo, String(capitulo));
  }
}

async function cargarLibrosParaLeer() {
  if (bibliaOcupada) return;
  limpiarLecturaBiblia();
  actualizarControlesBiblia(true);
  estadoBiblia.textContent = 'Cargando libros…';
  try {
    librosActualesBiblia = await obtenerLibrosBiblia(versionBiblia.value);
    libroBiblia.replaceChildren();
    librosActualesBiblia.forEach(function (libro) {
      agregarOpcionBiblia(libroBiblia, libro.bookid, libro.name);
    });
    // Juan 3 es una selección inicial que el visitante puede cambiar.
    if (librosActualesBiblia.some(libro => libro.bookid === 43)) libroBiblia.value = '43';
    llenarCapitulosBiblia();
    if (capituloBiblia.options.length >= 3) capituloBiblia.value = '3';
    estadoBiblia.textContent = 'Libros cargados. Elige el pasaje y pulsa «Consultar capítulo».';
  } catch (error) {
    librosActualesBiblia = [];
    estadoBiblia.textContent = 'No se pudieron cargar los libros. Comprueba tu conexión y vuelve a pulsar «Cargar libros».';
  } finally {
    actualizarControlesBiblia(false);
  }
}

function nombreVersionBiblia(codigo) {
  const versiones = versionesBiblia.es.concat(versionesBiblia.en);
  return versiones.find(version => version.codigo === codigo).nombre;
}

// Convertir el formato recibido a texto plano sin insertar HTML de la API.
function limpiarTextoBiblico(texto) {
  const sinNotas = texto.replace(/<S\b[^>]*>[\s\S]*?<\/S>/gi, '').replace(/<sup\b[^>]*>[\s\S]*?<\/sup>/gi, '');
  const documentoTexto = new DOMParser().parseFromString(sinNotas, 'text/html');
  documentoTexto.querySelectorAll('script, style, iframe, object, embed, svg, math').forEach(elemento => elemento.remove());
  return documentoTexto.body.textContent.replace(/\s+/g, ' ').trim();
}

async function obtenerCapituloBiblia(version, libro, capitulo) {
  const versiculos = await pedirBolls('get-text/' + version + '/' + libro + '/' + capitulo + '/');
  if (!Array.isArray(versiculos) || versiculos.length === 0) throw new Error('El pasaje no está disponible.');
  const validos = versiculos.every(versiculo => Number.isInteger(versiculo.verse) && versiculo.verse > 0 && typeof versiculo.text === 'string' && limpiarTextoBiblico(versiculo.text) !== '');
  if (!validos) throw new Error('El pasaje recibido no es válido.');
  return versiculos;
}

function mostrarCapituloBiblia(versiculos, contenedor) {
  contenedor.replaceChildren();
  versiculos.forEach(function (versiculo) {
    const parrafo = document.createElement('p');
    const numero = document.createElement('span');
    numero.classList.add('numero-versiculo');
    numero.textContent = String(versiculo.verse);
    const texto = document.createElement('span');
    texto.textContent = limpiarTextoBiblico(versiculo.text);
    parrafo.appendChild(numero);
    parrafo.appendChild(texto);
    contenedor.appendChild(parrafo);
  });
}

async function consultarCapituloBiblia(evento) {
  evento.preventDefault();
  if (bibliaOcupada) return;
  const libro = librosActualesBiblia.find(item => item.bookid === Number(libroBiblia.value));
  const capitulo = Number(capituloBiblia.value);
  if (!libro || !Number.isInteger(capitulo) || capitulo < 1 || capitulo > libro.chapters) {
    estadoBiblia.textContent = 'Carga los libros y elige un capítulo válido.';
    return;
  }
  limpiarLecturaBiblia();
  actualizarControlesBiblia(true);
  estadoBiblia.textContent = 'Consultando el pasaje…';
  try {
    const versiculos = await obtenerCapituloBiblia(versionBiblia.value, libro.bookid, capitulo);
    const referencia = libro.name + ' ' + capitulo;
    document.getElementById('referencia-biblia').textContent = referencia;
    document.getElementById('nombre-version-biblia').textContent = nombreVersionBiblia(versionBiblia.value);
    document.getElementById('lectura-principal').setAttribute('lang', idiomaBiblia.value);
    mostrarCapituloBiblia(versiculos, document.getElementById('versiculos-biblia'));
    lecturaBiblia.hidden = false;
    let comparacionCorrecta = true;
    if (compararBiblia.checked) {
      lecturaComparacion.hidden = false;
      lecturaBiblia.classList.add('comparando');
      lecturaComparacion.setAttribute('lang', idiomaBiblia.value === 'es' ? 'en' : 'es');
      document.getElementById('referencia-comparacion').textContent = 'Comparación';
      document.getElementById('nombre-version-comparacion').textContent = nombreVersionBiblia(versionComparacion.value);
      try {
        const otrosLibros = await obtenerLibrosBiblia(versionComparacion.value);
        const otroLibro = otrosLibros.find(item => item.bookid === libro.bookid);
        if (!otroLibro || capitulo > otroLibro.chapters) throw new Error('El pasaje no está disponible en la segunda versión.');
        const otrosVersiculos = await obtenerCapituloBiblia(versionComparacion.value, otroLibro.bookid, capitulo);
        document.getElementById('referencia-comparacion').textContent = otroLibro.name + ' ' + capitulo;
        mostrarCapituloBiblia(otrosVersiculos, document.getElementById('versiculos-comparacion'));
      } catch (error) {
        comparacionCorrecta = false;
        document.getElementById('error-comparacion').textContent = 'No se pudo cargar este pasaje en la segunda versión. Prueba otra versión o vuelve a consultar. La lectura principal sigue disponible.';
      }
    }
    estadoBiblia.textContent = comparacionCorrecta ? 'Pasaje listo: ' + referencia + '. La versión se indica en la lectura.' : 'La lectura principal está lista; la comparación no se pudo completar.';
    document.getElementById('referencia-biblia').focus({ preventScroll: true });
  } catch (error) {
    limpiarLecturaBiblia();
    estadoBiblia.textContent = 'No se pudo consultar el capítulo. Comprueba tu conexión o elige otro pasaje y vuelve a intentarlo.';
  } finally {
    actualizarControlesBiblia(false);
  }
}

idiomaBiblia.addEventListener('change', cambiarIdiomaBiblia);
versionBiblia.addEventListener('change', reiniciarLibrosBiblia);
cargarLibrosBiblia.addEventListener('click', cargarLibrosParaLeer);
libroBiblia.addEventListener('change', function () {
  llenarCapitulosBiblia();
  limpiarLecturaBiblia();
  estadoBiblia.textContent = 'Pulsa «Consultar capítulo» para leer tu selección.';
});
capituloBiblia.addEventListener('change', function () {
  limpiarLecturaBiblia();
  estadoBiblia.textContent = 'Pulsa «Consultar capítulo» para leer tu selección.';
});
compararBiblia.addEventListener('change', function () {
  document.getElementById('opciones-comparacion').hidden = !compararBiblia.checked;
  versionComparacion.disabled = !compararBiblia.checked;
  limpiarLecturaBiblia();
  estadoBiblia.textContent = 'Pulsa «Consultar capítulo» para aplicar tu selección.';
});
versionComparacion.addEventListener('change', function () {
  limpiarLecturaBiblia();
  estadoBiblia.textContent = 'Pulsa «Consultar capítulo» para aplicar tu selección.';
});
formularioBiblia.addEventListener('submit', consultarCapituloBiblia);
cambiarIdiomaBiblia();

