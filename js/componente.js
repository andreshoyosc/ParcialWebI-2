function crearElemento(tag) {
    let nodo = document.createElement(tag);
    return nodo;
}

function crearNodoConTexto(tag, texto) {
    let nodo = crearElemento(tag);
    nodo.textContent = texto;
    return nodo;
}

function adicionarElementoAContenedor(elemento, contenedor) {
    contenedor.appendChild(elemento);
}

function crearBoton(texto, accion) {
    let boton = crearNodoConTexto('button', texto);
    boton.type = 'button';
    boton.className = 'accion';
    boton.onclick = accion;
    return boton;
}

function crearOpcion(valor, texto) {
    let opcion = crearNodoConTexto('option', texto);
    opcion.value = valor;
    return opcion;
}

function textoDe(elemento) {
    if (elemento === null) {
        return '';
    }
    if (elemento.nombre) {
        return elemento.nombre;
    }
    return elemento.nombres + ' ' + elemento.apellidos;
}

function llenarLista(idLista, elementos, textoInicial) {
    let lista = document.getElementById(idLista);
    lista.replaceChildren();
    adicionarElementoAContenedor(crearOpcion('', textoInicial), lista);
    for (const elemento of elementos) {
        adicionarElementoAContenedor(crearOpcion(elemento.id, textoDe(elemento)), lista);
    }
}

function mostrarTablaVacia(tabla, columnas, texto) {
    let fila = tabla.insertRow(-1);
    let columna = fila.insertCell(0);
    columna.colSpan = columnas;
    columna.className = 'vacio';
    columna.textContent = texto;
}

function buscarPorId(lista, id) {
    for (const elemento of lista) {
        if (elemento.id == id) {
            return elemento;
        }
    }
    return null;
}

function leerValor(id) {
    return document.getElementById(id).value.trim();
}

function leerFecha(id) {
    let fecha = leerValor(id);
    if (fecha === '') {
        return null;
    }
    return fecha;
}

function asignarValor(id, valor) {
    if (valor === null || valor === undefined) {
        valor = '';
    }
    document.getElementById(id).value = valor;
}
