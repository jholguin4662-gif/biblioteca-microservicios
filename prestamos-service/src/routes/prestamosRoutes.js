// Importar Express.
const express = require('express');
const router = express.Router();

// Importar las funciones del controlador.
const {
    obtenerPrestamos,
    obtenerPrestamoPorId,
    registrarPrestamo,
    devolverPrestamo
} = require('../controllers/prestamoController');

// Consultar todos los préstamos.
router.get('/', obtenerPrestamos);

// Registrar un nuevo préstamo.
router.post('/', registrarPrestamo);

// Registrar la devolución de un libro.
router.patch('/:id/devolucion', devolverPrestamo);

// Consultar un préstamo por su ID.
router.get('/:id', obtenerPrestamoPorId);

// Exportar las rutas.
module.exports = router;