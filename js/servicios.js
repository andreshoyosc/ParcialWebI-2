let especialidades = [];
let servicioSeleccionado = null;
let servicioAEliminar = null;

function iniciarPagina() {
    if (validarSesion()) {
        cargarEspecialidades().then(() => listar());
    }
}

function cargarEspecialidades() {
    return llamarAPI('GET', '/api/Especialidades')
        .then(datos => {
            especialidades = datos.data;
            llenarLista('especialidad', especialidades, 'Selecciona');
        })
        .catch(() => alert('No fue posible cargar las especialidades.'));
}

function listar() {
    return llamarAPI('GET', '/api/Servicios')
        .then(datos => mostrarServicios(datos.data))
        .catch(() => alert('No fue posible cargar los servicios.'));
}

function mostrarServicios(servicios) {
    let tabla = document.getElementById('servicios');
    tabla.replaceChildren();

    if (servicios.length === 0) {
        mostrarTablaVacia(tabla, 6, 'Todavía no hay servicios registrados.');
        return;
    }

    for (const servicio of servicios) {
        let especialidad = buscarPorId(especialidades, servicio.especialidadId);
        let nombreEspecialidad = '';
        if (especialidad !== null) {
            nombreEspecialidad = especialidad.nombre;
        }
        let activo = 'No';
        if (servicio.activo) {
            activo = 'Sí';
        }

        let fila = tabla.insertRow(-1);
        fila.insertCell(-1).textContent = servicio.nombre;
        fila.insertCell(-1).textContent = nombreEspecialidad;
        fila.insertCell(-1).textContent = '$' + servicio.precio;
        fila.insertCell(-1).textContent = servicio.duracion + ' min';
        fila.insertCell(-1).textContent = activo;

        let acciones = fila.insertCell(-1);
        acciones.className = 'acciones';
        adicionarElementoAContenedor(crearBoton('Editar', function () { editar(servicio); }), acciones);
        adicionarElementoAContenedor(crearBoton('Eliminar', function () { confirmarEliminar(servicio); }), acciones);
    }
}

function nuevo() {
    servicioSeleccionado = null;
    document.getElementById('tituloModal').textContent = 'Nuevo servicio';
    asignarValor('nombre', '');
    asignarValor('descripcion', '');
    asignarValor('precio', '');
    asignarValor('duracion', '');
    asignarValor('especialidad', '');
    document.getElementById('descripcion').disabled = false;
    document.getElementById('especialidad').disabled = false;
    document.getElementById('activo').checked = true;
    document.getElementById('activo').disabled = true;
    mostrarError('errorServicio', '');
    abrirModal('modalServicio');
}

function editar(servicio) {
    servicioSeleccionado = servicio.id;
    document.getElementById('tituloModal').textContent = 'Editar servicio';
    asignarValor('nombre', servicio.nombre);
    asignarValor('descripcion', servicio.descripcion);
    asignarValor('precio', servicio.precio);
    asignarValor('duracion', servicio.duracion);
    asignarValor('especialidad', servicio.especialidadId);
    document.getElementById('descripcion').disabled = true;
    document.getElementById('especialidad').disabled = true;
    document.getElementById('activo').checked = servicio.activo;
    document.getElementById('activo').disabled = false;
    mostrarError('errorServicio', '');
    abrirModal('modalServicio');
}

function guardar() {
    let servicio = {
        Nombre: leerValor('nombre'),
        Precio: Number(leerValor('precio')),
        Duracion: Number(leerValor('duracion'))
    };

    let metodo = 'POST';
    let endPoint = '/api/Servicios';
    if (servicioSeleccionado === null) {
        servicio.Descripcion = leerValor('descripcion');
        servicio.Especialidad = Number(leerValor('especialidad'));
    } else {
        metodo = 'PUT';
        endPoint = '/api/Servicios/' + servicioSeleccionado;
        servicio.Activo = document.getElementById('activo').checked;
    }

    let boton = document.getElementById('botonGuardar');
    boton.disabled = true;
    return llamarAPI(metodo, endPoint, servicio)
        .then(datos => {
            if (datos.success) {
                cerrarModal('modalServicio');
                listar();
            } else {
                mostrarError('errorServicio', mensajeDeError(datos));
            }
        })
        .catch(() => mostrarError('errorServicio', 'No fue posible conectar con el servidor.'))
        .finally(() => {
            boton.disabled = false;
        });
}

function confirmarEliminar(servicio) {
    servicioAEliminar = servicio;
    mostrarError('errorEliminar', '');
    abrirModal('modalEliminar');
}

function eliminar() {
    let boton = document.getElementById('botonEliminar');
    boton.disabled = true;
    return llamarAPI('DELETE', '/api/Servicios/' + servicioAEliminar.id)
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
