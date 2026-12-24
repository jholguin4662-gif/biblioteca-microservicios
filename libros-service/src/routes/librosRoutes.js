// Importar Express.
const express = require('express');

// Importar las funciones del controlador.
const {
    obtenerLibros,
    obtenerLibroPorId,
    registrarLibro,
    actualizarLibro,
    eliminarLibro
} = require('../controllers/libroController');

// Crear el enrutador.
const router = express.Router();

// Consultar todos los libros.
router.get('/', obtenerLibros);

// Consultar un libro por su ID.
router.get('/:id', obtenerLibroPorId);

// Registrar un libro.
router.post('/', registrarLibro);

// Actualizar un libro.
router.put('/:id', actualizarLibro);

// Eliminar un libro.
router.delete('/:id', eliminarLibro);

// Exportar las rutas.
module.exports = router;