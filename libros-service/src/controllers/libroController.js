// Importar la conexión con PostgreSQL.
const pool = require('../config/database');

// Consultar todos los libros registrados.
const obtenerLibros = async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT * FROM libros ORDER BY id ASC'
        );

        res.json(resultado.rows);

    } catch (error) {
        console.error('Error al obtener libros:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar los libros.'
        });
    }
};

// Buscar un libro por su ID.
const obtenerLibroPorId = async (req, res) => {
    try {
        const { id } = req.params;

        const resultado = await pool.query(
            'SELECT * FROM libros WHERE id = $1',
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Libro no encontrado.'
            });
        }

        res.json(resultado.rows[0]);

    } catch (error) {
        console.error('Error al buscar libro:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar el libro.'
        });
    }
};

// Registrar un nuevo libro.
const registrarLibro = async (req, res) => {
    try {
        const {
            titulo,
            autor,
            isbn,
            categoria,
            anio_publicacion
        } = req.body;

        // Validar los campos obligatorios.
        if (!titulo || !autor || !isbn) {
            return res.status(400).json({
                mensaje: 'El título, autor e ISBN son obligatorios.'
            });
        }

        // Insertar el libro en PostgreSQL.
        const resultado = await pool.query(
            `INSERT INTO libros
            (titulo, autor, isbn, categoria, anio_publicacion)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                titulo,
                autor,
                isbn,
                categoria || null,
                anio_publicacion || null
            ]
        );

        res.status(201).json({
            mensaje: 'Libro registrado correctamente.',
            libro: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al registrar libro:', error.message);

        // Comprobar si el ISBN ya existe.
        if (error.code === '23505') {
            return res.status(409).json({
                mensaje: 'El ISBN ya está registrado.'
            });
        }

        res.status(500).json({
            mensaje: 'Error al registrar el libro.'
        });
    }
};


// Actualizar la información de un libro.
const actualizarLibro = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            titulo,
            autor,
            isbn,
            categoria,
            anio_publicacion
        } = req.body;

        // Validar los campos obligatorios.
        if (!titulo || !autor || !isbn) {
            return res.status(400).json({
                mensaje: 'El título, autor e ISBN son obligatorios.'
            });
        }

        // Actualizar los datos del libro.
        const resultado = await pool.query(
            `UPDATE libros
             SET titulo = $1,
                 autor = $2,
                 isbn = $3,
                 categoria = $4,
                 anio_publicacion = $5
             WHERE id = $6
             RETURNING *`,
            [
                titulo,
                autor,
                isbn,
                categoria || null,
                anio_publicacion || null,
                id
            ]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Libro no encontrado.'
            });
        }

        res.json({
            mensaje: 'Libro actualizado correctamente.',
            libro: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al actualizar libro:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                mensaje: 'El ISBN ya está registrado.'
            });
        }

        res.status(500).json({
            mensaje: 'Error al actualizar el libro.'
        });
    }
};

// Eliminar un libro.
const eliminarLibro = async (req, res) => {
    try {
        const { id } = req.params;

        const resultado = await pool.query(
            'DELETE FROM libros WHERE id = $1 RETURNING *',
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Libro no encontrado.'
            });
        }

        res.json({
            mensaje: 'Libro eliminado correctamente.',
            libro: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al eliminar libro:', error.message);

        res.status(500).json({
            mensaje: 'Error al eliminar el libro.'
        });
    }
};


// Cambiar la disponibilidad de un libro.
const actualizarDisponibilidad = async (req, res) => {
    try {
        const { id } = req.params;
        const { disponible } = req.body;

        // Validar que se reciba un valor booleano.
        if (typeof disponible !== 'boolean') {
            return res.status(400).json({
                mensaje: 'La disponibilidad debe ser true o false.'
            });
        }

        // Actualizar la disponibilidad del libro.
        const resultado = await pool.query(
            `UPDATE libros
             SET disponible = $1
             WHERE id = $2
             RETURNING *`,
            [disponible, id]
        );

        // Comprobar si el libro existe.
        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Libro no encontrado.'
            });
        }

        res.json({
            mensaje: 'Disponibilidad del libro actualizada correctamente.',
            libro: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al actualizar disponibilidad:', error.message);

        res.status(500).json({
            mensaje: 'Error al actualizar la disponibilidad del libro.'
        });
    }
};

// Exportar las funciones del controlador.
module.exports = {
    obtenerLibros,
    obtenerLibroPorId,
    registrarLibro,
    actualizarLibro,
    eliminarLibro,
    actualizarDisponibilidad
};