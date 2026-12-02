let clienteSeleccionado = null;
let clienteAEliminar = null;

function iniciarPagina() {
    if (validarSesion()) {
        listar();
    }
}

function listar() {
    asignarValor('buscarDocumento', '');
    return llamarAPI('GET', '/api/Clientes')
        .then(datos => mostrarClientes(datos.data))
        .catch(() => alert('No fue posible cargar los clientes.'));
}

function buscar() {
    let documento = leerValor('buscarDocumento');
    return llamarAPI('GET', '/api/Clientes/' + documento)
        .then(datos => {
            if (datos.success) {
                mostrarClientes([datos.data]);
            } else {
                alert('No se encontró un cliente con ese documento.');
            }
        })
        .catch(() => alert('No fue posible consultar el cliente.'));
}

function mostrarClientes(clientes) {
    let tabla = document.getElementById('clientes');
    tabla.replaceChildren();

    if (clientes.length === 0) {
        mostrarTablaVacia(tabla, 6, 'Todavía no hay clientes registrados.');
        return;
    }

    for (const cliente of clientes) {
        let fila = tabla.insertRow(-1);
        fila.insertCell(-1).textContent = cliente.documento;
        fila.insertCell(-1).textContent = cliente.nombres;
        fila.insertCell(-1).textContent = cliente.apellidos;
        fila.insertCell(-1).textContent = cliente.celular;
        fila.insertCell(-1).textContent = cliente.correo;

        let acciones = fila.insertCell(-1);
        acciones.className = 'acciones';
        adicionarElementoAContenedor(crearBoton('Editar', function () { editar(cliente); }), acciones);
        adicionarElementoAContenedor(crearBoton('Eliminar', function () { confirmarEliminar(cliente); }), acciones);
    }
}

function nuevo() {
    clienteSeleccionado = null;
    document.getElementById('tituloModal').textContent = 'Nuevo cliente';
    asignarValor('documento', '');
    asignarValor('nombres', '');
    asignarValor('apellidos', '');
    asignarValor('fechaNacimiento', '');
    asignarValor('celular', '');
    asignarValor('correo', '');
    mostrarError('errorCliente', '');
    abrirModal('modalCliente');
}

function editar(cliente) {
    clienteSeleccionado = cliente.id;
    document.getElementById('tituloModal').textContent = 'Editar cliente';
    asignarValor('documento', cliente.documento);
    asignarValor('nombres', cliente.nombres);
    asignarValor('apellidos', cliente.apellidos);
    asignarValor('fechaNacimiento', aFecha(cliente.fechaNacimiento));
    asignarValor('celular', cliente.celular);
    asignarValor('correo', cliente.correo);
    mostrarError('errorCliente', '');
    abrirModal('modalCliente');
}

function guardar() {
    let cliente = {
        Documento: leerValor('documento'),
        Nombres: leerValor('nombres'),
        Apellidos: leerValor('apellidos'),
        FechaNacimiento: leerFecha('fechaNacimiento'),
        Celular: leerValor('celular'),
        Correo: leerValor('correo')
    };

    let metodo = 'POST';
    let endPoint = '/api/Clientes';
    if (clienteSeleccionado !== null) {
        metodo = 'PUT';
        endPoint = '/api/Clientes/' + clienteSeleccionado;
    }

    let boton = document.getElementById('botonGuardar');
    boton.disabled = true;
    return llamarAPI(metodo, endPoint, cliente)
        .then(datos => {
            if (datos.success) {
                cerrarModal('modalCliente');
                listar();
            } else {
                mostrarError('errorCliente', mensajeDeError(datos));
            }
        })
        .catch(() => mostrarError('errorCliente', 'No fue posible conectar con el servidor.'))
        .finally(() => {
            boton.disabled = false;
        });
}

function confirmarEliminar(cliente) {
    clienteAEliminar = cliente;
    mostrarError('errorEliminar', '');
    abrirModal('modalEliminar');
}

function eliminar() {
    let boton = document.getElementById('botonEliminar');
    boton.disabled = true;
    return llamarAPI('DELETE', '/api/Clientes/' + clienteAEliminar.id)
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
