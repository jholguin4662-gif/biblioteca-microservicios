// Importar Express y la conexión con PostgreSQL.
const express = require('express');
const cors = require('cors');
const pool = require('./src/config/database');
// Importar las rutas del microservicio de Libros.
const librosRoutes = require('./src/routes/librosRoutes');

// Crear la aplicación Express.
const app = express();
// Permitir solicitudes desde otros orígenes.
app.use(cors());


// Permitir recibir información en formato JSON.
app.use(express.json());

// Ruta inicial para comprobar el funcionamiento.
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Microservicio de Libros funcionando correctamente.'
    });
});

// Ruta para verificar la conexión con PostgreSQL.
app.get('/api/libros/conexion', async (req, res) => {
    try {
        // Ejecutar una consulta sencilla a la base de datos.
        await pool.query('SELECT NOW()');

        res.json({
            mensaje: 'Conexión con PostgreSQL exitosa.',
            base_datos: 'libros_db'
        });

    } catch (error) {
        console.error('Error de conexión:', error.message);

        res.status(500).json({
            mensaje: 'No se pudo conectar con PostgreSQL.'
        });
    }
});

// Iniciar el servidor en el puerto configurado.
const PORT = process.env.PORT || 3002;

// Incorporar las rutas del microservicio de Libros.
app.use('/api/libros', librosRoutes);

app.listen(PORT, () => {
    console.log(`Microservicio de Libros ejecutándose en el puerto ${PORT}`);
});