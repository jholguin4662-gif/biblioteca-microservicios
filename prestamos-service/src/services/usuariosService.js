// Obtener la URL del microservicio de usuarios.
const API_USUARIOS = process.env.USUARIOS_API;

// Consultar si un usuario existe.
const verificarUsuario = async (usuarioId) => {
    try {
        const respuesta = await fetch(`${API_USUARIOS}/${usuarioId}`);

        if (!respuesta.ok) {
            return null;
        }

        return await respuesta.json();

    } catch (error) {
        console.error('Error al conectar con Usuarios:', error);
        throw new Error('No se pudo conectar con el microservicio de usuarios.');
    }
};

// Exportar la función.
module.exports = {
    verificarUsuario
};