
// ==========================================
// EL RINCÓN DEL SABER
// CATÁLOGO DE LIBROS
// ==========================================

// Almacenar los libros.
let libros = [];

// Elementos HTML.
const contenedor = document.getElementById("contenedor-libros");
const buscador = document.getElementById("buscador");
const mensajeResultados = document.getElementById("mensaje-resultados");
const lectorLibro = document.getElementById("lector-libro");
const tituloLector = document.getElementById("titulo-lector");
const visorPdf = document.getElementById("visor-pdf");
const menuCategorias = document.getElementById("menu-categorias");
const botonCerrar = document.getElementById("cerrar-lector");

let categoriaSeleccionada = "Todos";

// ==========================================
// CARGAR LIBROS DESDE JSON
// ==========================================

async function cargarLibros() {

    try {

        mensajeResultados.textContent = "Cargando libros...";

        const respuesta = await fetch("./Datos/libros.json");

        if (!respuesta.ok) {
            throw new Error("No se pudo encontrar el archivo libros.json");
        }

        const datos = await respuesta.json();

        if (!Array.isArray(datos)) {
            throw new Error("El archivo JSON no contiene una lista de libros.");
        }

        libros = datos;

        generarCategorias();
        aplicarFiltros();

    } catch (error) {

        console.error("Error al cargar los libros:", error);

        mensajeResultados.textContent =
            "No se pudo cargar el catálogo. Revisa el archivo libros.json y su ubicación.";
    }
}

// ==========================================
// GENERAR CATEGORÍAS
// ==========================================

function generarCategorias() {

    menuCategorias.replaceChildren();

    const categoriasUnicas = [
        ...new Set(
            libros
                .map(libro => libro.categoria)
                .filter(Boolean)
        )
    ];

    const categorias = ["Todos", ...categoriasUnicas];

    categorias.forEach(function(categoria) {

        const boton = document.createElement("button");

        boton.type = "button";
        boton.textContent = categoria;
        boton.classList.add("boton-categoria");

        if (categoriaSeleccionada === categoria) {
            boton.classList.add("activa");
        }

        boton.addEventListener("click", function() {

            categoriaSeleccionada = categoria;

            buscador.value = "";

            aplicarFiltros();

        });

        menuCategorias.appendChild(boton);

    });
}

// ==========================================
// BUSCAR Y FILTRAR LIBROS
// ==========================================

function aplicarFiltros() {

    const texto = buscador.value
        .toLowerCase()
        .trim();

    const resultados = libros.filter(function(libro) {

        const titulo = String(libro.titulo || "").toLowerCase();
        const autor = String(libro.autor || "").toLowerCase();
        const categoria = String(libro.categoria || "").toLowerCase();

        const coincideTexto =
            titulo.includes(texto) ||
            autor.includes(texto) ||
            categoria.includes(texto);

        const coincideCategoria =
            categoriaSeleccionada === "Todos" ||
            libro.categoria === categoriaSeleccionada;

        return coincideTexto && coincideCategoria;

    });

    mostrarLibros(resultados);

    generarCategorias();
}

// ==========================================
// MOSTRAR LIBROS
// ==========================================

function mostrarLibros(listaLibros) {

    contenedor.replaceChildren();

    listaLibros.forEach(function(libro) {

        const tarjeta = document.createElement("article");
        tarjeta.classList.add("tarjeta-libro");

        // PORTADA
        const imagen = document.createElement("img");

        imagen.classList.add("imagen-portada");

        imagen.src = libro.portada || "";
        imagen.alt = "Portada de " + (libro.titulo || "libro");
        imagen.loading = "lazy";

        imagen.onerror = function() {
            imagen.removeAttribute("src");
            imagen.alt = "Portada no disponible";
            imagen.classList.add("imagen no disponible");
        };

        // INFORMACIÓN
        const informacion = document.createElement("div");

        informacion.classList.add("informacion-libro");

        const titulo = document.createElement("h3");
        titulo.textContent = libro.titulo || "Sin título";

        const autor = document.createElement("p");
        autor.textContent = "Autor: " + (libro.autor || "Desconocido");

        const categoria = document.createElement("p");
        categoria.textContent = "Categoría: " + (libro.categoria || "Sin categoría");

        const descripcion = document.createElement("p");

        descripcion.classList.add("descripcion-libro");

        descripcion.textContent =
            libro.descripcion || "Sin descripción disponible.";

        informacion.append(
            titulo,
            autor,
            categoria,
            descripcion
        );

        tarjeta.append(imagen, informacion);

        // ==================================
        // ARCHIVOS DEL LIBRO
        // ==================================

        if (Array.isArray(libro.archivos) && libro.archivos.length > 0) {

            const grupoArchivo = document.createElement("div");

            grupoArchivo.classList.add("grupo-archivo");

            libro.archivos.forEach(function(archivo) {

                // BOTÓN LEER
                const botonLeer = document.createElement("button");

                botonLeer.type = "button";

                botonLeer.textContent =
                    "Leer " + (archivo.tipo || "archivo");

                botonLeer.classList.add("boton-libro");

                // BOTÓN DESCARGAR
                const botonDescargar = document.createElement("a");

                botonDescargar.textContent =
                    "Descargar " + (archivo.tipo || "archivo");

                botonDescargar.href = archivo.ruta || "#";

                botonDescargar.download = "";

                botonDescargar.classList.add("boton-libro");

                // ACCIÓN DE LECTURA
                botonLeer.addEventListener("click", function() {

                    if (!archivo.ruta) {
                        alert("Este libro no tiene una ruta de archivo.");
                        return;
                    }

                    const tipo = String(archivo.tipo || "")
                        .toUpperCase();

                    if (tipo === "PDF") {

                        visorPdf.src = archivo.ruta;

                    } else if (tipo === "DOCX" || tipo === "PPTX") {

                        const urlDocumento = new URL(
                            archivo.ruta,
                            window.location.href
                        ).href;

                        const urlVisor =
                            "https://view.officeapps.live.com/op/embed.aspx?src=" +
                            encodeURIComponent(urlDocumento);

                        visorPdf.src = urlVisor;

                    } else {

                        alert("Este formato todavía no tiene un visor disponible.");
                        return;

                    }

                    tituloLector.textContent =
                        "Leyendo: " + libro.titulo;

                    lectorLibro.hidden = false;

                    contenedor.hidden = true;

                    lectorLibro.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });

                });

                grupoArchivo.append(
                    botonLeer,
                    botonDescargar
                );

            });

            tarjeta.appendChild(grupoArchivo);

        }

        contenedor.appendChild(tarjeta);

    });

    // MENSAJE DE RESULTADOS
    mensajeResultados.textContent =
        listaLibros.length === 0
            ? "No se encontraron libros."
            : "Libros encontrados: " + listaLibros.length;
}

// ==========================================
// BUSCADOR EN TIEMPO REAL
// ==========================================

buscador.addEventListener("input", function() {

    aplicarFiltros();

});

// ==========================================
// CERRAR LECTOR
// ==========================================

botonCerrar.addEventListener("click", function() {

    lectorLibro.hidden = true;

    contenedor.hidden = false;

    visorPdf.src = "about:blank";

    lectorLibro.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});

// ==========================================
// INICIAR CATÁLOGO
// ==========================================

cargarLibros();
