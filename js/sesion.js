function validarSesion() {
    if (localStorage.getItem('token') === null) {
        window.location.href = 'iniciarsesion.html';
        return false;
    }
    document.getElementById('gestor').textContent = localStorage.getItem('empresa');
    return true;
}

function cerrarSesion() {
    localStorage.removeItem('token');
    localStorage.removeItem('empresa');
    window.location.href = 'iniciarsesion.html';
}

function llamarAPI(metodo, endPoint, cuerpo) {
    let opciones = {
        method: metodo,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + localStorage.getItem('token')
        }
    };
    if (cuerpo !== undefined) {
        opciones.body = JSON.stringify(cuerpo);
    }

    return fetch(APIURL + endPoint, opciones)
        .then(respuesta => {
            if (respuesta.status === 401) {
                alert('La sesión expiró. Inicia sesión de nuevo.');
                cerrarSesion();
            }
            return respuesta.json();
        });
}

function mensajeDeError(datos) {
    if (datos.errors) {
        let campos = Object.keys(datos.errors);
        return 'Revisa estos campos: ' + campos.join(', ') + '.';
    }
    if (datos.message.indexOf('Could not save changes') === 0) {
        return 'No fue posible guardar. Puede que el documento, el celular o el correo ya estén registrados.';
    }
    return datos.message;
}

function abrirModal(id) {
    document.getElementById(id).hidden = false;
}

function cerrarModal(id) {
    document.getElementById(id).hidden = true;
}

function mostrarError(id, mensaje) {
    document.getElementById(id).textContent = mensaje;
}

function aFecha(texto) {
    if (!texto) {
        return '';
    }
    return texto.substring(0, 10);
}

function aHora(texto) {
    if (!texto) {
        return '';
    }
    return texto.substring(0, 5);
}

function aFechaHora(texto) {
    if (!texto) {
        return '';
    }
    return texto.substring(0, 16);
}
