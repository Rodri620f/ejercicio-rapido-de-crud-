/* =========================================================
   CRUD DESTINOS DESTACADOS - localStorage
   ========================================================= */

const CLAVE_STORAGE = "destinosDestacados";

// Referencias al DOM
const formDestino   = document.getElementById("formDestino");
const idDestino     = document.getElementById("idDestino");
const nombre        = document.getElementById("nombre");
const pais          = document.getElementById("pais");
const precio        = document.getElementById("precio");
const imagen        = document.getElementById("imagen"); // ✅ NUEVO
const descripcion   = document.getElementById("descripcion");
const listaDestinos = document.getElementById("listaDestinos");
const btnGuardar    = document.getElementById("btnGuardar");
const btnCancelar   = document.getElementById("btnCancelar");

/* ---------------------------------------------------------
   1) LEER (READ) - Obtener todos los destinos del localStorage
   --------------------------------------------------------- */
function obtenerDestinos() {
  const datos = localStorage.getItem(CLAVE_STORAGE);
  return datos ? JSON.parse(datos) : [];
}

/* ---------------------------------------------------------
   Guardar el arreglo completo en localStorage
   --------------------------------------------------------- */
function guardarEnStorage(destinos) {
  localStorage.setItem(CLAVE_STORAGE, JSON.stringify(destinos));
}

/* ---------------------------------------------------------
   Generar un ID único simple
   --------------------------------------------------------- */
function generarId() {
  return Date.now().toString();
}

/* ---------------------------------------------------------
   2) CREAR (CREATE) - Agregar un nuevo destino
   --------------------------------------------------------- */
function crearDestino(destino) {
  const destinos = obtenerDestinos();
  destino.id = generarId();
  destinos.push(destino);
  guardarEnStorage(destinos);
}

/* ---------------------------------------------------------
   3) ACTUALIZAR (UPDATE) - Modificar un destino existente
   --------------------------------------------------------- */
function actualizarDestino(id, datosNuevos) {
  const destinos = obtenerDestinos();
  const index = destinos.findIndex(d => d.id === id);
  if (index !== -1) {
    destinos[index] = { ...destinos[index], ...datosNuevos };
    guardarEnStorage(destinos);
  }
}

/* ---------------------------------------------------------
   4) ELIMINAR (DELETE) - Borrar un destino por ID
   --------------------------------------------------------- */
function eliminarDestino(id) {
  const destinos = obtenerDestinos();
  const filtrados = destinos.filter(d => d.id !== id);
  guardarEnStorage(filtrados);
}

/* ---------------------------------------------------------
   RENDERIZAR LISTA (parte visual del READ)
   --------------------------------------------------------- */
function renderizarDestinos() {
  const destinos = obtenerDestinos();
  listaDestinos.innerHTML = "";

  if (destinos.length === 0) {
    listaDestinos.innerHTML = `<p class="vacio">No hay destinos registrados todavía.</p>`;
    return;
  }

  destinos.forEach(destino => {
    const tarjeta = document.createElement("div");
    tarjeta.className = "tarjeta";
    tarjeta.innerHTML = `
      <img class="imagen-destino"
           src="${destino.imagen}"
           alt="${destino.nombre}"
           onerror="this.src='https://via.placeholder.com/300x150?text=Sin+imagen'">
      <h3>${destino.nombre}</h3>
      <span class="pais">📍 ${destino.pais}</span>
      <p class="precio">$${destino.precio} USD</p>
      <p class="descripcion">${destino.descripcion}</p>
      <div class="acciones">
        <button class="btn-editar" data-id="${destino.id}">✏️ Editar</button>
        <button class="btn-eliminar" data-id="${destino.id}">🗑️ Eliminar</button>
      </div>
    `;
    listaDestinos.appendChild(tarjeta);
  });

  // Asignar eventos a los botones recién creados
  document.querySelectorAll(".btn-editar").forEach(btn => {
    btn.addEventListener("click", () => prepararEdicion(btn.dataset.id));
  });

  document.querySelectorAll(".btn-eliminar").forEach(btn => {
    btn.addEventListener("click", () => {
      if (confirm("¿Seguro que deseas eliminar este destino?")) {
        eliminarDestino(btn.dataset.id);
        renderizarDestinos();
      }
    });
  });
}

/* ---------------------------------------------------------
   PREPARAR EDICIÓN - Carga datos en el formulario
   --------------------------------------------------------- */
function prepararEdicion(id) {
  const destino = obtenerDestinos().find(d => d.id === id);
  if (!destino) return;

  idDestino.value   = destino.id;
  nombre.value      = destino.nombre;
  pais.value        = destino.pais;
  precio.value      = destino.precio;
  imagen.value      = destino.imagen; // ✅ NUEVO
  descripcion.value = destino.descripcion;

  btnGuardar.textContent = "Actualizar";
  btnCancelar.style.display = "inline-block";
  nombre.focus();
}

/* ---------------------------------------------------------
   LIMPIAR FORMULARIO
   --------------------------------------------------------- */
function limpiarFormulario() {
  formDestino.reset();
  idDestino.value = "";
  btnGuardar.textContent = "Guardar";
  btnCancelar.style.display = "none";
}

/* ---------------------------------------------------------
   EVENTO SUBMIT - Decide entre CREAR o ACTUALIZAR
   --------------------------------------------------------- */
formDestino.addEventListener("submit", (e) => {
  e.preventDefault();

  const datos = {
    nombre:      nombre.value.trim(),
    pais:        pais.value.trim(),
    precio:      Number(precio.value),
    imagen:      imagen.value.trim(), // ✅ NUEVO
    descripcion: descripcion.value.trim()
  };

  if (idDestino.value) {
    // Hay un ID → estamos editando
    actualizarDestino(idDestino.value, datos);
  } else {
    // No hay ID → creamos uno nuevo
    crearDestino(datos);
  }

  limpiarFormulario();
  renderizarDestinos();
});

/* ---------------------------------------------------------
   EVENTO CANCELAR EDICIÓN
   --------------------------------------------------------- */
btnCancelar.addEventListener("click", limpiarFormulario);

/* ---------------------------------------------------------
   INICIALIZAR APP
   --------------------------------------------------------- */
renderizarDestinos();