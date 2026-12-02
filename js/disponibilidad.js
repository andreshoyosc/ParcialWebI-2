let servicios = [];
let profesionales = [];

function iniciarPagina() {
    if (validarSesion()) {
        cargarListas();
        limpiarTabla();
    }
}

function cargarListas() {
    llamarAPI('GET', '/api/Servicios')
        .then(datos => {
            servicios = datos.data;
            llenarLista('servicio', servicios, 'Selecciona el servicio');
        })
        .catch(() => alert('No fue posible cargar los servicios.'));

    llamarAPI('GET', '/api/Profesionales')
        .then(datos => {
            profesionales = datos.data;
            llenarLista('profesional', profesionales, 'Todos los profesionales');
        })
        .catch(() => alert('No fue posible cargar los profesionales.'));
}

function limpiarTabla() {
    let tabla = document.getElementById('horarios');
    tabla.replaceChildren();
    mostrarTablaVacia(tabla, 6, 'No hay horarios para mostrar.');
}

function horaDe(texto) {
    return texto.substring(11, 16);
}

function agregarFila(hora, profesional, servicio, duracion, disponible) {
    let tabla = document.getElementById('horarios');
    let fila = tabla.insertRow(-1);
    fila.insertCell(-1).textContent = hora;
    fila.insertCell(-1).textContent = profesional;
    fila.insertCell(-1).textContent = servicio;
    fila.insertCell(-1).textContent = duracion;
    if (disponible) {
        fila.insertCell(-1).textContent = 'Disponible';
    } else {
        fila.insertCell(-1).textContent = 'Ocupado';
    }
    return fila;
}

function consultar() {
    let fecha = leerValor('fecha');
    let servicioId = leerValor('servicio');
    let profesionalId = leerValor('profesional');

    if (fecha === '' || servicioId === '') {
        return;
    }

    let endPoint = '/api/agenda?fecha=' + fecha + '&servicioId=' + servicioId;
    let nombreProfesional = 'Cualquier profesional';
    if (profesionalId !== '') {
        endPoint = endPoint + '&profesionalId=' + profesionalId;
        nombreProfesional = textoDe(buscarPorId(profesionales, profesionalId));
    }
    let servicio = buscarPorId(servicios, servicioId);

    return llamarAPI('GET', endPoint)
        .then(datos => {
            if (!datos.success) {
                document.getElementById('mensajeError').textContent = mensajeDeError(datos);
                abrirModal('modalError');
                return;
            }

            let lista = document.getElementById('horario');
            lista.replaceChildren();
            adicionarElementoAContenedor(crearOpcion('', 'Selecciona un horario'), lista);

            let tabla = document.getElementById('horarios');
            tabla.replaceChildren();
            document.getElementById('textoConsulta').textContent = 'Horarios disponibles el ' + fecha + ' para ' + servicio.nombre + '.';

            if (datos.data.length === 0) {
                mostrarTablaVacia(tabla, 6, 'No hay horarios para mostrar.');
                abrirModal('modalSinDisponibilidad');
                return;
            }

            for (const horario of datos.data) {
                let hora = horaDe(horario.fecha);
                adicionarElementoAContenedor(crearOpcion(hora, hora), lista);

                let fila = agregarFila(hora, nombreProfesional, servicio.nombre, servicio.duracion + ' min', true);
                let acciones = fila.insertCell(-1);
                acciones.className = 'acciones';
                adicionarElementoAContenedor(crearBoton('Elegir', function () { irAReservar(fecha, hora, servicioId); }), acciones);
                adicionarElementoAContenedor(crearBoton('Detalle', function () {
                    alert('Fecha: ' + fecha + '\nHora: ' + hora + '\nProfesional: ' + nombreProfesional + '\nServicio: ' + servicio.nombre + '\nDuración: ' + servicio.duracion + ' min');
                }), acciones);
            }
        })
        .catch(() => {
            document.getElementById('mensajeError').textContent = 'No fue posible conectar con el servidor.';
            abrirModal('modalError');
        });
}

function consultarAgenda() {
    let fecha = leerValor('fechaAgenda');
    return llamarAPI('GET', '/api/agenda/' + fecha)
        .then(datos => {
            if (!datos.success) {
                mostrarError('errorAgenda', mensajeDeError(datos));
                return;
            }

            cerrarModal('modalAgenda');
            let tabla = document.getElementById('horarios');
            tabla.replaceChildren();
            document.getElementById('textoConsulta').textContent = 'Agenda del ' + fecha + '.';

            if (datos.data.length === 0) {
                mostrarTablaVacia(tabla, 6, 'No hay horarios para mostrar.');
                abrirModal('modalSinDisponibilidad');
                return;
            }

            for (const agenda of datos.data) {
                for (const espacio of agenda.slots) {
                    let hora = horaDe(espacio.horaInicio) + ' - ' + horaDe(espacio.horaFin);
                    let fila = agregarFila(hora, agenda.profesionalNombre, '', '', espacio.disponible);
                    let acciones = fila.insertCell(-1);
                    acciones.className = 'acciones';
                    if (espacio.disponible) {
                        let horaInicio = horaDe(espacio.horaInicio);
                        adicionarElementoAContenedor(crearBoton('Elegir', function () { irAReservar(fecha, horaInicio, ''); }), acciones);
                    }
                }
            }
        })
        .catch(() => mostrarError('errorAgenda', 'No fue posible conectar con el servidor.'));
}

function irAReservar(fecha, hora, servicioId) {
    window.location.href = 'reservas.html?fecha=' + fecha + 'T' + hora + '&servicio=' + servicioId;
}

function reservar() {
    irAReservar(leerValor('fecha'), leerValor('horario'), leerValor('servicio'));
}
