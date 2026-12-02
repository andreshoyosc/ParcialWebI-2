let horarioSeleccionado = null;
let horarioAEliminar = null;

function iniciarPagina() {
    if (validarSesion()) {
        cargarProfesionales();
        listar();
    }
}

function cargarProfesionales() {
    return llamarAPI('GET', '/api/Profesionales')
        .then(datos => {
            llenarLista('profesional', datos.data, 'Selecciona el profesional');
            llenarLista('masivoProfesional', datos.data, 'Selecciona el profesional');
        })
        .catch(() => alert('No fue posible cargar los profesionales.'));
}

function listar() {
    return llamarAPI('GET', '/api/horarios-laboral')
        .then(datos => mostrarHorarios(datos.data))
        .catch(() => alert('No fue posible cargar los horarios.'));
}

function mostrarHorarios(horarios) {
    let tabla = document.getElementById('horarios');
    tabla.replaceChildren();

    if (horarios.length === 0) {
        mostrarTablaVacia(tabla, 6, 'Todavía no hay horarios registrados.');
        return;
    }

    for (const horario of horarios) {
        let almuerzo = 'No';
        if (horario.tieneAlmuerzo) {
            almuerzo = aHora(horario.horaInicioAlmuerzo) + ' a ' + aHora(horario.horaFinAlmuerzo);
        }

        let fila = tabla.insertRow(-1);
        fila.insertCell(-1).textContent = horario.profesionalNombre;
        fila.insertCell(-1).textContent = DIAS[horario.diaSemana];
        fila.insertCell(-1).textContent = aHora(horario.horaInicio);
        fila.insertCell(-1).textContent = aHora(horario.horaFin);
        fila.insertCell(-1).textContent = almuerzo;

        let acciones = fila.insertCell(-1);
        acciones.className = 'acciones';
        adicionarElementoAContenedor(crearBoton('Editar', function () { editar(horario); }), acciones);
        adicionarElementoAContenedor(crearBoton('Eliminar', function () { confirmarEliminar(horario); }), acciones);
    }
}

function mostrarAlmuerzo(idCasilla, idAlmuerzo) {
    let casilla = document.getElementById(idCasilla);
    document.getElementById(idAlmuerzo).hidden = !casilla.checked;
}

function conSegundos(hora) {
    if (hora === '') {
        return null;
    }
    return hora + ':00';
}

function nuevo() {
    horarioSeleccionado = null;
    document.getElementById('tituloModal').textContent = 'Nuevo horario';
    asignarValor('profesional', '');
    asignarValor('dia', '');
    asignarValor('horaInicio', '');
    asignarValor('horaFin', '');
    asignarValor('inicioAlmuerzo', '');
    asignarValor('finAlmuerzo', '');
    document.getElementById('profesional').disabled = false;
    document.getElementById('dia').disabled = false;
    document.getElementById('tieneAlmuerzo').checked = false;
    mostrarAlmuerzo('tieneAlmuerzo', 'almuerzo');
    mostrarError('errorHorario', '');
    abrirModal('modalHorario');
}

function editar(horario) {
    horarioSeleccionado = horario.id;
    document.getElementById('tituloModal').textContent = 'Editar horario';
    asignarValor('profesional', horario.profesionalId);
    asignarValor('dia', horario.diaSemana);
    asignarValor('horaInicio', aHora(horario.horaInicio));
    asignarValor('horaFin', aHora(horario.horaFin));
    asignarValor('inicioAlmuerzo', aHora(horario.horaInicioAlmuerzo));
    asignarValor('finAlmuerzo', aHora(horario.horaFinAlmuerzo));
    document.getElementById('profesional').disabled = true;
    document.getElementById('dia').disabled = true;
    document.getElementById('tieneAlmuerzo').checked = horario.tieneAlmuerzo;
    mostrarAlmuerzo('tieneAlmuerzo', 'almuerzo');
    mostrarError('errorHorario', '');
    abrirModal('modalHorario');
}

function guardar() {
    let tieneAlmuerzo = document.getElementById('tieneAlmuerzo').checked;
    let horario = {
        HoraInicio: conSegundos(leerValor('horaInicio')),
        HoraFin: conSegundos(leerValor('horaFin')),
        TieneAlmuerzo: tieneAlmuerzo,
        HoraInicioAlmuerzo: null,
        HoraFinAlmuerzo: null
    };
    if (tieneAlmuerzo) {
        horario.HoraInicioAlmuerzo = conSegundos(leerValor('inicioAlmuerzo'));
        horario.HoraFinAlmuerzo = conSegundos(leerValor('finAlmuerzo'));
    }

    let metodo = 'POST';
    let endPoint = '/api/horarios-laboral';
    if (horarioSeleccionado === null) {
        horario.ProfesionalId = Number(leerValor('profesional'));
        horario.DiaSemana = Number(leerValor('dia'));
    } else {
        metodo = 'PUT';
        endPoint = '/api/horarios-laboral/' + horarioSeleccionado;
    }

    let boton = document.getElementById('botonGuardar');
    boton.disabled = true;
    return llamarAPI(metodo, endPoint, horario)
        .then(datos => {
            if (datos.success) {
                cerrarModal('modalHorario');
                listar();
            } else {
                mostrarError('errorHorario', mensajeDeError(datos));
            }
        })
        .catch(() => mostrarError('errorHorario', 'No fue posible conectar con el servidor.'))
        .finally(() => {
            boton.disabled = false;
        });
}

function nuevoMasivo() {
    asignarValor('masivoProfesional', '');
    asignarValor('masivoHoraInicio', '');
    asignarValor('masivoHoraFin', '');
    asignarValor('masivoInicioAlmuerzo', '');
    asignarValor('masivoFinAlmuerzo', '');
    let casillas = document.getElementsByName('masivoDia');
    for (const casilla of casillas) {
        casilla.checked = true;
    }
    document.getElementById('masivoTieneAlmuerzo').checked = false;
    mostrarAlmuerzo('masivoTieneAlmuerzo', 'masivoAlmuerzo');
    mostrarError('errorMasivo', '');
    abrirModal('modalMasivo');
}

function guardarMasivo() {
    let dias = [];
    let casillas = document.getElementsByName('masivoDia');
    for (const casilla of casillas) {
        if (casilla.checked) {
            dias.push(Number(casilla.value));
        }
    }
    if (dias.length === 0) {
        mostrarError('errorMasivo', 'Selecciona al menos un día.');
        return;
    }

    let tieneAlmuerzo = document.getElementById('masivoTieneAlmuerzo').checked;
    let horarios = {
        ProfesionalId: Number(leerValor('masivoProfesional')),
        Dias: dias,
        HoraInicio: conSegundos(leerValor('masivoHoraInicio')),
        HoraFin: conSegundos(leerValor('masivoHoraFin')),
        TieneAlmuerzo: tieneAlmuerzo,
        HoraInicioAlmuerzo: null,
        HoraFinAlmuerzo: null
    };
    if (tieneAlmuerzo) {
        horarios.HoraInicioAlmuerzo = conSegundos(leerValor('masivoInicioAlmuerzo'));
        horarios.HoraFinAlmuerzo = conSegundos(leerValor('masivoFinAlmuerzo'));
    }

    let boton = document.getElementById('botonMasivo');
    boton.disabled = true;
    return llamarAPI('POST', '/api/horarios-laboral/masivo', horarios)
        .then(datos => {
            if (datos.success) {
                cerrarModal('modalMasivo');
                listar();
            } else {
                mostrarError('errorMasivo', mensajeDeError(datos));
            }
        })
        .catch(() => mostrarError('errorMasivo', 'No fue posible conectar con el servidor.'))
        .finally(() => {
            boton.disabled = false;
        });
}

function confirmarEliminar(horario) {
    horarioAEliminar = horario;
    mostrarError('errorEliminar', '');
    abrirModal('modalEliminar');
}

function eliminar() {
    let boton = document.getElementById('botonEliminar');
    boton.disabled = true;
    return llamarAPI('DELETE', '/api/horarios-laboral/' + horarioAEliminar.id)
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
