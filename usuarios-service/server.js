// Importar Express y la conexión con PostgreSQL.
const express = require('express');
const pool = require('./src/config/database');

const dotenv = require('dotenv');
const path = require('path');

dotenv.config({
    path: path.resolve(__dirname, '.env')
});

console.log('Usuario PostgreSQL:', process.env.DB_USER);
console.log('Base de datos:', process.env.DB_NAME);
console.log('Contraseña cargada:', Boolean(process.env.DB_PASSWORD));

// Crear la aplicación Express.
const app = express();

// Permitir recibir información en formato JSON.
app.use(express.json());

// Ruta inicial para comprobar el funcionamiento.
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Microservicio de Usuarios funcionando correctamente.'
    });
});

// Ruta para verificar la conexión con PostgreSQL.
app.get('/api/usuarios/conexion', async (req, res) => {
    try {
        // Ejecutar una consulta sencilla a la base de datos.
        await pool.query('SELECT NOW()');

        res.json({
            mensaje: 'Conexión con PostgreSQL exitosa.',
            base_datos: 'usuarios_db'
        });
    } catch (error) {
        console.error('Error de conexión:', error.message);

        res.status(500).json({
            mensaje: 'No se pudo conectar con PostgreSQL.'
        });
    }
});

// Iniciar el servidor en el puerto configurado.
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log(`Microservicio de Usuarios ejecutándose en el puerto ${PORT}`);
});