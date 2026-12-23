// Importar Express.
const express = require('express');

// Importar las funciones del controlador.
const {
    obtenerUsuarios,
    obtenerUsuarioPorId,
    registrarUsuario
} = require('../controllers/usuarioController');

// Crear el enrutador.
const router = express.Router();

// Consultar todos los usuarios.
router.get('/', obtenerUsuarios);

// Consultar un usuario por su ID.
router.get('/:id', obtenerUsuarioPorId);

// Registrar un nuevo usuario.
router.post('/', registrarUsuario);

// Exportar las rutas.
module.exports = router;