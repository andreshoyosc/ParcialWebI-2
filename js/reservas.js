let reservaSeleccionada = null;
let reservaACancelar = null;

function iniciarPagina() {
    if (validarSesion()) {
        cargarClientes();
        cargarProfesionales();
        cargarServicios().then(() => revisarParametros());
        listar();
    }
}

function cargarClientes() {
    return llamarAPI('GET', '/api/Clientes')
        .then(datos => {
            llenarLista('cliente', datos.data, 'Selecciona el cliente');
            llenarLista('editarCliente', datos.data, 'Selecciona el cliente');
        })
        .catch(() => alert('No fue posible cargar los clientes.'));
}

function cargarServicios() {
    return llamarAPI('GET', '/api/Servicios')
        .then(datos => {
            llenarLista('servicio', datos.data, 'Selecciona el servicio');
            llenarLista('editarServicio', datos.data, 'Selecciona el servicio');
        })
        .catch(() => alert('No fue posible cargar los servicios.'));
}

function cargarProfesionales() {
    return llamarAPI('GET', '/api/Profesionales')
        .then(datos => llenarLista('editarProfesional', datos.data, 'Selecciona el profesional'))
        .catch(() => alert('No fue posible cargar los profesionales.'));
}

function revisarParametros() {
    let parametros = new URLSearchParams(window.location.search);
    let fecha = parametros.get('fecha');
    if (fecha !== null) {
        nueva(fecha, parametros.get('servicio'));
    }
}

function listar() {
    let fechaInicio = leerValor('fechaInicio');
    let fechaFin = leerValor('fechaFin');
    let endPoint = '/api/Reservas?FechaInicio=' + fechaInicio + '&FechaFin=' + fechaFin;

    return llamarAPI('GET', endPoint)
        .then(datos => mostrarReservas(datos.data))
        .catch(() => alert('No fue posible cargar las reservas.'));
}

function filtrar() {
    let fechaInicio = leerValor('fechaInicio');
    let fechaFin = leerValor('fechaFin');
    let texto = '';
    if (fechaInicio !== '') {
        texto = 'Reservas desde el ' + fechaInicio + '. ';
    }
    if (fechaFin !== '') {
        texto = texto + 'Reservas hasta el ' + fechaFin + '.';
    }
    document.getElementById('textoFiltro').textContent = texto;
    cerrarModal('modalFiltro');
    listar();
}

function mostrarReservas(reservas) {
    let tabla = document.getElementById('reservas');
    tabla.replaceChildren();

    if (reservas.length === 0) {
        mostrarTablaVacia(tabla, 6, 'No hay reservas para mostrar.');
        return;
    }

    for (const reserva of reservas) {
        let fila = tabla.insertRow(-1);
        fila.insertCell(-1).textContent = aFecha(reserva.fecha) + ' ' + aHora(reserva.horaInicio);
        fila.insertCell(-1).textContent = textoDe(reserva.cliente);
        fila.insertCell(-1).textContent = textoDe(reserva.servicio);
        fila.insertCell(-1).textContent = textoDe(reserva.profesional);
        fila.insertCell(-1).textContent = ESTADOS[reserva.estado];

        let acciones = fila.insertCell(-1);
        acciones.className = 'acciones';
        if (reserva.estado !== 1) {
            adicionarElementoAContenedor(crearBoton('Editar', function () { editar(reserva); }), acciones);
            adicionarElementoAContenedor(crearBoton('Cancelar', function () { confirmarCancelar(reserva); }), acciones);
        }
    }
}

function cambiarTipoCliente() {
    let esNuevo = document.getElementById('esNuevo').checked;
    document.getElementById('clienteRegistrado').hidden = esNuevo;
    document.getElementById('clienteNuevo').hidden = !esNuevo;
    document.getElementById('cliente').required = !esNuevo;
    document.getElementById('documento').required = esNuevo;
    document.getElementById('nombres').required = esNuevo;
    document.getElementById('apellidos').required = esNuevo;
    document.getElementById('fechaNacimiento').required = esNuevo;
    document.getElementById('celular').required = esNuevo;
    document.getElementById('correo').required = esNuevo;
}

function nueva(fecha, servicioId) {
    asignarValor('cliente', '');
    asignarValor('documento', '');
    asignarValor('nombres', '');
    asignarValor('apellidos', '');
    asignarValor('fechaNacimiento', '');
    asignarValor('celular', '');
    asignarValor('correo', '');
    asignarValor('servicio', servicioId);
    asignarValor('fecha', fecha);
    document.getElementById('esNuevo').checked = false;
    cambiarTipoCliente();
    mostrarError('errorNueva', '');
    abrirModal('modalNueva');
}

function guardarNueva() {
    let reserva = {
        Fecha: leerValor('fecha') + ':00',
        ServicioId: Number(leerValor('servicio'))
    };

    if (document.getElementById('esNuevo').checked) {
        reserva.Documento = leerValor('documento');
        reserva.Nombres = leerValor('nombres');
        reserva.Apellidos = leerValor('apellidos');
        reserva.FechaNacimiento = leerValor('fechaNacimiento');
        reserva.Celular = leerValor('celular');
        reserva.Correo = leerValor('correo');
    } else {
        reserva.ClienteId = Number(leerValor('cliente'));
    }

    let boton = document.getElementById('botonNueva');
    boton.disabled = true;
    return llamarAPI('POST', '/api/Reservas', reserva)
        .then(datos => {
            if (datos.success) {
                cerrarModal('modalNueva');
                cargarClientes();
                listar();
            } else {
                mostrarError('errorNueva', mensajeDeError(datos));
            }
        })
        .catch(() => mostrarError('errorNueva', 'No fue posible conectar con el servidor.'))
        .finally(() => {
            boton.disabled = false;
        });
}

function editar(reserva) {
    reservaSeleccionada = reserva.id;
    asignarValor('editarFecha', aFecha(reserva.fecha) + 'T' + aHora(reserva.horaInicio));
    asignarValor('editarServicio', reserva.servicioId);
    asignarValor('editarProfesional', reserva.profesionalId);
    asignarValor('editarCliente', reserva.clienteId);
    mostrarError('errorEditar', '');
    abrirModal('modalEditar');
}

function guardarEdicion() {
    let reserva = {
        Fecha: leerValor('editarFecha') + ':00',
        ServicioId: Number(leerValor('editarServicio')),
        ClienteId: Number(leerValor('editarCliente'))
    };
    if (leerValor('editarProfesional') !== '') {
        reserva.ProfesionalId = Number(leerValor('editarProfesional'));
    }

    let boton = document.getElementById('botonEditar');
    boton.disabled = true;
    return llamarAPI('PUT', '/api/Reservas/' + reservaSeleccionada, reserva)
        .then(datos => {
            if (datos.success) {
                cerrarModal('modalEditar');
                listar();
            } else {
                mostrarError('errorEditar', mensajeDeError(datos));
            }
        })
        .catch(() => mostrarError('errorEditar', 'No fue posible conectar con el servidor.'))
        .finally(() => {
            boton.disabled = false;
        });
}

function confirmarCancelar(reserva) {
    reservaACancelar = reserva;
    asignarValor('motivo', '');
    mostrarError('errorCancelar', '');
    abrirModal('modalCancelar');
}

function cancelar() {
    let boton = document.getElementById('botonCancelar');
    boton.disabled = true;
    return llamarAPI('DELETE', '/api/Reservas/' + reservaACancelar.id, { MotivoOtro: leerValor('motivo') })
        .then(datos => {
            if (datos.success) {
                cerrarModal('modalCancelar');
                listar();
            } else {
                mostrarError('errorCancelar', mensajeDeError(datos));
            }
        })
        .catch(() => mostrarError('errorCancelar', 'No fue posible conectar con el servidor.'))
        .finally(() => {
            boton.disabled = false;
        });
}
