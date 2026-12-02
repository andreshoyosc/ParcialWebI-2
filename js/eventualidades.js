let profesionales = [];
let eventualidadSeleccionada = null;
let eventualidadAEliminar = null;

function iniciarPagina() {
    if (validarSesion()) {
        cargarProfesionales();
        listar();
    }
}

function cargarProfesionales() {
    return llamarAPI('GET', '/api/Profesionales')
        .then(datos => {
            profesionales = datos.data;
            llenarLista('profesional', profesionales, 'Selecciona el profesional');
            llenarLista('filtroProfesional', profesionales, 'Todos los profesionales');
        })
        .catch(() => alert('No fue posible cargar los profesionales.'));
}

function listar() {
    let endPoint = '/api/eventualidades';
    let profesionalId = leerValor('filtroProfesional');
    if (profesionalId !== '') {
        endPoint = endPoint + '?profesionalId=' + profesionalId;
    }

    return llamarAPI('GET', endPoint)
        .then(datos => mostrarEventualidades(datos.data))
        .catch(() => alert('No fue posible cargar las eventualidades.'));
}

function filtrar() {
    let profesional = buscarPorId(profesionales, leerValor('filtroProfesional'));
    let texto = '';
    if (profesional !== null) {
        texto = 'Mostrando las eventualidades de ' + textoDe(profesional) + '.';
    }
    document.getElementById('textoFiltro').textContent = texto;
    cerrarModal('modalFiltro');
    listar();
}

function mostrarEventualidades(eventualidades) {
    let tabla = document.getElementById('eventualidades');
    tabla.replaceChildren();

    if (eventualidades.length === 0) {
        mostrarTablaVacia(tabla, 6, 'No hay eventualidades registradas.');
        return;
    }

    for (const eventualidad of eventualidades) {
        let fila = tabla.insertRow(-1);
        fila.insertCell(-1).textContent = eventualidad.profesionalNombre;
        fila.insertCell(-1).textContent = MOTIVOS[eventualidad.motivo];
        fila.insertCell(-1).textContent = aFechaHora(eventualidad.fechaInicio).replace('T', ' ');
        fila.insertCell(-1).textContent = aFechaHora(eventualidad.fechaFin).replace('T', ' ');
        fila.insertCell(-1).textContent = eventualidad.observacion;

        let acciones = fila.insertCell(-1);
        acciones.className = 'acciones';
        adicionarElementoAContenedor(crearBoton('Editar', function () { editar(eventualidad); }), acciones);
        adicionarElementoAContenedor(crearBoton('Eliminar', function () { confirmarEliminar(eventualidad); }), acciones);
    }
}

function crearCampoFecha(clase, valor) {
    let campo = crearElemento('input');
    campo.type = 'datetime-local';
    campo.className = clase;
    campo.required = true;
    campo.value = valor;
    return campo;
}

function agregarPeriodo(inicio, fin) {
    let periodo = crearElemento('div');
    periodo.className = 'periodo';
    adicionarElementoAContenedor(crearNodoConTexto('label', 'Fecha y hora de inicio (obligatorio)'), periodo);
    adicionarElementoAContenedor(crearCampoFecha('inicioPeriodo', inicio), periodo);
    adicionarElementoAContenedor(crearNodoConTexto('label', 'Fecha y hora de fin (obligatorio)'), periodo);
    adicionarElementoAContenedor(crearCampoFecha('finPeriodo', fin), periodo);
    adicionarElementoAContenedor(periodo, document.getElementById('periodos'));
}

function nuevo() {
    eventualidadSeleccionada = null;
    document.getElementById('tituloModal').textContent = 'Nueva eventualidad';
    asignarValor('profesional', '');
    asignarValor('motivo', '');
    asignarValor('observacion', '');
    document.getElementById('profesional').disabled = false;
    document.getElementById('botonPeriodo').hidden = false;
    document.getElementById('periodos').replaceChildren();
    agregarPeriodo('', '');
    mostrarError('errorEventualidad', '');
    abrirModal('modalEventualidad');
}

function editar(eventualidad) {
    eventualidadSeleccionada = eventualidad.id;
    document.getElementById('tituloModal').textContent = 'Editar eventualidad';
    asignarValor('profesional', eventualidad.profesionalId);
    asignarValor('motivo', eventualidad.motivo);
    asignarValor('observacion', eventualidad.observacion);
    document.getElementById('profesional').disabled = true;
    document.getElementById('botonPeriodo').hidden = true;
    document.getElementById('periodos').replaceChildren();
    agregarPeriodo(aFechaHora(eventualidad.fechaInicio), aFechaHora(eventualidad.fechaFin));
    mostrarError('errorEventualidad', '');
    abrirModal('modalEventualidad');
}

function guardar() {
    let inicios = document.getElementsByClassName('inicioPeriodo');
    let fines = document.getElementsByClassName('finPeriodo');
    let metodo = 'POST';
    let endPoint = '/api/eventualidades/masivo';
    let eventualidad;

    if (eventualidadSeleccionada === null) {
        let periodos = [];
        for (let i = 0; i < inicios.length; i++) {
            periodos.push({
                FechaInicio: inicios[i].value + ':00',
                FechaFin: fines[i].value + ':00'
            });
        }
        eventualidad = {
            ProfesionalId: Number(leerValor('profesional')),
            Motivo: Number(leerValor('motivo')),
            Observacion: leerValor('observacion'),
            Periodos: periodos
        };
    } else {
        metodo = 'PUT';
        endPoint = '/api/eventualidades/' + eventualidadSeleccionada;
        eventualidad = {
            FechaInicio: inicios[0].value + ':00',
            FechaFin: fines[0].value + ':00',
            Motivo: Number(leerValor('motivo')),
            Observacion: leerValor('observacion')
        };
    }

    let boton = document.getElementById('botonGuardar');
    boton.disabled = true;
    return llamarAPI(metodo, endPoint, eventualidad)
        .then(datos => {
            if (datos.success) {
                cerrarModal('modalEventualidad');
                listar();
            } else {
                mostrarError('errorEventualidad', mensajeDeError(datos));
            }
        })
        .catch(() => mostrarError('errorEventualidad', 'No fue posible conectar con el servidor.'))
        .finally(() => {
            boton.disabled = false;
        });
}

function confirmarEliminar(eventualidad) {
    eventualidadAEliminar = eventualidad;
    mostrarError('errorEliminar', '');
    abrirModal('modalEliminar');
}

function eliminar() {
    let boton = document.getElementById('botonEliminar');
    boton.disabled = true;
    return llamarAPI('DELETE', '/api/eventualidades/' + eventualidadAEliminar.id)
        .then(datos => {
            if (datos.success) {
                cerrarModal('modalEliminar');
                listar();
            } else {
                mostrarError('errorEliminar', mensajeDeError(datos));
            }
        })
        .catch(() => mostrarError('errorEliminar', 'No fue posible conectar con el servidor.'))
        .finally(() => {
            boton.disabled = false;
        });
}
