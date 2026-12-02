let profesionalSeleccionado = null;
let profesionalAEliminar = null;

function iniciarPagina() {
    if (validarSesion()) {
        cargarEspecialidades();
        listar();
    }
}

function cargarEspecialidades() {
    return llamarAPI('GET', '/api/Especialidades')
        .then(datos => llenarLista('especialidad', datos.data, 'Selecciona la especialidad'))
        .catch(() => alert('No fue posible cargar las especialidades.'));
}

function listar() {
    return llamarAPI('GET', '/api/Profesionales?soloActivos=false')
        .then(datos => mostrarProfesionales(datos.data))
        .catch(() => alert('No fue posible cargar los profesionales.'));
}

function mostrarProfesionales(profesionales) {
    let tabla = document.getElementById('profesionales');
    tabla.replaceChildren();

    if (profesionales.length === 0) {
        mostrarTablaVacia(tabla, 7, 'Todavía no hay profesionales registrados.');
        return;
    }

    for (const profesional of profesionales) {
        let estado = 'Inactivo';
        if (profesional.estado) {
            estado = 'Activo';
        }

        let fila = tabla.insertRow(-1);
        fila.insertCell(-1).textContent = profesional.documento;
        fila.insertCell(-1).textContent = profesional.nombres;
        fila.insertCell(-1).textContent = profesional.apellidos;
        fila.insertCell(-1).textContent = textoDe(profesional.especialidad);
        fila.insertCell(-1).textContent = profesional.porcentaje + ' %';
        fila.insertCell(-1).textContent = estado;

        let acciones = fila.insertCell(-1);
        acciones.className = 'acciones';
        adicionarElementoAContenedor(crearBoton('Editar', function () { editar(profesional); }), acciones);
        adicionarElementoAContenedor(crearBoton('Eliminar', function () { confirmarEliminar(profesional); }), acciones);
    }
}

function nuevo() {
    profesionalSeleccionado = null;
    document.getElementById('tituloModal').textContent = 'Nuevo profesional';
    asignarValor('documento', '');
    asignarValor('nombres', '');
    asignarValor('apellidos', '');
    asignarValor('fechaNacimiento', '');
    asignarValor('porcentaje', '');
    asignarValor('especialidad', '');
    document.getElementById('especialidad').disabled = false;
    document.getElementById('estado').checked = true;
    mostrarError('errorProfesional', '');
    abrirModal('modalProfesional');
}

function editar(profesional) {
    profesionalSeleccionado = profesional.id;
    document.getElementById('tituloModal').textContent = 'Editar profesional';
    asignarValor('documento', profesional.documento);
    asignarValor('nombres', profesional.nombres);
    asignarValor('apellidos', profesional.apellidos);
    asignarValor('fechaNacimiento', aFecha(profesional.fechaNacimiento));
    asignarValor('porcentaje', profesional.porcentaje);
    asignarValor('especialidad', profesional.especialidadId);
    document.getElementById('especialidad').disabled = true;
    document.getElementById('estado').checked = profesional.estado;
    mostrarError('errorProfesional', '');
    abrirModal('modalProfesional');
}

function guardar() {
    let profesional = {
        Documento: leerValor('documento'),
        Nombres: leerValor('nombres'),
        Apellidos: leerValor('apellidos'),
        FechaNacimiento: leerFecha('fechaNacimiento'),
        Porcentaje: Number(leerValor('porcentaje')),
        Estado: document.getElementById('estado').checked
    };

    let metodo = 'POST';
    let endPoint = '/api/Profesionales';
    if (profesionalSeleccionado === null) {
        profesional.Especialidad = Number(leerValor('especialidad'));
    } else {
        metodo = 'PUT';
        endPoint = '/api/Profesionales/' + profesionalSeleccionado;
    }

    let boton = document.getElementById('botonGuardar');
    boton.disabled = true;
    return llamarAPI(metodo, endPoint, profesional)
        .then(datos => {
            if (datos.success) {
                cerrarModal('modalProfesional');
                listar();
            } else {
                mostrarError('errorProfesional', mensajeDeError(datos));
            }
        })
        .catch(() => mostrarError('errorProfesional', 'No fue posible conectar con el servidor.'))
        .finally(() => {
            boton.disabled = false;
        });
}

function confirmarEliminar(profesional) {
    profesionalAEliminar = profesional;
    mostrarError('errorEliminar', '');
    abrirModal('modalEliminar');
}

function eliminar() {
    let boton = document.getElementById('botonEliminar');
    boton.disabled = true;
    return llamarAPI('DELETE', '/api/Profesionales/' + profesionalAEliminar.id)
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
