"use strict";

const entradaArchivo = document.getElementById("archivo");
const estado = document.getElementById("estado");
const nombreArchivo = document.getElementById("nombre-archivo");

const campos = {
  palabras: document.getElementById("palabras"),
  vocales: document.getElementById("vocales"),
  consonantes: document.getElementById("consonantes"),
  lazaro: document.getElementById("lazaro"),
  ciego: document.getElementById("ciego"),
  clerigo: document.getElementById("clerigo"),
  arcipreste: document.getElementById("arcipreste"),
  mujer: document.getElementById("mujer")
};

const letras = "a-zñáéíóúü";
let seleccionManual = false;

const patronesPersonajes = {
  lazaro: new RegExp(`(^|[^${letras}])lázaro(?=$|[^${letras}])`, "gu"),
  ciego: new RegExp(`(^|[^${letras}])ciego(?=$|[^${letras}])`, "gu"),
  clerigo: new RegExp(`(^|[^${letras}])clérigo(?=$|[^${letras}])`, "gu"),
  arcipreste: new RegExp(`(^|[^${letras}])arcipreste(?=$|[^${letras}])`, "gu"),
  mujer: new RegExp(`(^|[^${letras}])mi\\s+mujer(?=$|[^${letras}])`, "gu")
};

entradaArchivo.addEventListener("change", async () => {
  const archivo = entradaArchivo.files && entradaArchivo.files[0];
  if (!archivo) {
    return;
  }

  seleccionManual = true;

  if (!archivo.name.toLocaleLowerCase("es").endsWith(".txt") && archivo.type !== "text/plain") {
    estado.textContent = "El archivo seleccionado no parece ser un TXT. Elige un archivo de texto.";
    return;
  }

  estado.textContent = "Leyendo y analizando el archivo…";
  nombreArchivo.textContent = archivo.name;

  try {
    const texto = await archivo.text();
    mostrarResultados(texto);
    estado.textContent = "Análisis completado.";
  } catch (error) {
    estado.textContent = `No se pudo leer el archivo: ${error.message}`;
  }
});

function contarCoincidencias(texto, patron) {
  patron.lastIndex = 0;
  return Array.from(texto.matchAll(patron)).length;
}

function mostrarResultados(texto) {
  const normalizado = texto.normalize("NFC").toLocaleLowerCase("es");
  const palabras = normalizado.match(/[a-zñáéíóúü]+/gu) || [];
  const vocales = normalizado.match(/[aeiouáéíóúü]/gu) || [];
  const consonantes = normalizado.match(/[bcdfghjklmnñpqrstvwxyz]/gu) || [];

  campos.palabras.textContent = palabras.length.toLocaleString("es");
  campos.vocales.textContent = vocales.length.toLocaleString("es");
  campos.consonantes.textContent = consonantes.length.toLocaleString("es");

  for (const [personaje, patron] of Object.entries(patronesPersonajes)) {
    campos[personaje].textContent = contarCoincidencias(normalizado, patron).toLocaleString("es");
  }
}

async function cargarArchivoAutomaticamente() {
  estado.textContent = "Cargando lazarillo_limpio.txt…";

  try {
    const respuesta = await fetch("./lazarillo_limpio.txt");
    if (!respuesta.ok) {
      throw new Error(`el servidor respondió con el estado ${respuesta.status}`);
    }

    const texto = await respuesta.text();
    if (seleccionManual) {
      return;
    }

    mostrarResultados(texto);
    nombreArchivo.textContent = "lazarillo_limpio.txt";
    estado.textContent = "Análisis completado.";
  } catch (error) {
    if (seleccionManual) {
      return;
    }

    estado.textContent = `No se pudo cargar lazarillo_limpio.txt automáticamente: ${error.message} Puedes seleccionarlo manualmente.`;
  }
}

cargarArchivoAutomaticamente();
