// Importar la conexión con PostgreSQL.
const pool = require('../config/database');

// Importar los servicios de usuarios y libros.
const { verificarUsuario } = require('../services/usuariosService');

const {
    verificarLibro,
    actualizarDisponibilidad
} = require('../services/librosService');

// Obtener todos los préstamos.
const obtenerPrestamos = async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT * FROM prestamos ORDER BY id ASC'
        );

        res.status(200).json(resultado.rows);

    } catch (error) {
        console.error('Error al obtener préstamos:', error);

        res.status(500).json({
            mensaje: 'Error al obtener los préstamos.'
        });
    }
};

// Obtener un préstamo por su ID.
const obtenerPrestamoPorId = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del préstamo no es válido.'
            });
        }

        const resultado = await pool.query(
            'SELECT * FROM prestamos WHERE id = $1',
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Préstamo no encontrado.'
            });
        }

        res.status(200).json(resultado.rows[0]);

    } catch (error) {
        console.error('Error al consultar préstamo:', error);

        res.status(500).json({
            mensaje: 'Error al consultar el préstamo.'
        });
    }
};

// Registrar un nuevo préstamo.
const registrarPrestamo = async (req, res) => {
    let libroActualizado = false;
    let libroId;

    try {
        const { usuario_id, libro_id, observaciones } = req.body;

        const usuarioId = Number(usuario_id);
        libroId = Number(libro_id);

        // Validar los identificadores.
        if (
            !Number.isInteger(usuarioId) || usuarioId <= 0 ||
            !Number.isInteger(libroId) || libroId <= 0
        ) {
            return res.status(400).json({
                mensaje: 'Debe proporcionar un ID válido de usuario y libro.'
            });
        }

        // Verificar que el usuario exista.
        const usuario = await verificarUsuario(usuarioId);

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'El usuario no está registrado.'
            });
        }

        // Verificar que el libro exista.
        const libro = await verificarLibro(libroId);

        if (!libro) {
            return res.status(404).json({
                mensaje: 'El libro no está registrado.'
            });
        }

        // Comprobar la disponibilidad del libro.
        if (libro.disponible !== true) {
            return res.status(400).json({
                mensaje: 'El libro no está disponible para préstamo.'
            });
        }

        // Marcar el libro como no disponible.
        await actualizarDisponibilidad(libroId, false);
        libroActualizado = true;

        // Guardar el préstamo en PostgreSQL.
        const resultado = await pool.query(
            `INSERT INTO prestamos
            (usuario_id, libro_id, observaciones)
            VALUES ($1, $2, $3)
            RETURNING *`,
            [usuarioId, libroId, observaciones || null]
        );

        res.status(201).json({
            mensaje: 'Préstamo registrado correctamente.',
            prestamo: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al registrar préstamo:', error);

        // Restaurar la disponibilidad si falló el registro.
        if (libroActualizado) {
            try {
                await actualizarDisponibilidad(libroId, true);
            } catch (errorReversion) {
                console.error('Error al restaurar el libro:', errorReversion);
            }
        }

        res.status(500).json({
            mensaje: error.message || 'Error al registrar el préstamo.'
        });
    }
};

// Registrar la devolución de un libro.
const devolverPrestamo = async (req, res) => {
    let libroActualizado = false;
    let libroId;

    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del préstamo no es válido.'
            });
        }

        // Buscar el préstamo.
        const resultado = await pool.query(
            'SELECT * FROM prestamos WHERE id = $1',
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Préstamo no encontrado.'
            });
        }

        const prestamo = resultado.rows[0];
        libroId = prestamo.libro_id;

        // Comprobar que el préstamo esté activo.
        if (prestamo.estado !== 'Activo') {
            return res.status(400).json({
                mensaje: 'Este préstamo ya fue devuelto o no está activo.'
            });
        }

        // Actualizar la disponibilidad del libro.
        await actualizarDisponibilidad(libroId, true);
        libroActualizado = true;

        // Actualizar el préstamo como devuelto.
        const actualizacion = await pool.query(
            `UPDATE prestamos
            SET estado = 'Devuelto',
                fecha_devolucion = CURRENT_DATE
            WHERE id = $1
            RETURNING *`,
            [id]
        );

        res.status(200).json({
            mensaje: 'Libro devuelto correctamente.',
            prestamo: actualizacion.rows[0]
        });

    } catch (error) {
        console.error('Error al devolver libro:', error);

        // Si falla la actualización del préstamo,
        // volver a marcar el libro como no disponible.
        if (libroActualizado) {
            try {
                await actualizarDisponibilidad(libroId, false);
            } catch (errorReversion) {
                console.error('Error al restaurar la disponibilidad:', errorReversion);
            }
        }

        res.status(500).json({
            mensaje: error.message || 'Error al registrar la devolución.'
        });
    }
};

// Exportar las funciones del controlador.
module.exports = {
    obtenerPrestamos,
    obtenerPrestamoPorId,
    registrarPrestamo,
    devolverPrestamo
};
