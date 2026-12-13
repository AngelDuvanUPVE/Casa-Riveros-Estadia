// =============================================================================
// PLATAFORMA CIUDADANA DE SEGURIDAD PÚBLICA CULIACÁN - app.js (v4.16)
// =============================================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  serverTimestamp, 
  enableIndexedDbPersistence 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Configuración separada para evitar publicar credenciales o identificadores reales.
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Habilitar persistencia offline en Firestore
try {
  enableIndexedDbPersistence(db).catch(() => {});
} catch (e) {}

// --- LISTA DE COLONIAS Y LOCALIDADES DE CULIACÁN ---
const COLONIAS_CULIACAN = [
  "Alturas del Sur", "Antonio Toledo Corro", "Bachigualato", "Balcones del Nuevo Culiacán",
  "Barrancos (Infonavit)", "Barrio Pemex", "Benito Juárez", "Bugambilias", "Buenos Aires",
  "Campestre La Conquista", "Centro", "Chapultepec", "Chulavista", "Colinas de San Miguel",
  "Colinas de la Rivera", "Costa Rica (Sindicatura)", "Culiacancito (Sindicatura)", "Desarrollo Urbano Tres Ríos",
  "Diaz Ordaz", "El Barrio", "El Diez", "El Palmito", "El Vallado", "Emiliano Zapata",
  "Espacios Barcelona", "Fovissste Humaya", "Gabriel Leyva", "Guadalupe", "Guadalupe Victoria",
  "Hacienda del Valle", "Huizaches", "Humaya", "Infonavit Barrancos", "Infonavit Cañadas",
  "Infonavit Humaya", "Infonavit Las Flores", "Infonavit Solidaridad", "Isla Musala",
  "Jardines de San José", "Jardines del Pedregal", "Jorge Almada", "La Campiña",
  "La Conquista", "La Costera", "La Lima", "Las Coloradas", "Las Estancias", "Las Flores",
  "Las Quintas", "Las Riberas", "Lázaro Cárdenas", "Lomas de San Isidro", "Lomas del Bulevar",
  "Los Ángeles", "Los Encinos", "Los Girasoles", "Los Huertos", "Los Pinos", "Miguel Alemán",
  "Miguel Hidalgo", "Montebello", "Nakayama", "Nueva Galicia", "Nuevo Culiacán",
  "Plutarco Elías Calles", "Porta Real", "Prados del Sol", "Prados del Sur", "Privada La Joya",
  "Pueblos Unidos", "Quilá (Sindicatura)", "Rafael Buelna", "Rincon del Parque", "Rubén Jaramillo",
  "San Rafael", "Santa Fe", "Secretaría de Marina", "Stanza Córcega", "Stanza Toscana",
  "Tierra Blanca", "Universidad", "Valle Alto", "Villa Bonita", "Villa Fontana",
  "Villa Satélite", "Villa Universidad", "Villas del Río", "Zona Dorada"
];

// --- FUNCIONES GLOBALES PARA CAMPOS "OTRO" ---
window.togglePerfilOtro = function(select) {
  let contenedor = document.getElementById("perfil_otro_container");
  if (select.value === "Otro") {
    if (!contenedor) {
      contenedor = document.createElement("div");
      contenedor.id = "perfil_otro_container";
      contenedor.style.marginTop = "8px";
      contenedor.innerHTML = `<input type="text" name="perfil_otro_txt" id="perfil_otro_txt" class="input-otro" placeholder="Especifique su perfil..." required>`;
      select.parentElement.appendChild(contenedor);
    }
    contenedor.style.display = "block";
  } else if (contenedor) {
    contenedor.style.display = "none";
    const input = document.getElementById("perfil_otro_txt");
    if (input) input.required = false;
  }
  actualizarProgreso();
};

window.toggleOrgOtro = function(select) {
  let contenedor = document.getElementById("org_otro_container");
  if (select.value === "Otro") {
    if (!contenedor) {
      contenedor = document.createElement("div");
      contenedor.id = "org_otro_container";
      contenedor.style.marginTop = "8px";
      contenedor.innerHTML = `<input type="text" name="organizacion_otro_txt" id="organizacion_otro_txt" class="input-otro" placeholder="Especifique la organización..." required>`;
      select.parentElement.appendChild(contenedor);
    }
    contenedor.style.display = "block";
  } else if (contenedor) {
    contenedor.style.display = "none";
    const input = document.getElementById("organizacion_otro_txt");
    if (input) input.required = false;
  }
  actualizarProgreso();
};

// =============================================================================
// INICIALIZACIÓN Y RENDERIZADO DEL FORMULARIO
// =============================================================================
document.addEventListener("DOMContentLoaded", () => {
  inicializarFecha();
  renderizarTablaP1_2();
  renderizarTablaP1_4();
  renderizarTablaP1_5();
  renderizarCheckboxesP1_6();
  renderizarTablaP1_7();
  configurarAutocompletadoColonias();
  configurarEventosProgreso();
  configurarModoOffline();

  const form = document.getElementById("ensuForm");
  if (form) {
    form.addEventListener("submit", manejarEnvioEncuesta);
  }
});

function inicializarFecha() {
  const fechaInput = document.getElementById("fecha_captura_display");
  if (fechaInput) {
    const ahora = new Date();
    fechaInput.value = ahora.toLocaleDateString("es-MX", {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}

function renderizarTablaP1_2() {
  const lugares = [
    { id: "cajero", label: "1. Cajero automático en vía pública" },
    { id: "transporte", label: "2. Transporte público (camión/taxi)" },
    { id: "banco", label: "3. Banco o sucursal bancaria" },
    { id: "calles", label: "4. Calles que habitualmente transita" },
    { id: "carretera", label: "5. Carretera o autopista" },
    { id: "mercado", label: "6. Mercado público o tianguis" },
    { id: "parque", label: "7. Parque o centro recreativo" },
    { id: "centro_comercial", label: "8. Centro comercial" },
    { id: "automovil", label: "9. En su automóvil" },
    { id: "trabajo", label: "10. En su trabajo" },
    { id: "casa", label: "11. En su casa" },
    { id: "escuela", label: "12. Escuela o colegio" }
  ];

  const tbody = document.getElementById("tabla_p1_2");
  if (!tbody) return;

  tbody.innerHTML = lugares.map((item) => `
    <tr>
      <td class="text-left font-medium">${item.label}</td>
      <td><input type="radio" name="p1_2_${item.id}" value="1" required></td>
      <td><input type="radio" name="p1_2_${item.id}" value="2"></td>
      <td><input type="radio" name="p1_2_${item.id}" value="3"></td>
      <td><input type="radio" name="p1_2_${item.id}" value="9"></td>
    </tr>
  `).join("");
}

function renderizarTablaP1_4() {
  const conductas = [
    { id: "vandalismo", label: "1. Vandalismo (grafitis, daños)" },
    { id: "alcohol", label: "2. Consumo de alcohol en calles" },
    { id: "robos", label: "3. Robos o asaltos frecuentes" },
    { id: "drogas", label: "4. Venta o consumo de drogas" },
    { id: "disparos", label: "5. Disparos frecuentes con armas" },
    { id: "bandas", label: "6. Bandas violentas o pandillas" },
    { id: "extorsion", label: "7. Extorsión o cobro de piso" }
  ];

  const tbody = document.getElementById("tabla_p1_4");
  if (!tbody) return;

  tbody.innerHTML = conductas.map((item) => `
    <tr>
      <td class="text-left font-medium">${item.label}</td>
      <td><input type="radio" name="p1_4_${item.id}" value="1" required></td>
      <td><input type="radio" name="p1_4_${item.id}" value="2"></td>
      <td><input type="radio" name="p1_4_${item.id}" value="9"></td>
    </tr>
  `).join("");
}

function renderizarTablaP1_5() {
  const habitos = [
    { id: "joyas", label: "1. Llevar cosas de valor (joyas, dinero)" },
    { id: "noche", label: "2. Caminar de noche cerca de su vivienda" },
    { id: "menores", label: "3. Permitir que menores salgan solos" },
    { id: "visitas", label: "4. Visitar parientes o amigos" }
  ];

  const tbody = document.getElementById("tabla_p1_5");
  if (!tbody) return;

  tbody.innerHTML = habitos.map((item) => `
    <tr>
      <td class="text-left font-medium">${item.label}</td>
      <td><input type="radio" name="p1_5_${item.id}" value="1" required></td>
      <td><input type="radio" name="p1_5_${item.id}" value="2"></td>
      <td><input type="radio" name="p1_5_${item.id}" value="3"></td>
      <td><input type="radio" name="p1_5_${item.id}" value="9"></td>
    </tr>
  `).join("");
}

function renderizarCheckboxesP1_6() {
  const medios = [
    { id: "redes", label: "Redes Sociales (Facebook, X, Instagram)" },
    { id: "whatsapp", label: "Mensajería (WhatsApp, Telegram)" },
    { id: "television", label: "Noticieros en Televisión" },
    { id: "digital", label: "Portales de noticias por internet" },
    { id: "vecinos", label: "Comunicación directa (familiares, vecinos)" },
    { id: "radio", label: "Programas de Radio" },
    { id: "periodico", label: "Periódico impreso" }
  ];

  const contenedor = document.getElementById("contenedor_p1_6");
  if (!contenedor) return;

  contenedor.innerHTML = medios.map((m) => `
    <label class="checkbox-label-box">
      <input type="checkbox" name="p1_6_medios" value="${m.id}" onchange="validarLimiteMedios(this)">
      <span>${m.label}</span>
    </label>
  `).join("");
}

window.validarLimiteMedios = function(checkbox) {
  const seleccionados = document.querySelectorAll('#contenedor_p1_6 input[type="checkbox"]:checked');
  if (seleccionados.length > 3) {
    checkbox.checked = false;
    alert("⚠️ Solo puede seleccionar un máximo de 3 medios.");
  }
  actualizarProgreso();
};

function renderizarTablaP1_7() {
  const autoridades = [
    { id: "policia_mpal", label: "1. Policía Municipal Preventiva" },
    { id: "transito_mpal", label: "2. Policía de Tránsito Municipal" },
    { id: "policia_estatal", label: "3. Policía Estatal Preventiva" },
    { id: "guardia_nacional", label: "4. Guardia Nacional" },
    { id: "ejercito", label: "5. Ejército Mexicano (SEDENA)" },
    { id: "marina", label: "6. Marina (SEMAR)" }
  ];

  const tbody = document.getElementById("tabla_p1_7");
  if (!tbody) return;

  tbody.innerHTML = autoridades.map((item) => `
    <tr>
      <td class="text-left font-medium">${item.label}</td>
      <td><input type="radio" name="p1_7_${item.id}" value="1" required></td>
      <td><input type="radio" name="p1_7_${item.id}" value="2"></td>
      <td><input type="radio" name="p1_7_${item.id}" value="3"></td>
      <td><input type="radio" name="p1_7_${item.id}" value="4"></td>
      <td><input type="radio" name="p1_7_${item.id}" value="9"></td>
    </tr>
  `).join("");
}

function configurarAutocompletadoColonias() {
  const inputColonia = document.getElementById("colonia_input");
  const contenedorResultados = document.getElementById("contenedor-resultados");
  if (!inputColonia || !contenedorResultados) return;

  inputColonia.addEventListener("input", () => {
    const texto = inputColonia.value.trim().toLowerCase();
    contenedorResultados.innerHTML = "";
    if (texto.length < 2) {
      contenedorResultados.style.display = "none";
      return;
    }

    const sugerencias = COLONIAS_CULIACAN.filter(c => c.toLowerCase().includes(texto)).slice(0, 7);

    if (sugerencias.length > 0) {
      contenedorResultados.style.display = "block";
      sugerencias.forEach(colonia => {
        const item = document.createElement("div");
        item.className = "autocomplete-item";
        item.textContent = colonia;
        item.addEventListener("click", () => {
          inputColonia.value = colonia;
          contenedorResultados.style.display = "none";
          actualizarProgreso();
        });
        contenedorResultados.appendChild(item);
      });
    } else {
      contenedorResultados.style.display = "none";
    }
  });

  document.addEventListener("click", (e) => {
    if (!inputColonia.contains(e.target) && !contenedorResultados.contains(e.target)) {
      contenedorResultados.style.display = "none";
    }
  });
}

function configurarEventosProgreso() {
  const form = document.getElementById("ensuForm");
  if (form) {
    form.addEventListener("input", actualizarProgreso);
    form.addEventListener("change", actualizarProgreso);
  }
}

function actualizarProgreso() {
  const form = document.getElementById("ensuForm");
  const progressBar = document.getElementById("progressBar");
  if (!form || !progressBar) return;

  const camposRequeridos = form.querySelectorAll("input[required], select[required]");
  let gruposRadiosContados = new Set();
  let totalPreguntas = 0;
  let contestadas = 0;

  camposRequeridos.forEach(campo => {
    if (campo.type === "radio") {
      if (!gruposRadiosContados.has(campo.name)) {
        gruposRadiosContados.add(campo.name);
        totalPreguntas++;
        const checked = form.querySelector(`input[name="${campo.name}"]:checked`);
        if (checked) contestadas++;
      }
    } else if (campo.type === "checkbox") {
      // No contabilizar en el porcentaje base
    } else {
      totalPreguntas++;
      if (campo.value && campo.value.trim() !== "") {
        contestadas++;
      }
    }
  });

  const porcentaje = totalPreguntas > 0 ? Math.round((contestadas / totalPreguntas) * 100) : 0;
  progressBar.style.width = `${Math.min(porcentaje, 100)}%`;
}

// =============================================================================
// ENVÍO DE DATOS A FIRESTORE
// =============================================================================
async function manejarEnvioEncuesta(e) {
  e.preventDefault();

  const form = document.getElementById("ensuForm");
  const btnEnviar = document.getElementById("btnEnviar");

  const formData = new FormData(form);
  const encuesta = {};

  formData.forEach((value, key) => {
    encuesta[key] = value;
  });

  // Checkboxes P1.6
  const mediosChecked = [];
  document.querySelectorAll('#contenedor_p1_6 input[type="checkbox"]:checked').forEach(cb => {
    mediosChecked.push(cb.value);
  });
  encuesta.p1_6_medios = mediosChecked;

  // Manejar campo "Otro"
  if (encuesta.perfil_entrevistado === "Otro") {
    const txt = document.getElementById("perfil_otro_txt");
    if (txt && txt.value) encuesta.perfil_entrevistado = `Otro: ${txt.value.trim()}`;
  }
  if (encuesta.organizacion === "Otro") {
    const txt = document.getElementById("organizacion_otro_txt");
    if (txt && txt.value) encuesta.organizacion = `Otro: ${txt.value.trim()}`;
  }

  encuesta.timestamp_cliente = new Date().toISOString();
  encuesta.plataforma = "ENSU Culiacán Digital v4.16";

  if (!encuesta.colonia_input || !encuesta.edad || !encuesta.sexo || !encuesta.p1_1) {
    alert("⚠️ Por favor complete los campos obligatorios antes de finalizar.");
    return;
  }

  btnEnviar.disabled = true;
  btnEnviar.innerText = "Guardando encuesta...";
  btnEnviar.style.backgroundColor = "#475569";

  try {
    if (navigator.onLine) {
      encuesta.servidor_timestamp = serverTimestamp();
      await addDoc(collection(db, "encuestas-ensu"), encuesta);
      alert("✅ ¡Encuesta guardada exitosamente en la base de datos!");
    } else {
      guardarEnLocalStorage(encuesta);
      alert("📡 Sin conexión a internet. La encuesta se guardó en memoria local y se sincronizará automáticamente.");
    }

    form.reset();
    inicializarFecha();
    window.scrollTo({ top: 0, behavior: "smooth" });
    actualizarProgreso();

  } catch (error) {
    console.error("Error al guardar en Firestore:", error);
    guardarEnLocalStorage(encuesta);
    alert("⚠️ Se guardó un respaldo local en tu dispositivo para sincronizarla después.");
  } finally {
    btnEnviar.disabled = false;
    btnEnviar.innerText = "Finalizar y Guardar";
    btnEnviar.style.backgroundColor = "";
  }
}

// --- SOPORTE OFFLINE ---
function guardarEnLocalStorage(encuesta) {
  let pendientes = JSON.parse(localStorage.getItem("encuestas_pendientes_culiacan") || "[]");
  pendientes.push(encuesta);
  localStorage.setItem("encuestas_pendientes_culiacan", JSON.stringify(pendientes));
  actualizarIndicadorOffline();
}

function actualizarIndicadorOffline() {
  const offlineDiv = document.getElementById("offlineIndicator");
  const countSpan = document.getElementById("pendingCount");
  const pendientes = JSON.parse(localStorage.getItem("encuestas_pendientes_culiacan") || "[]");

  if (pendientes.length > 0) {
    if (offlineDiv) offlineDiv.style.display = "flex";
    if (countSpan) countSpan.textContent = pendientes.length;
  } else {
    if (offlineDiv) offlineDiv.style.display = "none";
  }
}

function configurarModoOffline() {
  actualizarIndicadorOffline();

  const btnSync = document.getElementById("btnSync");
  if (btnSync) {
    btnSync.addEventListener("click", sincronizarPendientes);
  }

  window.addEventListener("online", () => {
    sincronizarPendientes();
  });
}

async function sincronizarPendientes() {
  const pendientes = JSON.parse(localStorage.getItem("encuestas_pendientes_culiacan") || "[]");
  if (pendientes.length === 0) return;

  const btnSync = document.getElementById("btnSync");
  if (btnSync) {
    btnSync.disabled = true;
    btnSync.innerText = "Sincronizando...";
  }

  try {
    for (const item of pendientes) {
      item.servidor_timestamp = serverTimestamp();
      item.sincronizado_post = true;
      await addDoc(collection(db, "encuestas-ensu"), item);
    }
    localStorage.removeItem("encuestas_pendientes_culiacan");
    alert(`🎉 Se sincronizaron exitosamente ${pendientes.length} encuestas pendientes.`);
  } catch (err) {
    console.error("Error al sincronizar:", err);
    alert("❌ Error al sincronizar. Revisa tu conexión a internet.");
  } finally {
    if (btnSync) {
      btnSync.disabled = false;
      btnSync.innerText = "Sincronizar ahora";
    }
    actualizarIndicadorOffline();
  }
}