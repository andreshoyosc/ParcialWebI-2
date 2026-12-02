let especialidadSeleccionada = null;
let especialidadAEliminar = null;

function iniciarPagina() {
    if (validarSesion()) {
        listar();
    }
}

function listar() {
    return llamarAPI('GET', '/api/Especialidades')
        .then(datos => mostrarEspecialidades(datos.data))
        .catch(() => alert('No fue posible cargar las especialidades.'));
}

function mostrarEspecialidades(especialidades) {
    let tabla = document.getElementById('especialidades');
    tabla.replaceChildren();

    if (especialidades.length === 0) {
        mostrarTablaVacia(tabla, 2, 'Todavía no hay especialidades registradas.');
        return;
    }

    for (const especialidad of especialidades) {
        let fila = tabla.insertRow(-1);
        fila.insertCell(-1).textContent = especialidad.nombre;

        let acciones = fila.insertCell(-1);
        acciones.className = 'acciones';
        adicionarElementoAContenedor(crearBoton('Editar', function () { editar(especialidad); }), acciones);
        adicionarElementoAContenedor(crearBoton('Eliminar', function () { confirmarEliminar(especialidad); }), acciones);
    }
}

function nuevo() {
    especialidadSeleccionada = null;
    document.getElementById('tituloModal').textContent = 'Nueva especialidad';
    asignarValor('nombre', '');
    mostrarError('errorEspecialidad', '');
    abrirModal('modalEspecialidad');
}

function editar(especialidad) {
    especialidadSeleccionada = especialidad.id;
    document.getElementById('tituloModal').textContent = 'Editar especialidad';
    asignarValor('nombre', especialidad.nombre);
    mostrarError('errorEspecialidad', '');
    abrirModal('modalEspecialidad');
}

function guardar() {
    let especialidad = {
        Nombre: leerValor('nombre')
    };

    let metodo = 'POST';
    let endPoint = '/api/Especialidades';
    if (especialidadSeleccionada !== null) {
        metodo = 'PUT';
        endPoint = '/api/Especialidades/' + especialidadSeleccionada;
    }

    let boton = document.getElementById('botonGuardar');
    boton.disabled = true;
    return llamarAPI(metodo, endPoint, especialidad)
        .then(datos => {
            if (datos.success) {
                cerrarModal('modalEspecialidad');
                listar();
            } else {
                mostrarError('errorEspecialidad', mensajeDeError(datos));
            }
        })
        .catch(() => mostrarError('errorEspecialidad', 'No fue posible conectar con el servidor.'))
        .finally(() => {
            boton.disabled = false;
        });
}

function confirmarEliminar(especialidad) {
    especialidadAEliminar = especialidad;
    mostrarError('errorEliminar', '');
    abrirModal('modalEliminar');
}

function eliminar() {
    let boton = document.getElementById('botonEliminar');
    boton.disabled = true;
    return llamarAPI('DELETE', '/api/Especialidades/' + especialidadAEliminar.id)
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
