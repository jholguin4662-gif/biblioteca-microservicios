// Importar las dependencias necesarias.
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Cargar las variables de entorno.
dotenv.config({
    path: path.resolve(__dirname, '.env')
});

// Importar la conexión con PostgreSQL.
const pool = require('./src/config/database');

// Importar las rutas de préstamos.
const prestamosRoutes = require('./src/routes/prestamosRoutes');

// Crear la aplicación Express.
const app = express();

// Configurar los middlewares.
app.use(cors());
app.use(express.json());

// Ruta principal del microservicio.
app.get('/', (req, res) => {
    res.status(200).json({
        mensaje: 'Microservicio de Préstamos funcionando correctamente.',
        servicio: 'prestamos-service',
        puerto: process.env.PORT
    });
});

// Verificar la conexión con PostgreSQL.
app.get('/api/prestamos/conexion', async (req, res) => {
    try {
        await pool.query('SELECT NOW()');

        res.status(200).json({
            mensaje: 'Conexión con PostgreSQL exitosa.',
            base_datos: process.env.DB_NAME
        });

    } catch (error) {
        console.error('Error de conexión:', error);

        res.status(500).json({
            mensaje: 'No se pudo conectar con PostgreSQL.'
        });
    }
});

// Registrar las rutas del microservicio.
app.use('/api/prestamos', prestamosRoutes);

// Obtener el puerto configurado.
const PORT = process.env.PORT || 3003;

// Iniciar el servidor.
app.listen(PORT, () => {
    console.log(`Microservicio de Préstamos ejecutándose en el puerto ${PORT}`);
});