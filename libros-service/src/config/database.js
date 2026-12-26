// Importar Pool para gestionar las conexiones con PostgreSQL.
const { Pool } = require('pg');

// Importar dotenv y path.
const dotenv = require('dotenv');
const path = require('path');

// Cargar las variables desde el .env de libros-service.
dotenv.config({
    path: path.resolve(__dirname, '../../.env'),
    override: true
});

// Crear el grupo de conexiones.
const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});


// Exportar la conexión.
module.exports = pool;