function iniciarPagina() {
    if (localStorage.getItem('token') !== null) {
        window.location.href = 'menu.html';
    }
}

function mostrarAlerta(id, mensaje) {
    let alerta = document.getElementById(id);
    alerta.textContent = mensaje;
    alerta.hidden = false;
}

function ocultarAlertas() {
    document.getElementById('errorUsuario').hidden = true;
    document.getElementById('errorClave').hidden = true;
    document.getElementById('errorSesion').hidden = true;
}

function mostrarClave() {
    let clave = document.getElementById('clave');
    let boton = document.getElementById('botonVer');
    if (clave.type === 'password') {
        clave.type = 'text';
        boton.textContent = 'Ocultar';
    } else {
        clave.type = 'password';
        boton.textContent = 'Ver';
    }
}

function autenticar() {
    ocultarAlertas();
    let usuario = document.getElementById('usuario').value.trim();
    let clave = document.getElementById('clave').value;

    if (usuario === '') {
        mostrarAlerta('errorUsuario', 'Ingrese su usuario.');
        return;
    }
    if (clave === '') {
        mostrarAlerta('errorClave', 'Digite su contraseña.');
        return;
    }

    let boton = document.getElementById('botonIngresar');
    boton.disabled = true;
    boton.textContent = 'Iniciando sesión…';

    return iniciarSesion(usuario, clave)
        .catch(() => mostrarAlerta('errorSesion', 'No fue posible conectar con el servidor.'))
        .finally(() => {
            boton.disabled = false;
            boton.textContent = 'Iniciar sesión';
        });
}

function iniciarSesion(usuario, clave) {
    let url = APIURL + '/api/sesion';

    return fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ Usuario: usuario, Clave: clave })
    })
        .then(respuesta => respuesta.json())
        .then(datos => {
            if (datos.accessToken) {
                localStorage.setItem('token', datos.accessToken);
                localStorage.setItem('empresa', datos.empresaNombre);
                window.location.href = 'menu.html';
            } else {
                mostrarAlerta('errorSesion', 'Error 401: Credenciales incorrectas o faltantes.');
            }
        });
}
