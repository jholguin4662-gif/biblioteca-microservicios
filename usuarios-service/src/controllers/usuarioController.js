// Importar la conexión con PostgreSQL.
const pool = require('../config/database');

// Consultar todos los usuarios registrados.
const obtenerUsuarios = async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT * FROM usuarios ORDER BY id ASC'
        );

        res.json(resultado.rows);

    } catch (error) {
        console.error('Error al obtener usuarios:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar los usuarios.'
        });
    }
};

// Buscar un usuario por su ID.
const obtenerUsuarioPorId = async (req, res) => {
    try {
        const { id } = req.params;

        const resultado = await pool.query(
            'SELECT * FROM usuarios WHERE id = $1',
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado.'
            });
        }

        res.json(resultado.rows[0]);

    } catch (error) {
        console.error('Error al buscar usuario:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar el usuario.'
        });
    }
};

// Registrar un nuevo usuario.
const registrarUsuario = async (req, res) => {
    try {
        const { nombres, apellidos, correo, telefono } = req.body;

        // Validar los campos obligatorios.
        if (!nombres || !apellidos || !correo) {
            return res.status(400).json({
                mensaje: 'Los nombres, apellidos y correo son obligatorios.'
            });
        }

        // Insertar el usuario en PostgreSQL.
        const resultado = await pool.query(
            `INSERT INTO usuarios (nombres, apellidos, correo, telefono)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [nombres, apellidos, correo, telefono || null]
        );

        res.status(201).json({
            mensaje: 'Usuario registrado correctamente.',
            usuario: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al registrar usuario:', error.message);

        // Comprobar si el correo ya existe.
        if (error.code === '23505') {
            return res.status(409).json({
                mensaje: 'El correo electrónico ya está registrado.'
            });
        }

        res.status(500).json({
            mensaje: 'Error al registrar el usuario.'
        });
    }
};

// Exportar las funciones del controlador.
module.exports = {
    obtenerUsuarios,
    obtenerUsuarioPorId,
    registrarUsuario
};