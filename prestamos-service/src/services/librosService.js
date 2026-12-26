// Obtener la URL del microservicio de libros.
const API_LIBROS = process.env.LIBROS_API;

// Consultar si un libro existe.
const verificarLibro = async (libroId) => {
    try {
        const respuesta = await fetch(`${API_LIBROS}/${libroId}`);

        if (!respuesta.ok) {
            return null;
        }

        return await respuesta.json();

    } catch (error) {
        console.error('Error al conectar con Libros:', error);
        throw new Error('No se pudo conectar con el microservicio de libros.');
    }
};

// Actualizar la disponibilidad de un libro.
const actualizarDisponibilidad = async (libroId, disponible) => {
    const respuesta = await fetch(
        `${API_LIBROS}/${libroId}/disponibilidad`,
        {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ disponible })
        }
    );

    if (!respuesta.ok) {
        throw new Error('No se pudo actualizar la disponibilidad del libro.');
    }

    return await respuesta.json();
};

// Exportar las funciones.
module.exports = {
    verificarLibro,
    actualizarDisponibilidad
};