class Rutina {
    constructor(nombre, duracionMinutos, caloriasPorMinuto, nivelDificultad, personalizada = false) {
        this.nombre = nombre;
        this.duracionMinutos = duracionMinutos;
        this.caloriasPorMinuto = caloriasPorMinuto;
        this.nivelDificultad = nivelDificultad;
        this.personalizada = personalizada;
    }

    calcularCalorias() {
        return this.duracionMinutos * this.caloriasPorMinuto;
    }

    ajustarDuracion(minutosExtra) {
        this.duracionMinutos += minutosExtra;
    }
}

const catalogoRutinas = [
    new Rutina("Fuerza y Pesas", 60, 7, "Avanzado"),
    new Rutina("Cardio HIIT", 45, 10, "Intermedio"),
    new Rutina("Yoga y Movilidad", 30, 4, "Principiante")
];
const miPlan = [];

const formulario = document.getElementById("form-rutina");
const inputNombre = document.getElementById("nombre");
const inputDuracion = document.getElementById("duracion");
const inputCalorias = document.getElementById("calorias");
const inputNivel = document.getElementById("nivel");
const inputBusqueda = document.getElementById("busqueda");
const selectNivel = document.getElementById("filtro-nivel");
const contenedorCatalogo = document.getElementById("contenedor-rutinas");
const contenedorPlan = document.getElementById("contenedor-plan");
const mensaje = document.getElementById("mensaje");
const mensajeFormulario = document.getElementById("mensaje-formulario");
const resumen = document.getElementById("resumen");
const totalActividades = document.getElementById("total-actividades");
const totalMinutos = document.getElementById("total-minutos");
const totalCalorias = document.getElementById("total-calorias");
const formularioDias = document.getElementById("form-dias");
const inputDias = document.getElementById("dias");
const resultadoDias = document.getElementById("resultado-dias");

function mostrarMensaje(texto, esError) {
    mensaje.textContent = texto;
    mensaje.className = esError ? "mensaje mensaje-error" : "mensaje mensaje-exito";
}

function mostrarMensajeFormulario(texto, esError) {
    mensajeFormulario.textContent = texto;
    mensajeFormulario.className = esError ? "mensaje mensaje-error" : "mensaje mensaje-exito";
}

function mostrarRutinas() {
    contenedorCatalogo.innerHTML = "";
    const busqueda = inputBusqueda.value.toLowerCase().trim();
    const nivel = selectNivel.value;
    const filtradas = catalogoRutinas.filter(rutina =>
        rutina.nombre.toLowerCase().includes(busqueda) &&
        (nivel === "Todos" || rutina.nivelDificultad === nivel)
    );

    resumen.textContent = `${filtradas.length} de ${catalogoRutinas.length} rutinas visibles`;
    if (filtradas.length === 0) {
        contenedorCatalogo.innerHTML = `<p class="sin-resultados">No hay rutinas que coincidan con tu búsqueda.</p>`;
    }

    filtradas.forEach(rutina => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta-rutina";
        tarjeta.innerHTML = `
            <div class="info-rutina">
                <span class="nivel">${rutina.nivelDificultad}</span>
                <h3 class="nombre-rutina"></h3>
                <p>${rutina.duracionMinutos} minutos · ${rutina.caloriasPorMinuto} kcal/min</p>
                <p class="calorias-rutina">Una sesión: ${rutina.calcularCalorias()} kcal</p>
            </div>
            <div class="acciones-rutina">
                <button type="button" class="boton boton-principal boton-elegir">Elegir rutina</button>
            </div>`;
        tarjeta.querySelector(".nombre-rutina").textContent = rutina.nombre;
        tarjeta.querySelector(".boton-elegir").addEventListener("click", () => {
            const duplicada = miPlan.some(actividad => actividad.nombre === rutina.nombre);
            if (duplicada) {
                mostrarMensaje("Esa rutina ya está en tu plan.", true);
            } else {
                miPlan.push(new Rutina(rutina.nombre, rutina.duracionMinutos, rutina.caloriasPorMinuto, rutina.nivelDificultad, rutina.personalizada));
                mostrarPlan();
                mostrarMensaje(`Agregaste ${rutina.nombre} a tu plan.`, false);
            }
        });
        contenedorCatalogo.appendChild(tarjeta);
    });
}

function mostrarPlan() {
    contenedorPlan.innerHTML = "";
    if (miPlan.length === 0) {
        contenedorPlan.innerHTML = `<p class="sin-resultados">Todavía no seleccionaste actividades. Elegí una rutina del catálogo.</p>`;
    }

    miPlan.forEach(rutina => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta-rutina tarjeta-elegida";
        tarjeta.innerHTML = `
            <div class="info-rutina">
                <span class="nivel">${rutina.nivelDificultad}</span>
                <h3 class="nombre-rutina"></h3>
                <p>${rutina.duracionMinutos} minutos · ${rutina.caloriasPorMinuto} kcal/min</p>
                <p class="calorias-rutina">Sesión estimada: ${rutina.calcularCalorias()} kcal</p>
            </div>
            <div class="acciones-rutina">
                <button type="button" class="boton boton-secundario boton-sumar">+ 5 min</button>
                <button type="button" class="boton boton-eliminar boton-quitar">${rutina.personalizada ? "Eliminar rutina" : "Quitar del plan"}</button>
            </div>`;
        tarjeta.querySelector(".nombre-rutina").textContent = rutina.nombre;
        tarjeta.querySelector(".boton-sumar").addEventListener("click", () => {
            rutina.ajustarDuracion(5);
            mostrarPlan();
            mostrarMensaje(`Sumaste 5 minutos a ${rutina.nombre}.`, false);
        });
        tarjeta.querySelector(".boton-quitar").addEventListener("click", () => {
            const posicion = miPlan.indexOf(rutina);
            miPlan.splice(posicion, 1);
            if (rutina.personalizada) {
                const posicionCatalogo = catalogoRutinas.findIndex(actividad => actividad.nombre === rutina.nombre);
                if (posicionCatalogo !== -1) {
                    catalogoRutinas.splice(posicionCatalogo, 1);
                }
                mostrarRutinas();
            }
            mostrarPlan();
            mostrarMensaje(rutina.personalizada ? `Eliminaste ${rutina.nombre} del catálogo y del plan.` : `Quitaste ${rutina.nombre} del plan.`, false);
        });
        contenedorPlan.appendChild(tarjeta);
    });
    actualizarTotales();
}

function actualizarTotales() {
    const minutos = miPlan.reduce((acumulador, rutina) => acumulador + rutina.duracionMinutos, 0);
    const calorias = miPlan.reduce((acumulador, rutina) => acumulador + rutina.calcularCalorias(), 0);
    totalActividades.textContent = miPlan.length;
    totalMinutos.textContent = `${minutos} min`;
    totalCalorias.textContent = `${calorias} kcal`;
}

formulario.addEventListener("submit", evento => {
    evento.preventDefault();
    const nombre = inputNombre.value.trim();
    const duracion = Number(inputDuracion.value);
    const calorias = Number(inputCalorias.value);
    const nivel = inputNivel.value;
    const duplicada = catalogoRutinas.some(rutina => rutina.nombre.toLowerCase() === nombre.toLowerCase());

    if (!nombre || !Number.isInteger(duracion) || duracion <= 0 || !Number.isFinite(calorias) || calorias <= 0 || !nivel) {
        mostrarMensajeFormulario("Completá todos los campos con valores válidos.", true);
    } else if (duplicada) {
        mostrarMensajeFormulario("Ya existe una rutina con ese nombre. Revisá el catálogo o eliminá la rutina personalizada anterior.", true);
    } else {
        const nueva = new Rutina(nombre, duracion, calorias, nivel, true);
        catalogoRutinas.push(nueva);
        miPlan.push(new Rutina(nombre, duracion, calorias, nivel, true));
        formulario.reset();
        inputBusqueda.value = "";
        selectNivel.value = "Todos";
        mostrarRutinas();
        mostrarPlan();
        mostrarMensajeFormulario(`Creaste ${nombre} y la agregaste a tu plan.`, false);
    }
});

formulario.addEventListener("input", () => {
    mensajeFormulario.textContent = "";
});

inputBusqueda.addEventListener("input", mostrarRutinas);
selectNivel.addEventListener("change", mostrarRutinas);

function mostrarDias(dias) {
    switch (dias) {
        case 0:
            resultadoDias.textContent = "Esta semana elegiste descansar.";
            break;
        case 1:
        case 2:
            resultadoDias.textContent = "Planificaste menos de 3 días de entrenamiento.";
            break;
        default:
            resultadoDias.textContent = "Planificaste 3 o más días de entrenamiento.";
    }
}

formularioDias.addEventListener("submit", evento => {
    evento.preventDefault();
    const dias = Number(inputDias.value);
    if (inputDias.value === "" || !Number.isInteger(dias) || dias < 0 || dias > 7) {
        resultadoDias.textContent = "Ingresá un número entero entre 0 y 7.";
    } else {
        mostrarDias(dias);
    }
});

mostrarRutinas();
mostrarPlan();
