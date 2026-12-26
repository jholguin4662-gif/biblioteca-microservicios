// ==========================================
// CONFIGURACIÓN DE LAS API
// ==========================================

// Direcciones de los tres microservicios.
const API_USUARIOS = 'http://localhost:3001/api/usuarios';
const API_LIBROS = 'http://localhost:3002/api/libros';
const API_PRESTAMOS = 'http://localhost:3003/api/prestamos';

// Variables para almacenar los datos consultados.
let usuarios = [];
let libros = [];
let prestamos = [];

// ==========================================
// FUNCIONES GENERALES
// ==========================================

// Realizar solicitudes HTTP y manejar posibles errores.
async function solicitarAPI(url, opciones = {}) {
    const respuesta = await fetch(url, {
        ...opciones,
        headers: {
            'Content-Type': 'application/json',
            ...opciones.headers
        }
    });

    const texto = await respuesta.text();

    let datos = {};

    if (texto) {
        try {
            datos = JSON.parse(texto);
        } catch {
            datos = { mensaje: texto };
        }
    }

    if (!respuesta.ok) {
        throw new Error(
            datos.mensaje ||
            datos.error ||
            datos.message ||
            `Error en la solicitud: ${respuesta.status}`
        );
    }

    return datos;
}

// Obtener un arreglo aunque la API devuelva los datos dentro de una propiedad.
function obtenerLista(datos) {
    if (Array.isArray(datos)) {
        return datos;
    }

    if (datos && Array.isArray(datos.usuarios)) {
        return datos.usuarios;
    }

    if (datos && Array.isArray(datos.libros)) {
        return datos.libros;
    }

    if (datos && Array.isArray(datos.prestamos)) {
        return datos.prestamos;
    }

    if (datos && Array.isArray(datos.data)) {
        return datos.data;
    }

    if (datos && Array.isArray(datos.rows)) {
        return datos.rows;
    }

    return [];
}

// Evitar que los datos recibidos se interpreten como HTML.
function escaparHTML(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, caracter => {
        const entidades = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };

        return entidades[caracter];
    });
}

// Mostrar mensajes de éxito, error o información.
let temporizadorMensaje;

function mostrarMensaje(texto, tipo = 'info') {
    const elemento = document.getElementById('mensaje');

    elemento.textContent = texto;
    elemento.className = `mensaje mostrar ${tipo}`;

    clearTimeout(temporizadorMensaje);

    temporizadorMensaje = setTimeout(() => {
        elemento.className = 'mensaje';
    }, 3500);
}

// Formatear fechas para mostrarlas en pantalla.
function formatearFecha(fecha) {
    if (!fecha) {
        return 'No registrada';
    }

    const fechaObjeto = new Date(fecha);

    if (Number.isNaN(fechaObjeto.getTime())) {
        return escaparHTML(fecha);
    }

    return fechaObjeto.toLocaleDateString('es-EC');
}

// ==========================================
// NAVEGACIÓN ENTRE SECCIONES
// ==========================================

// Mostrar la sección seleccionada.
document.querySelectorAll('.nav-btn').forEach(boton => {
    boton.addEventListener('click', () => {
        const seccionSeleccionada = boton.dataset.section;

        document.querySelectorAll('.nav-btn').forEach(elemento => {
            elemento.classList.remove('active');
        });

        document.querySelectorAll('.section').forEach(seccion => {
            seccion.classList.remove('active');
        });

        boton.classList.add('active');

        document.getElementById(seccionSeleccionada)
            .classList.add('active');

        // Actualizar información cuando se cambia de sección.
        if (seccionSeleccionada === 'inicio') {
            actualizarDashboard();
        }

        if (seccionSeleccionada === 'usuarios') {
            cargarUsuarios();
        }

        if (seccionSeleccionada === 'libros') {
            cargarLibros();
        }

        if (seccionSeleccionada === 'prestamos') {
            cargarPrestamos();
            cargarOpcionesPrestamo();
        }
    });
});

// ==========================================
// GESTIÓN DE USUARIOS
// ==========================================

// Consultar todos los usuarios.
async function cargarUsuarios() {
    const tabla = document.getElementById('tablaUsuarios');

    try {
        const respuesta = await solicitarAPI(API_USUARIOS);

        usuarios = obtenerLista(respuesta);

        if (usuarios.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-row">
                        No hay usuarios registrados.
                    </td>
                </tr>
            `;
        } else {
            tabla.innerHTML = usuarios.map(usuario => `
                <tr>
                    <td>${escaparHTML(usuario.id)}</td>
                    <td>${escaparHTML(usuario.nombres)}</td>
                    <td>${escaparHTML(usuario.apellidos)}</td>
                    <td>${escaparHTML(usuario.correo)}</td>
                    <td>${escaparHTML(usuario.telefono || 'No registrado')}</td>
                </tr>
            `).join('');
        }

        cargarOpcionesPrestamo();
        actualizarDashboard();

    } catch (error) {
        tabla.innerHTML = `
            <tr>
                <td colspan="5" class="empty-row">
                    No se pudieron cargar los usuarios.
                </td>
            </tr>
        `;

        mostrarMensaje(error.message, 'error');
    }
}

// Registrar un nuevo usuario.
document.getElementById('formUsuario').addEventListener('submit', async evento => {
    evento.preventDefault();

    const nuevoUsuario = {
        nombres: document.getElementById('nombres').value.trim(),
        apellidos: document.getElementById('apellidos').value.trim(),
        correo: document.getElementById('correo').value.trim(),
        telefono: document.getElementById('telefono').value.trim()
    };

    try {
        await solicitarAPI(API_USUARIOS, {
            method: 'POST',
            body: JSON.stringify(nuevoUsuario)
        });

        mostrarMensaje('Usuario registrado correctamente.', 'exito');

        evento.target.reset();

        await cargarUsuarios();

    } catch (error) {
        mostrarMensaje(error.message, 'error');
    }
});

// ==========================================
// GESTIÓN DE LIBROS
// ==========================================

// Consultar todos los libros.
async function cargarLibros() {
    const tabla = document.getElementById('tablaLibros');

    try {
        const respuesta = await solicitarAPI(API_LIBROS);

        libros = obtenerLista(respuesta);

        if (libros.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-row">
                        No hay libros registrados.
                    </td>
                </tr>
            `;
        } else {
            tabla.innerHTML = libros.map(libro => {
                const disponible = libro.disponible === true;

                return `
                    <tr>
                        <td>${escaparHTML(libro.id)}</td>
                        <td>${escaparHTML(libro.titulo)}</td>
                        <td>${escaparHTML(libro.autor)}</td>
                        <td>${escaparHTML(libro.isbn)}</td>
                        <td>${escaparHTML(libro.categoria || 'Sin categoría')}</td>
                        <td>${escaparHTML(libro.anio_publicacion || 'No registrado')}</td>
                        <td>
                            <span class="estado ${
                                disponible
                                    ? 'estado-disponible'
                                    : 'estado-no-disponible'
                            }">
                                ${disponible ? 'Disponible' : 'No disponible'}
                            </span>
                        </td>
                        <td>
                            <button class="btn btn-primary btn-small"
                                data-action="editar-libro"
                                data-id="${escaparHTML(libro.id)}">
                                Editar
                            </button>

                            <button class="btn btn-danger btn-small"
                                data-action="eliminar-libro"
                                data-id="${escaparHTML(libro.id)}">
                                Eliminar
                            </button>
                        </td>
                    </tr>
                `;
            }).join('');
        }

        cargarOpcionesPrestamo();
        actualizarDashboard();

    } catch (error) {
        tabla.innerHTML = `
            <tr>
                <td colspan="8" class="empty-row">
                    No se pudieron cargar los libros.
                </td>
            </tr>
        `;

        mostrarMensaje(error.message, 'error');
    }
}

// Registrar o actualizar un libro.
document.getElementById('formLibro').addEventListener('submit', async evento => {
    evento.preventDefault();

    const id = document.getElementById('libroId').value;

    const datosLibro = {
        titulo: document.getElementById('titulo').value.trim(),
        autor: document.getElementById('autor').value.trim(),
        isbn: document.getElementById('isbn').value.trim(),
        categoria: document.getElementById('categoria').value.trim(),
        anio_publicacion: document.getElementById('anio_publicacion').value
            ? Number(document.getElementById('anio_publicacion').value)
            : null
    };

    try {
        if (id) {
            // Actualizar un libro existente.
            await solicitarAPI(`${API_LIBROS}/${id}`, {
                method: 'PUT',
                body: JSON.stringify(datosLibro)
            });

            mostrarMensaje('Libro actualizado correctamente.', 'exito');

        } else {
            // Registrar un libro nuevo.
            await solicitarAPI(API_LIBROS, {
                method: 'POST',
                body: JSON.stringify(datosLibro)
            });

            mostrarMensaje('Libro registrado correctamente.', 'exito');
        }

        evento.target.reset();
        cancelarEdicionLibro();

        await cargarLibros();

    } catch (error) {
        mostrarMensaje(error.message, 'error');
    }
});

// Preparar el formulario para editar un libro.
function editarLibro(id) {
    const libro = libros.find(elemento => String(elemento.id) === String(id));

    if (!libro) {
        mostrarMensaje('No se encontró el libro seleccionado.', 'error');
        return;
    }

    document.getElementById('libroId').value = libro.id;
    document.getElementById('titulo').value = libro.titulo;
    document.getElementById('autor').value = libro.autor;
    document.getElementById('isbn').value = libro.isbn;
    document.getElementById('categoria').value = libro.categoria || '';
    document.getElementById('anio_publicacion').value =
        libro.anio_publicacion || '';

    document.getElementById('tituloFormularioLibro').textContent =
        'Editar libro';

    document.getElementById('btnGuardarLibro').textContent =
        'Guardar cambios';

    document.getElementById('btnCancelarEdicion').hidden = false;

    // Mostrar automáticamente la sección de libros.
    document.querySelector('[data-section="libros"]').click();

    document.getElementById('formLibro').scrollIntoView({
        behavior: 'smooth'
    });
}

// Cancelar la edición de un libro.
function cancelarEdicionLibro() {
    document.getElementById('formLibro').reset();
    document.getElementById('libroId').value = '';

    document.getElementById('tituloFormularioLibro').textContent =
        'Registrar libro';

    document.getElementById('btnGuardarLibro').textContent =
        'Registrar libro';

    document.getElementById('btnCancelarEdicion').hidden = true;
}

document.getElementById('btnCancelarEdicion')
    .addEventListener('click', cancelarEdicionLibro);

// Eliminar un libro.
async function eliminarLibro(id) {
    const libro = libros.find(elemento => String(elemento.id) === String(id));

    if (!libro) {
        mostrarMensaje('No se encontró el libro.', 'error');
        return;
    }

    const confirmar = confirm(
        `¿Estás seguro de eliminar el libro "${libro.titulo}"?`
    );

    if (!confirmar) {
        return;
    }

    try {
        await solicitarAPI(`${API_LIBROS}/${id}`, {
            method: 'DELETE'
        });

        mostrarMensaje('Libro eliminado correctamente.', 'exito');

        await cargarLibros();

    } catch (error) {
        mostrarMensaje(error.message, 'error');
    }
}

// ==========================================
// GESTIÓN DE PRÉSTAMOS
// ==========================================

// Cargar usuarios y libros disponibles en los selectores.
async function cargarOpcionesPrestamo() {
    const selectorUsuarios = document.getElementById('usuarioPrestamo');
    const selectorLibros = document.getElementById('libroPrestamo');

    try {
        if (usuarios.length === 0) {
            const respuestaUsuarios = await solicitarAPI(API_USUARIOS);
            usuarios = obtenerLista(respuestaUsuarios);
        }

        if (libros.length === 0) {
            const respuestaLibros = await solicitarAPI(API_LIBROS);
            libros = obtenerLista(respuestaLibros);
        }

        selectorUsuarios.innerHTML = `
            <option value="">Seleccione un usuario</option>
            ${usuarios.map(usuario => `
                <option value="${escaparHTML(usuario.id)}">
                    ${escaparHTML(usuario.nombres)}
                    ${escaparHTML(usuario.apellidos)}
                    - ID: ${escaparHTML(usuario.id)}
                </option>
            `).join('')}
        `;

        const librosDisponibles = libros.filter(
            libro => libro.disponible === true
        );

        selectorLibros.innerHTML = `
            <option value="">Seleccione un libro</option>
            ${librosDisponibles.map(libro => `
                <option value="${escaparHTML(libro.id)}">
                    ${escaparHTML(libro.titulo)}
                    - ID: ${escaparHTML(libro.id)}
                </option>
            `).join('')}
        `;

    } catch (error) {
        mostrarMensaje(
            'No se pudieron cargar las opciones del préstamo: ' + error.message,
            'error'
        );
    }
}

// Registrar un nuevo préstamo.
document.getElementById('formPrestamo').addEventListener('submit', async evento => {
    evento.preventDefault();

    const nuevoPrestamo = {
        usuario_id: Number(document.getElementById('usuarioPrestamo').value),
        libro_id: Number(document.getElementById('libroPrestamo').value),
        observaciones: document.getElementById('observaciones').value.trim()
    };

    try {
        await solicitarAPI(API_PRESTAMOS, {
            method: 'POST',
            body: JSON.stringify(nuevoPrestamo)
        });

        mostrarMensaje('Préstamo registrado correctamente.', 'exito');

        evento.target.reset();

        await Promise.all([
            cargarPrestamos(),
            cargarLibros()
        ]);

        await cargarOpcionesPrestamo();

    } catch (error) {
        mostrarMensaje(error.message, 'error');

        // Actualizar la lista de libros por si cambió su disponibilidad.
        await cargarLibros();
        await cargarOpcionesPrestamo();
    }
});

// Consultar todos los préstamos.
async function cargarPrestamos() {
    const tabla = document.getElementById('tablaPrestamos');

    try {
        const respuesta = await solicitarAPI(API_PRESTAMOS);

        prestamos = obtenerLista(respuesta);

        if (prestamos.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-row">
                        No hay préstamos registrados.
                    </td>
                </tr>
            `;
        } else {
            tabla.innerHTML = prestamos.map(prestamo => {
                const estado = prestamo.estado || 'Activo';

                let claseEstado = 'estado-activo';

                if (estado === 'Devuelto') {
                    claseEstado = 'estado-devuelto';
                } else if (estado === 'Vencido') {
                    claseEstado = 'estado-vencido';
                }

                return `
                    <tr>
                        <td>${escaparHTML(prestamo.id)}</td>
                        <td>${escaparHTML(prestamo.usuario_id)}</td>
                        <td>${escaparHTML(prestamo.libro_id)}</td>
                        <td>${formatearFecha(prestamo.fecha_prestamo)}</td>
                        <td>${formatearFecha(prestamo.fecha_devolucion)}</td>
                        <td>
                            <span class="estado ${claseEstado}">
                                ${escaparHTML(estado)}
                            </span>
                        </td>
                        <td>${escaparHTML(prestamo.observaciones || 'Sin observaciones')}</td>
                        <td>
                            ${
                                estado === 'Activo'
                                    ? `
                                        <button class="btn btn-success btn-small"
                                            data-action="devolver-prestamo"
                                            data-id="${escaparHTML(prestamo.id)}">
                                            Devolver
                                        </button>
                                    `
                                    : 'Sin acciones'
                            }
                        </td>
                    </tr>
                `;
            }).join('');
        }

        actualizarDashboard();

    } catch (error) {
        tabla.innerHTML = `
            <tr>
                <td colspan="8" class="empty-row">
                    No se pudieron cargar los préstamos.
                </td>
            </tr>
        `;

        mostrarMensaje(error.message, 'error');
    }
}

// Registrar la devolución de un préstamo.
async function devolverPrestamo(id) {
    const confirmar = confirm(
        '¿Deseas registrar la devolución de este préstamo?'
    );

    if (!confirmar) {
        return;
    }

    try {
        await solicitarAPI(`${API_PRESTAMOS}/${id}/devolucion`, {
            method: 'PATCH'
        });

        mostrarMensaje('Devolución registrada correctamente.', 'exito');

        await Promise.all([
            cargarPrestamos(),
            cargarLibros()
        ]);

        await cargarOpcionesPrestamo();

    } catch (error) {
        mostrarMensaje(error.message, 'error');
    }
}

// ==========================================
// EVENTOS DE ACCIONES EN LAS TABLAS
// ==========================================

// Identificar los botones de editar, eliminar y devolver.
document.addEventListener('click', evento => {
    const boton = evento.target.closest('[data-action]');

    if (!boton) {
        return;
    }

    const accion = boton.dataset.action;
    const id = boton.dataset.id;

    if (accion === 'editar-libro') {
        editarLibro(id);
    }

    if (accion === 'eliminar-libro') {
        eliminarLibro(id);
    }

    if (accion === 'devolver-prestamo') {
        devolverPrestamo(id);
    }
});

// ==========================================
// PANEL PRINCIPAL
// ==========================================

// Actualizar los indicadores del panel.
async function actualizarDashboard() {
    try {
        const [respuestaUsuarios, respuestaLibros, respuestaPrestamos] =
            await Promise.all([
                solicitarAPI(API_USUARIOS),
                solicitarAPI(API_LIBROS),
                solicitarAPI(API_PRESTAMOS)
            ]);

        usuarios = obtenerLista(respuestaUsuarios);
        libros = obtenerLista(respuestaLibros);
        prestamos = obtenerLista(respuestaPrestamos);

        const disponibles = libros.filter(
            libro => libro.disponible === true
        );

        document.getElementById('totalUsuarios').textContent =
            usuarios.length;

        document.getElementById('totalLibros').textContent =
            libros.length;

        document.getElementById('totalPrestamos').textContent =
            prestamos.length;

        document.getElementById('librosDisponibles').textContent =
            disponibles.length;

    } catch (error) {
        console.error('No se pudo actualizar el panel:', error.message);
    }
}

// ==========================================
// INICIALIZACIÓN DEL SISTEMA
// ==========================================

// Cargar la información al abrir la aplicación.
async function inicializarAplicacion() {
    await Promise.all([
        cargarUsuarios(),
        cargarLibros(),
        cargarPrestamos()
    ]);

    await actualizarDashboard();
}

// Iniciar la aplicación.
inicializarAplicacion();