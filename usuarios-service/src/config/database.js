const { Pool } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

// Cargar las variables de entorno desde la carpeta del microservicio.
dotenv.config({
    path: path.resolve(__dirname, '../../.env')
});

console.log('Usuario:', process.env.DB_USER);
console.log('Base de datos:', process.env.DB_NAME);
console.log('Contraseña cargada:', Boolean(process.env.DB_PASSWORD));

// Crear el grupo de conexiones con PostgreSQL.
const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Exportar la conexión para utilizarla en otros archivos.
module.exports = pool;